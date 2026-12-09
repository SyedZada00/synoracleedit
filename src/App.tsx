import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { SynoracleLogoLoader } from './components/SynoracleLogoLoader';
import { SceneProvider } from './context/SceneContext';
import { SmoothScrollProvider, useSmoothScroll } from './context/SmoothScrollContext';
import { AppRoute, useRouter } from './hooks/useRouter';
import { BillingCycle, PlanId, PlanTier } from './types/subscription';

// Asynchronous lazy load for persistent WebGL NeuralCore scene
const SceneCanvas = lazy(() =>
  import('./components/3d/SceneCanvas').then((m) => ({ default: m.SceneCanvas }))
);

// Route-level code splitting for faster initial page load across devices
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SolutionsPage = lazy(() =>
  import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage }))
);
const FeaturesPage = lazy(() =>
  import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const DownloadPage = lazy(() =>
  import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage }))
);

const ROUTE_SEO: Record<AppRoute, { title: string; description: string; keywords: string }> = {
  '/': {
    title: 'Synoracle | Retail POS, Operations & Subscription Software',
    description:
      'Bring point of sale, inventory, branch operations, and subscription management together with Synoracle software for retail businesses.',
    keywords:
      'Synoracle, Synoracle POS, POS software, point of sale software, retail POS system, retail operations software, subscription management',
  },
  '/about': {
    title: 'About Synoracle | Retail Technology',
    description:
      'Learn about Synoracle and our software for point of sale, retail operations, branch management, and subscriptions.',
    keywords: 'about Synoracle, retail technology, POS company, retail software',
  },
  '/solutions': {
    title: 'Retail POS & Operations Solutions | Synoracle',
    description:
      'Explore Synoracle solutions for point of sale, inventory, branch operations, and subscription management.',
    keywords: 'retail POS solutions, point of sale, inventory software, branch management, Synoracle',
  },
  '/features': {
    title: 'POS & Retail Operations Features | Synoracle',
    description:
      'Explore Synoracle features for POS checkout, inventory control, retail branches, and subscription operations.',
    keywords: 'POS features, retail inventory management, branch operations, Synoracle POS',
  },
  '/pricing': {
    title: 'Synoracle Plans & Pricing | Retail POS Software',
    description:
      'Compare Synoracle Starter, Professional, and Enterprise plans and choose monthly or yearly billing.',
    keywords: 'Synoracle pricing, POS software pricing, retail software plans, enterprise POS',
  },
  '/download': {
    title: 'Download Synoracle POS | POS Software for Retail',
    description:
      'Download Synoracle POS installers for supported devices. Find available terminal, store manager, and owner companion packages.',
    keywords:
      'Synoracle POS download, POS software download, retail POS installer, point of sale software, Synoracle downloads',
  },
  '/faq': {
    title: 'Synoracle FAQ | POS, Plans & Subscriptions',
    description:
      'Find answers about Synoracle POS, retail operations software, subscription plans, and onboarding.',
    keywords: 'Synoracle FAQ, POS software questions, retail software support, subscription plans',
  },
  '/contact': {
    title: 'Contact Synoracle | POS Sales & Enterprise Plans',
    description:
      'Contact Synoracle about POS software, enterprise plans, retail deployment, and branch onboarding.',
    keywords: 'contact Synoracle, POS sales, enterprise POS, retail software consultation',
  },
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function updatePageMetadata(path: AppRoute) {
  const seo = ROUTE_SEO[path];
  const origin = window.location.origin;
  const canonicalUrl = new URL(path, origin).href;
  const imageUrl = new URL('/assets/synoracle-banner.webp', origin).href;
  const logoUrl = new URL('/assets/synoracle-logo.webp', origin).href;

  document.title = seo.title;
  setMeta('name', 'description', seo.description);
  setMeta('name', 'keywords', seo.keywords);
  setMeta('name', 'robots', 'index,follow,max-image-preview:large,max-snippet:-1');
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', 'Synoracle');
  setMeta('property', 'og:title', seo.title);
  setMeta('property', 'og:description', seo.description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', imageUrl);
  setMeta('property', 'og:image:alt', 'Synoracle retail software');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', seo.title);
  setMeta('name', 'twitter:description', seo.description);
  setMeta('name', 'twitter:image', imageUrl);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Synoracle Technologies',
      url: origin,
      logo: logoUrl,
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Synoracle',
      url: origin,
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      isPartOf: { '@id': websiteId },
    },
  ];

  if (path === '/download') {
    graph.push({
      '@type': 'SoftwareApplication',
      name: 'Synoracle POS',
      applicationCategory: 'BusinessApplication',
      description: seo.description,
      url: canonicalUrl,
    });
  }

  let structuredData = document.getElementById('synoracle-structured-data');
  if (!structuredData) {
    structuredData = document.createElement('script');
    structuredData.id = 'synoracle-structured-data';
    structuredData.setAttribute('type', 'application/ld+json');
    document.head.appendChild(structuredData);
  }
  structuredData.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}

function AppContent() {
  const { currentPath, searchParams, navigate, clearSearch } = useRouter();
  const { resize } = useSmoothScroll();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');
  const [sceneReady, setSceneReady] = useState(false);

  // Keep the mobile globe immediate while deferring desktop WebGL until after first paint.
  useEffect(() => {
    setSceneReady(false);
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    let timerId = 0;
    const syncScene = () => {
      window.clearTimeout(timerId);
      if (!desktopQuery.matches) {
        setSceneReady(true);
      } else {
        timerId = window.setTimeout(() => setSceneReady(true), 2500);
      }
    };

    syncScene();
    desktopQuery.addEventListener('change', syncScene);
    return () => {
      window.clearTimeout(timerId);
      desktopQuery.removeEventListener('change', syncScene);
    };
  }, [currentPath]);

  // Sync route metadata and Lenis dimensions after route switches.
  useEffect(() => {
    updatePageMetadata(currentPath);
    const timerId = window.setTimeout(() => resize(), 280);
    return () => window.clearTimeout(timerId);
  }, [currentPath, resize]);

  const handleSelectPlanFromPricing = useCallback(
    (plan: PlanTier) => {
      if (plan.id === 'enterprise') {
        navigate('/contact?plan=enterprise');
        return;
      }
      navigate(`/contact?plan=${plan.id}&cycle=${billingCycle}`);
    },
    [billingCycle, navigate]
  );

  const rawPlan = searchParams.get('plan');
  const preselectedPlanParam: PlanId | null =
    rawPlan === 'starter' || rawPlan === 'professional' || rawPlan === 'enterprise'
      ? rawPlan
      : null;

  const rawCycle = searchParams.get('cycle');
  const preselectedCycleParam: BillingCycle | null =
    rawCycle === 'monthly' || rawCycle === 'yearly' ? rawCycle : null;

  return (
    <SceneProvider currentPath={currentPath}>
      <Suspense fallback={null}>
        {sceneReady && <SceneCanvas />}
      </Suspense>

      <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip text-slate-100">
        <Navbar currentPath={currentPath} onNavigate={navigate} />

        <main className="flex-1 min-w-0">
          <div key={currentPath} className="syn-page-enter min-w-0">
            <Suspense fallback={<SynoracleLogoLoader variant="route" />}>
              {currentPath === '/' && <HomePage onNavigate={navigate} />}

              {currentPath === '/about' && <AboutPage onNavigate={navigate} />}

              {currentPath === '/solutions' && <SolutionsPage onNavigate={navigate} />}

              {currentPath === '/features' && <FeaturesPage onNavigate={navigate} />}

              {currentPath === '/pricing' && (
                <PricingPage
                  billingCycle={billingCycle}
                  onChangeBillingCycle={setBillingCycle}
                  onSelectPlan={handleSelectPlanFromPricing}
                  onContactSales={() => navigate('/contact')}
                />
              )}

              {currentPath === '/download' && <DownloadPage />}

              {currentPath === '/faq' && <FaqPage onNavigate={navigate} />}

              {currentPath === '/contact' && (
                <ContactPage
                  defaultBillingCycle={billingCycle}
                  selectedPlanId={preselectedPlanParam}
                  selectedCycle={preselectedCycleParam}
                  onClearSelectedPlan={clearSearch}
                />
              )}
            </Suspense>
          </div>
        </main>

        <Footer currentPath={currentPath} onNavigate={navigate} />
        <ScrollToTopButton />
      </div>
    </SceneProvider>
  );
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <AppContent />
    </SmoothScrollProvider>
  );
}
