import type {
  CatalogItem,
  CategoryId,
  DietaryPreferences,
  PartyPlan,
  PartyTheme,
  PartyType,
} from '../types/party';

export const IMAGES = {
  heroRooftop: '/src/assets/images/hero_rooftop_dinner_1798127977850.jpg',
  food: '/src/assets/images/cat_food_catering_1798127977887.jpg',
  drinks: '/src/assets/images/cat_drinks_bar_1798127978607.jpg',
  tableware: '/src/assets/images/cat_tableware_1798127978379.jpg',
  decor: '/src/assets/images/cat_decor_lighting_1798127979683.jpg',
  favors: '/src/assets/images/cat_favors_games_1798127979201.jpg',
} as const;

export const FREE_DELIVERY_THRESHOLD = 150;
export const DELIVERY_FEE = 12.95;
export const ESTIMATED_TAX_RATE = 0.0825;

export const CYMBALMART_STORES = [
  'CymbalMart Midtown #104',
  'CymbalMart Westside Market #218',
  'CymbalMart Harborview #309',
  'CymbalMart Oakridge Supercenter #412',
];

export const FULFILLMENT_WINDOWS = [
  'Today, 4:00 PM – 6:00 PM',
  'Tomorrow, 9:00 AM – 11:00 AM',
  'Tomorrow, 1:00 PM – 3:00 PM',
  'Event Morning, 8:30 AM – 10:30 AM',
  'Event Afternoon, 12:00 PM – 2:00 PM',
];

export interface PartyTypeMeta {
  id: PartyType;
  label: string;
  description: string;
  defaultTheme: PartyTheme;
  defaultGuests: number;
  defaultKids: number;
  defaultBudgetPerGuest: number;
  defaultDuration: number;
}

export const PARTY_TYPES: PartyTypeMeta[] = [
  {
    id: 'birthday',
    label: 'Milestone Birthday',
    description: 'Candles, cake or tartlets, shared boards, and evening drinks',
    defaultTheme: 'rooftop-dinner',
    defaultGuests: 18,
    defaultKids: 0,
    defaultBudgetPerGuest: 38,
    defaultDuration: 4,
  },
  {
    id: 'dinner-party',
    label: 'Dinner Party',
    description: 'Table linens, taper candles, grazing starters, and wine pairings',
    defaultTheme: 'rooftop-dinner',
    defaultGuests: 12,
    defaultKids: 0,
    defaultBudgetPerGuest: 44,
    defaultDuration: 4,
  },
  {
    id: 'bbq-cookout',
    label: 'Backyard BBQ',
    description: 'Grill skewers, slider kits, cooler ice, and casual eco tableware',
    defaultTheme: 'backyard-bbq',
    defaultGuests: 24,
    defaultKids: 6,
    defaultBudgetPerGuest: 26,
    defaultDuration: 5,
  },
  {
    id: 'brunch',
    label: 'Weekend Brunch',
    description: 'Pastries, seasonal fruit, cold brew, and bright citrus spritzes',
    defaultTheme: 'garden-brunch',
    defaultGuests: 14,
    defaultKids: 2,
    defaultBudgetPerGuest: 28,
    defaultDuration: 3,
  },
  {
    id: 'cocktail-hour',
    label: 'Cocktail Hour',
    description: 'Zero-proof and sparkling pours, garnishes, and bite-sized snacks',
    defaultTheme: 'cocktail-night',
    defaultGuests: 20,
    defaultKids: 0,
    defaultBudgetPerGuest: 34,
    defaultDuration: 3,
  },
  {
    id: 'kids-party',
    label: 'Kids Party',
    description: 'Finger foods, lemonade, craft kits, favor boxes, and cake candles',
    defaultTheme: 'kids-craft',
    defaultGuests: 16,
    defaultKids: 10,
    defaultBudgetPerGuest: 22,
    defaultDuration: 3,
  },
];

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  targetShare: number;
  aisle: string;
  image?: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'food',
    label: 'Food & Catering',
    shortLabel: 'Food',
    targetShare: 0.36,
    aisle: 'Aisle 2 · Fresh Deli & Bakery',
    image: IMAGES.food,
  },
  {
    id: 'drinks',
    label: 'Drinks & Bar',
    shortLabel: 'Drinks',
    targetShare: 0.22,
    aisle: 'Aisle 6 · Beverages',
    image: IMAGES.drinks,
  },
  {
    id: 'tableware',
    label: 'Tableware & Linens',
    shortLabel: 'Tableware',
    targetShare: 0.14,
    aisle: 'Aisle 9 · Home & Table',
    image: IMAGES.tableware,
  },
  {
    id: 'decor',
    label: 'Decor & Lighting',
    shortLabel: 'Decor',
    targetShare: 0.13,
    aisle: 'Aisle 12 · Seasonal & Floral',
    image: IMAGES.decor,
  },
  {
    id: 'favors',
    label: 'Favors & Activities',
    shortLabel: 'Activities',
    targetShare: 0.08,
    aisle: 'Aisle 14 · Gifts & Games',
    image: IMAGES.favors,
  },
  {
    id: 'equipment',
    label: 'Serving & Setup',
    shortLabel: 'Setup',
    targetShare: 0.07,
    aisle: 'Aisle 15 · Patio & Storage',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>,
);

export const THEME_META: Record<
  PartyTheme,
  { label: string; subtitle: string; heroImage: string; defaultBudgetPerGuest: number }
> = {
  'rooftop-dinner': {
    label: 'Rooftop Dinner',
    subtitle: 'Candlelit evening dining with botanical spritzes and shared boards',
    heroImage: IMAGES.heroRooftop,
    defaultBudgetPerGuest: 42,
  },
  'backyard-bbq': {
    label: 'Backyard BBQ',
    subtitle: 'Relaxed outdoor cookout with skewers, chilled drinks, and lawn games',
    heroImage: IMAGES.food,
    defaultBudgetPerGuest: 28,
  },
  'kids-craft': {
    label: 'Kids Craft Party',
    subtitle: 'Hands-on table activities, finger foods, fruit punches, and favor kits',
    heroImage: IMAGES.favors,
    defaultBudgetPerGuest: 22,
  },
  'cocktail-night': {
    label: 'Cocktail Night',
    subtitle: 'Small bites, citrus mixers, coupes, and warm ambient votives',
    heroImage: IMAGES.drinks,
    defaultBudgetPerGuest: 38,
  },
  'garden-brunch': {
    label: 'Garden Brunch',
    subtitle: 'Pastry boards, sparkling mocktails, linen napkins, and eucalyptus',
    heroImage: IMAGES.decor,
    defaultBudgetPerGuest: 30,
  },
};

export const CATALOG: CatalogItem[] = [
  // FOOD & CATERING
  {
    id: 'food-grazing-board',
    name: 'Artisan Cheese & Fig Grazing Board',
    category: 'food',
    vendor: 'CymbalMart Fresh Deli',
    aisle: 'Aisle 2 · Deli Counter',
    price: 54.0,
    unitLabel: 'serves 10',
    servesPerUnit: 10,
    tier: 'premium',
    ecoFriendly: true,
    dietary: ['vegetarian'],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Aged brie, manchego, seasonal figs, Castelvetrano olives, raw honeycomb, and seeded crisps.',
    swapGroup: 'starter-board',
    keywords: ['cheese', 'grazing', 'charcuterie', 'board', 'appetizer', 'starter'],
    essential: true,
  },
  {
    id: 'food-meze-vegan',
    name: 'Roasted Garlic Hummus & Meze Platter',
    category: 'food',
    vendor: 'CymbalMart Fresh Deli',
    aisle: 'Aisle 2 · Deli Counter',
    price: 34.0,
    unitLabel: 'serves 10',
    servesPerUnit: 10,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'dairy-free', 'gluten-free'],
    themes: ['rooftop-dinner', 'backyard-bbq', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Whipped hummus, baba ghanoush, marinated artichoke hearts, cucumbers, and rice crackers.',
    swapGroup: 'starter-board',
    keywords: ['vegan', 'hummus', 'meze', 'appetizer', 'gluten-free', 'dairy-free', 'starter', 'plant'],
  },
  {
    id: 'food-skewers-veg',
    name: 'Herb-Marinated Veggie & Halloumi Skewers',
    category: 'food',
    vendor: 'CymbalMart Grill & Prep',
    aisle: 'Aisle 3 · Prepared Foods',
    price: 34.0,
    unitLabel: 'tray of 24',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: false,
    dietary: ['vegetarian', 'gluten-free'],
    themes: ['backyard-bbq', 'rooftop-dinner', 'cocktail-night'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Ready-to-grill or oven-finish zucchini, cherry tomato, red onion, and halloumi skewers.',
    swapGroup: 'main-entree',
    keywords: ['skewers', 'grill', 'bbq', 'vegetarian', 'halloumi', 'entree', 'main'],
  },
  {
    id: 'food-slider-kit',
    name: 'Brioche Slider Kit (Beef & Portobello)',
    category: 'food',
    vendor: 'CymbalMart Grill & Prep',
    aisle: 'Aisle 3 · Prepared Foods',
    price: 46.0,
    unitLabel: 'box of 16',
    servesPerUnit: 8,
    tier: 'standard',
    ecoFriendly: false,
    dietary: [],
    themes: ['backyard-bbq', 'kids-craft', 'cocktail-night'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: '12 grass-fed mini patties and 4 marinated portobello caps with soft brioche buns and pickles.',
    swapGroup: 'main-entree',
    keywords: ['sliders', 'burgers', 'bbq', 'meat', 'kids', 'main', 'entree'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'food-pasta-salad',
    name: 'Heirloom Tomato & Basil Orzo Bowl',
    category: 'food',
    vendor: 'CymbalMart Fresh Deli',
    aisle: 'Aisle 2 · Deli Counter',
    price: 24.0,
    unitLabel: 'serves 10',
    servesPerUnit: 10,
    tier: 'value',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'dairy-free'],
    themes: ['rooftop-dinner', 'backyard-bbq', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Lemon-olive oil orzo tossed with blistered tomatoes, fresh basil, and toasted pumpkin seeds.',
    swapGroup: 'side-dish',
    keywords: ['salad', 'pasta', 'orzo', 'side', 'vegan', 'budget', 'cheap'],
    kidsFriendly: true,
  },
  {
    id: 'food-fruit-skewers',
    name: 'Seasonal Melon & Berry Platter',
    category: 'food',
    vendor: 'CymbalMart Produce',
    aisle: 'Aisle 1 · Produce',
    price: 22.0,
    unitLabel: 'serves 12',
    servesPerUnit: 12,
    tier: 'value',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'],
    themes: ['kids-craft', 'garden-brunch', 'backyard-bbq', 'rooftop-dinner'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Chilled watermelon, cantaloupe, strawberries, and grapes ready for self-service.',
    swapGroup: 'side-dish',
    keywords: ['fruit', 'kids', 'vegan', 'gluten-free', 'healthy', 'brunch', 'budget'],
    kidsFriendly: true,
  },
  {
    id: 'food-pastry-box',
    name: 'Morning Croissant & Berry Danish Box',
    category: 'food',
    vendor: 'CymbalMart Bakery',
    aisle: 'Aisle 4 · Bakery',
    price: 36.0,
    unitLabel: 'box of 16',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegetarian'],
    themes: ['garden-brunch', 'kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Flaky butter croissants, cardamom knots, and seasonal fruit danishes baked in-store.',
    swapGroup: 'dessert',
    keywords: ['pastry', 'croissant', 'brunch', 'bakery', 'dessert', 'sweet'],
    kidsFriendly: true,
  },
  {
    id: 'food-mini-tarts',
    name: 'Dark Chocolate & Citrus Tartlet Assortment',
    category: 'food',
    vendor: 'CymbalMart Bakery',
    aisle: 'Aisle 4 · Bakery',
    price: 30.0,
    unitLabel: 'box of 18',
    servesPerUnit: 15,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegetarian'],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Bite-sized lemon meringue and dark ganache tarts that need zero slicing or plates.',
    swapGroup: 'dessert',
    keywords: ['dessert', 'cake', 'sweet', 'chocolate', 'tart', 'birthday'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'food-vegan-cupcakes',
    name: 'Vegan Gluten-Free Vanilla Berry Cupcakes',
    category: 'food',
    vendor: 'CymbalMart Bakery',
    aisle: 'Aisle 4 · Bakery',
    price: 27.0,
    unitLabel: 'box of 12',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'],
    themes: ['kids-craft', 'garden-brunch', 'rooftop-dinner', 'backyard-bbq'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Nut-free, plant-based cupcakes topped with whipped coconut frosting and crushed raspberries.',
    swapGroup: 'dessert',
    keywords: ['vegan', 'gluten-free', 'nut-free', 'peanut', 'cupcake', 'dessert', 'birthday', 'cake', 'kids'],
    kidsFriendly: true,
  },
  {
    id: 'food-sourdough-spread',
    name: 'Country Sourdough & Whipped Butter Basket',
    category: 'food',
    vendor: 'CymbalMart Bakery',
    aisle: 'Aisle 4 · Bakery',
    price: 15.0,
    unitLabel: 'serves 10',
    servesPerUnit: 10,
    tier: 'value',
    ecoFriendly: true,
    dietary: ['vegetarian'],
    themes: ['rooftop-dinner', 'backyard-bbq', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.food,
    description: 'Pre-sliced hearth loaves paired with sea-salt cultured butter and herb olive oil.',
    keywords: ['bread', 'sourdough', 'side', 'budget', 'cheap'],
  },

  // DRINKS & BAR
  {
    id: 'drinks-botanical-mocktail',
    name: 'Botanical Blood Orange Spritz Pack',
    category: 'drinks',
    vendor: 'CymbalMart Beverages',
    aisle: 'Aisle 6 · Craft Drinks',
    price: 22.0,
    unitLabel: '12 cans (355ml)',
    servesPerUnit: 6,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch', 'backyard-bbq'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Zero-proof sparkling aperitif infused with blood orange peel, gentian root, and rosemary.',
    swapGroup: 'signature-drink',
    keywords: ['mocktail', 'non-alcoholic', 'zero-proof', 'spritz', 'drink', 'citrus'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'drinks-prosecco-case',
    name: 'Organic Prosecco Brut (Case of 6)',
    category: 'drinks',
    vendor: 'CymbalMart Cellar',
    aisle: 'Aisle 7 · Wine & Spirits',
    price: 76.0,
    unitLabel: '6 bottles (30 pours)',
    servesPerUnit: 10,
    tier: 'premium',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free'],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Crisp Italian sparkling wine with green apple notes, ideal for welcoming pours or spritzes.',
    swapGroup: 'signature-drink',
    keywords: ['wine', 'prosecco', 'sparkling', 'champagne', 'alcohol', 'cocktail', 'bar'],
  },
  {
    id: 'drinks-sparkling-water',
    name: 'Sparkling Mineral Water Crate',
    category: 'drinks',
    vendor: 'CymbalMart Beverages',
    aisle: 'Aisle 6 · Sparkling & Water',
    price: 14.0,
    unitLabel: '24 cans',
    servesPerUnit: 12,
    tier: 'value',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['rooftop-dinner', 'backyard-bbq', 'kids-craft', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Assorted plain, grapefruit, and lime sparkling water in recyclable aluminum cans.',
    keywords: ['water', 'sparkling', 'seltzer', 'hydrate', 'non-alcoholic', 'budget'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'drinks-craft-lemonade',
    name: 'Fresh-Pressed Rosemary Lemonade Jug',
    category: 'drinks',
    vendor: 'CymbalMart Beverages',
    aisle: 'Aisle 6 · Chilled Juices',
    price: 13.0,
    unitLabel: '1 gallon (16 cups)',
    servesPerUnit: 12,
    tier: 'value',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['backyard-bbq', 'kids-craft', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Lightly sweetened small-batch lemonade that works solo for kids or as a spritz mixer.',
    keywords: ['lemonade', 'kids', 'juice', 'non-alcoholic', 'mixer', 'budget'],
    kidsFriendly: true,
  },
  {
    id: 'drinks-garnish-kit',
    name: 'Dehydrated Citrus & Rosemary Bar Kit',
    category: 'drinks',
    vendor: 'CymbalMart Cellar',
    aisle: 'Aisle 7 · Mixers & Barware',
    price: 17.0,
    unitLabel: 'serves 25 drinks',
    servesPerUnit: 15,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Blood orange wheels, dried lime slices, fresh rosemary sprigs, and cocktail picks.',
    keywords: ['garnish', 'bar', 'cocktail', 'citrus', 'rosemary', 'mocktail'],
  },
  {
    id: 'drinks-cold-brew',
    name: 'Nitro Cold Brew Carafe',
    category: 'drinks',
    vendor: 'CymbalMart Coffee Bar',
    aisle: 'Aisle 5 · Coffee & Tea',
    price: 21.0,
    unitLabel: 'serves 10',
    servesPerUnit: 10,
    tier: 'standard',
    ecoFriendly: true,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['garden-brunch', 'rooftop-dinner'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Smooth medium-roast cold brew coffee dispenser with oat milk side carton included.',
    keywords: ['coffee', 'brunch', 'cold brew', 'non-alcoholic'],
  },
  {
    id: 'drinks-ice-bags',
    name: 'Crystal Clear Cocktail Ice (10 lb)',
    category: 'drinks',
    vendor: 'CymbalMart Frozen',
    aisle: 'Freezer Front · Ice Chest',
    price: 6.5,
    unitLabel: '10 lb bag',
    servesPerUnit: 10,
    tier: 'value',
    ecoFriendly: false,
    dietary: ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'non-alcoholic'],
    themes: ['rooftop-dinner', 'backyard-bbq', 'cocktail-night', 'garden-brunch', 'kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Slow-melting filtered cubes for coolers, champagne buckets, and cocktail glassware.',
    keywords: ['ice', 'cooler', 'bar', 'budget', 'essential'],
    essential: true,
  },

  // TABLEWARE & LINENS
  {
    id: 'table-bamboo-plates',
    name: 'Compostable Bamboo Dinner Plates',
    category: 'tableware',
    vendor: 'CymbalMart Eco Home',
    aisle: 'Aisle 9 · Tableware',
    price: 22.0,
    unitLabel: 'pack of 25',
    servesPerUnit: 20,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'backyard-bbq', 'garden-brunch', 'kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Sturdy warm-grain palm leaf and bamboo plates built to hold hot mains without bending.',
    swapGroup: 'plates',
    keywords: ['plates', 'eco', 'eco-friendly', 'compostable', 'bamboo', 'biodegradable', 'tableware'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'table-kraft-plates',
    name: 'CymbalMart Everyday Paper Plates (Value)',
    category: 'tableware',
    vendor: 'CymbalMart Value Basics',
    aisle: 'Aisle 9 · Tableware',
    price: 10.0,
    unitLabel: 'pack of 40',
    servesPerUnit: 30,
    tier: 'value',
    ecoFriendly: false,
    dietary: [],
    themes: ['backyard-bbq', 'kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Uncoated heavy-duty matte paper plates for effortless cleanup after casual gatherings.',
    swapGroup: 'plates',
    keywords: ['plates', 'paper', 'budget', 'cheap', 'disposable', 'kids'],
    kidsFriendly: true,
  },
  {
    id: 'table-linen-napkins',
    name: 'Slate-Green Washed Linen Napkins',
    category: 'tableware',
    vendor: 'CymbalMart Home & Table',
    aisle: 'Aisle 10 · Linens',
    price: 34.0,
    unitLabel: 'set of 12',
    servesPerUnit: 12,
    tier: 'premium',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'garden-brunch', 'cocktail-night'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Reusable stonewashed flax napkins in muted sage-slate for an elevated dining table.',
    swapGroup: 'napkins',
    keywords: ['napkins', 'linen', 'eco', 'reusable', 'tableware', 'premium'],
  },
  {
    id: 'table-recycled-napkins',
    name: 'Unbleached Recycled Cocktail Napkins',
    category: 'tableware',
    vendor: 'CymbalMart Eco Home',
    aisle: 'Aisle 9 · Tableware',
    price: 8.0,
    unitLabel: 'pack of 100',
    servesPerUnit: 30,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'backyard-bbq', 'kids-craft', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Soft 3-ply recycled paper napkins ideal for drinks, appetizers, and casual bites.',
    swapGroup: 'napkins',
    keywords: ['napkins', 'paper', 'eco', 'budget', 'cheap', 'cocktail'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'table-birch-cutlery',
    name: 'FSC Birch Cutlery Combo Pack',
    category: 'tableware',
    vendor: 'CymbalMart Eco Home',
    aisle: 'Aisle 9 · Tableware',
    price: 15.0,
    unitLabel: 'set of 60 pieces',
    servesPerUnit: 20,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['backyard-bbq', 'kids-craft', 'garden-brunch', 'rooftop-dinner'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Smooth splinter-free birch forks, knives, and spoons for zero single-use plastic.',
    swapGroup: 'cutlery',
    keywords: ['cutlery', 'forks', 'utensils', 'wood', 'eco', 'compostable'],
    essential: true,
    kidsFriendly: true,
  },
  {
    id: 'table-fluted-cups',
    name: 'Reusable Fluted Acrylic Tumblers',
    category: 'tableware',
    vendor: 'CymbalMart Home & Table',
    aisle: 'Aisle 10 · Drinkware',
    price: 26.0,
    unitLabel: 'set of 12',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch', 'backyard-bbq'],
    leadTimeDays: 1,
    image: IMAGES.drinks,
    description: 'Shatterproof ribbed glassware lookalikes safe for rooftops, poolsides, and patios.',
    keywords: ['cups', 'glasses', 'tumblers', 'drinkware', 'reusable', 'eco'],
  },

  // DECOR & LIGHTING
  {
    id: 'decor-votive-set',
    name: 'Ribbed Amber & Clear Glass Votives',
    category: 'decor',
    vendor: 'CymbalMart Seasonal Decor',
    aisle: 'Aisle 12 · Candles & Glass',
    price: 26.0,
    unitLabel: 'set of 12 with tea lights',
    servesPerUnit: 16,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.decor,
    description: 'Warm textured glass votive holders paired with unscented 6-hour soy tea lights.',
    swapGroup: 'lighting',
    keywords: ['candles', 'votives', 'lighting', 'decor', 'table', 'centerpiece', 'rooftop'],
    essential: true,
  },
  {
    id: 'decor-taper-bundle',
    name: 'Cream Beeswax Taper Candles & Holders',
    category: 'decor',
    vendor: 'CymbalMart Seasonal Decor',
    aisle: 'Aisle 12 · Candles & Glass',
    price: 30.0,
    unitLabel: '6 tapers + brass holders',
    servesPerUnit: 14,
    tier: 'premium',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.decor,
    description: 'Dripless cream tapers sized for intimate dinner tables and twilight outdoor seating.',
    keywords: ['candles', 'taper', 'brass', 'dinner', 'decor', 'centerpiece'],
  },
  {
    id: 'decor-honeycomb-lanterns',
    name: 'Paper Honeycomb Hanging Lantern Trio',
    category: 'decor',
    vendor: 'CymbalMart Party Aisle',
    aisle: 'Aisle 12 · Party Decor',
    price: 18.0,
    unitLabel: 'set of 6 lanterns',
    servesPerUnit: 20,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['kids-craft', 'garden-brunch', 'backyard-bbq', 'rooftop-dinner'],
    leadTimeDays: 1,
    image: IMAGES.decor,
    description: 'Fold-flat cream, muted rose, and oat paper spheres with cotton hanging twine.',
    keywords: ['lanterns', 'decor', 'paper', 'birthday', 'eco', 'hanging', 'kids'],
    kidsFriendly: true,
  },
  {
    id: 'decor-eucalyptus-runner',
    name: 'Fresh Silver-Dollar Eucalyptus Garland',
    category: 'decor',
    vendor: 'CymbalMart Floral',
    aisle: 'Floral Desk · Front Store',
    price: 32.0,
    unitLabel: '6 ft table runner',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'garden-brunch', 'cocktail-night'],
    leadTimeDays: 1,
    image: IMAGES.decor,
    description: 'Fragrant trimmed eucalyptus greenery that lays cleanly along dining or buffet tables.',
    keywords: ['flowers', 'greenery', 'eucalyptus', 'garland', 'centerpiece', 'decor'],
  },
  {
    id: 'decor-string-lights',
    name: 'Warm Bistro LED String Lights (48 ft)',
    category: 'decor',
    vendor: 'CymbalMart Outdoor Lighting',
    aisle: 'Aisle 15 · Patio & Lights',
    price: 36.0,
    unitLabel: '1 weatherproof strand',
    servesPerUnit: 25,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'backyard-bbq', 'cocktail-night'],
    leadTimeDays: 1,
    image: IMAGES.heroRooftop,
    description: 'Shatterproof warm-white bulbs (2700K) connectable end-to-end for patios and decks.',
    swapGroup: 'lighting',
    keywords: ['lights', 'string', 'bistro', 'outdoor', 'lighting', 'rooftop', 'bbq'],
  },
  {
    id: 'decor-birthday-candles',
    name: 'Thin Matte Birthday Taper Candles',
    category: 'decor',
    vendor: 'CymbalMart Party Aisle',
    aisle: 'Aisle 12 · Party Decor',
    price: 8.5,
    unitLabel: 'pack of 24',
    servesPerUnit: 24,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'backyard-bbq', 'kids-craft', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.decor,
    description: 'Minimal tall cake candles in muted forest, ivory, and warm amber with tiny holders.',
    keywords: ['birthday', 'cake', 'candles', 'party', 'kids', 'decor'],
    kidsFriendly: true,
  },

  // FAVORS & ACTIVITIES
  {
    id: 'favors-kraft-boxes',
    name: 'Kraft Favor Boxes with Forest Twine',
    category: 'favors',
    vendor: 'CymbalMart Gifts & Paper',
    aisle: 'Aisle 14 · Gift Wrap',
    price: 15.0,
    unitLabel: 'pack of 12 boxes',
    servesPerUnit: 12,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'garden-brunch', 'kids-craft', 'backyard-bbq'],
    leadTimeDays: 1,
    image: IMAGES.favors,
    description: 'Sturdy matte gift cubes ready to fill with pastries, teas, or small craft keepsakes.',
    keywords: ['favor', 'gift', 'boxes', 'eco', 'kraft', 'kids'],
    kidsFriendly: true,
  },
  {
    id: 'favors-wood-games',
    name: 'Tabletop Wooden Conversation & Tile Game',
    category: 'favors',
    vendor: 'CymbalMart Games & Toys',
    aisle: 'Aisle 14 · Games',
    price: 26.0,
    unitLabel: '1 complete set',
    servesPerUnit: 16,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'backyard-bbq', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    image: IMAGES.favors,
    description: 'Compact birch hexagon stacking tiles and prompt cards to break the ice naturally.',
    keywords: ['game', 'activity', 'wood', 'icebreaker', 'party'],
  },
  {
    id: 'favors-craft-kit',
    name: 'Kids Watercolor & Tote Painting Kit',
    category: 'favors',
    vendor: 'CymbalMart Games & Toys',
    aisle: 'Aisle 14 · Crafts',
    price: 35.0,
    unitLabel: 'kit for 10 kids',
    servesPerUnit: 10,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.favors,
    description: 'Washable watercolor palettes, brushes, and mini cotton totes guests can take home.',
    keywords: ['kids', 'craft', 'painting', 'activity', 'favor', 'tote'],
    kidsFriendly: true,
    essential: true,
  },
  {
    id: 'favors-photo-frames',
    name: 'Instant Film Guestbook Frame & Tape Set',
    category: 'favors',
    vendor: 'CymbalMart Gifts & Paper',
    aisle: 'Aisle 14 · Frames',
    price: 22.0,
    unitLabel: '1 display frame + 40 tabs',
    servesPerUnit: 25,
    tier: 'standard',
    ecoFriendly: false,
    dietary: [],
    themes: ['rooftop-dinner', 'cocktail-night', 'garden-brunch', 'backyard-bbq'],
    leadTimeDays: 1,
    image: IMAGES.favors,
    description: 'Black steel tabletop frame and archival corner tabs for capturing Polaroid memories.',
    keywords: ['photo', 'polaroid', 'frame', 'guestbook', 'memories'],
  },

  // SERVING & SETUP
  {
    id: 'equip-beverage-tub',
    name: 'Galvanized Steel Drinks Cooler Tub',
    category: 'equipment',
    vendor: 'CymbalMart Patio & Storage',
    aisle: 'Aisle 15 · Coolers',
    price: 24.0,
    unitLabel: '1 large tub (holds 30 cans)',
    servesPerUnit: 20,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['backyard-bbq', 'rooftop-dinner', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    description: 'Heavy-duty matte steel tub keeps bottled water, spritzes, and sparkling wine icy cold.',
    keywords: ['cooler', 'tub', 'ice', 'bucket', 'drinks', 'rental', 'equipment'],
  },
  {
    id: 'equip-linen-cloth',
    name: 'Heavy Cotton Tablecloth (60 × 102 in)',
    category: 'equipment',
    vendor: 'CymbalMart Home & Table',
    aisle: 'Aisle 10 · Linens',
    price: 28.0,
    unitLabel: '1 tablecloth',
    servesPerUnit: 12,
    tier: 'standard',
    ecoFriendly: true,
    dietary: [],
    themes: ['rooftop-dinner', 'garden-brunch', 'kids-craft'],
    leadTimeDays: 1,
    image: IMAGES.tableware,
    description: 'Wrinkle-resistant chalk-white cotton tablecloth sized for standard 6-to-8 ft banquet tables.',
    keywords: ['tablecloth', 'linen', 'table', 'rental', 'cover'],
    essential: true,
  },
  {
    id: 'equip-cleanup-bundle',
    name: 'Compost & Recycling Station Bin Trio',
    category: 'equipment',
    vendor: 'CymbalMart Value Basics',
    aisle: 'Aisle 15 · Cleanup',
    price: 16.0,
    unitLabel: '3 labeled kraft bins + liners',
    servesPerUnit: 30,
    tier: 'value',
    ecoFriendly: true,
    dietary: [],
    themes: ['backyard-bbq', 'rooftop-dinner', 'kids-craft', 'cocktail-night', 'garden-brunch'],
    leadTimeDays: 1,
    description: 'Pop-up sorted bins for compost, recycling, and landfill to speed up end-of-night teardown.',
    keywords: ['trash', 'compost', 'recycling', 'bins', 'cleanup', 'eco'],
  },
];

export function recommendedQuantityForItem(
  item: CatalogItem,
  guestCount: number,
  kidsCount = 0,
): number {
  const effectiveGuests =
    item.category === 'drinks' && item.dietary.includes('non-alcoholic')
      ? guestCount
      : item.category === 'drinks'
        ? Math.max(1, guestCount - kidsCount)
        : item.id === 'favors-craft-kit'
          ? Math.max(1, kidsCount || Math.round(guestCount * 0.5))
          : guestCount;

  return Math.max(1, Math.ceil(effectiveGuests / Math.max(1, item.servesPerUnit)));
}

export function buildPlanItems(config: {
  theme: PartyTheme;
  partyType?: PartyType;
  guestCount: number;
  kidsCount: number;
  preferEco: boolean;
  dietary: DietaryPreferences;
  budgetCap: number;
  includeKeywords?: string[];
  budgetLean?: boolean;
}) {
  const pickedIds = new Set<string>();
  const keywords = config.includeKeywords || [];

  const matchesDiet = (item: CatalogItem) => {
    if (item.category !== 'food' && item.category !== 'drinks') return true;
    if (config.dietary.vegan && !item.dietary.includes('vegan')) return false;
    if (config.dietary.vegetarian && !item.dietary.includes('vegetarian')) return false;
    if (config.dietary.glutenFree && !item.dietary.includes('gluten-free')) return false;
    if (config.dietary.dairyFree && !item.dietary.includes('dairy-free')) return false;
    if (config.dietary.nonAlcoholic && !item.dietary.includes('non-alcoholic')) return false;
    return true;
  };

  const budgetPerGuest = config.budgetCap / Math.max(1, config.guestCount);
  const lowBudget = Boolean(config.budgetLean) || budgetPerGuest < 28;

  const scoreItem = (item: CatalogItem) => {
    let score = 0;
    if (item.themes.includes(config.theme)) score += 6;
    if (item.essential) score += 4;
    if (config.preferEco && item.ecoFriendly) score += 4;
    if (config.kidsCount > 0 && item.kidsFriendly) score += 3;
    if (config.partyType === 'birthday' && item.id === 'decor-birthday-candles') score += 8;
    if (config.partyType === 'brunch' && item.id === 'drinks-cold-brew') score += 7;
    if (config.partyType === 'brunch' && item.id === 'food-pastry-box') score += 7;
    if (config.partyType === 'kids-party' && item.id === 'favors-craft-kit') score += 10;
    if (lowBudget && item.tier === 'value') score += 5;
    if (!lowBudget && item.tier === 'standard') score += 2;
    if (budgetPerGuest > 40 && !lowBudget && item.tier === 'premium') score += 3;
    for (const kw of keywords) {
      if (item.keywords.some((k) => k.includes(kw)) || item.name.toLowerCase().includes(kw)) {
        score += 10;
      }
    }
    return score;
  };

  const pickBest = (candidates: CatalogItem[], count: number) => {
    const filtered = candidates
      .filter((c) => matchesDiet(c) && !pickedIds.has(c.id))
      .sort((a, b) => scoreItem(b) - scoreItem(a));

    const out: CatalogItem[] = [];
    const seenGroups = new Set<string>();
    for (const item of filtered) {
      if (out.length >= count) break;
      if (item.swapGroup && seenGroups.has(item.swapGroup)) continue;
      if (item.swapGroup) seenGroups.add(item.swapGroup);
      out.push(item);
      pickedIds.add(item.id);
    }
    return out;
  };

  const byCat = (cat: CategoryId) => CATALOG.filter((i) => i.category === cat);

  const selected = [
    ...pickBest(byCat('food'), config.guestCount >= 18 ? 4 : 3),
    ...pickBest(byCat('drinks'), 3),
    ...pickBest(byCat('tableware'), 3),
    ...pickBest(byCat('decor'), config.partyType === 'birthday' ? 3 : 2),
    ...pickBest(byCat('favors'), 1),
    ...pickBest(byCat('equipment'), 2),
  ];

  // Auto-trim if generated selection exceeds budget cap significantly
  let entries = selected.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    vendor: item.vendor,
    unitPrice: item.price,
    unitLabel: item.unitLabel,
    quantity: recommendedQuantityForItem(item, config.guestCount, config.kidsCount),
    checked: false,
  }));

  const calcTotal = () => entries.reduce((sum, e) => sum + e.unitPrice * e.quantity, 0);
  if (calcTotal() > config.budgetCap) {
    // Drop optional favor/equipment items only if over budget, starting with highest cost non-food
    const removableOrder = entries
      .filter((e) => e.category === 'favors' || e.category === 'equipment' || e.category === 'decor')
      .sort((a, b) => b.unitPrice * b.quantity - a.unitPrice * a.quantity);
    for (const cand of removableOrder) {
      if (calcTotal() <= config.budgetCap) break;
      entries = entries.filter((e) => e.id !== cand.id);
    }
  }

  return entries;
}

export const INITIAL_PLANS: PartyPlan[] = [
  {
    id: 'plan-rooftop-30',
    name: "Maya's 30th Rooftop Dinner",
    partyType: 'birthday',
    eventDate: '2027-01-16',
    venue: 'Cedar Terrace Loft',
    theme: 'rooftop-dinner',
    guestCount: 18,
    kidsCount: 0,
    durationHours: 4,
    budgetCap: 680,
    preferEco: true,
    dietary: {
      vegan: false,
      vegetarian: true,
      glutenFree: false,
      dairyFree: false,
      nonAlcoholic: false,
    },
    specialRequests: 'Vegetarian main options, birthday candles for dessert, warm lighting, and compostable tableware.',
    fulfillment: 'pickup',
    fulfillmentWindow: FULFILLMENT_WINDOWS[3],
    storeLocation: CYMBALMART_STORES[0],
    eventDefined: true,
    listReviewed: false,
    items: [
      { id: 'food-grazing-board', name: 'Artisan Cheese & Fig Grazing Board', category: 'food', vendor: 'CymbalMart Fresh Deli', unitPrice: 54, unitLabel: 'serves 10', quantity: 2, checked: true },
      { id: 'food-skewers-veg', name: 'Herb-Marinated Veggie & Halloumi Skewers', category: 'food', vendor: 'CymbalMart Grill & Prep', unitPrice: 34, unitLabel: 'tray of 24', quantity: 2, checked: false },
      { id: 'food-pasta-salad', name: 'Heirloom Tomato & Basil Orzo Bowl', category: 'food', vendor: 'CymbalMart Fresh Deli', unitPrice: 24, unitLabel: 'serves 10', quantity: 2, checked: false },
      { id: 'food-mini-tarts', name: 'Dark Chocolate & Citrus Tartlet Assortment', category: 'food', vendor: 'CymbalMart Bakery', unitPrice: 30, unitLabel: 'box of 18', quantity: 1, checked: false },
      { id: 'drinks-botanical-mocktail', name: 'Botanical Blood Orange Spritz Pack', category: 'drinks', vendor: 'CymbalMart Beverages', unitPrice: 22, unitLabel: '12 cans (355ml)', quantity: 2, checked: true },
      { id: 'drinks-prosecco-case', name: 'Organic Prosecco Brut (Case of 6)', category: 'drinks', vendor: 'CymbalMart Cellar', unitPrice: 76, unitLabel: '6 bottles (30 pours)', quantity: 1, checked: false },
      { id: 'drinks-sparkling-water', name: 'Sparkling Mineral Water Crate', category: 'drinks', vendor: 'CymbalMart Beverages', unitPrice: 14, unitLabel: '24 cans', quantity: 2, checked: false },
      { id: 'drinks-ice-bags', name: 'Crystal Clear Cocktail Ice (10 lb)', category: 'drinks', vendor: 'CymbalMart Frozen', unitPrice: 6.5, unitLabel: '10 lb bag', quantity: 2, checked: false },
      { id: 'table-bamboo-plates', name: 'Compostable Bamboo Dinner Plates', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 22, unitLabel: 'pack of 25', quantity: 1, checked: true },
      { id: 'table-linen-napkins', name: 'Slate-Green Washed Linen Napkins', category: 'tableware', vendor: 'CymbalMart Home & Table', unitPrice: 34, unitLabel: 'set of 12', quantity: 2, checked: false },
      { id: 'table-birch-cutlery', name: 'FSC Birch Cutlery Combo Pack', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 15, unitLabel: 'set of 60 pieces', quantity: 1, checked: false },
      { id: 'decor-votive-set', name: 'Ribbed Amber & Clear Glass Votives', category: 'decor', vendor: 'CymbalMart Seasonal Decor', unitPrice: 26, unitLabel: 'set of 12 with tea lights', quantity: 1, checked: true },
      { id: 'decor-eucalyptus-runner', name: 'Fresh Silver-Dollar Eucalyptus Garland', category: 'decor', vendor: 'CymbalMart Floral', unitPrice: 32, unitLabel: '6 ft table runner', quantity: 2, checked: false },
      { id: 'decor-birthday-candles', name: 'Thin Matte Birthday Taper Candles', category: 'decor', vendor: 'CymbalMart Party Aisle', unitPrice: 8.5, unitLabel: 'pack of 24', quantity: 1, checked: false },
      { id: 'favors-wood-games', name: 'Tabletop Wooden Conversation & Tile Game', category: 'favors', vendor: 'CymbalMart Games & Toys', unitPrice: 26, unitLabel: '1 complete set', quantity: 1, checked: false },
      { id: 'equip-beverage-tub', name: 'Galvanized Steel Drinks Cooler Tub', category: 'equipment', vendor: 'CymbalMart Patio & Storage', unitPrice: 24, unitLabel: '1 large tub (holds 30 cans)', quantity: 1, checked: false },
      { id: 'equip-linen-cloth', name: 'Heavy Cotton Tablecloth (60 × 102 in)', category: 'equipment', vendor: 'CymbalMart Home & Table', unitPrice: 28, unitLabel: '1 tablecloth', quantity: 1, checked: true },
    ],
    updatedAt: '2026-12-24T07:45:00.000Z',
  },
  {
    id: 'plan-backyard-bbq',
    name: 'Summer Patio Cookout',
    partyType: 'bbq-cookout',
    eventDate: '2027-02-06',
    venue: 'Maple Street Backyard',
    theme: 'backyard-bbq',
    guestCount: 24,
    kidsCount: 6,
    durationHours: 5,
    budgetCap: 560,
    preferEco: true,
    dietary: {
      vegan: false,
      vegetarian: false,
      glutenFree: false,
      dairyFree: false,
      nonAlcoholic: true,
    },
    specialRequests: 'Family-friendly non-alcoholic drinks, outdoor string lights, and easy compost cleanup.',
    fulfillment: 'delivery',
    fulfillmentWindow: FULFILLMENT_WINDOWS[4],
    storeLocation: CYMBALMART_STORES[1],
    eventDefined: true,
    listReviewed: true,
    items: [
      { id: 'food-slider-kit', name: 'Brioche Slider Kit (Beef & Portobello)', category: 'food', vendor: 'CymbalMart Grill & Prep', unitPrice: 46, unitLabel: 'box of 16', quantity: 3, checked: false },
      { id: 'food-pasta-salad', name: 'Heirloom Tomato & Basil Orzo Bowl', category: 'food', vendor: 'CymbalMart Fresh Deli', unitPrice: 24, unitLabel: 'serves 10', quantity: 3, checked: false },
      { id: 'food-fruit-skewers', name: 'Seasonal Melon & Berry Platter', category: 'food', vendor: 'CymbalMart Produce', unitPrice: 22, unitLabel: 'serves 12', quantity: 2, checked: false },
      { id: 'drinks-craft-lemonade', name: 'Fresh-Pressed Rosemary Lemonade Jug', category: 'drinks', vendor: 'CymbalMart Beverages', unitPrice: 13, unitLabel: '1 gallon (16 cups)', quantity: 2, checked: false },
      { id: 'drinks-sparkling-water', name: 'Sparkling Mineral Water Crate', category: 'drinks', vendor: 'CymbalMart Beverages', unitPrice: 14, unitLabel: '24 cans', quantity: 2, checked: false },
      { id: 'drinks-ice-bags', name: 'Crystal Clear Cocktail Ice (10 lb)', category: 'drinks', vendor: 'CymbalMart Frozen', unitPrice: 6.5, unitLabel: '10 lb bag', quantity: 3, checked: false },
      { id: 'table-bamboo-plates', name: 'Compostable Bamboo Dinner Plates', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 22, unitLabel: 'pack of 25', quantity: 2, checked: false },
      { id: 'table-recycled-napkins', name: 'Unbleached Recycled Cocktail Napkins', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 8, unitLabel: 'pack of 100', quantity: 1, checked: false },
      { id: 'table-birch-cutlery', name: 'FSC Birch Cutlery Combo Pack', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 15, unitLabel: 'set of 60 pieces', quantity: 2, checked: false },
      { id: 'decor-string-lights', name: 'Warm Bistro LED String Lights (48 ft)', category: 'decor', vendor: 'CymbalMart Outdoor Lighting', unitPrice: 36, unitLabel: '1 weatherproof strand', quantity: 1, checked: false },
      { id: 'equip-beverage-tub', name: 'Galvanized Steel Drinks Cooler Tub', category: 'equipment', vendor: 'CymbalMart Patio & Storage', unitPrice: 24, unitLabel: '1 large tub (holds 30 cans)', quantity: 1, checked: false },
      { id: 'equip-cleanup-bundle', name: 'Compost & Recycling Station Bin Trio', category: 'equipment', vendor: 'CymbalMart Value Basics', unitPrice: 16, unitLabel: '3 labeled kraft bins + liners', quantity: 1, checked: false },
    ],
    updatedAt: '2026-12-23T18:10:00.000Z',
  },
  {
    id: 'plan-kids-craft',
    name: 'Leo’s Craft Birthday',
    partyType: 'kids-party',
    eventDate: '2027-01-30',
    venue: 'Home Sunroom & Garden',
    theme: 'kids-craft',
    guestCount: 16,
    kidsCount: 10,
    durationHours: 3,
    budgetCap: 320,
    preferEco: true,
    dietary: {
      vegan: false,
      vegetarian: false,
      glutenFree: false,
      dairyFree: false,
      nonAlcoholic: true,
    },
    specialRequests: 'Nut-free vegan cupcakes, painting craft favors for 10 kids, and birthday candles.',
    fulfillment: 'pickup',
    fulfillmentWindow: FULFILLMENT_WINDOWS[1],
    storeLocation: CYMBALMART_STORES[2],
    eventDefined: true,
    listReviewed: false,
    items: [
      { id: 'food-fruit-skewers', name: 'Seasonal Melon & Berry Platter', category: 'food', vendor: 'CymbalMart Produce', unitPrice: 22, unitLabel: 'serves 12', quantity: 2, checked: true },
      { id: 'food-vegan-cupcakes', name: 'Vegan Gluten-Free Vanilla Berry Cupcakes', category: 'food', vendor: 'CymbalMart Bakery', unitPrice: 27, unitLabel: 'box of 12', quantity: 2, checked: false },
      { id: 'drinks-craft-lemonade', name: 'Fresh-Pressed Rosemary Lemonade Jug', category: 'drinks', vendor: 'CymbalMart Beverages', unitPrice: 13, unitLabel: '1 gallon (16 cups)', quantity: 2, checked: false },
      { id: 'table-kraft-plates', name: 'CymbalMart Everyday Paper Plates (Value)', category: 'tableware', vendor: 'CymbalMart Value Basics', unitPrice: 10, unitLabel: 'pack of 40', quantity: 1, checked: true },
      { id: 'table-recycled-napkins', name: 'Unbleached Recycled Cocktail Napkins', category: 'tableware', vendor: 'CymbalMart Eco Home', unitPrice: 8, unitLabel: 'pack of 100', quantity: 1, checked: false },
      { id: 'decor-honeycomb-lanterns', name: 'Paper Honeycomb Hanging Lantern Trio', category: 'decor', vendor: 'CymbalMart Party Aisle', unitPrice: 18, unitLabel: 'set of 6 lanterns', quantity: 2, checked: false },
      { id: 'decor-birthday-candles', name: 'Thin Matte Birthday Taper Candles', category: 'decor', vendor: 'CymbalMart Party Aisle', unitPrice: 8.5, unitLabel: 'pack of 24', quantity: 1, checked: false },
      { id: 'favors-craft-kit', name: 'Kids Watercolor & Tote Painting Kit', category: 'favors', vendor: 'CymbalMart Games & Toys', unitPrice: 35, unitLabel: 'kit for 10 kids', quantity: 1, checked: false },
      { id: 'favors-kraft-boxes', name: 'Kraft Favor Boxes with Forest Twine', category: 'favors', vendor: 'CymbalMart Gifts & Paper', unitPrice: 15, unitLabel: 'pack of 12 boxes', quantity: 1, checked: false },
    ],
    updatedAt: '2026-12-22T14:20:00.000Z',
  },
];
