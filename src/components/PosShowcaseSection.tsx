import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Download,
  Monitor,
  Package,
  Receipt,
  Settings2,
  ShoppingCart,
  Smartphone,
} from 'lucide-react';
import { AppRoute } from '../hooks/useRouter';
import { fetchPosReleases, type PosRelease } from '../services/posReleasesService';
import { FallingCodeBackdrop } from './CodeIdentityReveal';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem } from './MotionPrimitives';
import { LivePosShowcase } from './showcase/LivePosShowcase';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';

interface PosShowcaseSectionProps {
  onNavigate: (path: AppRoute) => void;
  onInquirePos: () => void;
}

interface PosCapabilityCategory {
  id: 'sales' | 'inventory' | 'transactions' | 'reporting' | 'operations';
  title: string;
  shortLabel: string;
  summary: string;
  keyword: string;
  icon: typeof ShoppingCart;
  capabilities: string[];
  workspaceFocus: string;
  workspaceRows: Array<{ label: string; detail: string }>;
  cardVariant: 'pearl' | 'lavender' | 'platinum' | 'soft-violet' | 'champagne-lavender';
}

const POS_FALLING_TOKENS = ['01', '0x4F', 'POS', 'SYNC', 'SKU', 'Λ', 'API', 'INV', '0x7C', 'TXN'] as const;
const POS_FALLING_COLORS = ['#C952EC', '#A78BFA', '#8B5CF6', '#818CF8', '#94A3B8'] as const;
const POS_FALLING_ALPHA = [0.08, 0.13] as const;

const POS_CAPABILITIES: PosCapabilityCategory[] = [
  {
    id: 'sales',
    title: 'Sales Management',
    shortLabel: 'Sales',
    summary:
      'Barcode billing, split tenders, and streamlined counter checkouts built for fast day-to-day retail service.',
    keyword: 'Fast Counter Billing',
    icon: ShoppingCart,
    capabilities: [
      'Barcode-driven item lookup and cart billing',
      'Support for split tenders at the register',
      'Consistent pricing across storefront terminals',
    ],
    workspaceFocus: 'Counter Checkout Flow',
    workspaceRows: [
      { label: 'Scan & Bill', detail: 'Instant SKU barcode lookup & quantity controls' },
      { label: 'Tender Handling', detail: 'Cash, card, and split-payment reconciliation' },
      { label: 'Shift Handoff', detail: 'Organized register open and close summaries' },
    ],
    cardVariant: 'pearl',
  },
  {
    id: 'inventory',
    title: 'Inventory Management',
    shortLabel: 'Inventory',
    summary:
      'Automatic stock deduction on every sale, multi-warehouse transfers, reorder alerts, and batch tracking.',
    keyword: 'Live Stock Control',
    icon: Package,
    capabilities: [
      'Real-time stock updates synced with counter sales',
      'Multi-warehouse stock transfers and reorder alerts',
      'Serial, batch, and expiry tracking for products',
    ],
    workspaceFocus: 'Stock & Warehouse Sync',
    workspaceRows: [
      { label: 'Stock Deduction', detail: 'Every checkout adjusts branch inventory automatically' },
      { label: 'Branch Transfers', detail: 'Move inventory cleanly between store locations' },
      { label: 'Low-Stock Alerts', detail: 'Clear reorder thresholds before shelves run dry' },
    ],
    cardVariant: 'lavender',
  },
  {
    id: 'transactions',
    title: 'Transactions',
    shortLabel: 'Transactions',
    summary:
      'Offline-resilient billing with cloud reconciliation, tax-compliant digital receipts, and auditable transaction logs.',
    keyword: 'Offline-Resilient Sync',
    icon: Receipt,
    capabilities: [
      'Continue billing smoothly with cloud reconciliation',
      'Tax-ready digital and printed receipt structures',
      'Structured invoice and daily settlement history',
    ],
    workspaceFocus: 'Transaction & Receipt Ledger',
    workspaceRows: [
      { label: 'Receipt Generation', detail: 'Consistent tax-ready invoice formatting per sale' },
      { label: 'Cloud Reconciliation', detail: 'Counter records sync cleanly when connected' },
      { label: 'Audit Visibility', detail: 'Clear traceability across voids, returns, and sales' },
    ],
    cardVariant: 'platinum',
  },
  {
    id: 'reporting',
    title: 'Reporting',
    shortLabel: 'Reporting',
    summary:
      'Daily and monthly financial summaries, stock movement reports, and consolidated margin visibility.',
    keyword: 'Clear Margin Views',
    icon: BarChart3,
    capabilities: [
      'Daily and monthly sales and stock summaries',
      'Consolidated P&L and branch margin reporting',
      'Exportable CSV and ledger-ready records',
    ],
    workspaceFocus: 'Store & Branch Reporting',
    workspaceRows: [
      { label: 'Daily Closeout', detail: 'Sales totals grouped by tender and register' },
      { label: 'Stock Velocity', detail: 'Identify fast-moving items and slow inventory' },
      { label: 'Branch Margins', detail: 'Compare store performance from one overview' },
    ],
    cardVariant: 'soft-violet',
  },
  {
    id: 'operations',
    title: 'Business Operations',
    shortLabel: 'Operations',
    summary:
      'Role-based access for cashiers and store managers, multi-branch parity, and unified back-office control.',
    keyword: 'Multi-Branch Control',
    icon: Settings2,
    capabilities: [
      'Role-based permissions for cashiers, managers, and owners',
      'Dedicated desktop terminal, store manager, and owner apps',
      'Centralized configuration across single or multiple branches',
    ],
    workspaceFocus: 'Connected POS Ecosystem',
    workspaceRows: [
      { label: 'POS Desktop Terminal', detail: 'Windows counter client for front-line billing' },
      { label: 'POS Store Manager', detail: 'Windows management hub for stock and operations' },
      { label: 'POS Owner Companion', detail: 'Android companion for oversight on the go' },
    ],
    cardVariant: 'champagne-lavender',
  },
];

const VERIFIED_POS_EDITIONS = [
  {
    name: 'POS Desktop Terminal',
    platform: 'Windows (.exe)',
    role: 'Front-counter checkout & barcode billing',
    icon: Monitor,
  },
  {
    name: 'POS Store Manager',
    platform: 'Windows (.exe)',
    role: 'Inventory, stock transfers & branch control',
    icon: Settings2,
  },
  {
    name: 'POS Owner Companion',
    platform: 'Android (.apk)',
    role: 'Mobile oversight for store owners',
    icon: Smartphone,
  },
];

export function PosShowcaseSection({ onNavigate, onInquirePos }: PosShowcaseSectionProps) {
  const [activeId, setActiveId] = useState<PosCapabilityCategory['id']>('sales');
  const [latestRelease, setLatestRelease] = useState<PosRelease | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    let triggered = false;

    const loadLatest = () => {
      if (triggered) return;
      triggered = true;
      fetchPosReleases()
        .then((payload) => {
          if (active && payload.releases[0]) {
            setLatestRelease(payload.releases[0]);
          }
        })
        .catch(() => {
          // Keep static verified edition details cleanly if release API is unavailable
        });
    };

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      loadLatest();
      return () => {
        active = false;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadLatest();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(el);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  const activeCategory =
    POS_CAPABILITIES.find((item) => item.id === activeId) ?? POS_CAPABILITIES[0];
  const ActiveIcon = activeCategory.icon;

  return (
    <section
      ref={sectionRef}
      id="synoracle-pos"
      aria-label="Synoracle POS Flagship Product"
      className="relative overflow-x-clip border-b border-[#DDD8F0] bg-[#160543] bg-[linear-gradient(180deg,#090616_0px,#160543_230px,#240E5C_520px,#5E45A8_740px,#EAE5FA_960px,#F5F3FC_1120px,#E8E8F0_100%)] py-16 text-[#0D0821] lg:py-24"
    >
      {/* Subtle luminous orchid-violet canopy glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(167,46,240,0.22)_0%,rgba(141,34,221,0.14)_42%,rgba(201,82,236,0.06)_70%,transparent_90%)]"
      />

      {/* Reused Falling-Code Canvas Animation from About (orchid, violet, lavender & restrained platinum) */}
      <FallingCodeBackdrop
        tokens={POS_FALLING_TOKENS}
        colors={POS_FALLING_COLORS}
        alphaRange={POS_FALLING_ALPHA}
        fadeAfterIntro={false}
        desktopCount={22}
        mobileCount={10}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0 max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#c952ec] sm:text-sm">
              Flagship Product <span aria-hidden="true" className="text-[#F6DFB8]/80">·</span>{' '}
              <span className="text-[#e7e4f2]">Upcoming Launch</span>
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-tight text-[#f2f1f3] [text-wrap:balance]">
              Smarter Business Management{' '}
              <span className="text-[#DDA7FF]">Starts Here.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e7e4f2] sm:text-base">
              Discover Synoracle POS — a business management solution designed to simplify
              everyday operations.
            </p>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-3 lg:shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/download')}
              className="syn-btn-primary inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#c952ec]/35 px-4 py-2.5 text-center text-sm font-semibold text-white whitespace-normal min-[375px]:px-5 min-[375px]:whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>POS Downloads</span>
            </button>
            <button
              type="button"
              onClick={onInquirePos}
              className="inline-flex max-w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#c952ec]/40 bg-[#1B0C40]/75 px-4 py-2.5 text-center text-sm font-semibold text-[#f2f1f3] shadow-[inset_0_1px_0_0_rgba(232,232,240,0.14)] backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#c952ec]/80 hover:bg-[#2A1462]/90 hover:text-white whitespace-normal min-[375px]:px-5 min-[375px]:whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
            >
              <span>Request POS Access</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </RevealBlock>

        {/* Live Interactive Animated Product Launch Showcase */}
        <RevealBlock delay={0.04}>
          <LivePosShowcase />
        </RevealBlock>

        {/* Top Asymmetric Product Spotlight */}
        <RevealBlock delay={0.06} className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Luminous Brand Violet-Indigo Product Card with Subtle Warm Champagne Highlights */}
          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#A78BFA]/45 bg-gradient-to-br from-[#4F46E5] via-[#6D28D9] to-[#5B21B6] p-5 text-white shadow-[0_24px_56px_-22px_rgba(124,58,237,0.45)] sm:p-8 lg:col-span-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/20 pb-5">
                <div className="flex min-w-0 items-center gap-3 bg-transparent">
                  <SynoracleBrandLockup
                    size="compact"
                    animateLetters
                    accent="violet"
                    shadow
                  />
                </div>
                <span className="font-mono-tabular shrink-0 text-xs font-semibold text-[#F6DFB8]">
                  {latestRelease ? `Release ${latestRelease.version}` : 'POS Suite'}
                </span>
              </div>

              <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-white [text-wrap:balance]">
                Built for Real Retail Counters &amp; Store Teams
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-violet-50/90">
                Synoracle POS brings counter billing, inventory coordination, and store oversight
                together across dedicated desktop and mobile applications.
              </p>

              {/* Clean Hairline-Divided Verified Editions */}
              <div className="mt-6 divide-y divide-white/15 border-t border-b border-white/15">
                {VERIFIED_POS_EDITIONS.map((edition) => {
                  const EditionIcon = edition.icon;
                  return (
                    <div
                      key={edition.name}
                      className="flex items-start gap-3.5 py-3.5 transition-colors hover:bg-white/[0.04]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/12 text-[#F6DFB8]">
                        <EditionIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-display text-sm font-semibold text-white">
                            {edition.name}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[#F6DFB8]">
                            {edition.platform}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-violet-100/85">{edition.role}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 pt-1">
              <a
                href="/solutions"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/solutions');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6DFB8] transition-colors hover:text-white sm:text-sm"
              >
                <span>Inspect Full Software Modules</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="/pricing"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/pricing');
                }}
                className="text-xs font-medium text-violet-100/90 underline underline-offset-4 hover:text-white"
              >
                View Plans
              </a>
            </div>
          </div>

          {/* Bright Lavender-White Interactive POS Capability Panel */}
          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#DDD7F4] bg-white/95 p-5 shadow-[0_20px_48px_-26px_rgba(124,58,237,0.18)] sm:p-8 lg:col-span-7">
            <div className="min-w-0">
              <div
                role="tablist"
                aria-label="Synoracle POS capabilities"
                className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap"
              >
                {POS_CAPABILITIES.map((cat) => {
                  const selected = cat.id === activeCategory.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveId(cat.id)}
                      className={`min-h-[40px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                        selected
                          ? 'bg-[#6D28D9] text-white shadow-sm ring-1 ring-[#EAD0A2]/60'
                          : 'border border-[#E1DCF6] bg-[#F5F3FF] text-[#2F2557] hover:border-[#A78BFA] hover:bg-[#EDE9FE]'
                      }`}
                    >
                      {cat.title}
                    </button>
                  );
                })}
              </div>

              <div key={activeCategory.id} className="animate-fade-in mt-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE8F9] pb-5">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#D9CEFA] bg-[#F3EFFE] text-[#6D28D9]">
                      <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#6D28D9]">
                        {activeCategory.keyword}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-[#120D2A]">
                        {activeCategory.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#38315A] sm:text-base">
                  {activeCategory.summary}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {activeCategory.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5 text-sm text-[#1A1338]">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]"
                        aria-hidden="true"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>

                {/* Hairline-Divided Architectural Module Summary Grid */}
                <div className="mt-6 border-t border-[#E8E4F7] pt-5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="text-[#4F46E5]">{activeCategory.workspaceFocus}</span>
                    <span className="font-mono-tabular text-[#8C6226]">Synoracle POS</span>
                  </div>
                  <div className="mt-3 grid divide-y divide-[#EAE7F6] rounded-xl bg-[#F7F5FD] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {activeCategory.workspaceRows.map((row) => (
                      <div key={row.label} className="p-3.5">
                        <div className="font-display text-xs font-bold text-[#120D2A]">
                          {row.label}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#463F6B]">
                          {row.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECE8F9] pt-5">
              <span className="text-xs text-[#4C4470]">
                Desktop Terminal · Store Manager · Owner Companion
              </span>
              <button
                type="button"
                onClick={onInquirePos}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#4F46E5] cursor-pointer sm:text-sm"
              >
                <span>Inquire About Synoracle POS</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </RevealBlock>

        {/* Bottom 5 Verified Capability Cards — Soft Lavender, Refined Violet & Platinum with Subtle Champagne Highlight */}
        <ScrollStaggerGroup className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {POS_CAPABILITIES.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = item.id === activeCategory.id;
            const spanClass = idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3';

            const baseSurface =
              item.cardVariant === 'lavender'
                ? 'bg-[#F4F0FE]/95 border-[#DDD3FA] hover:border-[#8B5CF6]'
                : item.cardVariant === 'platinum'
                  ? 'bg-[#EEEEF6]/95 border-[#D6D3E7] hover:border-[#7C3AED]'
                  : item.cardVariant === 'soft-violet'
                    ? 'bg-gradient-to-br from-[#F2ECFE] to-[#EAE5FC] border-[#D5C9FA] hover:border-[#7C3AED]'
                    : item.cardVariant === 'champagne-lavender'
                      ? 'bg-gradient-to-br from-[#FBF7F0] via-[#F5F1FA] to-[#ECEAF5] border-[#E4D7C5] hover:border-[#7C3AED]'
                      : 'bg-white/95 border-[#E0DBF5] hover:border-[#7C3AED]';

            const surfaceClass = isSelected
              ? `${baseSurface} border-[#7C3AED] ring-1 ring-[#E6C792]/80 shadow-[0_18px_40px_-22px_rgba(124,58,237,0.34)]`
              : `${baseSurface} shadow-[0_12px_28px_-22px_rgba(79,70,229,0.2)]`;

            const keywordClass = isSelected ? 'text-[#8C6226]' : 'text-[#6D28D9]';
            const iconBoxClass = isSelected
              ? 'bg-[#FBF4E6] text-[#8C6226] border-[#E6C792]'
              : 'bg-white/90 text-[#6D28D9] border-[#DCD3FA]';

            return (
              <ScrollStaggerItem key={item.id} className={`${spanClass} min-w-0`}>
                <button
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`group flex h-full w-full min-w-0 flex-col justify-between rounded-2xl border p-5 text-left text-[#120D2A] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${surfaceClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-xs font-semibold ${keywordClass}`}>
                        {item.keyword}
                      </span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${iconBoxClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#120D2A]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3A335C]">
                      {item.summary}
                    </p>
                  </div>
                </button>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStaggerGroup>
      </div>
    </section>
  );
}
