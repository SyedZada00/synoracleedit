import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { SynoracleLogoLoader } from './components/SynoracleLogoLoader';
import { SceneProvider } from './context/SceneContext';
import { SmoothScrollProvider, useSmoothScroll } from './context/SmoothScrollContext';
import { buildStructuredDataGraph, ROUTE_SEO } from './data/seoMetadata';
import { AppRoute, useRouter } from './hooks/useRouter';
import { setWebMcpNavigator } from './lib/webmcp';
import { HomePage } from './pages/HomePage';
import { BillingCycle, PlanId, PlanTier } from './types/subscription';

const loadSceneCanvas = () =>
  import('./components/3d/SceneCanvas').then((m) => ({ default: m.SceneCanvas }));

if (typeof window !== 'undefined') {
  void loadSceneCanvas();
}

const SceneCanvas = lazy(loadSceneCanvas);

const loadAboutPage = () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }));
const loadSolutionsPage = () =>
  import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage }));
const loadFeaturesPage = () =>
  import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage }));
const loadPricingPage = () =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }));
const loadFaqPage = () => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }));
const loadContactPage = () =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }));
const loadDownloadPage = () =>
  import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage }));

const AboutPage = lazy(loadAboutPage);
const SolutionsPage = lazy(loadSolutionsPage);
const FeaturesPage = lazy(loadFeaturesPage);
const PricingPage = lazy(loadPricingPage);
const FaqPage = lazy(loadFaqPage);
const ContactPage = lazy(loadContactPage);
const DownloadPage = lazy(loadDownloadPage);

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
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

  let structuredData = document.getElementById('synoracle-structured-data');
  if (!structuredData) {
    structuredData = document.createElement('script');
    structuredData.id = 'synoracle-structured-data';
    structuredData.setAttribute('type', 'application/ld+json');
    document.head.appendChild(structuredData);
  }
  structuredData.textContent = JSON.stringify(buildStructuredDataGraph(path, origin));
}

function AppContent() {
  const { currentPath, searchParams, navigate, clearSearch } = useRouter();
  const { resize } = useSmoothScroll();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);

    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    if (conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') {
      return;
    }

    const prefetchRoutes = () => {
      void loadPricingPage();
      void loadSolutionsPage();
      void loadFeaturesPage();
      void loadAboutPage();
      void loadDownloadPage();
      void loadFaqPage();
      void loadContactPage();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId = 0;
    let timeoutId = 0;
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(prefetchRoutes, { timeout: 1800 });
    } else {
      timeoutId = window.setTimeout(prefetchRoutes, 1200);
    }

    return () => {
      if (idleId && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  useEffect(() => {
    setWebMcpNavigator(navigate);
    updatePageMetadata(currentPath);
    const timerId = window.setTimeout(() => resize(), 280);
    return () => window.clearTimeout(timerId);
  }, [currentPath, navigate, resize]);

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#160543] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:ring-2 focus:ring-violet-400"
      >
        Skip to main content
      </a>

      {clientReady && (
        <Suspense fallback={null}>
          <SceneCanvas />
        </Suspense>
      )}

      <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip text-slate-100">
        <Navbar currentPath={currentPath} onNavigate={navigate} />

        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 focus:outline-none">
          <div className="min-w-0">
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