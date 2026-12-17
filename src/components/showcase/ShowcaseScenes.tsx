import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  MessageSquare,
  Monitor,
  Package,
  Palette,
  Plus,
  Printer,
  RefreshCw,
  ScanBarcode,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Wifi,
  Wrench,
} from 'lucide-react';
import { SynoracleBrandLockup } from '../SynoracleBrandLockup';
import {
  APPEARANCE_PRESETS,
  BRANCH_NODES,
  REPORT_CHART_POINTS,
  REPAIR_TICKETS,
  RETAIL_SHOP_PRODUCTS,
  STOCKROOM_ITEMS,
  SUPERMARKET_BASKET,
  UTILITY_STORE_PRODUCTS,
  UTILITY_WEIGHT_CHIPS,
  type ShowcaseSceneId,
} from './showcaseData';

interface ShowcaseSceneCanvasProps {
  sceneId: ShowcaseSceneId;
  step: number;
  reducedMotion: boolean;
}

function AnimatedCursor({
  xPercent,
  yPercent,
  active,
  pressed,
}: {
  xPercent: number;
  yPercent: number;
  active: boolean;
  pressed?: boolean;
}) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-30 hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:block"
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        transform: `translate(-18%, -14%) scale(${pressed ? 0.88 : 1})`,
      }}
    >
      {pressed && (
        <span className="absolute -inset-2 rounded-full border border-[#DDA7FF]/80 bg-[#7C3AED]/25 animate-ping" />
      )}
      <svg
        width="20"
        height="22"
        viewBox="0 0 20 22"
        fill="none"
        className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
      >
        <path
          d="M2.5 1.8L17.2 10.6L10.3 12.1L7.1 18.8L2.5 1.8Z"
          fill="#FFFFFF"
          stroke="#4F46E5"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function PosManagerSidebar({
  activeItem,
  accentHex = '#00C896',
  compact = false,
}: {
  activeItem: 'Dashboard' | 'Reports' | 'Stockroom' | 'Terminals';
  accentHex?: string;
  compact?: boolean;
}) {
  const ops = [
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'Reports', icon: FileSpreadsheet },
    { name: 'Stockroom', icon: Package },
    { name: 'Repair Jobs', icon: Settings2 },
  ] as const;

  const workspace = [
    { name: 'FBR Integration', icon: ShieldCheck },
    { name: 'Terminals', icon: Monitor },
  ] as const;

  return (
    <aside
      className={`hidden shrink-0 flex-col justify-between border-r border-white/10 bg-[#080B12] ${
        compact ? 'md:flex md:w-36 lg:w-44' : 'md:flex md:w-44 lg:w-52'
      }`}
    >
      <div className="p-3">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-[10px] font-bold text-white">
            AC
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[11px] font-bold text-white">Acra</div>
            <div className="truncate text-[9px] text-slate-400">POS Suite</div>
          </div>
        </div>

        <p className="mt-3 px-2 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
          Operations
        </p>
        <nav className="mt-1.5 space-y-1">
          {ops.map((item) => {
            const Icon = item.icon;
            const isActive = item.name === activeItem;
            return (
              <div
                key={item.name}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-300 ${
                  isActive ? 'text-white shadow-sm' : 'text-slate-400'
                }`}
                style={
                  isActive
                    ? { backgroundColor: accentHex, color: '#050811', fontWeight: 700 }
                    : undefined
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.name}</span>
              </div>
            );
          })}
        </nav>

        <p className="mt-3.5 px-2 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>
        <div className="mt-1.5 space-y-1">
          {workspace.map((item) => {
            const Icon = item.icon;
            const isActive = item.name === activeItem;
            return (
              <div
                key={item.name}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-300 ${
                  isActive ? 'font-bold text-[#050811]' : 'text-slate-400'
                }`}
                style={isActive ? { backgroundColor: accentHex } : undefined}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/10 px-3 py-2.5 text-[10px] text-slate-400">
        <div className="flex items-center justify-between">
          <span>Gold · Active</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#00C896]" />
        </div>
      </div>
    </aside>
  );
}

/**
 * 00 — OPENER SLATE (Showcases Adaptive Multi-Preset Engine right from frame 1)
 */
function IntroSlate({ step }: { step: number }) {
  const presets = [
    { label: 'Utility Stores', color: '#00C896' },
    { label: 'Repair Jobs', color: '#3B82F6' },
    { label: 'Supermarkets & Marts', color: '#C952EC' },
    { label: 'Retail Shops', color: '#F6DFB8' },
  ];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_38%,rgba(124,58,237,0.34)_0%,rgba(22,5,67,0.58)_45%,rgba(8,7,17,0.98)_100%)] px-5 py-5 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(167,139,250,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(167,139,250,0.06)_1px,transparent_1px)] bg-[size:44px_44px] opacity-40"
      />
      <div
        className="relative z-10 flex flex-col items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          opacity: step >= 0 ? 1 : 0,
          transform: step >= 0 ? 'translate3d(0,0,0) scale(1)' : 'translate3d(0,14px,0) scale(0.97)',
        }}
      >
        <SynoracleBrandLockup size="showcase" animateLetters accent="violet" shadow />
        <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#F6DFB8]">
          One Engine · Multiple Business Presets
        </p>
        <h3 className="mt-2 max-w-xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.35rem] lg:leading-[1.1]">
          Tailored to Every{' '}
          <span className="bg-gradient-to-r from-[#DDA7FF] via-[#A78BFA] to-[#00C896] bg-clip-text text-transparent">
            Store &amp; Workflow.
          </span>
        </h3>

        <div className="mt-4 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
          {presets.map((p) => (
            <div
              key={p.label}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-left backdrop-blur-sm"
            >
              <div className="h-1 w-7 rounded-full" style={{ backgroundColor: p.color }} />
              <div className="mt-1.5 text-[11px] font-semibold text-white">{p.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 09 — CLOSER SLATE
 */
function OutroSlate({ step }: { step: number }) {
  const editions = [
    { name: 'POS Desktop Terminal', platform: 'Windows (.exe)', icon: Monitor },
    { name: 'POS Store Manager', platform: 'Windows (.exe)', icon: Settings2 },
    { name: 'POS Owner Companion', platform: 'Android (.apk)', icon: Smartphone },
  ];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,rgba(79,70,229,0.34)_0%,rgba(22,5,67,0.62)_50%,rgba(8,7,17,0.98)_100%)] px-5 py-5 text-center">
      <div
        className="relative z-10 flex w-full max-w-2xl flex-col items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ opacity: step >= 0 ? 1 : 0, transform: 'translate3d(0,0,0)' }}
      >
        <SynoracleBrandLockup size="compact" accent="emerald" shadow />
        <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Built for Utility Stores, Workshops, Marts &amp; Retail.
        </h3>
        <p className="mt-1.5 max-w-xl text-xs text-[#E7E4F2]/85 sm:text-sm">
          Switch operational presets, monitor stockroom batches, and stay synchronized across desktop
          and mobile.
        </p>

        <div className="mt-4 grid w-full gap-2.5 sm:grid-cols-3">
          {editions.map((ed) => {
            const Icon = ed.icon;
            return (
              <div
                key={ed.name}
                className="rounded-2xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-left backdrop-blur-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon className="h-4 w-4 text-[#DDA7FF]" aria-hidden="true" />
                  <span className="font-mono-tabular text-[10px] font-semibold text-[#F6DFB8]">
                    {ed.platform}
                  </span>
                </div>
                <div className="mt-1.5 font-display text-xs font-bold text-white sm:text-sm">
                  {ed.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * PRESET 01 — UTILITY STORES
 * Authentic Doc1 elements: 1 kg / 5 kg / 10 kg / 12 kg / 15 kg quick-weight chips, FBR-ready receipt, Stockroom batch expiry
 * Visual Identity: Deep Obsidian-Emerald (#071316) with #00C896 Emerald & Warm Amber #F6DFB8
 */
function UtilityStorePresetScene({ step }: { step: number }) {
  const activeWeight = step >= 1 ? '5 kg' : '1 kg';
  const riceAdded = step >= 1;
  const oilAdded = step >= 2;
  const tenderSelected = step >= 3;
  const printed = step >= 4;

  const billItems = [
    ...(riceAdded ? [{ name: 'Basmati Rice Bag (5 kg)', qty: 1, price: 1650 }] : []),
    ...(oilAdded ? [{ name: 'Cooking Oil Tin (5L)', qty: 1, price: 2840 }] : []),
  ];
  const total = billItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cashPaid = tenderSelected ? 5000 : 0;
  const change = tenderSelected ? Math.max(0, cashPaid - total) : 0;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#061215] text-slate-100">
      <AnimatedCursor
        xPercent={step === 0 ? 55 : step === 1 ? 56 : step === 2 ? 82 : step === 3 ? 31 : 19}
        yPercent={step === 0 ? 31 : step === 1 ? 47 : step === 2 ? 47 : step === 3 ? 74 : 89}
        active={!printed}
        pressed={step >= 1}
      />

      {/* Preset Identity Top Strip */}
      <div className="flex items-center justify-between border-b border-[#00C896]/25 bg-[#091A1E] px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#00C896]/20 text-[#00C896]">
            <Store className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-white">Al-Madina Utility Store</span>
          <span className="hidden rounded border border-[#00C896]/35 bg-[#00C896]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#00C896] sm:inline">
            Preset · Utility Stores
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="hidden font-medium text-[#F6DFB8] sm:inline">FBR Invoice Ready</span>
          <span className="font-mono-tabular text-[#00C896]">Counter #01 · Live</span>
        </div>
      </div>

      {/* Main Layout: Left Bulk Counter Bill + Right Weight-Chip Grocery Catalog */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
        {/* Left Current Bill */}
        <div className="flex flex-col justify-between border-b border-white/10 bg-[#081519] p-2.5 md:col-span-5 md:border-r md:border-b-0">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <ShoppingBag className="h-3.5 w-3.5 text-[#00C896]" aria-hidden="true" />
                <span>Current Bill</span>
              </div>
              <span className="font-mono-tabular text-[10px] text-slate-400">
                {billItems.length} items
              </span>
            </div>

            <div className="mt-1.5 min-h-[68px] space-y-1 sm:min-h-[82px]">
              {billItems.length === 0 ? (
                <div className="flex h-[68px] items-center justify-center rounded-lg border border-dashed border-white/12 bg-white/[0.02] px-3 text-center text-[11px] text-slate-400 sm:h-[82px]">
                  Select weight bag or scan utility SKU [F1]
                </div>
              ) : (
                billItems.map((line) => (
                  <div
                    key={line.name}
                    className="animate-fade-slide-up flex items-center justify-between rounded-lg border border-[#00C896]/25 bg-[#0D2126] px-2 py-1.5 text-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">{line.name}</div>
                      <div className="font-mono-tabular text-[9px] text-slate-400">
                        Qty {line.qty} · Bulk Bag
                      </div>
                    </div>
                    <span className="font-mono-tabular shrink-0 font-bold text-[#F6DFB8]">
                      Rs. {line.price.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-1.5 border-t border-white/10 pt-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold text-white">Total</span>
              <span className="font-mono-tabular text-base font-bold text-white">
                Rs. {total.toLocaleString()}.00
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10px] font-semibold">
              {(['Cash', 'Bank', 'Split'] as const).map((m) => (
                <div
                  key={m}
                  className={`rounded py-1 text-center ${
                    m === 'Cash'
                      ? 'bg-[#00C896] text-[#041014]'
                      : 'border border-white/10 bg-[#0D1E22] text-slate-400'
                  }`}
                >
                  {m}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-4 gap-1 text-[10px] font-mono-tabular">
              {(['Exact', '500', '1,000', '5,000'] as const).map((amt) => (
                <div
                  key={amt}
                  className={`rounded border py-1 text-center font-semibold transition-all duration-300 ${
                    tenderSelected && amt === '5,000'
                      ? 'border-[#F6DFB8] bg-[#F6DFB8] text-[#071316]'
                      : 'border-white/10 bg-[#0D1E22] text-slate-300'
                  }`}
                >
                  {amt}
                </div>
              ))}
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[10px]">
              <span className="font-mono-tabular text-slate-400">
                Cash: Rs. {cashPaid.toLocaleString()}
              </span>
              <span className="font-mono-tabular font-bold text-[#00C896]">
                CHANGE Rs. {change.toLocaleString()}.00
              </span>
            </div>

            <div
              className={`mt-1.5 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all duration-300 ${
                printed
                  ? 'bg-[#00C896] text-[#041014]'
                  : tenderSelected
                    ? 'bg-[#0EA5E9] text-white'
                    : 'border border-white/10 bg-[#0E1E22] text-slate-400'
              }`}
            >
              {printed ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Receipt Printed · Batch Stock Deducted</span>
                </>
              ) : (
                <>
                  <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Generate &amp; Print Bill [F2]</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Weight-Tier Staple Catalog + Expiry Batch Control */}
        <div className="flex flex-col justify-between bg-[#061114] p-2.5 md:col-span-7">
          <div>
            {/* Search Bar */}
            <div className="flex items-center justify-between rounded-lg border border-white/12 bg-[#0B1B20] px-2.5 py-1.5 text-[11px]">
              <div className="flex items-center gap-2 text-slate-300">
                <Search className="h-3.5 w-3.5 text-[#00C896]" aria-hidden="true" />
                <span>Search staples, dry goods, or scan barcode</span>
              </div>
              <span className="font-mono-tabular rounded border border-white/15 px-1.5 py-0.5 text-[9px] text-slate-400">
                F1
              </span>
            </div>

            {/* Verified Quick Weight Chips from Doc1 Page 3 */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Weight:
              </span>
              {UTILITY_WEIGHT_CHIPS.map((w) => {
                const selected = w === activeWeight;
                return (
                  <span
                    key={w}
                    className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold transition-all duration-300 ${
                      selected
                        ? 'border-[#00C896] bg-[#00C896]/20 text-[#00C896]'
                        : 'border-white/10 bg-[#0B1A1F] text-slate-300'
                    }`}
                  >
                    {w}
                  </span>
                );
              })}
            </div>

            {/* Staple Goods Grid */}
            <div className="mt-2 grid grid-cols-2 gap-2">
              {UTILITY_STORE_PRODUCTS.map((item) => {
                const isSelected =
                  (riceAdded && item.id === 'u1') || (oilAdded && item.id === 'u2');
                const remaining =
                  item.id === 'u1' && riceAdded
                    ? item.stock - 1
                    : item.id === 'u2' && oilAdded
                      ? item.stock - 1
                      : item.stock;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 transition-all duration-300 ${
                      isSelected
                        ? 'border-[#00C896] bg-[#0C2428] shadow-[0_0_20px_rgba(0,200,150,0.22)]'
                        : 'border-white/10 bg-[#0B1A1F]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-white">{item.name}</span>
                      <span className="font-mono-tabular shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[9px] text-[#F6DFB8]">
                        {item.weight}
                      </span>
                    </div>
                    <div className="mt-1 text-[9px] font-mono-tabular text-slate-400">
                      {item.batch}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-mono-tabular text-xs font-bold text-[#00C896]">
                        Rs. {item.price.toLocaleString()}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-slate-400">
                        {remaining} bags left
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#00C896]/30 bg-[#0A2024] px-3 py-2 text-[10px] text-slate-200">
            <span>Stockroom Batch Monitoring · Expired items auto-excluded</span>
            <span className="font-mono-tabular font-bold text-[#00C896]">0 Expired</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PRESET 02 — REPAIR JOBS (Modeled faithfully after Doc1 Page 4 & Page 1)
 * Completely distinct Ticket Workflow + Live "Collect pickup payment" Modal + Parts & Stock
 * Visual Identity: Deep Midnight Cobalt (#080D1B) with #3B82F6 Sapphire & #A78BFA Violet
 */
function RepairJobsPresetScene({ step }: { step: number }) {
  const readyForPickup = step >= 1;
  const modalOpen = step >= 2;
  const paymentDone = step >= 4;

  const jobStatus = paymentDone
    ? 'Completed'
    : readyForPickup
      ? 'Ready for pickup'
      : 'Received';

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#070C1A] text-slate-100">
      <AnimatedCursor
        xPercent={step === 0 ? 38 : step === 1 ? 47 : step === 2 ? 72 : 84}
        yPercent={step === 0 ? 34 : step === 1 ? 34 : step === 2 ? 72 : 86}
        active={!paymentDone}
        pressed={step >= 1}
      />

      {/* Header matching Doc1 Page 4 ("Repair jobs · Acra · latest 100 jobs") */}
      <div className="flex items-center justify-between border-b border-[#3B82F6]/25 bg-[#0A1124] px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#3B82F6]/20 text-[#60A5FA]">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-white">Acra · Repair Jobs</span>
          <span className="hidden rounded border border-[#3B82F6]/35 bg-[#3B82F6]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#93C5FD] sm:inline">
            Preset · Repair Workshop
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="rounded-md bg-[#3B82F6] px-2 py-0.5 font-semibold text-white">
            <Plus className="mr-0.5 inline h-3 w-3" aria-hidden="true" /> New repair job
          </span>
        </div>
      </div>

      {/* Main Layout: Left Active Job Pipeline + Right Pickup Settlement Modal */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 sm:p-3 md:grid-cols-12">
        {/* Left: Repair Job Tickets */}
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold">
              <span className="rounded-md bg-[#3B82F6] px-2.5 py-1 text-white">
                Active ({paymentDone ? 1 : 2})
              </span>
              <span className="rounded-md border border-white/10 bg-[#0E162B] px-2.5 py-1 text-slate-400">
                Completed ({paymentDone ? 7 : 6})
              </span>
              <span className="ml-auto font-mono-tabular text-slate-400">Parts &amp; Stock Synced</span>
            </div>

            <div className="mt-2 space-y-1.5">
              {REPAIR_TICKETS.map((ticket, idx) => {
                const isPrimary = idx === 0;
                return (
                  <div
                    key={ticket.jobId}
                    className={`rounded-xl border p-2.5 transition-all duration-300 ${
                      isPrimary
                        ? 'border-[#3B82F6]/65 bg-[#0D1730] shadow-[0_0_24px_rgba(59,130,246,0.16)]'
                        : 'border-white/10 bg-[#0A1224] opacity-80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-bold text-white">
                            {ticket.jobId}
                          </span>
                          <span className="font-display text-xs font-bold text-[#93C5FD]">
                            {ticket.device}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono-tabular text-[10px] text-slate-400">
                          {ticket.customer} · {ticket.phone}
                        </div>
                      </div>

                      {/* Interactive Status Badge */}
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-all duration-300 ${
                          isPrimary && paymentDone
                            ? 'border-[#00C896]/50 bg-[#00C896]/20 text-[#00C896]'
                            : isPrimary && readyForPickup
                              ? 'border-[#F6DFB8]/55 bg-[#F6DFB8]/15 text-[#F6DFB8]'
                              : 'border-white/15 bg-[#111C38] text-slate-300'
                        }`}
                      >
                        {isPrimary ? jobStatus : 'In workbench'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-1.5 text-[10px]">
                      <span className="font-semibold text-white">{ticket.service}</span>
                      <span className="font-mono-tabular text-slate-400">
                        Estimate Rs. {ticket.estimate.toFixed(2)} · Advance Rs.{' '}
                        {ticket.advance.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-1 text-[10px] text-[#A78BFA]">{ticket.partUsed}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-1.5 rounded-lg border border-white/10 bg-[#0A1226] px-2.5 py-1.5 text-[10px] text-slate-300">
            Parts consumed automatically deduct from <strong className="text-white">Parts &amp; Stock</strong> upon settlement.
          </div>
        </div>

        {/* Right: Authentic "Collect pickup payment" Modal Panel (from Doc1 Page 4) */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-2.5 sm:p-3 transition-all duration-500 md:col-span-5 ${
            modalOpen
              ? 'border-[#3B82F6]/65 bg-[#0F1830] shadow-[0_20px_50px_rgba(30,64,175,0.35)] opacity-100'
              : 'border-white/10 bg-[#0B1224]/70 opacity-60'
          }`}
        >
          <div>
            <div className="border-b border-white/10 pb-1.5">
              <div className="font-display text-sm font-bold text-white">
                Collect pickup payment
              </div>
              <div className="font-mono-tabular text-[10px] text-[#93C5FD]">
                Job #11 · Samsung · Usman
              </div>
            </div>

            <div className="mt-2 space-y-1 text-[10.5px]">
              <div className="flex justify-between text-slate-300">
                <span>Final repair price</span>
                <span className="font-mono-tabular font-semibold text-white">Rs. 5,000.00</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Advance already paid</span>
                <span className="font-mono-tabular">-Rs. 0.00</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Remaining balance</span>
                <span className="font-mono-tabular">Rs. 5,000.00</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Tax on remaining (0%)</span>
                <span className="font-mono-tabular">Rs. 0.00</span>
              </div>

              <div className="flex justify-between border-t border-white/10 pt-1.5 text-xs font-bold text-white">
                <span>Amount due</span>
                <span className="font-mono-tabular text-[#F6DFB8]">Rs. 5,000.00</span>
              </div>

              <div className="pt-0.5">
                <div className="text-[10px] text-slate-400">Cash received</div>
                <div className="mt-0.5 rounded-lg border border-[#3B82F6]/45 bg-[#080E1E] px-2.5 py-1 font-mono-tabular text-xs font-bold text-white">
                  {step >= 3 ? '5000.00' : '0.00'}
                </div>
              </div>

              <div className="flex justify-between pt-0.5 text-[10.5px]">
                <span className="text-slate-400">Change due</span>
                <span className="font-mono-tabular font-bold text-[#00C896]">Rs. 0.00</span>
              </div>
            </div>
          </div>

          <div
            className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all duration-300 ${
              paymentDone
                ? 'bg-[#00C896] text-[#050811]'
                : step >= 3
                  ? 'bg-[#3B82F6] text-white'
                  : 'border border-white/12 bg-[#131F3D] text-slate-400'
            }`}
          >
            {paymentDone ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paid · Repair Receipt Printed</span>
              </>
            ) : (
              <span>Pay &amp; print receipt</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PRESET 03 — SUPERMARKETS & MARTS
 * Express Barcode Scanning Lane + Live Multi-Item Basket Table + Split Tender (Cash + Bank) + Multi-Branch/Expired Batch Shield
 * Visual Identity: Deep Graphite Orchid (#0B091A) with #C952EC Orchid & #4F46E5 Indigo
 */
function SupermarketPresetScene({ step }: { step: number }) {
  const visibleRows = step === 0 ? 1 : step === 1 ? 2 : 3;
  const splitSelected = step >= 2;
  const laneSettled = step >= 4;
  const scannedItems = SUPERMARKET_BASKET.slice(0, visibleRows);
  const grandTotal = scannedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0B091A] text-slate-100">
      <AnimatedCursor
        xPercent={step === 0 ? 40 : step === 1 ? 45 : step === 2 ? 84 : 80}
        yPercent={step === 0 ? 22 : step === 1 ? 48 : step === 2 ? 46 : 86}
        active={!laneSettled}
        pressed={step >= 1}
      />

      {/* Top Register & Gold Unlimited Terminals Strip */}
      <div className="flex items-center justify-between border-b border-[#C952EC]/25 bg-[#120D28] px-3.5 py-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#C952EC]/20 text-[#DDA7FF]">
            <ScanBarcode className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-white">Metro Mart · Lane #04</span>
          <span className="hidden rounded border border-[#C952EC]/35 bg-[#C952EC]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#DDA7FF] sm:inline">
            Preset · Supermarkets &amp; Marts
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="hidden text-slate-300 sm:inline">Offline Queue Ready</span>
          <span className="font-mono-tabular font-semibold text-[#00C896]">Gold · Multi-Lane</span>
        </div>
      </div>

      {/* Distinct 2-Column Express Basket + Split Settlement Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 sm:p-3 md:grid-cols-12">
        {/* Left: Live High-Speed Barcode Scanner & Basket Table */}
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            {/* Active Barcode Input */}
            <div className="flex items-center justify-between rounded-xl border border-[#C952EC]/45 bg-[#151030] px-2.5 py-1.5 text-[11px]">
              <div className="flex items-center gap-2">
                <ScanBarcode className="h-4 w-4 text-[#DDA7FF]" aria-hidden="true" />
                <span className="font-mono-tabular text-white">
                  {step === 0
                    ? '896100420192 · Fresh Milk 1L Pack'
                    : step === 1
                      ? '896100780441 · Olive Oil Virgin 1L'
                      : '896100991205 · Farm Eggs Tray (30s)'}
                </span>
              </div>
              <span className="font-mono-tabular text-[9px] text-[#00C896]">[F1] Auto-Scan</span>
            </div>

            {/* Express Basket Table */}
            <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#100D24]">
              <div className="grid grid-cols-12 border-b border-white/10 bg-[#171234] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                <span className="col-span-5">Scanned Item</span>
                <span className="col-span-3">Aisle</span>
                <span className="col-span-1 text-right">Qty</span>
                <span className="col-span-3 text-right">Line Total</span>
              </div>
              <div className="divide-y divide-white/8 text-[11px]">
                {scannedItems.map((item) => (
                  <div
                    key={item.sku}
                    className="animate-fade-slide-up grid grid-cols-12 items-center px-2.5 py-1.5"
                  >
                    <div className="col-span-5 min-w-0">
                      <div className="truncate font-semibold text-white">{item.name}</div>
                      <div className="font-mono-tabular text-[9px] text-slate-400">{item.sku}</div>
                    </div>
                    <span className="col-span-3 text-[10px] text-[#DDA7FF]">{item.aisle}</span>
                    <span className="font-mono-tabular col-span-1 text-right text-slate-200">
                      ×{item.qty}
                    </span>
                    <span className="font-mono-tabular col-span-3 text-right font-bold text-[#F6DFB8]">
                      Rs. {(item.price * item.qty).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Warehouse & Expired Batch Shield Banner */}
          <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded-xl border border-white/10 bg-[#110E27] p-2">
              <div className="text-slate-400">Multi-Warehouse Transfer</div>
              <div className="mt-0.5 font-semibold text-white">
                Backroom Stockroom -&gt; Aisle Shelf
              </div>
            </div>
            <div className="rounded-xl border border-[#00C896]/30 bg-[#0A1D1B] p-2">
              <div className="text-slate-300">Expiry Check</div>
              <div className="font-mono-tabular mt-0.5 font-bold text-[#00C896]">
                Expired batches auto-excluded
              </div>
            </div>
          </div>
        </div>

        {/* Right: Split Tender Checkout + Branch Sync Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#C952EC]/30 bg-[#130E2B] p-2.5 sm:p-3 md:col-span-5">
          <div>
            <div className="flex items-baseline justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-semibold text-slate-300">Basket Total</span>
              <span className="font-mono-tabular text-lg font-bold text-white">
                Rs. {grandTotal.toLocaleString()}.00
              </span>
            </div>

            <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Payment Method
            </div>
            <div className="mt-1 grid grid-cols-3 gap-1 text-[10px] font-semibold">
              {(['Cash', 'Bank', 'Split'] as const).map((method) => {
                const active = splitSelected ? method === 'Split' : method === 'Cash';
                return (
                  <div
                    key={method}
                    className={`rounded-md py-1 text-center transition-all duration-300 ${
                      active
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#C952EC] text-white'
                        : 'border border-white/10 bg-[#0D0A1E] text-slate-400'
                    }`}
                  >
                    {method}
                  </div>
                );
              })}
            </div>

            {splitSelected && (
              <div className="animate-fade-slide-up mt-2 space-y-1 rounded-xl border border-[#DDA7FF]/30 bg-[#0D0A1E] p-2 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-300">Cash Tender</span>
                  <span className="font-mono-tabular font-bold text-white">Rs. 2,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Bank / Card Portion</span>
                  <span className="font-mono-tabular font-bold text-[#00C896]">
                    Rs. {Math.max(0, grandTotal - 2000).toLocaleString()}.00
                  </span>
                </div>
              </div>
            )}
          </div>

          <div
            className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all duration-300 ${
              laneSettled
                ? 'bg-[#00C896] text-[#050811]'
                : 'bg-gradient-to-r from-[#4F46E5] to-[#C952EC] text-white'
            }`}
          >
            {laneSettled ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Split Settlement Complete · Stock Synced</span>
              </>
            ) : (
              <>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Complete Split Bill [F2]</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PRESET 04 — RETAIL SHOPS
 * Grounded in Doc1 Page 3 Shopkeeper POS · Live ("protector Rs. 200.00 26 left", phone 0300...) + Velvet Ledger + Daily Sales & WhatsApp Outreach
 * Visual Identity: Velvet Ledger Plum-Charcoal (#150D22) with #F6DFB8 Warm Champagne & #9333EA Violet
 */
function RetailShopPresetScene({ step }: { step: number }) {
  const protectorAdded = step >= 1;
  const adapterAdded = step >= 2;
  const customerEntered = step >= 2;
  const settled = step >= 4;

  const billTotal = (protectorAdded ? 400 : 0) + (adapterAdded ? 1450 : 0);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#150D22] text-slate-100">
      <AnimatedCursor
        xPercent={step === 0 ? 22 : step === 1 ? 45 : step === 2 ? 78 : 82}
        yPercent={step === 0 ? 40 : step === 1 ? 40 : step === 2 ? 56 : 84}
        active={!settled}
        pressed={step >= 1}
      />

      {/* Top Velvet Ledger Shopkeeper Header */}
      <div className="flex items-center justify-between border-b border-[#F6DFB8]/20 bg-[#1D122E] px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#F6DFB8]/15 text-[#F6DFB8]">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-white">Shopkeeper POS · Retail</span>
          <span className="hidden rounded border border-[#F6DFB8]/35 bg-[#F6DFB8]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#F6DFB8] sm:inline">
            Preset · Retail Shops
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-[10px]">
          <span className="hidden text-[#DDA7FF] sm:inline">Velvet Ledger Style</span>
          <span className="font-mono-tabular text-[#00C896]">Live Catalog</span>
        </div>
      </div>

      {/* Main Split: Left Product Tiles + Right Counter Receipt & Store Performance */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 sm:p-3 md:grid-cols-12">
        {/* Left: Storefront Catalog Cards */}
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <div className="flex items-center justify-between text-[10px] text-slate-300">
              <span>Storefront Catalog · 4 Active SKUs</span>
              <span className="font-mono-tabular text-[#F6DFB8]">Low-stock alerts active</span>
            </div>

            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {RETAIL_SHOP_PRODUCTS.map((p) => {
                const selected =
                  (protectorAdded && p.id === 'r1') || (adapterAdded && p.id === 'r3');
                const stock =
                  p.id === 'r1' && protectorAdded
                    ? p.stock - 2
                    : p.id === 'r3' && adapterAdded
                      ? p.stock - 1
                      : p.stock;
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-2 transition-all duration-300 ${
                      selected
                        ? 'border-[#F6DFB8] bg-[#24163A] shadow-[0_0_20px_rgba(246,223,184,0.16)]'
                        : 'border-white/10 bg-[#1B112D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-white">{p.name}</span>
                      <span className="text-[9px] text-[#DDA7FF]">{p.category}</span>
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between">
                      <span className="font-mono-tabular text-xs font-bold text-[#F6DFB8]">
                        Rs. {p.price.toFixed(2)}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-slate-400">
                        {stock} left
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* WhatsApp Marketing + Daily Report Tie-In (from Gold & Doc1 Manager Sidebar) */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#1A102B] px-2.5 py-1.5 text-[10px]">
            <div className="flex items-center gap-2 text-slate-200">
              <MessageSquare className="h-3.5 w-3.5 text-[#00C896]" aria-hidden="true" />
              <span>WhatsApp Marketing Tool · Customer bill phone captured</span>
            </div>
            <span className="font-mono-tabular text-[#F6DFB8]">Gold Plan Ready</span>
          </div>
        </div>

        {/* Right: Quick Bill + Customer Capture + Top Selling Live Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#F6DFB8]/25 bg-[#1B112C] p-2.5 sm:p-3 md:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-xs font-bold text-white">
              <span>Counter Sale</span>
              <span className="font-mono-tabular text-[#F6DFB8]">
                Rs. {billTotal.toLocaleString()}.00
              </span>
            </div>

            <div className="mt-1.5 space-y-1 text-[10px]">
              <div className="flex justify-between rounded-lg border border-white/10 bg-[#130B20] px-2.5 py-1.5">
                <span className="text-slate-400">Customer</span>
                <span className="font-semibold text-white">
                  {customerEntered ? 'Sana · 0300-4918220' : 'Optional customer'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg border border-white/10 bg-[#130B20] px-2.5 py-1.5">
                <span className="text-slate-400">Tender</span>
                <span className="font-semibold text-[#DDA7FF]">
                  {step >= 3 ? 'Bank · Exact Match' : 'Select Cash / Bank'}
                </span>
              </div>
            </div>

            {/* Live Top Selling Summary matching Doc1 Page 3 */}
            <div className="mt-2 rounded-xl border border-white/10 bg-[#140B22] p-2">
              <div className="text-[10px] font-semibold text-[#F6DFB8]">
                Top selling products today
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px]">
                <span className="text-slate-300">protector</span>
                <span className="font-mono-tabular font-semibold text-white">
                  Rs. 13,200 · ×66
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[10px]">
                <span className="text-slate-300">Tempered Glass Pro</span>
                <span className="font-mono-tabular font-semibold text-slate-300">
                  Rs. 15,300 · ×18
                </span>
              </div>
            </div>
          </div>

          <div
            className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all duration-300 ${
              settled
                ? 'bg-[#00C896] text-[#050811]'
                : 'bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white'
            }`}
          >
            {settled ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sale Saved · Daily Ledger Updated</span>
              </>
            ) : (
              <>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate &amp; Print Bill [F2]</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PLATFORM 05 — STOCKROOM & INVENTORY (Doc1 Page 2)
 */
function InventoryManagementScene({ step }: { step: number }) {
  const receiveOpen = step >= 1;
  const batchPosted = step >= 2;
  const transferDone = step >= 3;

  const lowStockCount = batchPosted ? 1 : 2;
  const estCost = batchPosted ? 'Rs. 97,920' : 'Rs. 64,200';
  const activeTab = transferDone ? 'Transfer' : receiveOpen ? 'Receive stock' : 'Overview';

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#090D16] text-slate-100">
      <AnimatedCursor
        xPercent={step === 0 ? 45 : step === 1 ? 68 : step === 2 ? 78 : 54}
        yPercent={step === 0 ? 22 : step === 1 ? 30 : step === 2 ? 62 : 22}
        active
        pressed={step >= 1}
      />

      <PosManagerSidebar activeItem="Stockroom" accentHex="#E11D48" compact />

      <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#FB7185]">
                Inventory Control Center
              </p>
              <h4 className="font-display text-sm font-bold text-white sm:text-base">Stockroom</h4>
            </div>

            <div className="flex flex-wrap items-center gap-1 text-[10px] font-medium">
              {(['Overview', 'Receive stock', 'Transfer', 'Adjust', 'Movement history'] as const).map(
                (tab) => (
                  <span
                    key={tab}
                    className={`rounded-md px-2 py-0.5 transition-all duration-300 ${
                      tab === activeTab
                        ? 'bg-[#E11D48] font-semibold text-white'
                        : 'border border-white/10 bg-[#111624] text-slate-400'
                    }`}
                  >
                    {tab}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#0F1422] p-2">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Stockroom Items
              </div>
              <div className="font-mono-tabular mt-0.5 text-sm font-bold text-white sm:text-base">4</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0F1422] p-2">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Est. Stock Cost
              </div>
              <div className="font-mono-tabular mt-0.5 text-sm font-bold text-[#00C896] sm:text-base">
                {estCost}
              </div>
            </div>
            <div
              className={`rounded-xl border p-2 transition-colors duration-300 ${
                batchPosted
                  ? 'border-[#00C896]/40 bg-[#0B1E1A]'
                  : 'border-[#F59E0B]/45 bg-[#22190B]'
              }`}
            >
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-300">
                Low Stock
              </div>
              <div
                className={`font-mono-tabular mt-0.5 text-sm font-bold sm:text-base ${
                  batchPosted ? 'text-[#00C896]' : 'text-[#FBBF24]'
                }`}
              >
                {lowStockCount} {lowStockCount === 1 ? 'item' : 'items'}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0F1422] p-2">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                Expired Batches
              </div>
              <div className="font-mono-tabular mt-0.5 text-sm font-bold text-white sm:text-base">0</div>
            </div>
          </div>

          <div className="mt-2 grid gap-2 md:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E1320] md:col-span-8">
              <div className="grid grid-cols-12 border-b border-white/10 bg-[#13192B] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                <span className="col-span-5">Item</span>
                <span className="col-span-3 text-right">Current Stock</span>
                <span className="col-span-2 text-right">Alert</span>
                <span className="col-span-2 text-right">Status</span>
              </div>
              <div className="divide-y divide-white/8 text-[10.5px]">
                {STOCKROOM_ITEMS.map((row, idx) => {
                  const qty = batchPosted && idx === 0 ? row.afterStock : row.beforeStock;
                  const qtyTransferred = transferDone && idx === 0 ? qty - 12 : qty;
                  const isLow = qtyTransferred <= row.lowAlert;
                  return (
                    <div
                      key={row.item}
                      className={`grid grid-cols-12 items-center px-2.5 py-1.5 transition-colors duration-300 ${
                        idx === 0 && batchPosted ? 'bg-[#00C896]/10' : ''
                      }`}
                    >
                      <span className="col-span-5 truncate font-medium text-white">{row.item}</span>
                      <span className="font-mono-tabular col-span-3 text-right font-bold text-slate-100">
                        {qtyTransferred} {row.unit}
                      </span>
                      <span className="font-mono-tabular col-span-2 text-right text-slate-400">
                        ≤ {row.lowAlert}
                      </span>
                      <span
                        className={`col-span-2 text-right text-[10px] font-semibold ${
                          isLow ? 'text-[#FBBF24]' : 'text-[#00C896]'
                        }`}
                      >
                        {isLow ? 'Low' : 'Healthy'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#121829] p-2.5 md:col-span-4">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-white">
                  <span>{transferDone ? 'Branch Stock Transfer' : 'Receive Stock Batch'}</span>
                  <span className="font-mono-tabular text-[10px] text-[#DDA7FF]">#B-209</span>
                </div>
                <div className="mt-1.5 space-y-1 text-[10px]">
                  <div className="rounded-lg border border-white/10 bg-[#0B101C] px-2 py-1">
                    <span className="text-slate-400">Product: </span>
                    <span className="font-semibold text-white">Tempered Glass Pro</span>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0B101C] px-2 py-1 font-mono-tabular">
                    <span className="text-slate-400">
                      {transferDone ? 'Route: ' : 'Quantity Added: '}
                    </span>
                    <span className="font-semibold text-[#00C896]">
                      {transferDone ? 'Stockroom -> Counter (+12)' : '+40 pcs'}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[10px] font-bold transition-all duration-300 ${
                  batchPosted ? 'bg-[#00C896] text-[#050811]' : 'bg-[#E11D48] text-white'
                }`}
              >
                {batchPosted ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{transferDone ? 'Transferred to Counter' : 'Batch Committed'}</span>
                  </>
                ) : (
                  <span>Receive +40 Units</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PLATFORM 06 — BUSINESS ANALYTICS (Doc1 Page 1 & 3 Reports)
 */
function BusinessAnalyticsScene({ step }: { step: number }) {
  const showKpis = step >= 1;
  const growBars = step >= 2;
  const showBreakdowns = step >= 3;
  const exportDone = step >= 4;

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#090D16] text-slate-100">
      <AnimatedCursor
        xPercent={step <= 1 ? 82 : step === 2 ? 56 : step === 3 ? 65 : 88}
        yPercent={step <= 1 ? 16 : step === 2 ? 48 : step === 3 ? 76 : 26}
        active
        pressed={step >= 2}
      />

      <PosManagerSidebar activeItem="Reports" accentHex="#38BDF8" compact />

      <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div>
              <div className="text-[10px] text-slate-400">Operations / Reports</div>
              <h4 className="font-display text-sm font-bold text-white sm:text-base">
                Business reports
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="hidden rounded-md border border-white/12 bg-[#111624] px-2 py-0.5 font-mono-tabular text-slate-300 sm:inline">
                12/01/2026 – 12/17/2026
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-semibold transition-all duration-300 ${
                  exportDone
                    ? 'border-[#00C896] bg-[#00C896] text-[#050811]'
                    : 'border-white/15 bg-[#12192A] text-slate-200'
                }`}
              >
                <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                <span>{exportDone ? 'Workbook Ready' : 'Excel workbook'}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#12192A] px-2 py-0.5 font-semibold text-slate-200">
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </span>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Sales (Non-Voided)', value: 'Rs. 152,950', color: 'text-white' },
              { label: 'Collected', value: 'Rs. 152,950', color: 'text-[#00C896]' },
              { label: 'Outstanding', value: 'Rs. 0', color: 'text-slate-200' },
              { label: 'Sales Less Expenses', value: 'Rs. 152,950', color: 'text-[#38BDF8]' },
            ].map((kpi, idx) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-white/10 bg-[#0E1422] p-2 transition-all duration-500"
                style={{
                  opacity: showKpis ? 1 : 0.35,
                  transform: showKpis ? 'translate3d(0,0,0)' : 'translate3d(0,6px,0)',
                  transitionDelay: `${idx * 70}ms`,
                }}
              >
                <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </div>
                <div className={`font-mono-tabular mt-0.5 text-sm font-bold ${kpi.color}`}>
                  {showKpis ? kpi.value : 'Rs. —'}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 grid gap-2 md:grid-cols-12">
            <div className="rounded-xl border border-white/10 bg-[#0E1422] p-2.5 md:col-span-7">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-white">Daily sales &amp; collections</span>
                <div className="flex items-center gap-3 text-[9px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-[#6366F1]" /> Sales
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-xs bg-[#00C896]" /> Collected
                  </span>
                </div>
              </div>

              <div className="mt-2 flex h-24 items-end justify-between gap-2 border-b border-white/10 px-2 pb-1">
                {REPORT_CHART_POINTS.map((pt, idx) => {
                  const h = growBars ? pt.collected : 6;
                  const activePeak = idx === 2 && growBars;
                  return (
                    <div key={pt.date} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex h-[76px] w-full items-end justify-center gap-1">
                        <div
                          className="w-2.5 rounded-t bg-[#6366F1]/80 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-3"
                          style={{ height: `${h}%`, transitionDelay: `${idx * 65}ms` }}
                        />
                        <div
                          className={`w-2.5 rounded-t transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-3 ${
                            activePeak
                              ? 'bg-[#00C896] shadow-[0_0_16px_rgba(0,200,150,0.45)]'
                              : 'bg-[#14B8A6]/85'
                          }`}
                          style={{ height: `${h}%`, transitionDelay: `${idx * 65 + 45}ms` }}
                        />
                      </div>
                      <span className="font-mono-tabular text-[9px] text-slate-400">{pt.date}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2 md:col-span-5">
              <div className="rounded-xl border border-white/10 bg-[#0E1422] p-2">
                <div className="text-[11px] font-semibold text-white">Payment method breakdown</div>
                <div className="mt-1.5 flex items-center justify-between text-[10px]">
                  <span className="text-slate-300">Cash (12 orders)</span>
                  <span className="font-mono-tabular font-bold text-[#00C896]">
                    Rs. 152,950 · 100.0%
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#00C896] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ width: showBreakdowns ? '100%' : '18%' }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0E1422] p-2">
                <div className="text-[11px] font-semibold text-white">Top selling products</div>
                <div className="mt-1 space-y-1 text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="truncate text-slate-300">Repair: iPhone 12</span>
                    <span className="font-mono-tabular font-semibold text-white">
                      Rs. 110,000 ×1
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="truncate text-slate-300">protector</span>
                    <span className="font-mono-tabular font-semibold text-[#DDA7FF]">
                      Rs. 13,200 ×66
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PLATFORM 07 — MULTI-BRANCH & THEMES
 */
function MultiBranchScene({ step }: { step: number }) {
  const themeIndex = step >= 3 ? 2 : step >= 2 ? 1 : 0;
  const activeTheme = APPEARANCE_PRESETS[themeIndex];

  return (
    <div
      className="relative flex h-full w-full overflow-hidden text-slate-100 transition-colors duration-700"
      style={{ backgroundColor: activeTheme.top }}
    >
      <PosManagerSidebar activeItem="Terminals" accentHex={activeTheme.accent} compact />

      <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#DDA7FF]">
                Gold Plan · Multi-Branch Network
              </p>
              <h4 className="font-display text-sm font-bold text-white sm:text-base">
                Branch parity, roles &amp; workspace theme
              </h4>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-white">
              <Palette className="h-3.5 w-3.5" style={{ color: activeTheme.accent }} aria-hidden="true" />
              <span>{activeTheme.name}</span>
            </div>
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {BRANCH_NODES.map((branch, idx) => {
              const highlighted = step >= idx;
              return (
                <div
                  key={branch.code}
                  className="rounded-xl border bg-[#0C101D]/90 p-2 transition-all duration-500"
                  style={{
                    borderColor: highlighted ? `${activeTheme.accent}66` : 'rgba(255,255,255,0.1)',
                    transform: highlighted ? 'translate3d(0,0,0)' : 'translate3d(0,8px,0)',
                    opacity: highlighted ? 1 : 0.55,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
                      <Building2 className="h-3 w-3" style={{ color: activeTheme.accent }} aria-hidden="true" />
                      <span>{branch.code}</span>
                    </span>
                    <span className="font-mono-tabular text-[9px] text-[#00C896]">Synced</span>
                  </div>
                  <div className="mt-1 truncate font-display text-xs font-bold text-white">
                    {branch.name}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{branch.terminals}</div>
                  <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1 text-[10px]">
                    <span className="text-slate-400">{branch.roleFocus}</span>
                    <span className="font-mono-tabular font-bold text-[#F6DFB8]">
                      {branch.revenue}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 grid gap-2 md:grid-cols-12">
            <div className="rounded-xl border border-white/10 bg-[#0C101D]/90 p-2.5 md:col-span-7">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white">
                <span>Role-based access &amp; governance</span>
                <span className="font-mono-tabular text-[10px] text-[#F6DFB8]">Daily Backup On</span>
              </div>
              <div className="mt-1.5 space-y-1 text-[10px]">
                {[
                  {
                    role: 'Owner Account',
                    scope: 'All 3 branches, live profit margins & Owner Companion alerts',
                  },
                  {
                    role: 'Store Manager',
                    scope: 'Stockroom batch transfers, expense logs & custom analytics',
                  },
                  {
                    role: 'Cashier Terminal',
                    scope: 'Counter billing [F1/F2], shift open/close & offline queue',
                  },
                ].map((r) => (
                  <div
                    key={r.role}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-2 py-1"
                  >
                    <span className="font-semibold text-white">{r.role}</span>
                    <span className="truncate text-slate-400">{r.scope}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#0C101D]/95 p-2.5 md:col-span-5">
              <div className="text-[11px] font-semibold text-white">Interface Style</div>
              <div className="mt-1.5 space-y-1">
                {APPEARANCE_PRESETS.map((preset, idx) => {
                  const selected = idx === themeIndex;
                  return (
                    <div
                      key={preset.name}
                      className="flex items-center justify-between rounded-lg border px-2 py-1 text-[10px] transition-all duration-300"
                      style={{
                        borderColor: selected ? preset.accent : 'rgba(255,255,255,0.1)',
                        backgroundColor: selected ? `${preset.accent}18` : 'rgba(255,255,255,0.02)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-white">{preset.name}</div>
                        <div className="truncate text-[9px] text-slate-400">{preset.note}</div>
                      </div>
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                        style={{ backgroundColor: preset.accent }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PLATFORM 08 — CONNECTED APPLICATIONS
 */
function ConnectedAppsScene({ step }: { step: number }) {
  const stepTerminal = step >= 1;
  const stepManager = step >= 2;
  const stepCompanion = step >= 3;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,rgba(79,70,229,0.22)_0%,rgba(11,15,26,0.98)_72%)] p-2.5 text-slate-100 sm:p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#F6DFB8]">
            Verified Synoracle Suite
          </p>
          <h4 className="font-display text-sm font-bold text-white sm:text-base">
            Real-time sync from counter to mobile owner oversight
          </h4>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#00C896]/35 bg-[#0A1E1A] px-2.5 py-0.5 text-[10px] font-semibold text-[#00C896]">
          <Wifi className="h-3 w-3" aria-hidden="true" />
          <span>Offline-Resilient Sync</span>
        </div>
      </div>

      <div className="relative my-auto grid items-center gap-2.5 py-1.5 md:grid-cols-3 lg:gap-3">
        <svg
          aria-hidden="true"
          viewBox="0 0 900 120"
          className="pointer-events-none absolute top-1/2 left-0 z-0 hidden h-24 w-full -translate-y-1/2 md:block"
          preserveAspectRatio="none"
        >
          <path
            d="M 210 60 L 450 60 L 690 60"
            stroke="rgba(167,139,250,0.24)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            fill="none"
          />
          <path
            d="M 210 60 L 450 60"
            stroke="#7C3AED"
            strokeWidth="3"
            fill="none"
            className="transition-all duration-700"
            style={{ strokeDasharray: 260, strokeDashoffset: stepManager ? 0 : 260 }}
          />
          <path
            d="M 450 60 L 690 60"
            stroke="#00C896"
            strokeWidth="3"
            fill="none"
            className="transition-all duration-700"
            style={{ strokeDasharray: 260, strokeDashoffset: stepCompanion ? 0 : 260 }}
          />
        </svg>

        <div
          className={`relative z-10 rounded-2xl border bg-[#0E1322]/95 p-3 transition-all duration-500 ${
            stepTerminal
              ? 'border-[#7C3AED] shadow-[0_14px_34px_-12px_rgba(124,58,237,0.5)]'
              : 'border-white/12'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#7C3AED]/40 bg-[#7C3AED]/15 text-[#DDA7FF]">
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="font-mono-tabular text-[10px] font-semibold text-[#F6DFB8]">
              Windows (.exe)
            </span>
          </div>
          <h5 className="mt-2 font-display text-sm font-bold text-white">
            POS Desktop Terminal
          </h5>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Front-counter checkout across all 4 business presets
          </p>
          <div className="mt-2.5 rounded-lg border border-white/10 bg-[#080C16] px-2.5 py-1.5 text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Latest Sale</span>
              <span className="font-mono-tabular font-bold text-white">
                {stepTerminal ? '#BILL-1049' : 'Standby'}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-slate-400">Tender</span>
              <span className="font-mono-tabular font-bold text-[#DDA7FF]">
                {stepTerminal ? 'Rs. 4,500 · Cash' : '—'}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`relative z-10 rounded-2xl border bg-[#0E1322]/95 p-3 transition-all duration-500 ${
            stepManager
              ? 'border-[#4F46E5] shadow-[0_14px_34px_-12px_rgba(79,70,229,0.5)]'
              : 'border-white/12'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#4F46E5]/40 bg-[#4F46E5]/15 text-[#93C5FD]">
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="font-mono-tabular text-[10px] font-semibold text-[#F6DFB8]">
              Windows (.exe)
            </span>
          </div>
          <h5 className="mt-2 font-display text-sm font-bold text-white">POS Store Manager</h5>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Stockroom ledger, branch reports &amp; FBR receipts
          </p>
          <div className="mt-2.5 rounded-lg border border-white/10 bg-[#080C16] px-2.5 py-1.5 text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Inventory Sync</span>
              <span className="font-mono-tabular font-bold text-[#00C896]">
                {stepManager ? 'Stock −1 · Posted' : 'Waiting'}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-slate-400">Report Total</span>
              <span className="font-mono-tabular font-bold text-white">
                {stepManager ? 'Rs. 157,450' : 'Rs. 152,950'}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`relative z-10 rounded-2xl border bg-[#0E1322]/95 p-3 transition-all duration-500 ${
            stepCompanion
              ? 'border-[#00C896] shadow-[0_14px_34px_-12px_rgba(0,200,150,0.45)]'
              : 'border-white/12'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#00C896]/40 bg-[#00C896]/15 text-[#00C896]">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="font-mono-tabular text-[10px] font-semibold text-[#F6DFB8]">
              Android (.apk)
            </span>
          </div>
          <h5 className="mt-2 font-display text-sm font-bold text-white">
            POS Owner Companion
          </h5>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Mobile oversight for live collections &amp; branch status
          </p>
          <div className="mt-2.5 rounded-lg border border-white/10 bg-[#080C16] px-2.5 py-1.5 text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Branch Snapshot</span>
              <span className="font-mono-tabular font-bold text-[#00C896]">
                {stepCompanion ? '3 Branches Live' : 'Pending'}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-slate-400">Today Collected</span>
              <span className="font-mono-tabular font-bold text-[#F6DFB8]">
                {stepCompanion ? 'Rs. 157,450' : 'Rs. 152,950'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B101C] px-3 py-2 text-[10px] text-slate-300">
        <div className="flex items-center gap-2">
          <RefreshCw
            className={`h-3.5 w-3.5 text-[#DDA7FF] ${stepManager && !stepCompanion ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>
            Counter sales write locally first and reconcile cleanly across Stockroom &amp; Owner
            mobile.
          </span>
        </div>
        <span className="font-mono-tabular text-[#00C896]">
          <ArrowLeftRight className="mr-1 inline h-3 w-3" aria-hidden="true" />
          Encrypted Cloud Sync
        </span>
      </div>
    </div>
  );
}

export function ShowcaseSceneCanvas({
  sceneId,
  step,
  reducedMotion,
}: ShowcaseSceneCanvasProps) {
  const effectiveStep = reducedMotion ? 4 : step;

  return (
    <div
      key={sceneId}
      className={`${reducedMotion ? '' : 'animate-fade-in'} h-full w-full select-none`}
    >
      {sceneId === 'intro' && <IntroSlate step={effectiveStep} />}
      {sceneId === 'utility' && <UtilityStorePresetScene step={effectiveStep} />}
      {sceneId === 'repair' && <RepairJobsPresetScene step={effectiveStep} />}
      {sceneId === 'supermarket' && <SupermarketPresetScene step={effectiveStep} />}
      {sceneId === 'retail' && <RetailShopPresetScene step={effectiveStep} />}
      {sceneId === 'inventory' && <InventoryManagementScene step={effectiveStep} />}
      {sceneId === 'analytics' && <BusinessAnalyticsScene step={effectiveStep} />}
      {sceneId === 'branches' && <MultiBranchScene step={effectiveStep} />}
      {sceneId === 'connected' && <ConnectedAppsScene step={effectiveStep} />}
      {sceneId === 'outro' && <OutroSlate step={effectiveStep} />}
    </div>
  );
}
