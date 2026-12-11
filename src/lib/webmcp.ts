import { CATEGORIZED_FAQS } from '../data/pagesData';
import { FAQ_ITEMS, PLAN_TIERS, YEARLY_DISCOUNT_PERCENT } from '../data/pricingData';
import { ROUTE_SEO, VALID_ROUTES } from '../data/seoMetadata';
import type { AppRoute } from '../hooks/useRouter';

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => unknown | Promise<unknown>;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool: (tool: WebMcpToolDefinition) => void;
  };
}

let navigatorHandler: ((to: string) => void) | null = null;
let toolsRegistered = false;

export function setWebMcpNavigator(navigate: (to: string) => void) {
  navigatorHandler = navigate;
}

function serializePlan(plan: (typeof PLAN_TIERS)[number]) {
  return {
    id: plan.id,
    name: plan.name,
    currency: 'PKR',
    currencySymbol: 'Rs.',
    tagline: plan.tagline,
    audience: plan.audience,
    monthlyPricePkr: plan.monthlyPrice,
    yearlyPricePkr: plan.yearlyTotal,
    yearlyMonthlyEquivalentPkr: plan.yearlyMonthlyEquivalent,
    yearlyDiscountPercent: YEARLY_DISCOUNT_PERCENT,
    annualSavingsPkr: plan.annualSavingsAmount,
    oneTimeInstallationChargePkr: plan.installationCharge,
    limits: plan.limits,
    features: plan.features,
  };
}

export function registerWebMcpTools() {
  if (toolsRegistered || typeof navigator === 'undefined') return;
  const mc = (navigator as NavigatorWithModelContext).modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;

  toolsRegistered = true;

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'list_plans',
      description:
        'List all Synoracle POS subscription packages with PKR monthly pricing, 10%-discounted yearly pricing, and one-time installation charges.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: () => ({
        currency: 'PKR',
        yearlyDiscountPercent: YEARLY_DISCOUNT_PERCENT,
        plans: PLAN_TIERS.map(serializePlan),
      }),
    },
    {
      name: 'get_plan_details',
      description:
        'Get detailed pricing, installation charges, user/branch limits, and feature list for a specific Synoracle POS package (Silver or Gold).',
      inputSchema: {
        type: 'object',
        properties: {
          planId: {
            type: 'string',
            enum: ['starter', 'professional', 'silver', 'gold'],
            description: 'Plan identifier or package name (silver/starter or gold/professional).',
          },
          billingCycle: {
            type: 'string',
            enum: ['monthly', 'yearly'],
            description: 'Optional billing cycle to highlight.',
          },
        },
        required: ['planId'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const raw = String(input.planId ?? '').toLowerCase();
        const mappedId = raw === 'silver' ? 'starter' : raw === 'gold' ? 'professional' : raw;
        const plan = PLAN_TIERS.find((p) => p.id === mappedId);
        if (!plan) {
          return { error: `Unknown plan "${raw}". Valid plans are Silver (starter) and Gold (professional).` };
        }
        const cycle = input.billingCycle === 'yearly' ? 'yearly' : 'monthly';
        const subscriptionTotal =
          cycle === 'yearly' ? plan.yearlyTotal : plan.monthlyPrice;
        return {
          ...serializePlan(plan),
          selectedBillingCycle: cycle,
          selectedSubscriptionAmountPkr: subscriptionTotal,
          firstCycleWithInstallationPkr:
            typeof subscriptionTotal === 'number'
              ? subscriptionTotal + plan.installationCharge
              : null,
        };
      },
    },
    {
      name: 'list_pages',
      description: 'List all available routes and page summaries on the Synoracle website.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: () => ({
        pages: VALID_ROUTES.map((route) => ({
          route,
          title: ROUTE_SEO[route].title,
          description: ROUTE_SEO[route].description,
        })),
      }),
    },
    {
      name: 'navigate_to',
      description: 'Navigate the browser view to a valid Synoracle route path.',
      inputSchema: {
        type: 'object',
        properties: {
          route: {
            type: 'string',
            enum: VALID_ROUTES,
            description: 'Target route path such as /, /pricing, /solutions, or /contact.',
          },
        },
        required: ['route'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const target = String(input.route ?? '/') as AppRoute;
        if (!VALID_ROUTES.includes(target)) {
          return { error: `Invalid route "${target}".`, validRoutes: VALID_ROUTES };
        }
        if (navigatorHandler) {
          navigatorHandler(target);
        } else if (typeof window !== 'undefined') {
          window.history.pushState({}, '', target);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        return { navigatedTo: target, title: ROUTE_SEO[target].title };
      },
    },
    {
      name: 'get_faq',
      description:
        'Retrieve Synoracle frequently asked questions across billing, scaling, installation, and security.',
      inputSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['all', 'Billing & Plans', 'Scaling & Migration', 'Security & Gateway'],
            description: 'Optional FAQ category filter.',
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const category = typeof input.category === 'string' ? input.category : 'all';
        const detailed =
          category === 'all'
            ? CATEGORIZED_FAQS
            : CATEGORIZED_FAQS.filter((item) => item.category === category);
        return {
          category,
          pricingFaq: FAQ_ITEMS,
          categorizedFaq: detailed,
        };
      },
    },
  ];

  for (const tool of tools) {
    try {
      mc.registerTool(tool);
    } catch {
      // Ignore individual registration failure on unsupported browser flags
    }
  }
}
