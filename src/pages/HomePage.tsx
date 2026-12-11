import { lazy, Suspense, useCallback, useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import type { InquiryTopic } from '../components/ContactSalesSection';
import { SynoracleLogoLoader } from '../components/SynoracleLogoLoader';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { AppRoute } from '../hooks/useRouter';

const PosShowcaseSection = lazy(() =>
  import('../components/PosShowcaseSection').then((m) => ({ default: m.PosShowcaseSection }))
);
const WebDevSection = lazy(() =>
  import('../components/WebDevSection').then((m) => ({ default: m.WebDevSection }))
);
const CustomSoftwareSection = lazy(() =>
  import('../components/CustomSoftwareSection').then((m) => ({ default: m.CustomSoftwareSection }))
);
const IndustriesWhySection = lazy(() =>
  import('../components/IndustriesWhySection').then((m) => ({ default: m.IndustriesWhySection }))
);
const ScrollStorytellingSection = lazy(() =>
  import('../components/ScrollStorytellingSection').then((m) => ({
    default: m.ScrollStorytellingSection,
  }))
);
const ContactSalesSection = lazy(() =>
  import('../components/ContactSalesSection').then((m) => ({ default: m.ContactSalesSection }))
);

interface HomePageProps {
  onNavigate: (path: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { scrollTo } = useSmoothScroll();
  const [inquiryTopic, setInquiryTopic] = useState<InquiryTopic>('pos');

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (target) {
        scrollTo(target, { offset: -72 });
      }
    },
    [scrollTo]
  );

  const jumpToInquiry = useCallback(
    (topic: InquiryTopic) => {
      setInquiryTopic(topic);
      scrollToSection('contact-inquiry');
    },
    [scrollToSection]
  );

  return (
    <div className="overflow-x-clip">
      {/* SECTION 1 — CINEMATIC HERO (60% Dark Cinematic over 3D Globe) */}
      <HeroSection
        onExploreProducts={() => scrollToSection('synoracle-pos')}
        onBuildWithUs={() => jumpToInquiry('custom')}
        onSelectSection={scrollToSection}
      />

      {/* SECTION 2 — FLAGSHIP PRODUCT: SYNORACLE POS (Lavender / Refined Violet / Platinum Identity) */}
      <Suspense
        fallback={
          <section
            id="synoracle-pos"
            className="min-h-[1060px] border-b border-[#DDD8F0] bg-[#160543]"
            aria-hidden="true"
          />
        }
      >
        <PosShowcaseSection
          onNavigate={onNavigate}
          onInquirePos={() => jumpToInquiry('pos')}
        />
      </Suspense>

      {/* SECTION 3 — WEBSITE DEVELOPMENT (Periwinkle / Indigo / Platinum Identity) */}
      <Suspense fallback={<div id="website-development" className="min-h-[760px] bg-[#ECEEFC]" aria-hidden="true" />}>
        <WebDevSection onInquireWeb={() => jumpToInquiry('web')} />
      </Suspense>

      {/* SECTION 4 — CUSTOM SOFTWARE & DIGITAL SOLUTIONS (Dark Midnight + Warm Amber) */}
      <Suspense fallback={<div id="custom-software" className="min-h-[560px] bg-[#080711]/86" aria-hidden="true" />}>
        <CustomSoftwareSection onInquireCustom={() => jumpToInquiry('custom')} />
      </Suspense>

      {/* SECTION 5 — INDUSTRIES & BUSINESS SOLUTIONS (Light Platinum) + SECTION 6 — WHY SYNORACLE (Dark Violet/Indigo/Platinum) */}
      <Suspense fallback={<div id="industries" className="min-h-[1240px] bg-[#F6F6FB]" aria-hidden="true" />}>
        <IndustriesWhySection
          onNavigate={onNavigate}
          onInquireProject={() => jumpToInquiry('custom')}
        />
      </Suspense>

      {/* PRESERVED INTERACTIVE 3D SCROLL STORYTELLING STAGE */}
      <Suspense fallback={<div className="min-h-[1680px]"><SynoracleLogoLoader variant="section" label="Loading narrative stage" /></div>}>
        <ScrollStorytellingSection onNavigate={onNavigate} />
      </Suspense>

      {/* SECTION 7 — CONTACT / PROJECT INQUIRY */}
      <Suspense fallback={<div id="contact-inquiry" className="min-h-[680px] bg-[#080711]/90" aria-hidden="true" />}>
        <ContactSalesSection
          defaultBillingCycle="monthly"
          selectedTopic={inquiryTopic}
          onChangeTopic={setInquiryTopic}
          sectionId="contact-inquiry"
        />
      </Suspense>
    </div>
  );
}