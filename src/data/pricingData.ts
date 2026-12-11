
import {
  BenefitItem,
  ComparisonRow,
  FaqItem,
  PlanTier,
  TestimonialItem,
  WhySynoracleItem,
} from '../types/subscription';

export const YEARLY_DISCOUNT_PERCENT = 10;

// Installation charge is separate from the monthly subscription.
type PricingPlan = PlanTier & {
  installationCharge: number;
};

export const PLAN_TIERS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Silver',
    tagline: 'Essential POS management for everyday business operations.',
    audience: 'Small and single-location businesses',

    monthlyPrice: 3000,
    installationCharge: 4000,
    yearlyMonthlyEquivalent: 2700,
    yearlyTotal: 32400,
    annualSavingsAmount: 3600,

    limits: {
      users: 'Manager account and POS module',
      branches: 'Not specified',
      supportSla: 'Email and WhatsApp support',
    },

    features: [
      '2 POS terminals',
      'Manager account',
      'Email and WhatsApp support',
      'Daily automated backups',
      'Offline POS support',
      'Standard sales reports',
      'Advanced analytics dashboard',
    ],

    ctaLabel: 'Choose Silver',
  },
  {
    id: 'professional',
    name: 'Gold',
    tagline: 'Advanced POS management for growing businesses.',
    audience: 'Growing and multi-branch businesses',

    monthlyPrice: 6000,
    installationCharge: 5000,
    yearlyMonthlyEquivalent: 5400,
    yearlyTotal: 64800,
    annualSavingsAmount: 7200,

    highlighted: true,
    highlightLabel: 'Recommended',

    limits: {
      users: 'Dedicated owner and manager accounts',
      branches: 'Up to 3 branches',
      supportSla: 'Priority support (4-hour response)',
    },

    features: [
      'Up to 3 branches',
      'Unlimited POS terminals',
      'Dedicated owner permissions and management app',
      'Dedicated manager account',
      'Priority support (4-hour response)',
      'Custom analytics dashboard',
      'WhatsApp marketing tool',
      'API integration',
    ],

    ctaLabel: 'Choose Gold',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'terminals',
    category: 'POS Terminals',
    metric: 'Number of POS terminals',
    starter: '2 terminals',
    professional: 'Unlimited terminals',
    enterprise: '—',
  },
  {
    id: 'branches',
    category: 'Branches',
    metric: 'Supported business locations',
    starter: 'Not specified',
    professional: 'Up to 3 branches',
    enterprise: '—',
  },
  {
    id: 'accounts',
    category: 'Account Management',
    metric: 'Manager and owner access',
    starter: 'Manager account',
    professional: 'Dedicated owner and manager accounts',
    enterprise: '—',
  },
  {
    id: 'support',
    category: 'Customer Support',
    metric: 'Support channels and response',
    starter: 'Email and WhatsApp support',
    professional: 'Priority support (4-hour response)',
    enterprise: '—',
  },
  {
    id: 'backup',
    category: 'Data Backup',
    metric: 'Automated backups',
    starter: 'Daily automated backups',
    professional: 'Daily automated backups',
    enterprise: '—',
  },
  {
    id: 'offline',
    category: 'Offline Operations',
    metric: 'POS offline availability',
    starter: 'Supported',
    professional: 'Supported',
    enterprise: '—',
  },
  {
    id: 'analytics',
    category: 'Analytics',
    metric: 'Reports and analytics dashboard',
    starter: 'Standard sales reports and advanced analytics dashboard',
    professional: 'Custom analytics dashboard',
    enterprise: '—',
  },
  {
    id: 'marketing',
    category: 'Marketing',
    metric: 'WhatsApp marketing tools',
    starter: 'Not included',
    professional: 'Included',
    enterprise: '—',
  },
  {
    id: 'integrations',
    category: 'Integrations',
    metric: 'API integration',
    starter: 'Not included',
    professional: 'Included',
    enterprise: '—',
  },
];

export const SUBSCRIPTION_BENEFITS: BenefitItem[] = [
  {
    id: 'predictable-opex',
    number: '01',
    title: 'Predictable Recurring Spend',
    description:
      'Choose a predictable monthly subscription with transparent installation charges.',
    outcome: 'Clear monthly pricing',
  },
  {
    id: 'continuous-releases',
    number: '02',
    title: 'Continuous Improvements',
    description:
      'Keep your business software updated as the platform evolves.',
    outcome: 'Ongoing improvements',
  },
  {
    id: 'instant-scaling',
    number: '03',
    title: 'Business Growth',
    description:
      'Choose a package that matches your business requirements.',
    outcome: 'Flexible package options',
  },
  {
    id: 'managed-security',
    number: '04',
    title: 'Business Continuity',
    description:
      'Access the backup and operational capabilities included in your selected POS package.',
    outcome: 'Package-based support',
  },
];

export const WHY_SYNORACLE_ITEMS: WhySynoracleItem[] = [
  {
    id: 'unified-ledger',
    title: 'Simplified Business Operations',
    metric: 'Silver & Gold',
    metricContext: 'Two POS subscription packages',
    description:
      'Choose the POS package that matches your business requirements.',
    span: 'wide',
  },
  {
    id: 'built-for-speed',
    title: 'Flexible POS Setup',
    metric: '2 Plans',
    metricContext: 'Silver and Gold',
    description:
      'Select the package with the terminals, accounts and services your business needs.',
    span: 'standard',
  },
  {
    id: 'transparent-billing',
    title: 'Transparent Pricing',
    metric: 'Monthly & Yearly',
    metricContext: '10% off yearly billing',
    description:
      'View your monthly or yearly subscription and one-time installation charges separately.',
    span: 'standard',
  },
  {
    id: 'gateway-ready',
    title: 'Room to Grow',
    metric: 'Gold',
    metricContext: 'Multi-branch package',
    description:
      'Choose Gold for the listed multi-branch and additional management capabilities.',
    span: 'wide',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Automated branch transfers eliminated manual Friday stock reconciliations and cut inventory discrepancies by 68% in six weeks.',
    name: 'Tariq Mahmood',
    role: 'Chief Operating Officer',
    company: 'Al-Noor Distribution Group',
    impactMetric: '68% fewer stock discrepancies · 6 weeks',
  },
  {
    id: 't2',
    quote:
      'Moving to Synoracle yearly billing lowered our annual software spend by 22% with live visibility across all five retail branches.',
    name: 'Hannah Lindqvist',
    role: 'VP of Finance',
    company: 'Nordic Craft Retail',
    impactMetric: '22% lower software spend · 5 branches',
  },
  {
    id: 't3',
    quote:
      'Their onboarding engineers bridged our legacy ERP and customs portal in 19 days without interrupting a single active shipment.',
    name: 'David Chen',
    role: 'Director of Systems',
    company: 'Pacific Freight & Logistics',
    impactMetric: '19-day zero-downtime ERP bridge',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'billing-cycles',
    question: 'How much does each POS package cost?',
    answer:
      'Silver costs Rs. 3,000/month or Rs. 32,400/year (10% off Rs. 36,000) plus a one-time installation charge of Rs. 4,000. Gold costs Rs. 6,000/month or Rs. 64,800/year (10% off Rs. 72,000) plus a one-time installation charge of Rs. 5,000.',
  },
  {
    id: 'installation',
    question: 'Are installation charges recurring?',
    answer:
      'No. Installation charges are one-time charges, separate from the monthly subscription.',
  },
  {
    id: 'upgrade-downgrade',
    question: 'Can I upgrade from Silver to Gold?',
    answer:
      'Contact Synoracle to discuss upgrading your POS package and the applicable arrangements.',
  },
  {
    id: 'silver-package',
    question: 'What is included in the Silver package?',
    answer:
      'Silver includes 2 POS terminals, a manager account, email and WhatsApp support, daily automated backups, offline POS support, standard sales reports and an advanced analytics dashboard.',
  },
  {
    id: 'gold-package',
    question: 'What is included in the Gold package?',
    answer:
      'Gold includes up to 3 branches, unlimited POS terminals, dedicated owner permissions and management app, a dedicated manager account, priority support with a 4-hour response, custom analytics dashboard, WhatsApp marketing tool and API integration.',
  },
  {
    id: 'payment-security',
    question: 'How can I get started?',
    answer:
      'Contact the Synoracle team to discuss your business requirements, select a suitable package and arrange installation.',
  },
];
