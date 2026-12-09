export interface PosReleaseAsset {
  id: number;
  name: string;
  sizeBytes: number;
  formattedSize: string;
  contentType: string;
  downloadCount: number;
  browserDownloadUrl: string;
  platform: string | null;
  editionName: string;
  kind: 'installer' | 'signature' | 'manifest' | 'other';
  sha256Digest: string | null;
}

export interface PosRelease {
  id: number;
  tagName: string;
  version: string;
  name: string;
  publishedAt: string | null;
  formattedDate: string;
  htmlUrl: string;
  body: string | null;
  prerelease: boolean;
  primaryAsset: PosReleaseAsset | null;
  installerAssets: PosReleaseAsset[];
  verificationAssets: PosReleaseAsset[];
}

export interface PosReleasesPayload {
  releases: PosRelease[];
  totalPublishedCount: number;
  fetchedAt: number;
  fromCache: boolean;
}

const GITHUB_OWNER = 'ayanisrar12';
const GITHUB_REPO = 'POS-Releases';
const POS_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
const RELEASES_PER_PAGE = 100;

const CACHE_KEY = 'synoracle_pos_releases_v2';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

let memoryCache: PosReleasesPayload | null = null;
let inFlightRequest: Promise<PosReleasesPayload> | null = null;

interface GitHubApiAsset {
  id: number;
  name: string;
  size: number;
  content_type?: string;
  download_count?: number;
  browser_download_url: string;
  digest?: string | null;
}

interface GitHubApiRelease {
  id: number;
  tag_name: string;
  name: string | null;
  published_at: string | null;
  created_at: string | null;
  html_url: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  assets?: GitHubApiAsset[];
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function formatReleaseDate(isoDate: string | null): string {
  if (!isoDate) return 'Date unavailable';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function classifyAsset(raw: GitHubApiAsset): PosReleaseAsset {
  const lower = raw.name.toLowerCase();

  let kind: PosReleaseAsset['kind'] = 'other';
  if (lower.endsWith('.sig') || lower.endsWith('.asc') || lower.includes('sha256')) {
    kind = 'signature';
  } else if (lower.endsWith('.json')) {
    kind = 'manifest';
  } else if (
    lower.endsWith('.exe') ||
    lower.endsWith('.msi') ||
    lower.endsWith('.apk') ||
    lower.endsWith('.dmg') ||
    lower.endsWith('.pkg') ||
    lower.endsWith('.appimage') ||
    lower.endsWith('.deb') ||
    lower.endsWith('.rpm') ||
    lower.endsWith('.zip')
  ) {
    kind = 'installer';
  }

  let platform: string | null = null;
  if (lower.endsWith('.exe') || lower.endsWith('.msi')) {
    platform = lower.includes('x64') || lower.includes('x86_64') ? 'Windows (x64)' : 'Windows';
  } else if (lower.endsWith('.apk')) {
    platform = 'Android (.apk)';
  } else if (lower.endsWith('.dmg') || lower.endsWith('.pkg')) {
    platform = lower.includes('arm64') || lower.includes('aarch64') ? 'macOS (Apple Silicon)' : 'macOS';
  } else if (lower.endsWith('.appimage') || lower.endsWith('.deb') || lower.endsWith('.rpm')) {
    platform = 'Linux';
  }

  let editionName = raw.name;
  if (lower.includes('pos-desktop')) {
    editionName = 'POS Desktop Terminal';
  } else if (lower.includes('pos-manager')) {
    editionName = 'POS Store Manager';
  } else if (lower.includes('pos-owner')) {
    editionName = 'POS Owner Companion';
  } else if (lower.endsWith('.sig')) {
    editionName = raw.name.replace(/\.sig$/i, '') + ' Signature';
  } else if (lower.endsWith('.json')) {
    editionName = 'Auto-Updater Manifest';
  }

  return {
    id: raw.id,
    name: raw.name,
    sizeBytes: raw.size,
    formattedSize: formatByteSize(raw.size),
    contentType: raw.content_type || 'application/octet-stream',
    downloadCount: raw.download_count ?? 0,
    browserDownloadUrl: raw.browser_download_url,
    platform,
    editionName,
    kind,
    sha256Digest: raw.digest ?? null,
  };
}

function normalizeRelease(raw: GitHubApiRelease): PosRelease {
  const assets = (raw.assets ?? []).map(classifyAsset);
  const installerAssets = assets.filter((a) => a.kind === 'installer' || a.kind === 'other');
  const verificationAssets = assets.filter((a) => a.kind === 'signature' || a.kind === 'manifest');

  // Prefer Desktop Windows installer as default primary action, then any installer asset
  const primaryAsset =
    installerAssets.find((a) => a.name.toLowerCase().includes('pos-desktop')) ??
    installerAssets[0] ??
    null;

  const isoDate = raw.published_at || raw.created_at;
  const cleanedVersion = raw.tag_name.replace(/^v/i, '');

  return {
    id: raw.id,
    tagName: raw.tag_name,
    version: cleanedVersion,
    name: raw.name?.trim() || `Synoracle POS ${raw.tag_name}`,
    publishedAt: isoDate,
    formattedDate: formatReleaseDate(isoDate),
    htmlUrl: raw.html_url,
    body: raw.body?.trim() ? raw.body.trim() : null,
    prerelease: raw.prerelease,
    primaryAsset,
    installerAssets,
    verificationAssets,
  };
}

function readCachedPayload(): PosReleasesPayload | null {
  const now = Date.now();
  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return { ...memoryCache, fromCache: true };
  }
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PosReleasesPayload;
    if (parsed && typeof parsed.fetchedAt === 'number' && now - parsed.fetchedAt < CACHE_TTL_MS) {
      memoryCache = parsed;
      return { ...parsed, fromCache: true };
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

function writeCachedPayload(payload: PosReleasesPayload): void {
  memoryCache = payload;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export class PosReleaseFetchError extends Error {
  readonly status?: number;
  readonly isRateLimited: boolean;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'PosReleaseFetchError';
    this.status = status;
    this.isRateLimited = status === 403 || status === 429;
  }
}

export async function fetchPosReleases(options?: {
  forceRefresh?: boolean;
}): Promise<PosReleasesPayload> {
  const forceRefresh = options?.forceRefresh ?? false;

  if (!forceRefresh) {
    const cached = readCachedPayload();
    if (cached) return cached;
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = (async () => {
    const rawReleases: GitHubApiRelease[] = [];
    let page = 1;
    let pageHasMore = true;
    while (pageHasMore) {
      const pageResponse = await fetch(
        `${POS_RELEASES_API_URL}?per_page=${RELEASES_PER_PAGE}&page=${page}`,
        {
          headers: {
            Accept: 'application/vnd.github+json',
          },
        }
      );
      if (!pageResponse.ok) {
        if (pageResponse.status === 403 || pageResponse.status === 429) {
          throw new PosReleaseFetchError(
            'The downloads service is temporarily busy. Please try again shortly.',
            pageResponse.status
          );
        }
        throw new PosReleaseFetchError(
          `Unable to retrieve downloads (HTTP ${pageResponse.status}).`,
          pageResponse.status
        );
      }
      const pageReleases = (await pageResponse.json()) as GitHubApiRelease[];
      rawReleases.push(...pageReleases);
      pageHasMore = pageReleases.length === RELEASES_PER_PAGE;
      page += 1;
    }

    const releases = rawReleases.filter((release) => !release.draft).map(normalizeRelease);

    const payload: PosReleasesPayload = {
      releases,
      totalPublishedCount: releases.length,
      fetchedAt: Date.now(),
      fromCache: false,
    };

    writeCachedPayload(payload);
    return payload;
  })();

  try {
    return await inFlightRequest;
  } finally {
    inFlightRequest = null;
  }
}
