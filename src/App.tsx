import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react';
import {
  buildPlanItems,
  CATALOG,
  INITIAL_PLANS,
  recommendedQuantityForItem,
} from './data/catalog';
import { AgentView, type VoiceControlState } from './components/AgentView';
import { AssistantWidget } from './components/AssistantWidget';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { DefineEventView } from './components/DefineEventView';
import { NewPlanModal } from './components/NewPlanModal';
import { OverviewView } from './components/OverviewView';
import { ShoppingListView } from './components/ShoppingListView';
import type {
  AgentAction,
  AgentMessage,
  CartEntry,
  CatalogItem,
  PartyPlan,
  WorkspaceTab,
} from './types/party';
import {
  alignListToBudget,
  formatMoney,
  generateAgentResponse,
  getPlanTotals,
  parseSpecialRequests,
} from './utils/agentEngine';

const STORAGE_KEY_PLANS = 'cymbalmart.party.plans.v2';
const STORAGE_KEY_ACTIVE = 'cymbalmart.party.activePlanId.v2';

const CUJ_NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: typeof SlidersHorizontal }> = [
  { id: 'define', label: '1. Define Event', icon: SlidersHorizontal },
  { id: 'list', label: '2. Review List', icon: CheckSquare },
  { id: 'checkout', label: '3. Refine & Checkout', icon: ClipboardCheck },
];

const EXTRA_NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'agent', label: 'CymbalMart Assistant', icon: MessageSquareText },
  { id: 'catalog', label: 'Catalog', icon: Store },
];

const ALL_NAV_LABELS: Record<WorkspaceTab, string> = {
  define: 'Define Event',
  list: 'Review List',
  checkout: 'Refine & Checkout',
  overview: 'Dashboard',
  agent: 'CymbalMart Assistant',
  catalog: 'Catalog',
};

function createWelcomeMessage(plan: PartyPlan): AgentMessage {
  const totals = getPlanTotals(plan);
  return {
    id: `welcome-${plan.id}`,
    role: 'agent',
    timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    text: `Welcome to CymbalMart Party Planner. For "${plan.name}", you currently have ${totals.itemCount} items estimated at ${formatMoney(totals.subtotal)} against a ${formatMoney(plan.budgetCap)} budget (${formatMoney(totals.perGuest)}/guest). Ask me to align your list to budget, satisfy vegan or eco requests, add a mocktail bar, or scale quantities — everything runs locally from the built-in catalog.`,
  };
}

function applyActionChanges(plan: PartyPlan, action: AgentAction): CartEntry[] {
  if (action.type === 'rebuild') {
    return action.changes
      .map((c) => c.entry)
      .filter((e): e is CartEntry => Boolean(e));
  }

  let next = [...plan.items];
  for (const ch of action.changes) {
    if (ch.kind === 'swap' && ch.replaceId && ch.itemId) {
      const target = CATALOG.find((c) => c.id === ch.itemId);
      if (target) {
        const qty = ch.quantity ?? recommendedQuantityForItem(target, plan.guestCount, plan.kidsCount);
        next = next.filter((e) => e.id !== ch.replaceId && e.id !== target.id);
        next.push({
          id: target.id,
          name: target.name,
          category: target.category,
          vendor: target.vendor,
          unitPrice: target.price,
          unitLabel: target.unitLabel,
          quantity: qty,
          checked: false,
        });
      }
    } else if (ch.kind === 'add' && ch.itemId) {
      const target = CATALOG.find((c) => c.id === ch.itemId);
      if (target) {
        const qty = ch.quantity ?? recommendedQuantityForItem(target, plan.guestCount, plan.kidsCount);
        const existing = next.find((e) => e.id === target.id);
        if (existing) {
          next = next.map((e) =>
            e.id === target.id ? { ...e, quantity: e.quantity + qty } : e,
          );
        } else {
          next.push({
            id: target.id,
            name: target.name,
            category: target.category,
            vendor: target.vendor,
            unitPrice: target.price,
            unitLabel: target.unitLabel,
            quantity: qty,
            checked: false,
          });
        }
      }
    } else if (ch.kind === 'update' && ch.itemId && ch.quantity !== undefined) {
      next =
        ch.quantity <= 0
          ? next.filter((e) => e.id !== ch.itemId)
          : next.map((e) => (e.id === ch.itemId ? { ...e, quantity: ch.quantity! } : e));
    } else if (ch.kind === 'remove' && ch.itemId) {
      next = next.filter((e) => e.id !== ch.itemId);
    }
  }
  return next;
}

export default function App() {
  const [plans, setPlans] = useState<PartyPlan[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PLANS);
      if (raw) {
        const parsed = JSON.parse(raw) as PartyPlan[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore corrupt localStorage entries
    }
    return INITIAL_PLANS;
  });

  const [activePlanId, setActivePlanId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ACTIVE) || INITIAL_PLANS[0].id;
    } catch {
      return INITIAL_PLANS[0].id;
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [cartOpen, setCartOpen] = useState(false);
  const [newPlanOpen, setNewPlanOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [chatByPlan, setChatByPlan] = useState<Record<string, AgentMessage[]>>({});
  const [undoSnapshot, setUndoSnapshot] = useState<{ planId: string; items: CartEntry[] } | null>(null);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) || plans[0],
    [plans, activePlanId],
  );

  const activeTotals = useMemo(() => getPlanTotals(activePlan), [activePlan]);

  const activeMessages = useMemo(
    () => chatByPlan[activePlan.id] || [createWelcomeMessage(activePlan)],
    [chatByPlan, activePlan],
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(plans));
    } catch {
      // Ignore storage quota issues
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE, activePlan.id);
    } catch {
      // Ignore storage quota issues
    }
  }, [activePlan.id]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __cmToast?: number }).__cmToast);
    (window as unknown as { __cmToast?: number }).__cmToast = window.setTimeout(
      () => setToast(null),
      2800,
    );
  };

  const updateActivePlan = (patch: Partial<PartyPlan>) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.id === activePlan.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
      ),
    );
  };

  const handleAddItem = (item: CatalogItem, qty: number) => {
    const existing = activePlan.items.find((e) => e.id === item.id);
    const nextItems = existing
      ? activePlan.items.map((e) =>
          e.id === item.id ? { ...e, quantity: e.quantity + qty } : e,
        )
      : [
          ...activePlan.items,
          {
            id: item.id,
            name: item.name,
            category: item.category,
            vendor: item.vendor,
            unitPrice: item.price,
            unitLabel: item.unitLabel,
            quantity: qty,
            checked: false,
          },
        ];
    updateActivePlan({ items: nextItems });
    showToast(`Added ${qty} × ${item.name}`);
  };

  const handleUpdateQty = (itemId: string, qty: number) => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const nextItems =
      qty <= 0
        ? activePlan.items.filter((e) => e.id !== itemId)
        : activePlan.items.map((e) => (e.id === itemId ? { ...e, quantity: qty } : e));
    updateActivePlan({ items: nextItems });
  };

  const handleUpdateItem = (itemId: string, patch: Partial<CartEntry>) => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const nextItems = activePlan.items.map((e) =>
      e.id === itemId
        ? {
            ...e,
            ...patch,
            quantity: Math.max(1, patch.quantity ?? e.quantity),
            unitPrice: Math.max(0, patch.unitPrice ?? e.unitPrice),
          }
        : e,
    );
    updateActivePlan({ items: nextItems });
    showToast('Item updated — budget recalculated');
  };

  const handleRemoveItem = (itemId: string) => {
    const removed = activePlan.items.find((e) => e.id === itemId);
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    updateActivePlan({ items: activePlan.items.filter((e) => e.id !== itemId) });
    if (removed) showToast(`Removed ${removed.name}`);
  };

  const handleToggleChecked = (itemId: string) => {
    updateActivePlan({
      items: activePlan.items.map((e) =>
        e.id === itemId ? { ...e, checked: !e.checked } : e,
      ),
    });
  };

  const handleSwapItem = (oldItemId: string, newItem: CatalogItem) => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const qty = recommendedQuantityForItem(newItem, activePlan.guestCount, activePlan.kidsCount);
    const nextItems = activePlan.items.map((e) =>
      e.id === oldItemId
        ? {
            id: newItem.id,
            name: newItem.name,
            category: newItem.category,
            vendor: newItem.vendor,
            unitPrice: newItem.price,
            unitLabel: newItem.unitLabel,
            quantity: qty,
            checked: false,
          }
        : e,
    );
    updateActivePlan({ items: nextItems });
    showToast(`Swapped to ${newItem.name}`);
  };

  const handleAddCustomItem = (entry: Omit<CartEntry, 'id' | 'checked' | 'isCustom'>) => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    updateActivePlan({
      items: [
        ...activePlan.items,
        {
          ...entry,
          id: `custom-${Date.now()}`,
          isCustom: true,
          checked: false,
        },
      ],
    });
    showToast(`Added ${entry.name} — budget recalculated`);
  };

  const handleGenerateAndReview = () => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const parsed = parseSpecialRequests(activePlan.specialRequests || '');
    const mergedDietary = {
      vegan: activePlan.dietary.vegan || parsed.dietaryAdded.includes('vegan'),
      vegetarian: activePlan.dietary.vegetarian || parsed.dietaryAdded.includes('vegetarian'),
      glutenFree: activePlan.dietary.glutenFree || parsed.dietaryAdded.includes('glutenFree'),
      dairyFree: activePlan.dietary.dairyFree || parsed.dietaryAdded.includes('dairyFree'),
      nonAlcoholic:
        activePlan.dietary.nonAlcoholic || parsed.dietaryAdded.includes('nonAlcoholic'),
    };
    const rebuilt = buildPlanItems({
      theme: activePlan.theme,
      partyType: activePlan.partyType,
      guestCount: activePlan.guestCount,
      kidsCount: activePlan.kidsCount,
      preferEco: activePlan.preferEco || parsed.preferEco,
      dietary: mergedDietary,
      budgetCap: activePlan.budgetCap,
      includeKeywords: parsed.includeKeywords,
      budgetLean: parsed.budgetLean,
    });
    updateActivePlan({
      dietary: mergedDietary,
      preferEco: activePlan.preferEco || parsed.preferEco,
      eventDefined: true,
      listReviewed: false,
      finalizedAt: undefined,
      orderNumber: undefined,
      items: rebuilt,
    });
    setActiveTab('list');
    showToast(`Curated ${rebuilt.length} CymbalMart items for your event`);
  };

  const handleAlignBudget = () => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const aligned = alignListToBudget(activePlan);
    if (aligned.changes.length === 0) {
      showToast('Already within budget');
      return;
    }
    updateActivePlan({ items: aligned.nextItems });
    showToast(`Saved ${formatMoney(aligned.saved)} with ${aligned.changes.length} adjustments`);
  };

  const handleFinalizePlan = () => {
    const orderNum = `CM-${Math.floor(100000 + Math.random() * 900000)}`;
    updateActivePlan({
      eventDefined: true,
      listReviewed: true,
      finalizedAt: new Date().toISOString(),
      orderNumber: orderNum,
      items: activePlan.items.map((i) => ({ ...i, checked: true })),
    });
    showToast(`Order #${orderNum} finalized locally`);
  };

  const handleCreatePlan = (newPlan: PartyPlan) => {
    setPlans((prev) => [newPlan, ...prev]);
    setActivePlanId(newPlan.id);
    setActiveTab('list');
    showToast(`Created "${newPlan.name}" — ready to review`);
  };

  const handleDeletePlan = () => {
    if (plans.length <= 1) return;
    const remaining = plans.filter((p) => p.id !== activePlan.id);
    setPlans(remaining);
    setActivePlanId(remaining[0].id);
    setActiveTab('overview');
    showToast('Deleted event plan');
  };

  const sendPromptRef = useRef<(prompt: string) => void>(() => {});

  const voiceHook = useVoiceAssistant({
    onFinalTranscript: (transcript) => {
      sendPromptRef.current(transcript);
    },
  });

  const handleSendPrompt = (prompt: string) => {
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: prompt,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
    const reply = generateAgentResponse(prompt, activePlan);
    setChatByPlan((prev) => ({
      ...prev,
      [activePlan.id]: [
        ...(prev[activePlan.id] || [createWelcomeMessage(activePlan)]),
        userMsg,
        reply,
      ],
    }));
    if (voiceHook.autoSpeak && voiceHook.synthesisSupported) {
      voiceHook.speak(reply.text, reply.id);
    }
  };

  useEffect(() => {
    sendPromptRef.current = handleSendPrompt;
  });

  const voiceState: VoiceControlState = {
    recognitionSupported: voiceHook.recognitionSupported,
    synthesisSupported: voiceHook.synthesisSupported,
    isListening: voiceHook.isListening,
    interimTranscript: voiceHook.interimTranscript,
    voiceError: voiceHook.voiceError,
    speakingMessageId: voiceHook.speakingMessageId,
    autoSpeak: voiceHook.autoSpeak,
    onToggleAutoSpeak: () => {
      const next = !voiceHook.autoSpeak;
      voiceHook.setAutoSpeak(next);
      if (!next) voiceHook.stopSpeaking();
      showToast(next ? 'Voice replies turned on' : 'Voice replies turned off');
    },
    onToggleListening: voiceHook.toggleListening,
    onSpeakMessage: (messageId, text) => voiceHook.speak(text, messageId),
    onStopSpeaking: voiceHook.stopSpeaking,
    onClearVoiceError: voiceHook.clearVoiceError,
  };

  const handleApplyAgentAction = (action: AgentAction, messageId?: string) => {
    setUndoSnapshot({ planId: activePlan.id, items: activePlan.items });
    const nextItems = applyActionChanges(activePlan, action);
    updateActivePlan({ items: nextItems });
    if (messageId) {
      setChatByPlan((prev) => ({
        ...prev,
        [activePlan.id]: (prev[activePlan.id] || []).map((m) =>
          m.id === messageId
            ? {
                ...m,
                actions: m.actions?.map((a) =>
                  a.id === action.id ? { ...a, applied: true } : a,
                ),
              }
            : m,
        ),
      }));
    }
    showToast(`Applied: ${action.label}`);
  };

  const handleUndo = () => {
    if (!undoSnapshot || undoSnapshot.planId !== activePlan.id) return;
    updateActivePlan({ items: undoSnapshot.items });
    setUndoSnapshot(null);
    showToast('Reverted last list change');
  };

  const handleExportCsv = () => {
    const header = [
      'Item',
      'Category',
      'CymbalMart Department',
      'Pack Size',
      'Quantity',
      'Unit Price',
      'Subtotal',
      'Status',
    ];
    const rows = activePlan.items.map((i) => [
      `"${i.name.replace(/"/g, '""')}"`,
      i.category,
      `"${i.vendor.replace(/"/g, '""')}"`,
      `"${i.unitLabel}"`,
      i.quantity,
      i.unitPrice.toFixed(2),
      (i.unitPrice * i.quantity).toFixed(2),
      i.checked ? 'Ready' : 'To Buy',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cymbalmart-${activePlan.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Exported CymbalMart CSV list');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Zone */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-[#E4E7EB] shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('overview');
            setMobileNavOpen(false);
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          CymbalMart
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-[#5A6577] hover:text-[#14181F] cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary 3-Step Host Flow */}
      <div className="px-3 pt-5 pb-3">
        <div className="px-3 mb-1.5 text-[11px] font-medium text-[#5A6577]">
          Plan Your Event
        </div>
        <nav className="space-y-1">
          {CUJ_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#EEF5F3] text-[#0F5C4D]'
                    : 'text-[#14181F] hover:bg-[#F0F2F5]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tools & Catalog */}
      <div className="px-3 py-3 border-t border-[#E4E7EB]">
        <div className="px-3 mb-1.5 text-[11px] font-medium text-[#5A6577]">
          Workspace
        </div>
        <nav className="space-y-1">
          {EXTRA_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#EEF5F3] text-[#0F5C4D]'
                    : 'text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Saved Event Plans */}
      <div className="mt-2 px-3 pt-4 border-t border-[#E4E7EB] flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-[11px] font-medium text-[#5A6577]">Saved Events</span>
          <button
            type="button"
            onClick={() => {
              setNewPlanOpen(true);
              setMobileNavOpen(false);
            }}
            className="p-1 rounded text-[#5A6577] hover:text-[#0F5C4D] hover:bg-[#EEF5F3] transition-colors cursor-pointer"
            title="Create new event plan"
            aria-label="Create new event plan"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-1">
          {plans.map((p) => {
            const pTotal = getPlanTotals(p).subtotal;
            const selected = p.id === activePlan.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActivePlanId(p.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#F8F9FA] border border-[#E4E7EB] text-[#14181F]'
                    : 'border border-transparent text-[#5A6577] hover:bg-[#F8F9FA] hover:text-[#14181F]'
                }`}
              >
                <div className="text-xs font-medium truncate">{p.name}</div>
                <div className="text-[11px] text-[#5A6577] tabular-nums mt-0.5">
                  {p.guestCount} guests · {formatMoney(pTotal)}
                  {p.orderNumber ? ' · Done' : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Local Data Note */}
      <div className="px-6 py-4 border-t border-[#E4E7EB] text-[11px] text-[#5A6577]">
        Party Planner · Sample Catalog
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#14181F] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-white border-r border-[#E4E7EB] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-[#14181F]/35 cursor-pointer"
            aria-label="Close menu backdrop"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white h-full border-r border-[#E4E7EB]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E4E7EB] px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#14181F] hover:bg-[#F0F2F5] rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#5A6577] hidden sm:inline truncate max-w-[220px]">
                {activePlan.name}
              </span>
              <span className="text-[#CBD2D9] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#14181F] whitespace-nowrap shrink-0">
                {ALL_NAV_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="h-9 px-4 inline-flex items-center gap-2 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Cart · {formatMoney(activeTotals.subtotal)}</span>
          </button>
        </header>

        {/* Active View Content */}
        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 md:px-8 py-7 md:py-8">
          {activeTab === 'overview' && (
            <OverviewView
              plan={activePlan}
              onApplyAction={(action) => handleApplyAgentAction(action)}
              onNavigate={setActiveTab}
              onOpenNewPlan={() => setNewPlanOpen(true)}
            />
          )}

          {activeTab === 'define' && (
            <DefineEventView
              plan={activePlan}
              canDeletePlan={plans.length > 1}
              onUpdatePlan={updateActivePlan}
              onGenerateAndReview={handleGenerateAndReview}
              onDeletePlan={handleDeletePlan}
            />
          )}

          {activeTab === 'list' && (
            <ShoppingListView
              plan={activePlan}
              onToggleChecked={handleToggleChecked}
              onUpdateQty={handleUpdateQty}
              onUpdateItem={handleUpdateItem}
              onUpdateBudgetCap={(budgetCap) => updateActivePlan({ budgetCap })}
              onRemoveItem={handleRemoveItem}
              onSwapItem={handleSwapItem}
              onAddCustomItem={handleAddCustomItem}
              onAlignBudget={handleAlignBudget}
              canUndo={Boolean(undoSnapshot && undoSnapshot.planId === activePlan.id)}
              onUndo={handleUndo}
              onProceedToCheckout={() => {
                updateActivePlan({ listReviewed: true });
                setActiveTab('checkout');
              }}
              onExportCsv={handleExportCsv}
              onBrowseCatalog={() => setActiveTab('catalog')}
            />
          )}

          {activeTab === 'checkout' && (
            <CheckoutView
              plan={activePlan}
              onUpdatePlan={updateActivePlan}
              onApplyAction={(action) => handleApplyAgentAction(action)}
              onFinalizePlan={handleFinalizePlan}
              onReopenPlan={() => updateActivePlan({ finalizedAt: undefined, orderNumber: undefined })}
              onBackToList={() => setActiveTab('list')}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'agent' && (
            <AgentView
              plan={activePlan}
              messages={activeMessages}
              onSendPrompt={handleSendPrompt}
              onApplyAction={(messageId, action) => handleApplyAgentAction(action, messageId)}
              onQuickAddItem={(item) =>
                handleAddItem(
                  item,
                  recommendedQuantityForItem(item, activePlan.guestCount, activePlan.kidsCount),
                )
              }
              onNavigate={setActiveTab}
              canUndo={Boolean(undoSnapshot && undoSnapshot.planId === activePlan.id)}
              onUndo={handleUndo}
              onResetChat={() =>
                setChatByPlan((prev) => ({
                  ...prev,
                  [activePlan.id]: [createWelcomeMessage(activePlan)],
                }))
              }
              voice={voiceState}
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogView
              plan={activePlan}
              onAddItem={handleAddItem}
              onUpdateQty={handleUpdateQty}
            />
          )}
        </main>
      </div>

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        plan={activePlan}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onExportCsv={handleExportCsv}
        onProceedToCheckout={() => {
          updateActivePlan({ listReviewed: true });
          setActiveTab('checkout');
        }}
      />

      <NewPlanModal
        open={newPlanOpen}
        onClose={() => setNewPlanOpen(false)}
        onCreatePlan={handleCreatePlan}
      />

      {/* Persistent Floating CymbalMart Assistant (hidden on full-page assistant tab) */}
      {activeTab !== 'agent' && (
        <AssistantWidget
          open={assistantOpen}
          onToggleOpen={setAssistantOpen}
          messages={activeMessages}
          onSendPrompt={handleSendPrompt}
          onApplyAction={(messageId, action) => handleApplyAgentAction(action, messageId)}
          onQuickAddItem={(item) =>
            handleAddItem(
              item,
              recommendedQuantityForItem(item, activePlan.guestCount, activePlan.kidsCount),
            )
          }
          onNavigate={setActiveTab}
          onExpandFullView={() => {
            setAssistantOpen(false);
            setActiveTab('agent');
          }}
          onResetChat={() =>
            setChatByPlan((prev) => ({
              ...prev,
              [activePlan.id]: [createWelcomeMessage(activePlan)],
            }))
          }
          canUndo={Boolean(undoSnapshot && undoSnapshot.planId === activePlan.id)}
          onUndo={handleUndo}
          voice={voiceState}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed z-50 px-4 py-2.5 bg-[#14181F] text-white text-xs font-medium rounded-lg shadow-lg ${
            activeTab !== 'agent' ? 'bottom-20 right-5' : 'bottom-5 right-5'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
