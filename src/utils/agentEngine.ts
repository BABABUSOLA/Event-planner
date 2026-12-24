import {
  buildPlanItems,
  CATALOG,
  CATEGORY_MAP,
  DELIVERY_FEE,
  ESTIMATED_TAX_RATE,
  FREE_DELIVERY_THRESHOLD,
  recommendedQuantityForItem,
} from '../data/catalog';
import type {
  AgentAction,
  AgentMessage,
  CartEntry,
  CatalogItem,
  CategoryId,
  DietaryPreferences,
  ParsedConstraints,
  PartyPlan,
} from '../types/party';

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getPlanTotals(plan: PartyPlan) {
  const subtotal = plan.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const checkedTotal = plan.items
    .filter((i) => i.checked)
    .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const checkedCount = plan.items.filter((i) => i.checked).length;
  const totalUnits = plan.items.reduce((sum, i) => sum + i.quantity, 0);
  const perGuest = plan.guestCount > 0 ? subtotal / plan.guestCount : 0;
  const remaining = plan.budgetCap - subtotal;
  const percentUsed = plan.budgetCap > 0 ? (subtotal / plan.budgetCap) * 100 : 0;

  const fulfillmentFee =
    plan.fulfillment === 'delivery' && subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD
      ? DELIVERY_FEE
      : 0;
  const estimatedTax = subtotal * ESTIMATED_TAX_RATE;
  const grandTotal = subtotal + fulfillmentFee + estimatedTax;

  const byCategory: Record<CategoryId, number> = {
    food: 0,
    drinks: 0,
    tableware: 0,
    decor: 0,
    favors: 0,
    equipment: 0,
  };
  for (const item of plan.items) {
    byCategory[item.category] = (byCategory[item.category] || 0) + item.unitPrice * item.quantity;
  }

  return {
    subtotal,
    fulfillmentFee,
    estimatedTax,
    grandTotal,
    checkedTotal,
    checkedCount,
    itemCount: plan.items.length,
    totalUnits,
    perGuest,
    remaining,
    percentUsed,
    byCategory,
    isOverBudget: subtotal > plan.budgetCap,
    isNearBudget: subtotal <= plan.budgetCap && percentUsed >= 85,
  };
}

export function parseSpecialRequests(text: string): ParsedConstraints {
  const q = text.toLowerCase();
  const dietaryAdded: Array<keyof DietaryPreferences> = [];
  const includeKeywords: string[] = [];
  const summaryNotes: string[] = [];

  if (/\bvegan|plant-based|plant based\b/.test(q)) {
    dietaryAdded.push('vegan');
    summaryNotes.push('Vegan menu');
  }
  if (/\bvegetarian|veggie|meatless\b/.test(q)) {
    dietaryAdded.push('vegetarian');
    summaryNotes.push('Vegetarian options');
  }
  if (/\bgluten[- ]free|celiac|\bgf\b/.test(q)) {
    dietaryAdded.push('glutenFree');
    summaryNotes.push('Gluten-free');
  }
  if (/\bdairy[- ]free|lactose\b/.test(q)) {
    dietaryAdded.push('dairyFree');
    summaryNotes.push('Dairy-free');
  }
  if (/\bnon[- ]alcoholic|alcohol[- ]free|zero[- ]proof|mocktail|sober|no alcohol\b/.test(q)) {
    dietaryAdded.push('nonAlcoholic');
    summaryNotes.push('Zero-proof drinks');
  }

  const preferEco = /\beco|compost|biodegradable|sustainable|zero waste|plastic[- ]free\b/.test(q);
  if (preferEco) summaryNotes.push('Eco-friendly supplies');

  const budgetLean = /\bbudget|cheap|affordable|low[- ]cost|save money|tight\b/.test(q);
  if (budgetLean) summaryNotes.push('Budget-first tiers');

  const keywordTests: Array<[RegExp, string, string]> = [
    [/candle|birthday/, 'candles', 'Birthday candles'],
    [/light|string|bistro|twilight/, 'lights', 'String lighting'],
    [/eucalyptus|greenery|floral|flower/, 'eucalyptus', 'Greenery runner'],
    [/game|icebreaker|activity/, 'game', 'Tabletop games'],
    [/craft|paint|tote/, 'craft', 'Kids craft kits'],
    [/coffee|cold brew|espresso/, 'coffee', 'Cold brew bar'],
    [/fruit|berry|melon/, 'fruit', 'Fresh fruit platter'],
    [/nut[- ]free|peanut|allergy/, 'nut-free', 'Nut-free desserts'],
    [/photo|polaroid|guestbook/, 'photo', 'Guestbook frame'],
    [/cleanup|trash|recycl/, 'cleanup', 'Sorting bins'],
  ];

  for (const [pattern, kw, label] of keywordTests) {
    if (pattern.test(q)) {
      includeKeywords.push(kw);
      summaryNotes.push(label);
    }
  }

  return { dietaryAdded, preferEco, includeKeywords, budgetLean, summaryNotes };
}

export function alignListToBudget(plan: PartyPlan): {
  nextItems: CartEntry[];
  changes: string[];
  saved: number;
} {
  let nextItems = plan.items.map((item) => ({ ...item }));
  const changes: string[] = [];
  const startTotal = nextItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  const currentTotal = () => nextItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  const swapPairs: Array<[string, string]> = [
    ['drinks-prosecco-case', 'drinks-botanical-mocktail'],
    ['table-linen-napkins', 'table-recycled-napkins'],
    ['food-grazing-board', 'food-meze-vegan'],
    ['table-bamboo-plates', 'table-kraft-plates'],
    ['decor-taper-bundle', 'decor-votive-set'],
    ['decor-eucalyptus-runner', 'decor-honeycomb-lanterns'],
  ];

  for (const [fromId, toId] of swapPairs) {
    if (currentTotal() <= plan.budgetCap) break;
    const existing = nextItems.find((i) => i.id === fromId);
    const target = CATALOG.find((c) => c.id === toId);
    if (!existing || !target) continue;
    // Do not break eco or vegan constraints if enabled
    if (plan.dietary.vegan && (target.category === 'food' || target.category === 'drinks') && !target.dietary.includes('vegan')) {
      continue;
    }
    const alreadyExists = nextItems.some((i) => i.id === target.id);
    const qty = recommendedQuantityForItem(target, plan.guestCount, plan.kidsCount);
    const oldCost = existing.unitPrice * existing.quantity;
    if (alreadyExists) {
      nextItems = nextItems.filter((i) => i.id !== fromId);
      changes.push(`Removed duplicate-tier ${existing.name} (saved ${formatMoney(oldCost)})`);
    } else if (target.price * qty < oldCost) {
      const savedHere = oldCost - target.price * qty;
      nextItems = nextItems.map((i) =>
        i.id === fromId
          ? {
              id: target.id,
              name: target.name,
              category: target.category,
              vendor: target.vendor,
              unitPrice: target.price,
              unitLabel: target.unitLabel,
              quantity: qty,
              checked: false,
            }
          : i,
      );
      changes.push(`Swapped ${existing.name} → ${target.name} (saved ${formatMoney(savedHere)})`);
    }
  }

  // Step 2: Trim extra quantities on non-essential categories if still over budget
  if (currentTotal() > plan.budgetCap) {
    const reducible = [...nextItems]
      .filter((i) => i.quantity > 1)
      .sort((a, b) => {
        const prio = (cat: CategoryId) => (cat === 'decor' || cat === 'favors' ? 0 : cat === 'equipment' ? 1 : 2);
        return prio(a.category) - prio(b.category) || b.unitPrice - a.unitPrice;
      });
    for (const item of reducible) {
      let qty = item.quantity;
      while (qty > 1 && currentTotal() > plan.budgetCap) {
        qty -= 1;
        nextItems = nextItems.map((e) => (e.id === item.id ? { ...e, quantity: qty } : e));
        changes.push(`Reduced ${item.name} quantity by 1 (saved ${formatMoney(item.unitPrice)})`);
      }
      if (currentTotal() <= plan.budgetCap) break;
    }
  }

  // Step 3: Drop optional non-essential favor items if still over
  if (currentTotal() > plan.budgetCap) {
    const optional = nextItems
      .filter((i) => i.category === 'favors' || i.category === 'decor')
      .sort((a, b) => b.unitPrice * b.quantity - a.unitPrice * a.quantity);
    for (const item of optional) {
      if (currentTotal() <= plan.budgetCap) break;
      nextItems = nextItems.filter((e) => e.id !== item.id);
      changes.push(`Removed optional ${item.name} (saved ${formatMoney(item.unitPrice * item.quantity)})`);
    }
  }

  return {
    nextItems,
    changes,
    saved: Math.max(0, startTotal - currentTotal()),
  };
}

export interface ConstraintCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn';
  detail: string;
  fixAction?: AgentAction;
}

export function checkConstraintAlignment(plan: PartyPlan): ConstraintCheck[] {
  const checks: ConstraintCheck[] = [];
  const totals = getPlanTotals(plan);
  const existingIds = new Set(plan.items.map((i) => i.id));

  // Budget check
  checks.push({
    id: 'chk-budget',
    label: 'Budget Target',
    status: totals.isOverBudget ? 'warn' : 'pass',
    detail: totals.isOverBudget
      ? `${formatMoney(Math.abs(totals.remaining))} over your ${formatMoney(plan.budgetCap)} cap.`
      : `Within cap — ${formatMoney(totals.remaining)} remaining (${formatMoney(totals.perGuest)}/guest).`,
    fixAction: totals.isOverBudget ? buildBudgetTrimAction(plan) ?? undefined : undefined,
  });

  // Dietary check
  const activeDietEntries = Object.entries(plan.dietary).filter(([, v]) => v);
  if (activeDietEntries.length > 0) {
    const conflicts = plan.items.filter((entry) => {
      const cat = CATALOG.find((c) => c.id === entry.id);
      if (!cat || (cat.category !== 'food' && cat.category !== 'drinks')) return false;
      if (plan.dietary.vegan && !cat.dietary.includes('vegan')) return true;
      if (plan.dietary.vegetarian && !cat.dietary.includes('vegetarian')) return true;
      if (plan.dietary.glutenFree && !cat.dietary.includes('gluten-free')) return true;
      if (plan.dietary.dairyFree && !cat.dietary.includes('dairy-free')) return true;
      if (plan.dietary.nonAlcoholic && !cat.dietary.includes('non-alcoholic')) return true;
      return false;
    });
    if (conflicts.length === 0) {
      checks.push({
        id: 'chk-diet',
        label: 'Dietary Constraints',
        status: 'pass',
        detail: 'All food and beverage items satisfy your active dietary rules.',
      });
    } else {
      const first = conflicts[0];
      checks.push({
        id: 'chk-diet',
        label: 'Dietary Constraints',
        status: 'warn',
        detail: `${conflicts.length} item${conflicts.length > 1 ? 's' : ''} may conflict (e.g., ${first.name}).`,
        fixAction: {
          id: `fix-remove-${first.id}`,
          label: `Remove ${first.name}`,
          summary: 'Removes conflicting item',
          deltaCost: -(first.unitPrice * first.quantity),
          type: 'remove',
          changes: [{ kind: 'remove', itemId: first.id, label: `Removed ${first.name}` }],
        },
      });
    }
  }

  // Eco check
  if (plan.preferEco) {
    const nonEcoPlate = plan.items.find((i) => i.id === 'table-kraft-plates');
    const ecoPlate = CATALOG.find((c) => c.id === 'table-bamboo-plates')!;
    if (nonEcoPlate) {
      const qty = recommendedQuantityForItem(ecoPlate, plan.guestCount, plan.kidsCount);
      checks.push({
        id: 'chk-eco',
        label: 'Eco-Friendly Preference',
        status: 'warn',
        detail: `${nonEcoPlate.name} is standard paper instead of compostable bamboo.`,
        fixAction: {
          id: 'fix-eco-plates',
          label: 'Swap to Bamboo',
          summary: 'Replaces with compostable plates',
          deltaCost: ecoPlate.price * qty - nonEcoPlate.unitPrice * nonEcoPlate.quantity,
          type: 'swap',
          changes: [{ kind: 'swap', replaceId: nonEcoPlate.id, itemId: ecoPlate.id, quantity: qty, label: `${nonEcoPlate.name} → ${ecoPlate.name}` }],
        },
      });
    } else {
      checks.push({
        id: 'chk-eco',
        label: 'Eco-Friendly Preference',
        status: 'pass',
        detail: 'Tableware and setup align with your sustainable preference.',
      });
    }
  }

  // Ice check
  const hasDrinks = plan.items.some((i) => i.category === 'drinks');
  if (hasDrinks) {
    if (existingIds.has('drinks-ice-bags')) {
      checks.push({
        id: 'chk-ice',
        label: 'Chilling & Ice',
        status: 'pass',
        detail: 'Ice is included for your beverages.',
      });
    } else {
      const ice = CATALOG.find((c) => c.id === 'drinks-ice-bags')!;
      const qty = recommendedQuantityForItem(ice, plan.guestCount, plan.kidsCount);
      checks.push({
        id: 'chk-ice',
        label: 'Chilling & Ice',
        status: 'warn',
        detail: `No ice listed yet for ${plan.guestCount} guests.`,
        fixAction: {
          id: 'fix-add-ice',
          label: `Add ${qty} bag${qty > 1 ? 's' : ''}`,
          summary: `${qty} × ${ice.name}`,
          deltaCost: ice.price * qty,
          type: 'add',
          changes: [{ kind: 'add', itemId: ice.id, quantity: qty, label: `Add ${qty} × ${ice.name}` }],
        },
      });
    }
  }

  // Essential Tableware check
  const hasTableware = plan.items.some((i) => i.category === 'tableware');
  if (!hasTableware && plan.items.some((i) => i.category === 'food')) {
    const plates = CATALOG.find((c) => c.id === 'table-bamboo-plates')!;
    const qty = recommendedQuantityForItem(plates, plan.guestCount, plan.kidsCount);
    checks.push({
      id: 'chk-table',
      label: 'Plates & Serving Basics',
      status: 'warn',
      detail: 'Food is listed without plates or napkins.',
      fixAction: {
        id: 'fix-add-plates',
        label: 'Add Plates',
        summary: `${qty} × ${plates.name}`,
        deltaCost: plates.price * qty,
        type: 'add',
        changes: [{ kind: 'add', itemId: plates.id, quantity: qty, label: `Add ${qty} × ${plates.name}` }],
      },
    });
  }

  return checks;
}

export function findSwapAlternatives(itemId: string): CatalogItem[] {
  const current = CATALOG.find((i) => i.id === itemId);
  if (!current) return [];
  if (current.swapGroup) {
    return CATALOG.filter((i) => i.swapGroup === current.swapGroup && i.id !== current.id);
  }
  return CATALOG.filter((i) => i.category === current.category && i.id !== current.id)
    .sort((a, b) => Math.abs(a.price - current.price) - Math.abs(b.price - current.price))
    .slice(0, 3);
}

export interface AgentInsight {
  id: string;
  title: string;
  detail: string;
  severity: 'info' | 'warning' | 'good';
  action?: AgentAction;
}

export function computePlanInsights(plan: PartyPlan): AgentInsight[] {
  const checks = checkConstraintAlignment(plan);
  const warns = checks.filter((c) => c.status === 'warn');
  if (warns.length > 0) {
    return warns.slice(0, 3).map((w) => ({
      id: w.id,
      title: w.label,
      detail: w.detail,
      severity: 'warning',
      action: w.fixAction,
    }));
  }
  const totals = getPlanTotals(plan);
  return [
    {
      id: 'insight-ready',
      title: 'All event constraints satisfied',
      detail: `Your CymbalMart list is ready for review and checkout at ${formatMoney(totals.perGuest)} per guest.`,
      severity: 'good',
    },
  ];
}

function buildBudgetTrimAction(plan: PartyPlan): AgentAction | null {
  const aligned = alignListToBudget(plan);
  if (aligned.changes.length === 0) return null;

  return {
    id: `act-trim-${Date.now()}`,
    label: `Align to budget (-${formatMoney(aligned.saved)})`,
    summary: `${aligned.changes.length} adjustment${aligned.changes.length > 1 ? 's' : ''} to fit ${formatMoney(plan.budgetCap)}`,
    deltaCost: -aligned.saved,
    type: 'rebuild',
    changes: aligned.nextItems.map((entry) => ({
      kind: 'add',
      itemId: entry.id,
      entry,
      quantity: entry.quantity,
      label: `${entry.quantity} × ${entry.name}`,
    })),
  };
}

export const QUICK_PROMPTS = [
  'Align my list with my total budget',
  'Delivery & pickup info',
  'How many plates & drinks do I need?',
  'Make food & drinks vegan-friendly',
  'Swap to eco-friendly tableware',
  'Add a cocktail & mocktail bar setup',
];

function nowTime() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function generateAgentResponse(prompt: string, plan: PartyPlan): AgentMessage {
  const q = prompt.toLowerCase().trim();
  const existingIds = new Set(plan.items.map((i) => i.id));
  const totals = getPlanTotals(plan);
  const msgId = `agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // 0a. Greetings & help
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|help|what can you do)\b/.test(q) && q.length < 40) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Hi there! I'm the CymbalMart Assistant. I can help you plan "${plan.name}" for ${plan.guestCount} guests using our built-in catalog — no API key needed.`,
      reasoning: [
        'Optimize your list: "Align my list with my budget" or "Scale quantities"',
        'Find products: "Vegan desserts", "Mocktail bar", or "String lights"',
        'Store & checkout help: "Delivery fees", "Pickup stores", or "Go to checkout"',
      ],
    };
  }

  // 0b. Thanks / closing
  if (/^(thanks|thank you|thx|got it|awesome|great|perfect)\b/.test(q) && q.length < 30) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `You're welcome! Let me know if you want to double-check constraints or jump to checkout for "${plan.name}".`,
      navigateTo: { tab: 'checkout', label: 'Open Refine & Checkout' },
    };
  }

  // 0c. Delivery, pickup, stores, hours, fee policy
  if (/(deliver|pickup|curbside|shipping|fee|free delivery|store|location|hours|when can i pick)/.test(q)) {
    const gap = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `CymbalMart offers free Curbside Pickup at all 4 sample stores (Midtown #104, Westside Market #218, Harborview #309, Oakridge #412). Same-Day Delivery is ${formatMoney(DELIVERY_FEE)}, or free on orders over ${formatMoney(FREE_DELIVERY_THRESHOLD)}.`,
      reasoning: [
        totals.subtotal >= FREE_DELIVERY_THRESHOLD
          ? `Your current order (${formatMoney(totals.subtotal)}) qualifies for free delivery.`
          : `Add ${formatMoney(gap)} more to qualify for free Same-Day Delivery.`,
        'Typical pickup & delivery hours: 8:30 AM – 6:00 PM daily (sample schedule).',
        'No real payment or external dispatch occurs in this demo app.',
      ],
      navigateTo: { tab: 'checkout', label: 'Choose Fulfillment Window' },
    };
  }

  // 0d. Returns, substitutions & allergy safety
  if (/(return|refund|cancel|substitut|allergy note|nut[- ]free policy|policy)/.test(q)) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Before finalizing your order in Refine & Checkout, you can add substitution or allergy notes (such as "No peanut substitutions"). Unopened non-perishable items are eligible for CymbalMart return simulation within 30 days.`,
      reasoning: [
        'Use the "Swap" button in Review List to replace any item yourself before checkout.',
        'Allergen tags in the sample catalog cover Vegan, Vegetarian, Gluten-Free, Dairy-Free, and Zero-Proof.',
      ],
      navigateTo: { tab: 'list', label: 'Review Substitutions' },
    };
  }

  // 0e. Direct navigation intents
  if (/(go to|open|take me to|show me)\s+(checkout|order|finalize)/.test(q)) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Opening Step 3 (Refine & Checkout) is the quickest way to verify constraints, select pickup or delivery, and finalize "${plan.name}".`,
      navigateTo: { tab: 'checkout', label: 'Go to Refine & Checkout' },
    };
  }
  if (/(go to|open|take me to|edit)\s+(event|define|guests|party details|theme)/.test(q)) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `You can update your party type, theme, budget, guest count, and special requests in Step 1 (Define Event).`,
      navigateTo: { tab: 'define', label: 'Go to Define Event' },
    };
  }
  if (/(go to|open|take me to|show me)\s+(catalog|browse|products|items)/.test(q)) {
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Browse all ${CATALOG.length} curated CymbalMart items with dietary, eco, and price-tier filters in the Catalog.`,
      navigateTo: { tab: 'catalog', label: 'Open Catalog' },
    };
  }

  // 0f. Planning math / quantity estimator
  if (/(how many|how much should|estimate|rule of thumb|per person|recommend.*budget|supplies for)/.test(q)) {
    const guestMatch = q.match(/\b(\d{1,3})\s*(?:guests?|people|persons|adults|kids)?\b/);
    const g = guestMatch ? Math.min(120, Math.max(4, parseInt(guestMatch[1], 10))) : plan.guestCount;
    const drinkCans = g * 3;
    const iceBags = Math.max(1, Math.ceil(g / 10));
    const plates = Math.ceil((g * 1.25) / 25);
    const estLow = g * 24;
    const estHigh = g * 42;
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `For ${g} guests over roughly ${plan.durationHours} hours, here's a practical CymbalMart shopping guideline:`,
      reasoning: [
        `Drinks: ~${drinkCans} servings (about 3 per guest) + ${iceBags} × 10 lb ice bag${iceBags > 1 ? 's' : ''}`,
        `Tableware: ${plates} pack${plates > 1 ? 's' : ''} of 25 plates + 1 pack of 100 cocktail napkins`,
        `Typical budget range: ${formatMoney(estLow)} (casual BBQ/kids) to ${formatMoney(estHigh)} (evening dinner)`,
      ],
      navigateTo: { tab: 'define', label: 'Adjust Guest Count & Budget' },
    };
  }

  // 1. Rebuild / Fresh plan intent
  if (/(rebuild|start fresh|new plan|regenerate|build.*plan|plan.*from scratch)/.test(q)) {
    const parsed = parseSpecialRequests(plan.specialRequests || '');
    const newItems = buildPlanItems({
      theme: plan.theme,
      partyType: plan.partyType,
      guestCount: plan.guestCount,
      kidsCount: plan.kidsCount,
      preferEco: plan.preferEco || parsed.preferEco,
      dietary: plan.dietary,
      budgetCap: plan.budgetCap,
      includeKeywords: parsed.includeKeywords,
      budgetLean: parsed.budgetLean,
    });
    const newTotal = newItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `I built a fresh ${plan.guestCount}-guest CymbalMart list balanced for ${formatMoney(newTotal)} (${formatMoney(newTotal / Math.max(1, plan.guestCount))}/guest).`,
      reasoning: [
        `Matched your theme, guest count, and budget cap (${formatMoney(plan.budgetCap)})`,
        ...(parsed.summaryNotes.length > 0
          ? [`Applied special request cues: ${parsed.summaryNotes.join(', ')}`]
          : []),
      ],
      actions: [
        {
          id: `act-rebuild-${Date.now()}`,
          label: 'Replace list with new plan',
          summary: `${newItems.length} items · ${formatMoney(newTotal)}`,
          deltaCost: newTotal - totals.subtotal,
          type: 'rebuild',
          changes: newItems.map((entry) => ({
            kind: 'add',
            itemId: entry.id,
            entry,
            quantity: entry.quantity,
            label: `${entry.quantity} × ${entry.name}`,
          })),
        },
      ],
    };
  }

  // 2. Align to budget / cheaper intent
  if (/(align|cut|trim|save|cheap|budget|lower|reduce|less|expensive|affordable|fit)/.test(q)) {
    const aligned = alignListToBudget(plan);
    if (aligned.changes.length > 0) {
      const nextTotal = totals.subtotal - aligned.saved;
      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `I found ${aligned.changes.length} CymbalMart swap${aligned.changes.length > 1 ? 's' : ''} saving ${formatMoney(aligned.saved)}, bringing your estimate from ${formatMoney(totals.subtotal)} to ${formatMoney(nextTotal)}.`,
        reasoning: aligned.changes,
        actions: [
          {
            id: `act-align-${Date.now()}`,
            label: `Apply budget alignment (-${formatMoney(aligned.saved)})`,
            summary: `${aligned.changes.length} update${aligned.changes.length > 1 ? 's' : ''}`,
            deltaCost: -aligned.saved,
            type: 'rebuild',
            changes: aligned.nextItems.map((entry) => ({
              kind: 'add',
              itemId: entry.id,
              entry,
              quantity: entry.quantity,
              label: `${entry.quantity} × ${entry.name}`,
            })),
          },
        ],
      };
    }
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Your CymbalMart list is already within budget at ${formatMoney(totals.subtotal)} (${formatMoney(totals.perGuest)}/guest) against your ${formatMoney(plan.budgetCap)} cap.`,
    };
  }

  // 3. Dietary intent
  if (/(vegan|plant|vegetarian|gluten|dairy|allerg|diet|nut)/.test(q)) {
    const wantVegan = /vegan|plant/.test(q);
    const wantGf = /gluten/.test(q);
    const wantDf = /dairy/.test(q);
    const label = wantVegan ? 'vegan' : wantGf ? 'gluten-free' : wantDf ? 'dairy-free' : 'vegetarian';

    const matching = CATALOG.filter((item) => {
      if (item.category !== 'food') return false;
      if (wantVegan) return item.dietary.includes('vegan');
      if (wantGf) return item.dietary.includes('gluten-free');
      if (wantDf) return item.dietary.includes('dairy-free');
      return item.dietary.includes('vegetarian');
    });

    const toAdd = matching.filter((m) => !existingIds.has(m.id)).slice(0, 2);
    if (toAdd.length > 0) {
      const changes = toAdd.map((item) => {
        const qty = recommendedQuantityForItem(item, Math.max(4, Math.round(plan.guestCount * 0.5)), plan.kidsCount);
        return {
          kind: 'add' as const,
          itemId: item.id,
          quantity: qty,
          label: `${qty} × ${item.name} (${formatMoney(item.price * qty)})`,
        };
      });
      const deltaCost = toAdd.reduce((s, item, idx) => s + item.price * (changes[idx].quantity || 1), 0);

      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `Here are ${toAdd.length} curated ${label} options from CymbalMart Deli & Bakery sized for your guests.`,
        reasoning: toAdd.map((i) => `${i.name} — ${i.aisle} · ${i.unitLabel}`),
        suggestedItems: toAdd,
        actions: [
          {
            id: `act-diet-${Date.now()}`,
            label: `Add ${label} items`,
            summary: changes.map((c) => c.label).join(', '),
            deltaCost,
            type: 'add',
            changes,
          },
        ],
      };
    }

    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `All recommended ${label} items from the CymbalMart catalog are already in your shopping list.`,
      suggestedItems: matching.slice(0, 3),
    };
  }

  // 4. Eco-friendly intent
  if (/(eco|green|sustain|compost|plastic|bamboo|reusable|biodegradable)/.test(q)) {
    const swaps: AgentAction['changes'] = [];
    let delta = 0;

    const plateSwap = plan.items.find((i) => i.id === 'table-kraft-plates');
    if (plateSwap && !existingIds.has('table-bamboo-plates')) {
      const eco = CATALOG.find((c) => c.id === 'table-bamboo-plates')!;
      const qty = recommendedQuantityForItem(eco, plan.guestCount, plan.kidsCount);
      swaps.push({ kind: 'swap', replaceId: plateSwap.id, itemId: eco.id, quantity: qty, label: `${plateSwap.name} → ${eco.name}` });
      delta += eco.price * qty - plateSwap.unitPrice * plateSwap.quantity;
    }

    const addIfMissing = ['table-bamboo-plates', 'table-birch-cutlery', 'equip-cleanup-bundle']
      .map((id) => CATALOG.find((c) => c.id === id)!)
      .filter((item) => item && !existingIds.has(item.id) && !swaps.some((s) => s.itemId === item.id));

    for (const item of addIfMissing.slice(0, 2)) {
      const qty = recommendedQuantityForItem(item, plan.guestCount, plan.kidsCount);
      swaps.push({ kind: 'add', itemId: item.id, quantity: qty, label: `Add ${qty} × ${item.name}` });
      delta += item.price * qty;
    }

    if (swaps.length > 0) {
      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `I picked sustainable swaps from CymbalMart Eco Home to cut single-use plastic.`,
        reasoning: swaps.map((s) => s.label),
        actions: [
          {
            id: `act-eco-${Date.now()}`,
            label: 'Apply eco upgrades',
            summary: `${swaps.length} sustainable update${swaps.length > 1 ? 's' : ''}`,
            deltaCost: delta,
            type: 'swap',
            changes: swaps,
          },
        ],
      };
    }

    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Your tableware and setup are already eco-friendly.`,
    };
  }

  // 5. Cocktail / mocktail / bar intent
  if (/(drink|bar|cocktail|mocktail|wine|prosecco|spritz|beverage|non-alcoholic|zero)/.test(q)) {
    const nonAlc = /mocktail|non-alcoholic|zero|alcohol-free|sober|kids/.test(q);
    const barIds = nonAlc
      ? ['drinks-botanical-mocktail', 'drinks-craft-lemonade', 'drinks-garnish-kit', 'drinks-ice-bags']
      : ['drinks-prosecco-case', 'drinks-botanical-mocktail', 'drinks-garnish-kit', 'table-fluted-cups', 'drinks-ice-bags'];

    const missing = barIds
      .map((id) => CATALOG.find((c) => c.id === id)!)
      .filter((item) => item && !existingIds.has(item.id));

    if (missing.length > 0) {
      const changes = missing.slice(0, 3).map((item) => {
        const qty = recommendedQuantityForItem(item, plan.guestCount, plan.kidsCount);
        return { kind: 'add' as const, itemId: item.id, quantity: qty, label: `${qty} × ${item.name}` };
      });
      const deltaCost = missing
        .slice(0, 3)
        .reduce((s, item, idx) => s + item.price * (changes[idx].quantity || 1), 0);

      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `Here is a ${nonAlc ? 'zero-proof beverage station' : 'cocktail & spritz bar setup'} from CymbalMart Beverages scaled for ${plan.guestCount} guests.`,
        reasoning: changes.map((c) => c.label),
        suggestedItems: missing.slice(0, 3),
        actions: [
          {
            id: `act-bar-${Date.now()}`,
            label: `Add ${missing.slice(0, 3).length} bar items`,
            summary: changes.map((c) => c.label).join(' · '),
            deltaCost,
            type: 'add',
            changes,
          },
        ],
      };
    }

    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Your drinks bar already looks complete with beverages, glassware, garnishes, and ice.`,
    };
  }

  // 6. Decor / Lighting intent
  if (/(decor|light|candle|lantern|flower|eucalyptus|ambience|birthday|vibe)/.test(q)) {
    const decorItems = CATALOG.filter((c) => c.category === 'decor' && !existingIds.has(c.id));
    if (decorItems.length > 0) {
      const pick = decorItems.slice(0, 3);
      const changes = pick.map((item) => {
        const qty = recommendedQuantityForItem(item, plan.guestCount, plan.kidsCount);
        return { kind: 'add' as const, itemId: item.id, quantity: qty, label: `${qty} × ${item.name}` };
      });
      const deltaCost = pick.reduce((s, item, idx) => s + item.price * (changes[idx].quantity || 1), 0);

      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `Here are soft lighting and greenery pieces from CymbalMart Seasonal Decor & Floral:`,
        reasoning: pick.map((i) => `${i.name} — ${i.aisle}`),
        suggestedItems: pick,
        actions: [
          {
            id: `act-decor-${Date.now()}`,
            label: 'Add decor package',
            summary: `${pick.length} items · ${formatMoney(deltaCost)}`,
            deltaCost,
            type: 'add',
            changes,
          },
        ],
      };
    }
    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `All decor and lighting items from the catalog are already on your list.`,
    };
  }

  // 7. Scale quantities for guest count
  if (/(scale|recalculate|adjust quant|guest count|right size|enough)/.test(q)) {
    const changes: AgentAction['changes'] = [];
    let deltaCost = 0;

    for (const entry of plan.items) {
      const cat = CATALOG.find((c) => c.id === entry.id);
      if (!cat) continue;
      const ideal = recommendedQuantityForItem(cat, plan.guestCount, plan.kidsCount);
      if (ideal !== entry.quantity) {
        changes.push({
          kind: 'update',
          itemId: entry.id,
          quantity: ideal,
          label: `${entry.name}: ${entry.quantity} → ${ideal} (${cat.unitLabel})`,
        });
        deltaCost += (ideal - entry.quantity) * entry.unitPrice;
      }
    }

    if (changes.length > 0) {
      return {
        id: msgId,
        role: 'agent',
        timestamp: nowTime(),
        text: `I verified every pack size against ${plan.guestCount} guests and found ${changes.length} quantity update${changes.length > 1 ? 's' : ''}.`,
        reasoning: changes.map((c) => c.label),
        actions: [
          {
            id: `act-scale-${Date.now()}`,
            label: 'Update all quantities',
            summary: `${deltaCost >= 0 ? '+' : ''}${formatMoney(deltaCost)} net change`,
            deltaCost,
            type: 'adjust',
            changes,
          },
        ],
      };
    }

    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `Every catalog item is already scaled accurately for ${plan.guestCount} guests.`,
    };
  }

  // 8. Keyword search across CymbalMart catalog
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3);
  const scored = CATALOG.map((item) => {
    let score = 0;
    for (const t of tokens) {
      if (item.name.toLowerCase().includes(t)) score += 5;
      if (item.keywords.some((k) => k.includes(t))) score += 4;
      if (item.description.toLowerCase().includes(t)) score += 2;
      if (CATEGORY_MAP[item.category].label.toLowerCase().includes(t)) score += 3;
    }
    return { item, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.item);

  if (scored.length > 0) {
    const newMatches = scored.filter((s) => !existingIds.has(s.id));
    const changes = newMatches.map((item) => {
      const qty = recommendedQuantityForItem(item, plan.guestCount, plan.kidsCount);
      return { kind: 'add' as const, itemId: item.id, quantity: qty, label: `${qty} × ${item.name}` };
    });
    const deltaCost = newMatches.reduce((s, item, idx) => s + item.price * (changes[idx].quantity || 1), 0);

    return {
      id: msgId,
      role: 'agent',
      timestamp: nowTime(),
      text: `I found ${scored.length} matching item${scored.length > 1 ? 's' : ''} in CymbalMart for "${prompt}".`,
      suggestedItems: scored,
      actions:
        newMatches.length > 0
          ? [
              {
                id: `act-search-${Date.now()}`,
                label: `Add ${newMatches.length} match${newMatches.length > 1 ? 'es' : ''}`,
                summary: changes.map((c) => c.label).join(' · '),
                deltaCost,
                type: 'add',
                changes,
              },
            ]
          : undefined,
    };
  }

  return {
    id: msgId,
    role: 'agent',
    timestamp: nowTime(),
    text: `"${plan.name}" currently has ${totals.itemCount} CymbalMart items totaling ${formatMoney(totals.subtotal)} against your ${formatMoney(plan.budgetCap)} budget (${formatMoney(totals.perGuest)}/guest). Ask me to align your list to budget, add vegan dishes, swap eco tableware, set up a mocktail bar, or search for any party item.`,
    reasoning: ['Step 1: Define Event → Step 2: Review List → Step 3: Refine & Checkout'],
  };
}
