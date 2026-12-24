export type CategoryId =
  | 'food'
  | 'drinks'
  | 'tableware'
  | 'decor'
  | 'favors'
  | 'equipment';

export type PriceTier = 'value' | 'standard' | 'premium';

export type DietaryTag = 'vegan' | 'vegetarian' | 'gluten-free' | 'dairy-free' | 'non-alcoholic';

export type PartyType =
  | 'birthday'
  | 'dinner-party'
  | 'bbq-cookout'
  | 'brunch'
  | 'cocktail-hour'
  | 'kids-party';

export type PartyTheme =
  | 'rooftop-dinner'
  | 'backyard-bbq'
  | 'kids-craft'
  | 'cocktail-night'
  | 'garden-brunch';

export type FulfillmentMethod = 'pickup' | 'delivery';

export type WorkspaceTab =
  | 'overview'
  | 'define'
  | 'list'
  | 'checkout'
  | 'agent'
  | 'catalog';

export interface CatalogItem {
  id: string;
  name: string;
  category: CategoryId;
  vendor: string;
  aisle: string;
  price: number;
  unitLabel: string;
  servesPerUnit: number;
  tier: PriceTier;
  ecoFriendly: boolean;
  dietary: DietaryTag[];
  themes: PartyTheme[];
  partyTypes?: PartyType[];
  leadTimeDays: number;
  image?: string;
  description: string;
  swapGroup?: string;
  keywords: string[];
  essential?: boolean;
  kidsFriendly?: boolean;
}

export interface CartEntry {
  id: string;
  isCustom?: boolean;
  name: string;
  category: CategoryId;
  vendor: string;
  unitPrice: number;
  unitLabel: string;
  quantity: number;
  checked: boolean;
  notes?: string;
}

export interface DietaryPreferences {
  vegan: boolean;
  vegetarian: boolean;
  glutenFree: boolean;
  dairyFree: boolean;
  nonAlcoholic: boolean;
}

export interface PartyPlan {
  id: string;
  name: string;
  partyType: PartyType;
  eventDate: string;
  venue: string;
  theme: PartyTheme;
  guestCount: number;
  kidsCount: number;
  durationHours: number;
  budgetCap: number;
  preferEco: boolean;
  dietary: DietaryPreferences;
  specialRequests: string;
  fulfillment: FulfillmentMethod;
  fulfillmentWindow: string;
  storeLocation: string;
  orderNotes?: string;
  eventDefined?: boolean;
  listReviewed?: boolean;
  finalizedAt?: string;
  orderNumber?: string;
  items: CartEntry[];
  updatedAt: string;
}

export interface ParsedConstraints {
  dietaryAdded: Array<keyof DietaryPreferences>;
  preferEco: boolean;
  includeKeywords: string[];
  budgetLean: boolean;
  summaryNotes: string[];
}

export interface AgentAction {
  id: string;
  label: string;
  summary: string;
  deltaCost: number;
  type: 'add' | 'swap' | 'remove' | 'adjust' | 'rebuild';
  changes: Array<{
    kind: 'add' | 'remove' | 'update' | 'swap';
    itemId?: string;
    replaceId?: string;
    quantity?: number;
    entry?: CartEntry;
    label: string;
  }>;
  applied?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: string;
  reasoning?: string[];
  actions?: AgentAction[];
  suggestedItems?: CatalogItem[];
  navigateTo?: { tab: WorkspaceTab; label: string };
}
