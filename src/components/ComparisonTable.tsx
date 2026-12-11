import { useState } from 'react';
import { COMPARISON_ROWS, PLAN_TIERS } from '../data/pricingData';
import { ComparisonRow } from '../types/subscription';
import { RevealBlock } from './MotionPrimitives';

const silverPlan = PLAN_TIERS.find((p) => p.id === 'starter');
const goldPlan = PLAN_TIERS.find((p) => p.id === 'professional');

const PRICING_COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'monthly-subscription',
    category: 'Pricing',
    metric: 'Monthly POS subscription (PKR)',
    starter: silverPlan?.monthlyPrice ? `Rs. ${silverPlan.monthlyPrice.toLocaleString('en-PK')}/month` : 'Rs. 3,000/month',
    professional: goldPlan?.monthlyPrice ? `Rs. ${goldPlan.monthlyPrice.toLocaleString('en-PK')}/month` : 'Rs. 6,000/month',
    enterprise: '—',
  },
  {
    id: 'yearly-subscription',
    category: 'Pricing',
    metric: 'Yearly POS subscription (10% off)',
    starter: silverPlan?.yearlyTotal
      ? `Rs. ${silverPlan.yearlyTotal.toLocaleString('en-PK')}/year (Save Rs. ${(silverPlan.annualSavingsAmount ?? 3600).toLocaleString('en-PK')})`
      : 'Rs. 32,400/year (Save Rs. 3,600)',
    professional: goldPlan?.yearlyTotal
      ? `Rs. ${goldPlan.yearlyTotal.toLocaleString('en-PK')}/year (Save Rs. ${(goldPlan.annualSavingsAmount ?? 7200).toLocaleString('en-PK')})`
      : 'Rs. 64,800/year (Save Rs. 7,200)',
    enterprise: '—',
  },
  {
    id: 'installation-charge',
    category: 'Pricing',
    metric: 'One-time installation charge (same for Monthly & Yearly)',
    starter: silverPlan?.installationCharge ? `Rs. ${silverPlan.installationCharge.toLocaleString('en-PK')} one-time` : 'Rs. 4,000 one-time',
    professional: goldPlan?.installationCharge ? `Rs. ${goldPlan.installationCharge.toLocaleString('en-PK')} one-time` : 'Rs. 5,000 one-time',
    enterprise: '—',
  },
];

const ALL_COMPARISON_ROWS: ComparisonRow[] = [...PRICING_COMPARISON_ROWS, ...COMPARISON_ROWS];

const CATEGORY_FILTERS: string[] = [
  'All',
  ...Array.from(new Set(ALL_COMPARISON_ROWS.map((row) => row.category))),
];

export function ComparisonTable() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const visibleRows = selectedCategory === 'All' ? ALL_COMPARISON_ROWS : ALL_COMPARISON_ROWS.filter((row) => row.category === selectedCategory);

  return (
    <section id="comparison" className="cv-auto overflow-x-clip border-t border-[#DDD8F0] bg-gradient-to-b from-[#FAF9FE] via-[#F2EFFC] to-[#E8E8F0] py-16 text-[#120D2A] lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-[#120D2A] [text-wrap:balance]">Side-by-side plan comparison</h2>
            <p className="mt-3 text-sm text-[#38315A] sm:text-base">Compare Silver and Gold POS pricing in PKR (Rs.), installation charges, terminals, branches, and capabilities.</p>
          </div>
        </RevealBlock>

        <RevealBlock delay={0.05}>
          <div role="tablist" aria-label="Filter comparison categories" className="mt-7 flex flex-wrap gap-2 sm:mt-8">
            {CATEGORY_FILTERS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button key={cat} role="tab" aria-selected={active} type="button" onClick={() => setSelectedCategory(cat)} className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer sm:min-h-[40px] sm:px-3.5 sm:py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${active ? 'bg-[#6D28D9] text-white shadow-sm ring-1 ring-[#E6C792]/75' : 'border border-[#D5C9FA] bg-white/90 text-[#38315A] hover:border-[#7C3AED] hover:text-[#120D2A]'}`}>
                  {cat}
                </button>
              );
            })}
          </div>
        </RevealBlock>

        <RevealBlock delay={0.08} className="mt-6 hidden overflow-hidden rounded-3xl border border-[#DDD7F4] bg-white/95 shadow-[0_20px_48px_-24px_rgba(79,70,229,0.2)] md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E4DFF6] bg-[#F7F5FD]">
                  <th scope="col" className="w-[40%] px-4 py-3.5 text-xs font-semibold tracking-wider text-[#463F6B] lg:px-6 lg:py-4">Capability &amp; Specification</th>
                  <th scope="col" className="w-[30%] bg-[#EEF0FC]/70 px-4 py-3.5 text-sm font-bold text-[#13102E] lg:px-6 lg:py-4">
                    <div>{silverPlan?.name ?? 'Silver'}</div>
                    <div className="font-mono-tabular mt-0.5 text-[11px] font-medium text-[#4F46E5] lg:text-xs">
                      Rs. {(silverPlan?.monthlyPrice ?? 3000).toLocaleString('en-PK')}/mo · Rs. {(silverPlan?.yearlyTotal ?? 32400).toLocaleString('en-PK')}/yr
                    </div>
                  </th>
                  <th scope="col" className="w-[30%] bg-gradient-to-br from-[#F4EEFF] to-[#FBF7F0] px-4 py-3.5 text-sm font-bold text-[#4C1D95] lg:px-6 lg:py-4">
                    <div>
                      {goldPlan?.name ?? 'Gold'} ·{' '}
                      <span className="text-[#8C6226]">{goldPlan?.highlightLabel ?? 'Recommended'}</span>
                    </div>
                    <div className="font-mono-tabular mt-0.5 text-[11px] font-semibold text-[#6D28D9] lg:text-xs">
                      Rs. {(goldPlan?.monthlyPrice ?? 6000).toLocaleString('en-PK')}/mo · Rs. {(goldPlan?.yearlyTotal ?? 64800).toLocaleString('en-PK')}/yr
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8F9] text-xs lg:text-sm">
                {visibleRows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#FAF9FE] animate-fade-in">
                    <td className="px-4 py-3.5 align-top lg:px-6 lg:py-4">
                      <div className="font-semibold text-[#120D2A]">{row.category}</div>
                      <div className="mt-0.5 text-xs text-[#463F6B]">{row.metric}</div>
                    </td>
                    <td className="font-mono-tabular bg-[#F9FAFE]/60 px-4 py-3.5 align-top text-[#241D45] lg:px-6 lg:py-4">{row.starter}</td>
                    <td className="font-mono-tabular bg-[#F7F3FF]/75 px-4 py-3.5 align-top font-semibold text-[#4C1D95] lg:px-6 lg:py-4">{row.professional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </RevealBlock>

        <div className="mt-6 space-y-4 md:hidden">
          {visibleRows.map((row) => (
            <div key={row.id} className="rounded-2xl border border-[#DDD7F4] bg-white/95 p-4 shadow-[0_14px_30px_-24px_rgba(79,70,229,0.2)] sm:p-5 animate-fade-in">
              <div className="font-semibold text-[#120D2A]">{row.category}</div>
              <div className="mt-0.5 text-xs text-[#463F6B]">{row.metric}</div>
              <div className="mt-4 space-y-2.5 border-t border-[#ECE8F9] pt-3 text-xs sm:text-sm">
                <div className="flex flex-col gap-0.5 min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                  <span className="font-medium text-[#4F46E5] shrink-0">{silverPlan?.name ?? 'Silver'}</span>
                  <span className="font-mono-tabular text-[#241D45] min-[360px]:text-right break-words">{row.starter}</span>
                </div>
                <div className="flex flex-col gap-0.5 min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                  <span className="font-semibold text-[#8C6226] shrink-0">{goldPlan?.name ?? 'Gold'}</span>
                  <span className="font-mono-tabular font-semibold text-[#6D28D9] min-[360px]:text-right break-words">{row.professional}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}