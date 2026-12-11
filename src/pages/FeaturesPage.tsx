import { useRef, useState } from 'react';
import { ArrowRight, Cpu, Database, Layers, Lock, ShieldCheck, Webhook } from 'lucide-react';
import { PLATFORM_FEATURES, FeatureDetail } from '../data/pagesData';
import { SUBSCRIPTION_BENEFITS } from '../data/pricingData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem, TiltCard3D } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface FeaturesPageProps { onNavigate: (path: AppRoute) => void; }

const GROUPS: Array<'All' | FeatureDetail['group']> = ['All', 'Core Platform', 'Integrations', 'Security & Continuity'];

const FEATURE_ICONS = { 'multi-branch-sync': Layers, 'granular-rbac': ShieldCheck, 'rest-webhooks': Webhook, 'erp-bridges': Cpu, 'encrypted-backups': Database, 'sso-compliance': Lock } as const;

const GROUP_TAB_STYLES: Record<'All' | FeatureDetail['group'], string> = {
  All: 'border-[#DDA7FF]/60 bg-[#160543] text-[#DDA7FF]',
  'Core Platform': 'border-[#A8A5E8]/65 bg-[#4F46E5]/25 text-[#C5C9F5]',
  Integrations: 'border-amber-400/60 bg-amber-500/20 text-amber-200',
  'Security & Continuity': 'border-[#F6DFB8]/60 bg-[#211626] text-[#F6DFB8]',
};

const FEATURE_CARD_STYLES: Record<
  string,
  { surface: string; icon: string; divider: string; metric: string; group: string }
> = {
  'multi-branch-sync': {
    surface: 'border-[#a72ef0]/40 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E] hover:border-[#c952ec]/70',
    icon: 'border-[#c952ec]/45 bg-[#8d22dd]/30 text-[#DDA7FF]',
    divider: 'border-[#a72ef0]/20',
    metric: 'text-[#DDA7FF]',
    group: 'text-[#c952ec]',
  },
  'granular-rbac': {
    surface: 'border-[#A8A5E8]/32 bg-gradient-to-br from-[#141729] via-[#1C1429] to-[#0D0920] hover:border-[#A8A5E8]/65',
    icon: 'border-[#A8A5E8]/40 bg-[#4F46E5]/25 text-[#C5C9F5]',
    divider: 'border-[#A8A5E8]/18',
    metric: 'text-[#A8A5E8]',
    group: 'text-[#A8A5E8]',
  },
  'rest-webhooks': {
    surface: 'syn-glass-amber hover:border-amber-400/55',
    icon: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    divider: 'border-amber-400/18',
    metric: 'text-amber-300',
    group: 'text-amber-300/90',
  },
  'erp-bridges': {
    surface: 'border-[#E8E8F0]/22 bg-[#121122]/92 hover:border-[#F6DFB8]/50',
    icon: 'border-[#E8E8F0]/25 bg-white/10 text-[#F6DFB8]',
    divider: 'border-[#E8E8F0]/15',
    metric: 'text-[#F6DFB8]',
    group: 'text-slate-300',
  },
  'encrypted-backups': {
    surface: 'border-[#7d5db0]/42 bg-gradient-to-br from-[#211626] via-[#1C1429] to-[#141729] hover:border-[#9B76B1]/70',
    icon: 'border-[#7d5db0]/45 bg-[#7d5db0]/25 text-[#E8DFF8]',
    divider: 'border-[#7d5db0]/22',
    metric: 'text-[#F6DFB8]',
    group: 'text-[#9B76B1]',
  },
  'sso-compliance': {
    surface: 'border-[#A8A5E8]/45 bg-gradient-to-br from-[#4F46E5]/30 via-[#1B123E] to-[#0D0920] hover:border-[#DDA7FF]/60',
    icon: 'border-[#C5C9F5]/35 bg-[#4F46E5]/30 text-white',
    divider: 'border-violet-400/20',
    metric: 'text-[#C5C9F5]',
    group: 'text-[#C5C9F5]',
  },
};

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  const [group, setGroup] = useState<'All' | FeatureDetail['group']>('All');
  const heroRef = useRef<HTMLElement | null>(null);
  const featuresGridRef = useRef<HTMLElement | null>(null);
  const benefitsRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('features-hero', heroRef);
  useGlobeViewportZone('features-grid', featuresGridRef);
  useGlobeViewportZone('features-benefits', benefitsRef);

  const visibleFeatures = group === 'All' ? PLATFORM_FEATURES : PLATFORM_FEATURES.filter((f) => f.group === group);

  return (
    <div className="relative overflow-x-clip">
      <section ref={heroRef} className="relative border-b border-violet-500/15 pt-12 pb-12 sm:pt-16 sm:pb-14 lg:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(168,165,232,0.18)_0%,rgba(201,82,236,0.14)_45%,rgba(245,158,11,0.06)_72%,transparent_90%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-3xl">
            <p className="text-sm font-medium text-[#A8A5E8]">Platform Capabilities</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Enterprise architecture, open APIs, and{' '}
              <span className="bg-gradient-to-r from-[#FFFFFF] via-[#A8A5E8] to-[#F6DFB8] bg-clip-text text-transparent">
                automated continuity
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#E8E8F0]/85 sm:text-lg">Core synchronization, webhook integrations, and security safeguards included across Synoracle plans.</p>
          </RevealBlock>

          <div role="tablist" aria-label="Filter features by group" className="mt-8 flex flex-wrap gap-2">
            {GROUPS.map((g) => {
              const active = group === g;
              return (
                <button key={g} role="tab" aria-selected={active} type="button" onClick={() => setGroup(g)} className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? GROUP_TAB_STYLES[g] : 'border-violet-500/20 bg-[#0A0718]/85 text-slate-300 hover:border-[#A8A5E8]/45 hover:text-white'}`}>{g}</button>
              );
            })}
          </div>
        </div>
      </section>

      <section ref={featuresGridRef} className="border-b border-violet-500/15 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleFeatures.map((feat, idx) => {
              const Icon = FEATURE_ICONS[feat.id as keyof typeof FEATURE_ICONS] ?? Layers;
              const style = FEATURE_CARD_STYLES[feat.id] ?? FEATURE_CARD_STYLES['multi-branch-sync'];
              return (
                <div key={feat.id} className="animate-fade-slide-up h-full min-w-0" style={{ animationDelay: `${idx * 0.04}s` }}>
                  <TiltCard3D className="rounded-2xl">
                    <article className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-colors sm:p-6 ${style.surface}`}>
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.icon}`}><Icon className="h-5 w-5" aria-hidden="true" /></div>
                          <span className={`text-xs font-medium ${style.group}`}>{feat.group}</span>
                        </div>
                        <h2 className="mt-4 font-display text-xl font-semibold text-white">{feat.title}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#E8E8F0]/80">{feat.description}</p>
                      </div>
                      <div className={`font-mono-tabular mt-5 border-t pt-4 text-xs font-semibold ${style.divider} ${style.metric}`}>{feat.metric}</div>
                    </article>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-[#C5C9F5] bg-gradient-to-b from-[#F5F6FE] via-[#ECEEFC] to-[#E8E8F0] py-16 text-[#13102E] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="relative overflow-hidden rounded-3xl border border-[#C5C9F5] bg-white/95 p-5 shadow-[0_20px_48px_-24px_rgba(79,70,229,0.2)] sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-5">
                <p className="text-sm font-semibold text-[#4F46E5]">Cloud Topology</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#13102E] sm:text-3xl [text-wrap:balance]">Built to bridge storefronts, ledgers, and external ERPs</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#38335E]">Every branch transaction routes through Synoracle Core with cryptographic audit logging, webhook dispatch, and encrypted cloud replication.</p>
              </div>
              <div className="grid min-w-0 gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="min-w-0 rounded-2xl border border-[#DDD3FA] bg-[#F4F0FE] p-5">
                  <div className="text-xs font-semibold text-[#6D28D9]">Edge Inputs</div>
                  <div className="mt-2 font-display text-base font-bold text-[#120D2A]">POS &amp; Branches</div>
                  <div className="mt-1 text-xs text-[#3A335C]">Counter checkouts &amp; stock transfers</div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#A8A5E8]/60 bg-gradient-to-br from-[#4F46E5] via-[#6663EA] to-[#7C3AED] p-5 text-white shadow-[0_18px_40px_-18px_rgba(79,70,229,0.5)]">
                  <div className="font-mono-tabular text-xs font-semibold text-[#F6DFB8]">&lt; 180ms Engine</div>
                  <div className="mt-2 font-display text-base font-bold text-white">Synoracle Core</div>
                  <div className="mt-1 text-xs text-violet-100/90">Ledger parity &amp; RBAC validation</div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#E4D7C5] bg-gradient-to-br from-[#FFFBEB] via-[#FBF7F0] to-[#ECEAF5] p-5">
                  <div className="text-xs font-semibold text-[#8C6226]">Connected Outputs</div>
                  <div className="mt-2 font-display text-base font-bold text-[#120D2A]">API &amp; Vaults</div>
                  <div className="mt-1 text-xs text-[#463F6B]">Webhooks, SAML SSO &amp; 365d backups</div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      <section ref={benefitsRef} className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0"><p className="text-sm font-medium text-[#c952ec]">Included Benefits</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">Built into every recurring plan</h2></div>
            <MagneticButton variant="primary" href="/pricing" onNavigate={(path) => onNavigate(path as AppRoute)} className="min-h-[44px] w-full px-5 py-2.5 text-sm sm:w-auto"><span>Compare Plans &amp; Pricing</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></MagneticButton>
          </RevealBlock>

          <ScrollStaggerGroup className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SUBSCRIPTION_BENEFITS.map((b, idx) => {
              const cardTheme =
                idx === 0
                  ? { card: 'border-[#a72ef0]/40 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E]', num: 'text-[#c952ec]', out: 'text-[#F6DFB8]' }
                  : idx === 1
                    ? { card: 'border-[#A8A5E8]/32 bg-gradient-to-br from-[#141729] via-[#1C1429] to-[#0D0920]', num: 'text-[#A8A5E8]', out: 'text-[#C5C9F5]' }
                    : idx === 2
                      ? { card: 'syn-glass-amber', num: 'text-amber-300', out: 'text-amber-200' }
                      : { card: 'border-[#E8E8F0]/22 bg-[#121122]/92', num: 'text-[#E8E8F0]', out: 'text-[#DDA7FF]' };
              return (
                <ScrollStaggerItem key={b.id} className="h-full min-w-0">
                  <TiltCard3D className="rounded-2xl">
                    <div className={`h-full rounded-2xl border p-5 sm:p-6 ${cardTheme.card}`}>
                      <div className={`font-mono-tabular text-sm font-semibold ${cardTheme.num}`}>{b.number}.</div>
                      <h3 className="mt-2.5 font-display text-lg font-semibold text-white">{b.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#E8E8F0]/80">{b.description}</p>
                      <div className={`mt-4 font-mono-tabular text-xs font-medium ${cardTheme.out}`}>{b.outcome}</div>
                    </div>
                  </TiltCard3D>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>
        </div>
      </section>
    </div>
  );
}