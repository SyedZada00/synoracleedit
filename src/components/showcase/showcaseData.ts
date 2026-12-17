export type ShowcaseSceneId =
  | 'intro'
  | 'utility'
  | 'repair'
  | 'supermarket'
  | 'retail'
  | 'inventory'
  | 'analytics'
  | 'branches'
  | 'connected'
  | 'outro';

export type CoreSceneId = Exclude<ShowcaseSceneId, 'intro' | 'outro'>;
export type SceneCategory = 'preset' | 'platform' | 'slate';

export interface ShowcaseStepDefinition {
  id: ShowcaseSceneId;
  indexLabel: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  callout: string;
  durationMs: number;
  accentHex: string;
  category: SceneCategory;
  isCoreScene: boolean;
}

export const SHOWCASE_SEQUENCE: ShowcaseStepDefinition[] = [
  {
    id: 'intro',
    indexLabel: '00',
    title: 'Synoracle POS Suite',
    shortTitle: 'Intro',
    eyebrow: 'Adaptive Multi-Preset Architecture',
    callout: 'One unified POS core that adapts cleanly to utility stores, repair shops, marts, and retail counters.',
    durationMs: 2800,
    accentHex: '#A78BFA',
    category: 'slate',
    isCoreScene: false,
  },
  {
    id: 'utility',
    indexLabel: '01',
    title: 'Utility Stores',
    shortTitle: 'Utility Stores',
    eyebrow: 'Business Preset · Utility & Staples',
    callout: 'Quick-weight staple keys (1 kg–15 kg), batch expiry checks, and instant counter billing [F2].',
    durationMs: 6200,
    accentHex: '#00C896',
    category: 'preset',
    isCoreScene: true,
  },
  {
    id: 'repair',
    indexLabel: '02',
    title: 'Repair Jobs',
    shortTitle: 'Repair Jobs',
    eyebrow: 'Business Preset · Device & Service Workshops',
    callout: 'Job intake tickets, status tracking (Received -> Ready for pickup), Parts & Stock, and pickup settlement.',
    durationMs: 6400,
    accentHex: '#3B82F6',
    category: 'preset',
    isCoreScene: true,
  },
  {
    id: 'supermarket',
    indexLabel: '03',
    title: 'Supermarkets & Marts',
    shortTitle: 'Supermarkets',
    eyebrow: 'Business Preset · High-Volume Grocery',
    callout: 'Rapid barcode scanning [F1], Cash + Bank split tenders, expired-batch blocking, and multi-lane sync.',
    durationMs: 6200,
    accentHex: '#C952EC',
    category: 'preset',
    isCoreScene: true,
  },
  {
    id: 'retail',
    indexLabel: '04',
    title: 'Retail Shops',
    shortTitle: 'Retail Shops',
    eyebrow: 'Business Preset · Storefront & Accessories',
    callout: 'Shopkeeper catalog billing, customer phone capture, WhatsApp outreach readiness, and daily closeouts.',
    durationMs: 6200,
    accentHex: '#F6DFB8',
    category: 'preset',
    isCoreScene: true,
  },
  {
    id: 'inventory',
    indexLabel: '05',
    title: 'Stockroom & Inventory',
    shortTitle: 'Stockroom',
    eyebrow: 'POS Manager · Stockroom',
    callout: 'Batch-aware receiving, warehouse transfers, expiry monitoring, and stockroom-only supplies control.',
    durationMs: 6200,
    accentHex: '#E11D48',
    category: 'platform',
    isCoreScene: true,
  },
  {
    id: 'analytics',
    indexLabel: '06',
    title: 'Business Analytics',
    shortTitle: 'Analytics',
    eyebrow: 'POS Manager · Business Reports',
    callout: 'Daily sales & collections charts, payment method breakdown, top products, and Excel/PDF exports.',
    durationMs: 6200,
    accentHex: '#38BDF8',
    category: 'platform',
    isCoreScene: true,
  },
  {
    id: 'branches',
    indexLabel: '07',
    title: 'Multi-Branch & Themes',
    shortTitle: 'Multi-Branch',
    eyebrow: 'Gold Plan · Centralized Operations',
    callout: 'Synchronize up to 3 branches, role-based access, FBR receipts, and custom Manager appearance themes.',
    durationMs: 6200,
    accentHex: '#DDA7FF',
    category: 'platform',
    isCoreScene: true,
  },
  {
    id: 'connected',
    indexLabel: '08',
    title: 'Connected Applications',
    shortTitle: 'Connected Apps',
    eyebrow: 'Desktop · Manager · Owner Companion',
    callout: 'Offline-resilient counter terminals synced seamlessly with Store Manager and Owner Companion.',
    durationMs: 6400,
    accentHex: '#A78BFA',
    category: 'platform',
    isCoreScene: true,
  },
  {
    id: 'outro',
    indexLabel: '09',
    title: 'Tailored to Every Counter',
    shortTitle: 'Summary',
    eyebrow: 'Synoracle Technologies',
    callout: 'Utility Stores · Repair Jobs · Supermarkets · Retail Shops · One Synoracle Core.',
    durationMs: 3600,
    accentHex: '#C952EC',
    category: 'slate',
    isCoreScene: false,
  },
];

export const PRESET_SCENES = SHOWCASE_SEQUENCE.filter((s) => s.category === 'preset');
export const PLATFORM_SCENES = SHOWCASE_SEQUENCE.filter((s) => s.category === 'platform');
export const CORE_SCENES = SHOWCASE_SEQUENCE.filter((s) => s.isCoreScene);

/* --- Preset 1: Utility Stores --- */
export const UTILITY_WEIGHT_CHIPS = ['1 kg', '5 kg', '10 kg', '12 kg', '15 kg'] as const;

export const UTILITY_STORE_PRODUCTS = [
  { id: 'u1', name: 'Basmati Rice Bag', weight: '5 kg', sku: 'UT-101', price: 1650, stock: 34, batch: 'B-402 · Exp 09/27' },
  { id: 'u2', name: 'Cooking Oil Tin', weight: '5 kg', sku: 'UT-104', price: 2840, stock: 19, batch: 'B-411 · Exp 11/27' },
  { id: 'u3', name: 'Chakki Atta Sack', weight: '10 kg', sku: 'UT-109', price: 1420, stock: 42, batch: 'B-418 · Exp 06/27' },
  { id: 'u4', name: 'Refined Sugar Pack', weight: '1 kg', sku: 'UT-115', price: 155, stock: 88, batch: 'B-422 · Exp 12/27' },
] as const;

/* --- Preset 2: Repair Jobs (Grounded in Doc1 Page 4) --- */
export const REPAIR_TICKETS = [
  {
    jobId: 'Job #11',
    device: 'Samsung',
    customer: 'Usman',
    phone: '033224242',
    service: 'Panel Change',
    estimate: 5000,
    advance: 0,
    partUsed: 'Samsung OLED Panel (-1 stock)',
  },
  {
    jobId: 'Job #12',
    device: 'iPhone 12',
    customer: 'Hamza',
    phone: '030188421',
    service: 'Charging IC',
    estimate: 3800,
    advance: 1000,
    partUsed: 'Lightning Flex Kit',
  },
] as const;

/* --- Preset 3: Supermarkets & Marts --- */
export const SUPERMARKET_BASKET = [
  { sku: '896100420192', name: 'Fresh Milk 1L Pack', qty: 3, price: 290, aisle: 'Dairy · B2' },
  { sku: '896100780441', name: 'Olive Oil Virgin 1L', qty: 1, price: 2150, aisle: 'Pantry · A4' },
  { sku: '896100991205', name: 'Farm Eggs Tray (30s)', qty: 1, price: 780, aisle: 'Fresh · C1' },
] as const;

/* --- Preset 4: Retail Shops (Grounded in Doc1 Page 3) --- */
export const RETAIL_SHOP_PRODUCTS = [
  { id: 'r1', name: 'protector', sku: 'SKU-104', price: 200, stock: 26, category: 'Accessories' },
  { id: 'r2', name: 'Tempered Glass Pro', sku: 'SKU-208', price: 850, stock: 18, category: 'Display' },
  { id: 'r3', name: 'USB-C Fast Adapter', sku: 'SKU-312', price: 1450, stock: 14, category: 'Charging' },
  { id: 'r4', name: 'Braided Data Cable', sku: 'SKU-419', price: 450, stock: 31, category: 'Charging' },
] as const;

/* --- Shared Stockroom / Analytics / Multi-Branch Data --- */
export interface StockroomRow {
  item: string;
  unit: string;
  beforeStock: number;
  afterStock: number;
  lowAlert: number;
  costAfter: string;
}

export const STOCKROOM_ITEMS: StockroomRow[] = [
  { item: 'Tempered Glass Pro', unit: 'pcs', beforeStock: 4, afterStock: 44, lowAlert: 10, costAfter: 'Rs. 18,400' },
  { item: 'protector', unit: 'pcs', beforeStock: 26, afterStock: 26, lowAlert: 12, costAfter: 'Rs. 3,120' },
  { item: 'iPhone Display Kit', unit: 'units', beforeStock: 3, afterStock: 15, lowAlert: 5, costAfter: 'Rs. 64,500' },
  { item: 'USB-C Fast Adapter', unit: 'pcs', beforeStock: 14, afterStock: 14, lowAlert: 6, costAfter: 'Rs. 11,900' },
];

export const REPORT_CHART_POINTS = [
  { date: '12-01', sales: 18, collected: 18, valueLabel: 'Rs. 22,000' },
  { date: '12-04', sales: 24, collected: 24, valueLabel: 'Rs. 28,400' },
  { date: '12-07', sales: 92, collected: 92, valueLabel: 'Rs. 110,200' },
  { date: '12-10', sales: 32, collected: 32, valueLabel: 'Rs. 38,500' },
  { date: '12-13', sales: 44, collected: 44, valueLabel: 'Rs. 52,900' },
  { date: '12-16', sales: 76, collected: 76, valueLabel: 'Rs. 91,400' },
];

export const APPEARANCE_PRESETS = [
  { name: 'Obsidian Studio', top: '#090D16', accent: '#00C896', note: 'Crisp dark architectural minimal' },
  { name: 'Midnight Slate', top: '#0C162D', accent: '#3B82F6', note: 'Deep sapphire high-contrast crisp' },
  { name: 'Velvet Ledger', top: '#1C112B', accent: '#C952EC', note: 'Deep editorial plum & violet' },
] as const;

export const BRANCH_NODES = [
  {
    name: 'Acra Main Branch',
    code: 'BR-01',
    terminals: '3 Terminals Online',
    revenue: 'Rs. 152,950',
    roleFocus: 'Owner & Manager',
  },
  {
    name: 'Gulberg Flagship',
    code: 'BR-02',
    terminals: '2 Terminals Online',
    revenue: 'Rs. 94,200',
    roleFocus: 'Store Manager',
  },
  {
    name: 'Johar Annex Counter',
    code: 'BR-03',
    terminals: '2 Terminals Online',
    revenue: 'Rs. 68,450',
    roleFocus: 'Cashier & Repair',
  },
] as const;
