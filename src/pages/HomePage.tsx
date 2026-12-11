import { lazy, Suspense, useCallback, useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { PosShowcaseSection } from '../components/PosShowcaseSection';
import { WebDevSection } from '../components/WebDevSection';
import { CustomSoftwareSection } from '../components/CustomSoftwareSection';
import { IndustriesWhySection } from '../components/IndustriesWhySection';
import { ContactSalesSection, type InquiryTopic } from '../components/ContactSalesSection';
import { SynoracleLogoLoader } from '../components/SynoracleLogoLoader';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { AppRoute } from '../hooks/useRouter';

const ScrollStorytellingSection = lazy(() =>
  import('../components/ScrollStorytellingSection').then((m) => ({
    default: m.ScrollStorytellingSection,
  }))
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

      {/* SECTION 2 — FLAGSHIP PRODUCT: SYNORACLE POS (Emerald / Soft Mint Identity) */}
      <PosShowcaseSection
        onNavigate={onNavigate}
        onInquirePos={() => jumpToInquiry('pos')}
      />

      {/* SECTION 3 — WEBSITE DEVELOPMENT (Blue / Crisp White Identity) */}
      <WebDevSection onInquireWeb={() => jumpToInquiry('web')} />

      {/* SECTION 4 — CUSTOM SOFTWARE & DIGITAL SOLUTIONS (Dark Midnight + Warm Amber) */}
      <CustomSoftwareSection onInquireCustom={() => jumpToInquiry('custom')} />

      {/* SECTION 5 — INDUSTRIES & BUSINESS SOLUTIONS (Light Platinum) + SECTION 6 — WHY SYNORACLE (Dark Violet/Indigo/Platinum) */}
      <IndustriesWhySection
        onNavigate={onNavigate}
        onInquireProject={() => jumpToInquiry('custom')}
      />

      {/* PRESERVED INTERACTIVE 3D SCROLL STORYTELLING STAGE */}
      <Suspense fallback={<SynoracleLogoLoader variant="section" label="Loading narrative stage" />}>
        <ScrollStorytellingSection onNavigate={onNavigate} />
      </Suspense>

      {/* SECTION 7 — CONTACT / PROJECT INQUIRY */}
      <ContactSalesSection
        defaultBillingCycle="monthly"
        selectedTopic={inquiryTopic}
        onChangeTopic={setInquiryTopic}
        sectionId="contact-inquiry"
      />
    </div>
  );
}