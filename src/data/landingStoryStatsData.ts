import { AppRoute } from '../hooks/useRouter';

export interface StoryStage {
  id: 'discover' | 'imagine' | 'build' | 'transform' | 'connect';
  number: string;
  phase: string;
  headline: string;
  summary: string;
  deliverable: string;
  metricLabel: string;
  metricValue: string;
  targetRoute: AppRoute;
  ctaLabel: string;
  accentHex: string;
  glowRgba: string;
  ringAngle: number;
}

export interface EnterpriseStatItem {
  id: string;
  number: string;
  category: string;
  label: string;
  numericValue: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unitContext: string;
  description: string;
  span: 'hero' | 'tall' | 'standard';
  /**
   * Set to false for verified platform SLAs/specifications already defined in Synoracle plans,
   * or true for organization-level values you can edit directly below.
   */
  isEditablePlaceholder?: boolean;
}

export const STORYTELLING_STAGES: StoryStage[] = [
  {
    id: 'discover',
    number: '01',
    phase: 'Discover',
    headline: 'Understand business workflows before writing code',
    summary:
      'Map point-of-sale counters, online storefronts, inventory handoffs, and manual bottlenecks into a clear technical scope.',
    deliverable: 'Product & workflow blueprint',
    metricLabel: 'Focus Area',
    metricValue: 'Operational Clarity',
    targetRoute: '/about',
    ctaLabel: 'Explore Our Approach',
    accentHex: '#4F46E5',
    glowRgba: 'rgba(79, 70, 229, 0.34)',
    ringAngle: 0,
  },
  {
    id: 'imagine',
    number: '02',
    phase: 'Products',
    headline: 'Simplify daily store operations with Synoracle POS',
    summary:
      'Unify counter sales, barcode billing, inventory control, and branch reporting across Windows terminals and Android companion apps.',
    deliverable: 'Synoracle POS Ecosystem',
    metricLabel: 'Flagship Launch',
    metricValue: 'Sales · Stock · Reports',
    targetRoute: '/download',
    ctaLabel: 'Explore POS Releases',
    accentHex: '#00C896',
    glowRgba: 'rgba(0, 200, 150, 0.34)',
    ringAngle: 42,
  },
  {
    id: 'build',
    number: '03',
    phase: 'Web',
    headline: 'Craft responsive websites and e-commerce platforms',
    summary:
      'Build fast, accessible business websites, online stores, and custom web portals designed to represent your brand cleanly.',
    deliverable: 'Web & E-commerce Platforms',
    metricLabel: 'Web Focus',
    metricValue: 'Speed & Responsiveness',
    targetRoute: '/solutions',
    ctaLabel: 'View Solutions',
    accentHex: '#2563EB',
    glowRgba: 'rgba(37, 99, 235, 0.36)',
    ringAngle: 88,
  },
  {
    id: 'transform',
    number: '04',
    phase: 'Custom',
    headline: 'Engineer tailored software and automation systems',
    summary:
      'Turn unique operational ideas into bespoke software, internal dashboards, and automated workflows built around your requirements.',
    deliverable: 'Bespoke Digital Solutions',
    metricLabel: 'Delivery Model',
    metricValue: 'Tailored Architecture',
    targetRoute: '/features',
    ctaLabel: 'See Platform Capabilities',
    accentHex: '#F59E0B',
    glowRgba: 'rgba(245, 158, 11, 0.32)',
    ringAngle: 132,
  },
  {
    id: 'connect',
    number: '05',
    phase: 'Connect',
    headline: 'Unite software, storefronts, and cloud operations cleanly',
    summary:
      'Integrate APIs, webhooks, and predictable recurring plans so your technology grows smoothly alongside your business.',
    deliverable: 'Connected Cloud Foundation',
    metricLabel: 'Plan Structure',
    metricValue: 'Monthly & Yearly Options',
    targetRoute: '/contact',
    ctaLabel: 'Start a Conversation',
    accentHex: '#7C3AED',
    glowRgba: 'rgba(124, 58, 237, 0.36)',
    ringAngle: 176,
  },
];

/**
 * Editable Enterprise Statistics Configuration.
 * Verified platform SLAs & specs are paired with clearly flagged editable organization slots
 * (`isEditablePlaceholder: true`) so you can update company-specific totals in one place
 * without inventing unverified claims.
 */
export const ENTERPRISE_STATISTICS: EnterpriseStatItem[] = [
  {
    id: 'uptime-sla',
    number: '01',
    category: 'Platform Reliability',
    label: 'Measured Regional Cluster Uptime',
    numericValue: 99.98,
    decimals: 2,
    suffix: '%',
    unitContext: 'Multi-zone cloud continuity · Verified SLA',
    description:
      'Continuous high-availability operations across retail storefronts, warehouses, and accounting workspaces with automated failover.',
    span: 'hero',
    isEditablePlaceholder: false,
  },
  {
    id: 'sync-latency',
    number: '02',
    category: 'Data Velocity',
    label: 'Cross-Branch Ledger Sync',
    numericValue: 180,
    decimals: 0,
    prefix: '< ',
    suffix: 'ms',
    unitContext: 'Average regional API round-trip',
    description:
      'Sub-second counter checkouts and stock deductions synchronized immediately to central finance ledgers.',
    span: 'tall',
    isEditablePlaceholder: false,
  },
  {
    id: 'month-end-close',
    number: '03',
    category: 'Financial Impact',
    label: 'Faster Month-End Consolidation',
    numericValue: 42,
    decimals: 0,
    suffix: '%',
    unitContext: 'Measured multi-branch close gain',
    description:
      'Automated journal reconciliation replaces manual branch spreadsheet rollups.',
    span: 'standard',
    isEditablePlaceholder: false,
  },
  {
    id: 'cloud-suites',
    number: '04',
    category: 'Modular Coverage',
    label: 'Integrated Cloud Software Suites',
    numericValue: 4,
    decimals: 0,
    unitContext: 'POS · Finance · Payroll · Executive BI',
    description:
      'Core business modules engineered on one unified subscription core—expandable as operations grow.',
    span: 'standard',
    isEditablePlaceholder: true,
  },
  {
    id: 'years-engineering',
    number: '05',
    category: 'Platform Heritage',
    label: 'Years Engineering Cloud Operations',
    numericValue: 5,
    decimals: 0,
    suffix: '+',
    unitContext: 'Founded 2021 · Continuous releases',
    description:
      'Dedicated to replacing fragmented legacy servers with predictable, cloud-native multi-branch software.',
    span: 'standard',
    isEditablePlaceholder: true,
  },
  {
    id: 'backup-vault',
    number: '06',
    category: 'Data Continuity',
    label: 'Enterprise Vault Retention',
    numericValue: 365,
    decimals: 0,
    suffix: ' Days',
    unitContext: 'Geo-redundant encrypted snapshots',
    description:
      'Point-in-time recovery across Starter (30d), Professional (90d), and Enterprise (365d) tiers.',
    span: 'standard',
    isEditablePlaceholder: false,
  },
];
