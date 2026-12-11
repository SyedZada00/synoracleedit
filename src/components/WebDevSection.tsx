import { ArrowRight, Globe, Layers, MonitorSmartphone, ShoppingBag } from 'lucide-react';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem } from './MotionPrimitives';

interface WebDevSectionProps {
  onInquireWeb: () => void;
}

const WEB_CAPABILITIES = [
  {
    id: 'website-development',
    kicker: 'Corporate & Brand Sites',
    title: 'Website Development',
    description:
      'Professional business websites engineered for fast loading, clear messaging, search readiness, and lasting credibility.',
    highlight: 'Fast · Search-Ready · Accessible',
    icon: Globe,
    variant: 'periwinkle-indigo' as const,
  },
  {
    id: 'ecommerce-solutions',
    kicker: 'Online Storefronts',
    title: 'E-commerce Solutions',
    description:
      'Product catalogs, streamlined cart and checkout flows, and order management built to convert visitors across devices.',
    highlight: 'Catalog · Checkout · Order Flows',
    icon: ShoppingBag,
    variant: 'platinum-white' as const,
  },
  {
    id: 'custom-web-platforms',
    kicker: 'Web Applications',
    title: 'Custom Web Platforms',
    description:
      'Client portals, booking workflows, partner dashboards, and interactive web applications tailored to your business model.',
    highlight: 'Portals · Dashboards · APIs',
    icon: Layers,
    variant: 'lavender-blue' as const,
  },
  {
    id: 'responsive-design',
    kicker: 'Multi-Device Craft',
    title: 'Responsive Design',
    description:
      'Layouts engineered for crisp readability and effortless interaction across desktop monitors, tablets, and smartphones.',
    highlight: 'Desktop · Tablet · Mobile Parity',
    icon: MonitorSmartphone,
    variant: 'platinum' as const,
  },
];

export function WebDevSection({ onInquireWeb }: WebDevSectionProps) {
  return (
    <section
      id="website-development"
      aria-label="Website Development Solutions"
      className="cv-auto relative overflow-x-clip border-b border-[#C5C9F5] bg-gradient-to-b from-[#F5F6FE] via-[#ECEEFC] to-[#E8E8F0] py-16 text-[#13102E] lg:py-24"
    >
      {/* Subtle reflective Periwinkle & Lavender Blue glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[6%] h-80 w-[640px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(168,165,232,0.28)_0%,rgba(197,201,245,0.22)_46%,transparent_76%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <RevealBlock className="min-w-0 lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#4F46E5] sm:text-sm">
              Website Development <span aria-hidden="true" className="text-[#7C3AED]">·</span> Web Platforms
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-tight text-[#13102E] [text-wrap:balance]">
              Your Business Deserves a{' '}
              <span className="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
                Powerful Digital Presence.
              </span>
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#38335E] sm:text-base">
              Synoracle builds professional business websites, e-commerce storefronts, and custom
              web platforms that represent your brand clearly and perform reliably on every screen.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.06} className="flex min-w-0 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={onInquireWeb}
              className="inline-flex max-w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-3 text-center text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(79,70,229,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 cursor-pointer whitespace-normal min-[375px]:px-6 min-[375px]:whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <span>Discuss Your Website</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </RevealBlock>
        </div>

        {/* Mixed Blue-Periwinkle Card Hierarchy + Multi-Viewport Responsive Architecture Preview */}
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          <ScrollStaggerGroup className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-8">
            {WEB_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              const isPeriwinkleIndigo = item.variant === 'periwinkle-indigo';
              const isLavenderBlue = item.variant === 'lavender-blue';
              const isPlatinum = item.variant === 'platinum';

              const cardStyle = isPeriwinkleIndigo
                ? 'bg-gradient-to-br from-[#4F46E5] via-[#6663EA] to-[#7C3AED] text-white border-[#A8A5E8]/60 shadow-[0_22px_46px_-20px_rgba(79,70,229,0.45)]'
                : isLavenderBlue
                  ? 'bg-gradient-to-br from-[#DCE0FA] via-[#C5C9F5]/65 to-[#E2E4FA] text-[#13102E] border-[#A8A5E8] hover:border-[#4F46E5]'
                  : isPlatinum
                    ? 'bg-[#E8E8F0] text-[#13102E] border-[#C5C9F5] hover:border-[#7C3AED]'
                    : 'bg-white/95 text-[#13102E] border-[#C5C9F5] shadow-[0_14px_34px_-24px_rgba(79,70,229,0.18)] hover:border-[#7C3AED]';

              const kickerColor = isPeriwinkleIndigo ? 'text-[#E8E8F0]' : 'text-[#4F46E5]';
              const bodyColor = isPeriwinkleIndigo ? 'text-indigo-50/90' : 'text-[#39345E]';
              const dividerColor = isPeriwinkleIndigo ? 'border-white/20' : 'border-[#C5C9F5]/80';
              const highlightColor = isPeriwinkleIndigo ? 'text-[#E8E8F0]' : 'text-[#4F46E5]';
              const iconBox = isPeriwinkleIndigo
                ? 'bg-white/15 border-white/25 text-white'
                : isLavenderBlue
                  ? 'bg-white/90 border-[#A8A5E8] text-[#4F46E5]'
                  : 'bg-[#EEF0FC] border-[#C5C9F5] text-[#7C3AED]';

              return (
                <ScrollStaggerItem key={item.id} className="h-full min-w-0">
                  <article
                    className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 sm:p-6 ${cardStyle}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`text-xs font-semibold ${kickerColor}`}>
                          {item.kicker}
                        </span>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconBox}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-bold">{item.title}</h3>
                      <p className={`mt-2 text-sm leading-relaxed ${bodyColor}`}>
                        {item.description}
                      </p>
                    </div>
                    <div
                      className={`mt-5 border-t pt-4 font-mono-tabular text-xs font-semibold ${dividerColor} ${highlightColor}`}
                    >
                      {item.highlight}
                    </div>
                  </article>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>

          {/* Architectural Multi-Viewport Web Showcase Panel */}
          <RevealBlock delay={0.08} className="min-w-0 lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#C5C9F5] bg-white/95 p-5 shadow-[0_20px_48px_-24px_rgba(79,70,229,0.2)] sm:p-7">
              <div>
                <p className="text-xs font-semibold text-[#4F46E5]">
                  Multi-Screen Web Architecture
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#13102E]">
                  Designed for Desktop, Tablet &amp; Mobile
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#38335E]">
                  Clean component structures, responsive grids, and accessible typography come
                  standard on every web build.
                </p>

                {/* Crisp Pure-CSS Browser + Mobile Layout Illustration (Soft Periwinkle / Indigo / Platinum) */}
                <div className="mt-6 rounded-2xl border border-[#C5C9F5] bg-[#F1F2FC] p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C5C9F5] pb-2.5 text-[11px] font-mono-tabular text-[#4A4572]">
                    <span>synoracle.web.build</span>
                    <span className="font-semibold text-[#4F46E5]">Responsive Grid</span>
                  </div>
                  <div className="mt-4 grid grid-cols-12 items-end gap-3">
                    <div className="col-span-8 rounded-xl border border-[#C5C9F5] bg-white p-3 shadow-xs">
                      <div className="h-2.5 w-16 rounded bg-[#4F46E5]" />
                      <div className="mt-2 h-2 w-full rounded bg-[#E8E8F0]" />
                      <div className="mt-1.5 h-2 w-4/5 rounded bg-[#E8E8F0]" />
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="h-9 rounded-lg border border-[#C5C9F5] bg-[#ECEEFC]" />
                        <div className="h-9 rounded-lg border border-[#C5C9F5] bg-[#ECEEFC]" />
                      </div>
                    </div>
                    <div className="col-span-4 rounded-xl border border-[#A8A5E8] bg-gradient-to-b from-[#6663EA] to-[#4F46E5] p-2.5 text-white shadow-xs">
                      <div className="h-1.5 w-8 rounded bg-white/85" />
                      <div className="mt-2 h-1.5 w-full rounded bg-white/45" />
                      <div className="mt-2 h-10 rounded-md bg-white/20" />
                      <div className="mt-2 h-4 rounded bg-[#C5C9F5]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E4E5F7] pt-4">
                <button
                  type="button"
                  onClick={onInquireWeb}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:text-[#7C3AED] cursor-pointer sm:text-sm"
                >
                  <span>Start a Website Inquiry</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
