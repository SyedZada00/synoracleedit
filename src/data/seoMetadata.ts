import type { AppRoute } from '../hooks/useRouter';

export interface RouteSeoEntry {
  title: string;
  description: string;
  keywords: string;
}

export const SITE_ORIGIN = 'https://synoracle.com';

export const VALID_ROUTES: AppRoute[] = [
  '/',
  '/about',
  '/solutions',
  '/features',
  '/pricing',
  '/download',
  '/faq',
  '/contact',
];

export const ROUTE_SEO: Record<AppRoute, RouteSeoEntry> = {
  '/': {
    title: 'Synoracle | Retail POS, Operations & Subscription Software',
    description:
      'Bring point of sale, inventory, branch operations, and subscription management together with Synoracle software for retail businesses.',
    keywords: 'Synoracle, POS software, point of sale software, retail POS system',
  },
  '/about': {
    title: 'About Synoracle | Retail Technology',
    description:
      'Learn about Synoracle and our software for point of sale, retail operations, branch management, and subscriptions.',
    keywords: 'about Synoracle, retail technology, POS company',
  },
  '/solutions': {
    title: 'Retail POS & Operations Solutions | Synoracle',
    description:
      'Explore Synoracle solutions for point of sale, inventory, branch operations, and subscription management.',
    keywords: 'retail POS solutions, point of sale, inventory software',
  },
  '/features': {
    title: 'POS & Retail Operations Features | Synoracle',
    description:
      'Explore Synoracle features for POS checkout, inventory control, retail branches, and subscription operations.',
    keywords: 'POS features, retail inventory management',
  },
  '/pricing': {
    title: 'Synoracle Plans & Pricing | Retail POS Software',
    description:
      'Compare Synoracle Silver and Gold POS packages in PKR (Rs.) with monthly subscriptions and one-time installation charges.',
    keywords: 'Synoracle pricing, POS software pricing, PKR',
  },
  '/download': {
    title: 'Download Synoracle POS | POS Software for Retail',
    description: 'Download Synoracle POS installers for supported devices.',
    keywords: 'Synoracle POS download, POS software download',
  },
  '/faq': {
    title: 'Synoracle FAQ | POS, Plans & Subscriptions',
    description: 'Find answers about Synoracle POS, retail operations software, and onboarding.',
    keywords: 'Synoracle FAQ, POS software questions',
  },
  '/contact': {
    title: 'Contact Synoracle | POS Sales & Enterprise Plans',
    description:
      'Contact Synoracle about POS software, enterprise plans, and retail deployment.',
    keywords: 'contact Synoracle, POS sales, enterprise POS',
  },
};

export function buildStructuredDataGraph(path: AppRoute, origin: string) {
  const seo = ROUTE_SEO[path];
  const canonicalUrl = new URL(path, origin).href;
  const logoUrl = new URL('/assets/synoracle-logo.webp', origin).href;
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

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
