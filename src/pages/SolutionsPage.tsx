import { useRef, useState } from 'react';
import { ArrowRight, BarChart3, Calculator, Check, Store, Users } from 'lucide-react';
import { SOLUTIONS_CATALOG, SolutionProduct } from '../data/pagesData';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from '../components/MagneticButton';
import { RevealBlock, TiltCard3D } from '../components/MotionPrimitives';
import { AppRoute } from '../hooks/useRouter';

interface SolutionsPageProps { onNavigate: (path: AppRoute) => void; }

const CATEGORIES: Array<'All' | SolutionProduct['category']> = ['All', 'Operations', 'Finance', 'Workforce', 'Intelligence'];
const SOLUTION_ICONS = { 'pos-retail-core': Store, 'finance-e-invoicing': Calculator, 'hrms-payroll': Users, 'executive-bi': BarChart3 } as const;

const CATEGORY_TAB_STYLES: Record<'All' | SolutionProduct['category'], string> = {
  All: 'border-[#c952ec]/60 bg-[#160543] text-[#DDA7FF] shadow-[0_6px_18px_-6px_rgba(167,46,240,0.45)]',
  Operations: 'border-[#c952ec]/65 bg-[#4F46E5]/25 text-[#F6DFB8]',
  Finance: 'border-[#A8A5E8]/65 bg-[#4F46E5]/25 text-[#C5C9F5]',
  Workforce: 'border-[#F6DFB8]/60 bg-[#211626] text-[#F6DFB8]',
  Intelligence: 'border-amber-400/60 bg-amber-500/20 text-amber-200',
};

const SOLUTION_THEMES: Record<
  SolutionProduct['id'],
  {
    surface: string;
    iconBox: string;
    categoryText: string;
    titleText: string;
    tierText: string;
    taglineText: string;
    descText: string;
    divider: string;
    checkColor: string;
    itemText: string;
    linkText: string;
  }
> = {
  'pos-retail-core': {
    surface:
      'border-[#A78BFA]/45 bg-gradient-to-br from-[#4F46E5] via-[#6D28D9] to-[#5B21B6] text-white shadow-[0_24px_56px_-22px_rgba(124,58,237,0.45)] hover:border-[#DDA7FF]/75',
    iconBox: 'border-white/25 bg-white/15 text-[#F6DFB8]',
    categoryText: 'text-[#F6DFB8]',
    titleText: 'text-white',
    tierText: 'text-violet-100/85',
    taglineText: 'text-[#F6DFB8]',
    descText: 'text-violet-50/90',
    divider: 'border-white/20',
    checkColor: 'text-[#F6DFB8]',
    itemText: 'text-white',
    linkText: 'text-[#F6DFB8] hover:text-white decoration-[#F6DFB8]/50',
  },
  'finance-e-invoicing': {
    surface:
      'border-[#A8A5E8] bg-gradient-to-br from-[#FFFFFF] via-[#F5F6FE] to-[#ECEEFC] text-[#13102E] shadow-[0_20px_48px_-24px_rgba(79,70,229,0.2)] hover:border-[#4F46E5]',
    iconBox: 'border-[#C5C9F5] bg-[#EEF0FC] text-[#4F46E5]',
    categoryText: 'text-[#4F46E5]',
    titleText: 'text-[#13102E]',
    tierText: 'text-[#4A4572]',
    taglineText: 'text-[#4F46E5]',
    descText: 'text-[#38335E]',
    divider: 'border-[#C5C9F5]/80',
    checkColor: 'text-[#4F46E5]',
    itemText: 'text-[#1E1A3D]',
    linkText: 'text-[#4F46E5] hover:text-[#3730A3] decoration-[#4F46E5]/40',
  },
  'hrms-payroll': {
    surface:
      'border-[#E4D7C5] bg-gradient-to-br from-[#FBF7F0] via-[#F5F1FA] to-[#ECEAF5] text-[#120D2A] shadow-[0_20px_48px_-24px_rgba(140,98,38,0.18)] hover:border-[#7C3AED]',
    iconBox: 'border-[#E6C792] bg-[#FBF4E6] text-[#8C6226]',
    categoryText: 'text-[#8C6226]',
    titleText: 'text-[#120D2A]',
    tierText: 'text-[#4C4470]',
    taglineText: 'text-[#6D28D9]',
    descText: 'text-[#3A335C]',
    divider: 'border-[#E2D9EE]',
    checkColor: 'text-[#8C6226]',
    itemText: 'text-[#1A1338]',
    linkText: 'text-[#6D28D9] hover:text-[#4F46E5] decoration-[#6D28D9]/40',
  },
  'executive-bi': {
    surface:
      'border-amber-400/35 bg-gradient-to-br from-[#17110A] via-[#1B1324] to-[#121122] text-white shadow-[0_24px_56px_-22px_rgba(245,158,11,0.24)] hover:border-amber-300/65',
    iconBox: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    categoryText: 'text-amber-300',
    titleText: 'text-white',
    tierText: 'text-[#E8E8F0]/75',
    taglineText: 'text-[#F6DFB8]',
    descText: 'text-[#E8E8F0]/82',
    divider: 'border-amber-400/20',
    checkColor: 'text-amber-300',
    itemText: 'text-[#E8E8F0]',
    linkText: 'text-amber-300 hover:text-amber-200 decoration-amber-400/45',
  },
};

export function SolutionsPage({ onNavigate }: SolutionsPageProps) {
  const [filter, setFilter] = useState<'All' | SolutionProduct['category']>('All');
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('solutions-hero', heroRef);

  const items = filter === 'All' ? SOLUTIONS_CATALOG : SOLUTIONS_CATALOG.filter((s) => s.category === filter);

  return (
    <div className="relative overflow-x-clip">
      <section ref={heroRef} className="relative border-b border-violet-500/15 pt-12 pb-12 sm:pt-16 sm:pb-14 lg:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(79,70,229,0.22)_0%,rgba(201,82,236,0.14)_46%,rgba(245,158,11,0.06)_74%,transparent_90%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="max-w-3xl">
            <p className="text-sm font-medium text-[#c952ec]">Products &amp; Solutions</p>
            <h1 className="mt-3 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              Modular cloud software built as one{' '}
              <span className="bg-gradient-to-r from-[#FFFFFF] via-[#A8A5E8] to-[#DDA7FF] bg-clip-text text-transparent">
                connected operational suite
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#E8E8F0]/85 sm:text-lg">Deploy individual modules or unify retail POS, stock control, accounting, payroll, and BI under one Synoracle plan.</p>
          </RevealBlock>

          <div role="tablist" aria-label="Filter software solutions" className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button key={cat} role="tab" aria-selected={active} type="button" onClick={() => setFilter(cat)} className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? CATEGORY_TAB_STYLES[cat] : 'border-violet-500/20 bg-[#0A0718]/85 text-slate-300 hover:border-[#A8A5E8]/45 hover:text-white'}`}>{cat}</button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#FAF9FE] via-[#ECEEFB] to-[#E8E8F0] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 lg:grid-cols-2">
            {items.map((solution, idx) => {
              const Icon = SOLUTION_ICONS[solution.id as keyof typeof SOLUTION_ICONS] ?? Store;
              const theme = SOLUTION_THEMES[solution.id as keyof typeof SOLUTION_THEMES] ?? SOLUTION_THEMES['pos-retail-core'];
              return (
                <div key={solution.id} className="animate-fade-slide-up h-full min-w-0" style={{ animationDelay: `${idx * 0.04}s` }}>
                  <TiltCard3D className="rounded-2xl">
                    <article className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-colors sm:p-7 ${theme.surface}`}>
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${theme.iconBox}`}><Icon className="h-5 w-5" aria-hidden="true" /></div>
                            <div className="min-w-0"><span className={`text-xs font-semibold ${theme.categoryText}`}>{solution.category}</span><h2 className={`font-display text-xl font-bold sm:text-2xl ${theme.titleText}`}>{solution.name}</h2></div>
                          </div>
                          <span className={`font-mono-tabular text-xs shrink-0 ${theme.tierText}`}>From {solution.recommendedTier}</span>
                        </div>
                        <p className={`mt-4 text-sm font-semibold ${theme.taglineText}`}>{solution.tagline}</p>
                        <p className={`mt-2 text-sm leading-relaxed ${theme.descText}`}>{solution.description}</p>
                        <ul className={`mt-5 space-y-2.5 border-t pt-5 ${theme.divider}`}>
                          {solution.highlights.map((h) => (
                            <li key={h} className={`flex items-start gap-2.5 text-sm ${theme.itemText}`}><Check className={`mt-0.5 h-4 w-4 shrink-0 ${theme.checkColor}`} aria-hidden="true" /><span>{h}</span></li>
                          ))}
                        </ul>
                      </div>
                      <div className={`mt-7 flex flex-wrap items-center gap-4 border-t pt-5 ${theme.divider}`}>
                        <MagneticButton variant="primary" href="/pricing" onNavigate={(path) => onNavigate(path as AppRoute)} className="min-h-[42px] w-full px-5 py-2 text-sm sm:w-auto"><span>See {solution.recommendedTier} Pricing</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></MagneticButton>
                        <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('/contact'); }} className={`text-sm font-semibold underline underline-offset-4 whitespace-nowrap transition-colors ${theme.linkText}`}>Request demo</a>
                      </div>
                    </article>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}