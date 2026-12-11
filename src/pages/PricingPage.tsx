import { lazy, Suspense, useRef } from 'react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { PricingSection } from '../components/PricingSection';
import { RevealBlock } from '../components/MotionPrimitives';
import { BillingCycle, PlanTier } from '../types/subscription';

const ComparisonTable = lazy(() =>
  import('../components/ComparisonTable').then((m) => ({ default: m.ComparisonTable }))
);
const FaqSection = lazy(() =>
  import('../components/FaqSection').then((m) => ({ default: m.FaqSection }))
);

interface PricingPageProps {
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PlanTier) => void;
  onContactSales: () => void;
}

export function PricingPage({
  billingCycle,
  onChangeBillingCycle,
  onSelectPlan,
  onContactSales,
}: PricingPageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('pricing-hero', heroRef);

  return (
    <div className="relative overflow-x-clip">
      {/* Page Header */}
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-10 pb-8 text-center sm:pt-14 lg:pt-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(167,46,240,0.2)_0%,rgba(79,70,229,0.14)_46%,rgba(246,223,184,0.06)_76%,transparent_92%)]"
        />
        <RevealBlock className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#c952ec]">
            Synoracle POS Subscriptions <span aria-hidden="true" className="text-[#F6DFB8]/70">·</span>{' '}
            <span className="text-[#F6DFB8]">Monthly &amp; Yearly (PKR)</span>
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
            Predictable cloud pricing built to{' '}
            <span className="bg-gradient-to-r from-[#FFFFFF] via-[#DDA7FF] to-[#F6DFB8] bg-clip-text text-transparent">
              grow with your branches
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-[#E8E8F0]/85 sm:text-base">
            Save 10% with yearly billing on Silver and Gold POS packages in PKR (Rs.), with
            transparent one-time installation charges.
          </p>
        </RevealBlock>
      </section>

      <PricingSection
        billingCycle={billingCycle}
        onChangeBillingCycle={onChangeBillingCycle}
        onSelectPlan={onSelectPlan}
        onContactSales={onContactSales}
      />

      <Suspense
        fallback={
          <section
            id="comparison"
            className="min-h-[760px] border-t border-[#DDD8F0] bg-[#FAF9FE]"
            aria-hidden="true"
          />
        }
      >
        <ComparisonTable />
      </Suspense>

      <Suspense
        fallback={
          <section
            id="faq"
            className="min-h-[620px] border-t border-violet-500/15 bg-[#080711]/92"
            aria-hidden="true"
          />
        }
      >
        <FaqSection />
      </Suspense>
    </div>
  );
}
