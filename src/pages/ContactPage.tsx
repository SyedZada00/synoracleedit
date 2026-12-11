import { useRef } from 'react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { ContactSalesSection } from '../components/ContactSalesSection';
import { RevealBlock } from '../components/MotionPrimitives';
import { BillingCycle, PlanId } from '../types/subscription';

interface ContactPageProps {
  defaultBillingCycle: BillingCycle;
  selectedPlanId?: PlanId | null;
  selectedCycle?: BillingCycle | null;
  onClearSelectedPlan?: () => void;
}

export function ContactPage({
  defaultBillingCycle,
  selectedPlanId = null,
  selectedCycle = null,
  onClearSelectedPlan,
}: ContactPageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('contact-hero', heroRef);

  return (
    <div className="relative overflow-x-clip">
      <section ref={heroRef} className="relative pt-10 pb-4 text-center sm:pt-14 lg:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12)_0%,rgba(167,46,240,0.16)_44%,rgba(79,70,229,0.12)_72%,transparent_92%)]"
        />
        <RevealBlock className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-amber-300">
            Contact Synoracle <span aria-hidden="true" className="text-[#c952ec]/70">·</span>{' '}
            <span className="text-[#DDA7FF]">POS, Web &amp; Custom Software</span>
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
            Talk with our{' '}
            <span className="bg-gradient-to-r from-[#FFFFFF] via-[#F6DFB8] to-[#DDA7FF] bg-clip-text text-transparent">
              solutions &amp; billing team
            </span>
          </h1>
          <p className="mt-4 text-sm text-[#E8E8F0]/85 sm:text-base">
            Activate a subscription tier, request an Enterprise quote, or schedule a guided branch
            walkthrough.
          </p>
        </RevealBlock>
      </section>

      <ContactSalesSection
        defaultBillingCycle={defaultBillingCycle}
        selectedPlanId={selectedPlanId}
        selectedCycle={selectedCycle}
        onClearSelectedPlan={onClearSelectedPlan}
      />
    </div>
  );
}
