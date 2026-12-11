import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Search, ArrowRight } from 'lucide-react';
import { CATEGORIZED_FAQS, CategorizedFaqItem } from '../data/pagesData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface FaqPageProps {
  onNavigate: (path: AppRoute) => void;
}

const FAQ_CATEGORIES: Array<'All' | CategorizedFaqItem['category']> = [
  'All',
  'Billing & Plans',
  'Scaling & Migration',
  'Security & Gateway',
];

const FAQ_CATEGORY_TAB_STYLES: Record<'All' | CategorizedFaqItem['category'], string> = {
  All: 'border-[#DDA7FF]/60 bg-[#160543] text-[#DDA7FF]',
  'Billing & Plans': 'border-[#F6DFB8]/55 bg-[#211626] text-[#F6DFB8]',
  'Scaling & Migration': 'border-[#A8A5E8]/65 bg-[#4F46E5]/25 text-[#C5C9F5]',
  'Security & Gateway': 'border-amber-400/60 bg-amber-500/20 text-amber-200',
};

const FAQ_CATEGORY_LABEL_COLOR: Record<CategorizedFaqItem['category'], string> = {
  'Billing & Plans': 'text-[#F6DFB8]',
  'Scaling & Migration': 'text-[#A8A5E8]',
  'Security & Gateway': 'text-amber-300',
};

export function FaqPage({ onNavigate }: FaqPageProps) {
  const [category, setCategory] = useState<'All' | CategorizedFaqItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string>(CATEGORIZED_FAQS[0].id);
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement | null>(null);
  useGlobeViewportZone('faq-hero', heroRef);

  const filtered = CATEGORIZED_FAQS.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="relative overflow-x-clip">
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,82,236,0.18)_0%,rgba(79,70,229,0.14)_46%,rgba(245,158,11,0.06)_74%,transparent_90%)]"
        />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div ref={heroRef}>
            <RevealBlock className="text-center">
            <p className="text-sm font-medium text-[#c952ec]">Help &amp; Frequently Asked Questions</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Everything about Synoracle{' '}
              <span className="bg-gradient-to-r from-[#FFFFFF] via-[#A8A5E8] to-[#F6DFB8] bg-clip-text text-transparent">
                subscriptions &amp; billing
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-[#E8E8F0]/85 sm:text-base">
              Quick answers on monthly and yearly billing, branch onboarding, and gateway security.
            </p>
            </RevealBlock>
          </div>

          {/* Search & Category Filter */}
          <RevealBlock delay={0.05} className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
              {FAQ_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? FAQ_CATEGORY_TAB_STYLES[cat]
                        : 'border-violet-500/20 bg-[#0A0718]/85 text-slate-300 hover:border-[#A8A5E8]/45 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64 lg:shrink-0">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A8A5E8]/70"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search FAQs"
                className="min-h-[42px] w-full rounded-lg border border-[#A8A5E8]/30 bg-[#0D0A22]/90 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-400 focus:border-[#DDA7FF] focus:outline-none"
              />
            </div>
          </RevealBlock>

          {/* Accordion */}
          <RevealBlock delay={0.08}>
            <div className="mt-6 divide-y divide-violet-500/15 rounded-2xl border border-[#A8A5E8]/28 bg-gradient-to-br from-[#121122]/95 via-[#0E091E]/96 to-[#090616]/98 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.28)]">
              {filtered.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-400">
                  No questions match your search. Try another term or contact our team directly.
                </div>
              ) : (
                filtered.map((item) => {
                  const isOpen = openId === item.id;
                  const labelColor = FAQ_CATEGORY_LABEL_COLOR[item.category];
                  return (
                    <div key={item.id} className={`px-5 py-4 transition-colors sm:px-6 sm:py-5 ${isOpen ? 'bg-white/[0.025]' : ''}`}>
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? '' : item.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 rounded-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        <div className="min-w-0">
                          <span className={`text-[11px] font-semibold ${labelColor}`}>
                            {item.category}
                          </span>
                          <div className={`mt-0.5 font-display text-base font-semibold transition-colors sm:text-lg ${isOpen ? 'text-[#DDA7FF]' : 'text-white'}`}>
                            {item.question}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#F6DFB8]' : 'text-[#A8A5E8]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="answer"
                            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="mt-3 pr-2 text-sm leading-relaxed text-[#E8E8F0]/85 sm:pr-6">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </RevealBlock>

          {/* Bottom CTA */}
          <RevealBlock delay={0.1}>
            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#c952ec]/40 bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#120D28] p-5 shadow-[0_24px_56px_-22px_rgba(167,46,240,0.4)] sm:p-6 md:flex-row md:items-center">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-white">
                  Need help scoping Enterprise seats or branch migration?
                </h2>
                <p className="mt-1 text-xs text-[#E8DFF8]/85">
                  Our solutions team responds within one business day.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="/pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/pricing');
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-[#F6DFB8]/35 bg-[#1B0C40]/85 px-4 py-2 text-xs font-semibold text-[#F6DFB8] transition-colors hover:border-[#F6DFB8]/70 hover:text-white whitespace-nowrap sm:w-auto"
                >
                  View Pricing
                </a>
                <MagneticButton
                  variant="primary"
                  href="/contact"
                  onNavigate={(path) => onNavigate(path as AppRoute)}
                  className="min-h-[42px] w-full px-4 py-2 text-xs sm:w-auto"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
