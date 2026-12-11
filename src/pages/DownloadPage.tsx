import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  type PosReleaseAsset,
  PosReleaseFetchError,
  PosReleasesPayload,
  fetchPosReleases,
} from '../services/posReleasesService';

export function DownloadPage() {
  const [payload, setPayload] = useState<PosReleasesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadReleases = useCallback(async (forceRefresh = false) => {
    setLoading(true);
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
    }
  }, []);

  useEffect(() => {
    void loadReleases();
  }, [loadReleases]);

  const latestRelease = payload?.releases[0] ?? null;
  const downloads = latestRelease
    ? [
        latestRelease.installerAssets.find(
          (asset) =>
            asset.editionName === 'POS Desktop Terminal' &&
            asset.name.toLowerCase().endsWith('.exe')
        ),
        latestRelease.installerAssets.find(
          (asset) =>
            asset.editionName === 'POS Store Manager' &&
            asset.name.toLowerCase().endsWith('.exe')
        ),
        latestRelease.installerAssets.find(
          (asset) =>
            asset.editionName === 'POS Owner Companion' &&
            asset.name.toLowerCase().endsWith('.apk')
        ),
      ]
        .filter((asset): asset is PosReleaseAsset => asset !== undefined)
        .map((asset) => ({ release: latestRelease, asset }))
    : [];

  return (
    <section className="relative min-h-[70vh] overflow-x-clip border-b border-[#DDD8F0] bg-[#160543] bg-[linear-gradient(180deg,#090616_0px,#160543_150px,#240E5C_300px,#EAE5FA_490px,#F5F3FC_72%,#E8E8F0_100%)] py-14 sm:py-18 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(167,46,240,0.22)_0%,rgba(141,34,221,0.14)_44%,rgba(201,82,236,0.06)_72%,transparent_90%)]"
      />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#c952ec]">
              Synoracle <span aria-hidden="true" className="text-[#F6DFB8]/80">·</span>{' '}
              <span className="text-[#e7e4f2]">Flagship POS Suite</span>
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#f2f1f3] sm:text-4xl">
              POS <span className="text-[#DDA7FF]">Software</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e7e4f2] sm:text-base">
              Download the latest Synoracle POS release for your device.
            </p>
          </div>
          {latestRelease && (
            <div className="font-mono-tabular text-xs font-semibold text-[#F6DFB8]">
              Latest Release · {latestRelease.version}
            </div>
          )}
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-[#DDD7F4] bg-white/95 text-[#120D2A] shadow-[0_24px_56px_-24px_rgba(124,58,237,0.32)]">
          {loading && !payload ? (
            <p role="status" className="px-5 py-8 text-sm text-[#463F6B] sm:px-6">
              Loading available downloads…
            </p>
          ) : errorMsg && !payload ? (
            <div
              role="alert"
              className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <p className="text-sm text-[#38315A]">{errorMsg}</p>
              <button
                type="button"
                onClick={() => void loadReleases(true)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#C5C9F5] bg-[#F5F3FF] px-4 py-2 text-xs font-semibold text-[#4F46E5] transition-colors hover:border-[#7C3AED] hover:bg-[#EDE9FE] cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : downloads.length === 0 ? (
            <p className="px-5 py-8 text-sm text-[#463F6B] sm:px-6">
              {errorMsg ?? 'No downloadable installer files are available right now.'}
            </p>
          ) : (
            <>
              {errorMsg && (
                <p
                  role="status"
                  className="border-b border-[#E4D7C5] bg-[#FBF7F0] px-5 py-3 text-xs font-medium text-[#8C6226] sm:px-6"
                >
                  {errorMsg} Showing the previously loaded downloads.
                </p>
              )}
              <ul className="divide-y divide-[#ECE8F9]">
                {downloads.map(({ release, asset }, idx) => {
                  const rowAccent =
                    idx === 0
                      ? {
                          badge: 'text-[#6D28D9]',
                          btn: 'syn-btn-primary border border-[#c952ec]/35 text-white',
                        }
                      : idx === 1
                        ? {
                            badge: 'text-[#4F46E5]',
                            btn: 'border border-[#A8A5E8] bg-gradient-to-r from-[#4F46E5] to-[#6663EA] text-white shadow-[0_8px_22px_-8px_rgba(79,70,229,0.45)] hover:brightness-105',
                          }
                        : {
                            badge: 'text-[#8C6226]',
                            btn: 'border border-[#DDD3FA] bg-[#F4F0FE] text-[#120D2A] hover:border-[#7C3AED] hover:bg-[#EAE5FC]',
                          };
                  return (
                    <li
                      key={asset.id}
                      className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#FAF9FE] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5">
                          <h2 className="font-display text-base font-bold text-[#120D2A] sm:text-lg">
                            {asset.editionName}
                          </h2>
                          <span className={`font-mono-tabular text-xs font-semibold ${rowAccent.badge}`}>
                            {asset.platform}
                          </span>
                        </div>
                        <p className="mt-1 break-all font-mono-tabular text-xs text-[#463F6B]">
                          {asset.name}
                        </p>
                        <p className="mt-2 text-xs text-[#5B5380]">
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
                        className={`inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all sm:w-auto ${rowAccent.btn}`}
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
