import { useRef } from 'react';
import { ArrowRight, Compass, Eye, ShieldCheck, Sparkles } from 'lucide-react';
import { ABOUT_VALUES, STORY_MILESTONES } from '../data/pagesData';
import { WHY_SYNORACLE_ITEMS } from '../data/pricingData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { CodeIdentityReveal } from '../components/CodeIdentityReveal';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem, TiltCard3D } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface AboutPageProps { onNavigate: (path: AppRoute) => void; }

export function AboutPage({ onNavigate }: AboutPageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);
  const whyRef = useRef<HTMLElement | null>(null);
  const ctaRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('about-hero', heroRef);
  useGlobeViewportZone('about-story', storyRef);
  useGlobeViewportZone('about-why', whyRef);
  useGlobeViewportZone('about-cta', ctaRef);

  return (
    <div className="relative overflow-x-clip">
      <section ref={heroRef} className="relative border-b border-violet-500/15 pt-10 pb-14 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[860px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(167,46,240,0.18)_0%,rgba(79,70,229,0.12)_42%,rgba(245,158,11,0.06)_68%,transparent_88%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="animate-fade-slide-up min-w-0 lg:col-span-7">
              <p className="text-sm font-medium text-[#DDA7FF]">About Synoracle Technologies</p>
              <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3.15rem)] font-bold leading-[1.1] tracking-tight text-white syn-text-glow [text-wrap:balance]">
                Engineering unified cloud software for{' '}
                <span className="bg-gradient-to-r from-[#FFFFFF] via-[#DDA7FF] to-[#F6DFB8] bg-clip-text text-transparent">
                  modern multi-branch businesses
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E8E8F0]/85 sm:text-lg">Synoracle replaces fragmented legacy systems with one resilient cloud operational core delivered on transparent recurring subscriptions.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <MagneticButton variant="primary" onClick={() => onNavigate('/pricing')} className="w-full sm:w-auto"><span>Explore Subscription Plans</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></MagneticButton>
                <MagneticButton variant="secondary" onClick={() => onNavigate('/solutions')} className="w-full border-[#A8A5E8]/40 bg-[#141729]/85 hover:border-[#DDA7FF]/70 sm:w-auto"><span>View Platform Modules</span></MagneticButton>
              </div>
            </div>

            <div className="animate-scale-in min-w-0 lg:col-span-5" style={{ animationDelay: '0.08s' }}>
              <CodeIdentityReveal />
            </div>
          </div>

          <ScrollStaggerGroup className="mt-10 grid grid-cols-1 gap-3.5 min-[360px]:grid-cols-2 min-[360px]:gap-4 lg:grid-cols-4">
            <ScrollStaggerItem className="min-w-0"><div className="h-full rounded-2xl border border-[#E8E8F0]/22 bg-[#121122]/92 p-4 shadow-[0_18px_40px_-24px_rgba(3,2,8,0.9)] sm:p-5"><div className="font-mono-tabular text-xl font-bold text-[#E8E8F0] sm:text-3xl">99.98%</div><div className="mt-1 text-xs text-slate-400">Regional cloud uptime</div></div></ScrollStaggerItem>
            <ScrollStaggerItem className="min-w-0"><div className="h-full rounded-2xl border border-[#a72ef0]/40 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E] p-4 shadow-[0_18px_40px_-24px_rgba(167,46,240,0.45)] sm:p-5"><div className="font-mono-tabular text-xl font-bold text-[#DDA7FF] sm:text-3xl">&lt; 180ms</div><div className="mt-1 text-xs text-[#E8DFF8]/75">Cross-branch ledger sync</div></div></ScrollStaggerItem>
            <ScrollStaggerItem className="min-w-0"><div className="syn-glass-amber h-full rounded-2xl p-4 sm:p-5"><div className="font-mono-tabular text-xl font-bold text-amber-300 sm:text-3xl">42% Faster</div><div className="mt-1 text-xs text-[#E8E8F0]/75">Month-end close speed</div></div></ScrollStaggerItem>
            <ScrollStaggerItem className="min-w-0"><div className="h-full rounded-2xl border border-[#7d5db0]/40 bg-gradient-to-br from-[#211626] via-[#1C1429] to-[#141729] p-4 shadow-[0_18px_40px_-24px_rgba(79,70,229,0.4)] sm:p-5"><div className="font-mono-tabular text-xl font-bold text-[#A8A5E8] sm:text-3xl">24/7 Care</div><div className="mt-1 text-xs text-[#D6DCE8]/75">Priority &amp; Enterprise SLA</div></div></ScrollStaggerItem>
          </ScrollStaggerGroup>
        </div>
      </section>

      <section className="border-b border-[#DDD8F0] bg-gradient-to-b from-[#FAF9FE] via-[#F4F0FE] to-[#E8E8F0] py-16 text-[#120D2A] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <RevealBlock className="min-w-0">
              <TiltCard3D className="rounded-2xl">
                <article className="h-full rounded-2xl border border-[#C5C9F5] bg-white/95 p-5 shadow-[0_18px_40px_-24px_rgba(79,70,229,0.18)] sm:p-8">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C5C9F5] bg-[#EEF0FC] text-[#4F46E5]">
                      <Compass className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#13102E]">Our Mission</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#38315A] sm:text-base">Unite POS, warehouse logistics, payroll, and double-entry accounting inside one fast subscription platform—eliminating hardware lock-in and operational blind spots.</p>
                </article>
              </TiltCard3D>
            </RevealBlock>
            <RevealBlock delay={0.08} className="min-w-0">
              <TiltCard3D className="rounded-2xl">
                <article className="h-full rounded-2xl border border-[#A8A5E8]/60 bg-gradient-to-br from-[#4F46E5] via-[#6663EA] to-[#7C3AED] p-5 text-white shadow-[0_24px_54px_-20px_rgba(79,70,229,0.45)] sm:p-8">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-[#F6DFB8]">
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-2xl font-bold text-white">Our Vision</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-violet-50/90 sm:text-base">Serve as the operational backbone for multi-branch enterprises worldwide—where launching a new store or subsidiary takes minutes with live financial truth.</p>
                </article>
              </TiltCard3D>
            </RevealBlock>
          </div>
        </div>
      </section>

      <section ref={storyRef} className="border-b border-violet-500/15 bg-[#080711]/90 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-2xl"><p className="text-sm font-medium text-[#c952ec]">Our Story</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">Built from real operational bottlenecks</h2></RevealBlock>
          <div className="relative mt-10">
            <div aria-hidden="true" className="pointer-events-none absolute top-6 right-8 left-8 hidden h-[1px] bg-gradient-to-r from-[#4F46E5]/35 via-[#c952ec]/55 to-amber-400/40 lg:block" />
            <ScrollStaggerGroup className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {STORY_MILESTONES.map((item, idx) => {
                const variant =
                  idx === 0
                    ? {
                        card: 'border-[#A8A5E8]/30 bg-[#0D0A22]/92 hover:border-[#A8A5E8]/60',
                        year: 'text-[#A8A5E8]',
                        node: 'border-[#A8A5E8]/65 bg-[#4F46E5]/35',
                      }
                    : idx === 1
                      ? {
                          card: 'border-[#a72ef0]/40 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E] hover:border-[#c952ec]/70',
                          year: 'text-[#DDA7FF]',
                          node: 'border-[#c952ec]/70 bg-[#c952ec]/35',
                        }
                      : idx === 2
                        ? {
                            card: 'syn-glass-amber hover:border-amber-400/55',
                            year: 'text-amber-300',
                            node: 'border-amber-300/65 bg-amber-500/30',
                          }
                        : {
                            card: 'border-[#7d5db0]/45 bg-gradient-to-br from-[#211626] via-[#1C1429] to-[#141729] hover:border-[#F6DFB8]/55',
                            year: 'text-[#F6DFB8]',
                            node: 'border-[#F6DFB8]/65 bg-[#7d5db0]/40',
                          };
                return (
                  <ScrollStaggerItem key={item.year} className="h-full min-w-0">
                    <TiltCard3D className="rounded-2xl">
                      <div className={`relative flex h-full flex-col justify-between rounded-2xl border p-5 transition-colors sm:p-6 ${variant.card}`}>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-mono-tabular text-lg font-bold ${variant.year}`}>{item.year}</span>
                            <span aria-hidden="true" className={`h-2.5 w-2.5 rotate-45 rounded-xs border ${variant.node}`} />
                          </div>
                          <h3 className="mt-3 font-display text-lg font-semibold text-white">{item.title}</h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#E8E8F0]/80">{item.description}</p>
                        </div>
                      </div>
                    </TiltCard3D>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>

      <section className="border-b border-[#C5C9F5] bg-gradient-to-b from-[#F5F6FE] via-[#ECEEFC] to-[#E8E8F0] py-16 text-[#13102E] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-2xl"><p className="text-sm font-medium text-[#4F46E5]">Core Values</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#13102E] sm:text-4xl [text-wrap:balance]">Principles guiding every release</h2></RevealBlock>
          <ScrollStaggerGroup className="mt-10 grid gap-6 sm:grid-cols-2">
            {ABOUT_VALUES.map((val, idx) => {
              const cardTheme =
                idx === 0
                  ? { surface: 'border-[#C5C9F5] bg-white/95 hover:border-[#4F46E5]', num: 'text-[#4F46E5]' }
                  : idx === 1
                    ? { surface: 'border-[#DDD3FA] bg-[#F4F0FE]/95 hover:border-[#7C3AED]', num: 'text-[#6D28D9]' }
                    : idx === 2
                      ? { surface: 'border-[#E4D7C5] bg-gradient-to-br from-[#FFFBEB] via-[#FBF7F0] to-[#F5F1FA] hover:border-[#D97706]', num: 'text-[#B45309]' }
                      : { surface: 'border-[#A8A5E8] bg-gradient-to-br from-[#DCE0FA] via-[#ECEEFC] to-[#E2E4FA] hover:border-[#4F46E5]', num: 'text-[#4F46E5]' };
              return (
                <ScrollStaggerItem key={val.id} className="h-full min-w-0">
                  <TiltCard3D className="rounded-2xl">
                    <div className={`h-full rounded-2xl border p-5 shadow-[0_14px_32px_-24px_rgba(79,70,229,0.22)] transition-colors sm:p-7 ${cardTheme.surface}`}>
                      <span className={`font-mono-tabular text-sm font-semibold ${cardTheme.num}`}>{val.number}.</span>
                      <h3 className="mt-2 font-display text-xl font-semibold text-[#13102E]">{val.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#38335E]">{val.description}</p>
                    </div>
                  </TiltCard3D>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>
        </div>
      </section>

      <section ref={whyRef} className="border-b border-violet-500/15 bg-[#080711]/86 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <RevealBlock className="min-w-0 lg:col-span-5">
              <p className="text-sm font-medium text-amber-300">Why Customers Trust Us</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">What makes Synoracle different</h2>
              <p className="mt-4 text-sm leading-relaxed text-[#E8E8F0]/85 sm:text-base">No surprise fees for branch patches, server migrations, or API webhooks—every capability ships under one predictable plan.</p>
              <div className="syn-glass-amber mt-6 rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white"><ShieldCheck className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" /><span>Commitment to Customer Success</span></div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E8E8F0]/80">Weekly automated improvements, encrypted cloud vaults, and transparent renewal controls backed by real engineers.</p>
              </div>
            </RevealBlock>
            <ScrollStaggerGroup className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_SYNORACLE_ITEMS.map((item, idx) => {
                const variant =
                  idx === 0
                    ? {
                        card: 'bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] border-violet-300/40 shadow-[0_24px_54px_-20px_rgba(124,58,237,0.5)]',
                        metric: 'text-[#F6DFB8]',
                        ctx: 'text-violet-100/80',
                        body: 'text-violet-50/90',
                      }
                    : idx === 1
                      ? {
                          card: 'border-[#a72ef0]/38 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E] hover:border-[#c952ec]/65',
                          metric: 'text-[#DDA7FF]',
                          ctx: 'text-[#E8DFF8]/70',
                          body: 'text-[#E8DFF8]/85',
                        }
                      : idx === 2
                        ? {
                            card: 'syn-glass-amber hover:border-amber-400/55',
                            metric: 'text-amber-300',
                            ctx: 'text-amber-200/70',
                            body: 'text-[#E8E8F0]/80',
                          }
                        : {
                            card: 'border-[#E8E8F0]/22 bg-[#121122]/92 hover:border-[#E8E8F0]/45',
                            metric: 'text-[#E8E8F0]',
                            ctx: 'text-slate-400',
                            body: 'text-[#E8E8F0]/80',
                          };
                return (
                  <ScrollStaggerItem key={item.id} className="h-full min-w-0">
                    <TiltCard3D className="rounded-2xl">
                      <div className={`h-full rounded-2xl border p-5 transition-colors sm:p-6 ${variant.card}`}>
                        <div className={`font-mono-tabular text-2xl font-bold ${variant.metric}`}>{item.metric}</div>
                        <div className={`mt-1 text-xs ${variant.ctx}`}>{item.metricContext}</div>
                        <h3 className="mt-3 font-display text-lg font-semibold text-white">{item.title}</h3>
                        <p className={`mt-2 text-sm leading-relaxed ${variant.body}`}>{item.description}</p>
                      </div>
                    </TiltCard3D>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>

      <section ref={ctaRef} className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="rounded-3xl border border-[#c952ec]/40 bg-gradient-to-br from-[#160543] via-[#210D59] to-[#120D28] p-6 text-center shadow-[0_26px_64px_-22px_rgba(167,46,240,0.45)] sm:p-12">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F6DFB8]"><Sparkles className="h-4 w-4" aria-hidden="true" /><span>Ready to Modernize Your Operations</span></div>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl [text-wrap:balance]">Compare subscription tiers or schedule a walkthrough</h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-[#E8DFF8]/85 sm:text-base">Pick Starter or Professional online, or connect with our engineers for Enterprise scoping.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
                <MagneticButton variant="primary" onClick={() => onNavigate('/pricing')} className="w-full sm:w-auto"><span>View Subscription Plans</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></MagneticButton>
                <MagneticButton variant="secondary" onClick={() => onNavigate('/contact')} className="w-full border-[#F6DFB8]/35 bg-[#1B0C40]/85 text-[#F6DFB8] hover:border-[#F6DFB8]/70 hover:text-white sm:w-auto"><span>Contact Sales Team</span></MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}