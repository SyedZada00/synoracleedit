import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import {
  PosReleaseFetchError,
  PosReleasesPayload,
  fetchPosReleases,
} from '../services/posReleasesService';

export function DownloadPage() {
  const [payload, setPayload] = useState<PosReleasesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadReleases = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg(null);

    try {
      const data = await fetchPosReleases({ forceRefresh });
      setPayload(data);
    } catch (error) {
      setErrorMsg(
        error instanceof PosReleaseFetchError
          ? error.message
          : 'Unable to load downloads right now. Please try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadReleases();
  }, [loadReleases]);

  const downloads =
    payload?.releases.flatMap((release) =>
      release.installerAssets.map((asset) => ({ release, asset }))
    ) ?? [];

  return (
    <section className="relative min-h-[65vh] border-b border-violet-500/15 py-14 sm:py-18 lg:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-violet-300">Synoracle POS</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Downloads
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Choose an installer for your device. All available release packages are listed below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadReleases(true)}
            disabled={loading || refreshing}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-500/30 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-violet-300 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{refreshing ? 'Refreshing…' : 'Refresh downloads'}</span>
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#080614]/40">
          {loading && !payload ? (
            <p role="status" className="px-5 py-8 text-sm text-slate-400 sm:px-6">
              Loading available downloads…
            </p>
          ) : errorMsg && !payload ? (
            <div
              role="alert"
              className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <p className="text-sm text-slate-300">{errorMsg}</p>
              <button
                type="button"
                onClick={() => void loadReleases(true)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-violet-500/30 px-4 py-2 text-xs font-semibold text-white hover:border-violet-400/60"
              >
                Try again
              </button>
            </div>
          ) : downloads.length === 0 ? (
            <p className="px-5 py-8 text-sm text-slate-400 sm:px-6">
              {errorMsg ?? 'No downloadable installer files are available right now.'}
            </p>
          ) : (
            <>
              {errorMsg && (
                <p
                  role="status"
                  className="border-b border-white/10 px-5 py-3 text-xs text-amber-200 sm:px-6"
                >
                  {errorMsg} Showing the previously loaded downloads.
                </p>
              )}
              <ul className="divide-y divide-white/10">
                {downloads.map(({ release, asset }) => (
                  <li
                    key={asset.id}
                    className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-white">
                        {asset.editionName}
                      </h2>
                      <p className="mt-1 break-all font-mono-tabular text-xs text-slate-400">
                        {asset.name}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {[
                          release.version,
                          release.formattedDate,
                          asset.platform,
                          asset.formattedSize,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <a
                      href={asset.browserDownloadUrl}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg border border-violet-500/35 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-violet-400/65 hover:bg-violet-500/10"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
