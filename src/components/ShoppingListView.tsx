import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Download,
  Minus,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_MAP,
  FREE_DELIVERY_THRESHOLD,
  recommendedQuantityForItem,
} from '../data/catalog';
import type { CartEntry, CatalogItem, CategoryId, PartyPlan } from '../types/party';
import { findSwapAlternatives, formatMoney, getPlanTotals } from '../utils/agentEngine';

interface ShoppingListViewProps {
  plan: PartyPlan;
  onToggleChecked: (itemId: string) => void;
  onUpdateQty: (itemId: string, qty: number) => void;
  onUpdateItem: (itemId: string, patch: Partial<CartEntry>) => void;
  onUpdateBudgetCap: (budgetCap: number) => void;
  onRemoveItem: (itemId: string) => void;
  onSwapItem: (oldItemId: string, newItem: CatalogItem) => void;
  onAddCustomItem: (entry: Omit<CartEntry, 'id' | 'checked' | 'isCustom'>) => void;
  onAlignBudget: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onProceedToCheckout: () => void;
  onExportCsv: () => void;
  onBrowseCatalog: () => void;
}

export function ShoppingListView({
  plan,
  onToggleChecked,
  onUpdateQty,
  onUpdateItem,
  onUpdateBudgetCap,
  onRemoveItem,
  onSwapItem,
  onAddCustomItem,
  onAlignBudget,
  canUndo,
  onUndo,
  onProceedToCheckout,
  onExportCsv,
  onBrowseCatalog,
}: ShoppingListViewProps) {
  const [groupBy, setGroupBy] = useState<'category' | 'vendor'>('category');
  const [statusFilter, setStatusFilter] = useState<'all' | 'remaining' | 'checked'>('all');
  const [swapOpenFor, setSwapOpenFor] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    category: CategoryId;
    vendor: string;
    unitLabel: string;
    unitPrice: string;
    quantity: string;
    notes: string;
  } | null>(null);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<CategoryId>('food');
  const [customVendor, setCustomVendor] = useState('CymbalMart Local');
  const [customUnitLabel, setCustomUnitLabel] = useState('1 pack');
  const [customPrice, setCustomPrice] = useState('');
  const [customQty, setCustomQty] = useState('1');

  const totals = getPlanTotals(plan);
  const progressPct = Math.min(100, totals.percentUsed);
  const toBuyTotal = Math.max(0, totals.subtotal - totals.checkedTotal);

  const visibleItems = useMemo(() => {
    return plan.items.filter((item) => {
      if (statusFilter === 'remaining') return !item.checked;
      if (statusFilter === 'checked') return item.checked;
      return true;
    });
  }, [plan.items, statusFilter]);

  const groups = useMemo(() => {
    const map = new Map<string, CartEntry[]>();
    for (const item of visibleItems) {
      const key =
        groupBy === 'category'
          ? `${CATEGORY_MAP[item.category]?.label || item.category}`
          : item.vendor;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries());
  }, [visibleItems, groupBy]);

  const startEditing = (item: CartEntry) => {
    setSwapOpenFor(null);
    setEditingId(item.id);
    setEditDraft({
      name: item.name,
      category: item.category,
      vendor: item.vendor,
      unitLabel: item.unitLabel,
      unitPrice: String(item.unitPrice),
      quantity: String(item.quantity),
      notes: item.notes || '',
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const saveEdit = (itemId: string) => {
    if (!editDraft) return;
    const trimmedName = editDraft.name.trim();
    if (!trimmedName) return;
    const unitPrice = Math.max(0, parseFloat(editDraft.unitPrice) || 0);
    const quantity = Math.max(1, parseInt(editDraft.quantity, 10) || 1);
    onUpdateItem(itemId, {
      name: trimmedName,
      category: editDraft.category,
      vendor: editDraft.vendor.trim() || 'CymbalMart Local',
      unitLabel: editDraft.unitLabel.trim() || '1 unit',
      unitPrice,
      quantity,
      notes: editDraft.notes.trim() || undefined,
    });
    cancelEditing();
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    const price = Math.max(0, parseFloat(customPrice) || 0);
    const qty = Math.max(1, parseInt(customQty, 10) || 1);
    if (!trimmed) return;
    onAddCustomItem({
      name: trimmed,
      category: customCategory,
      vendor: customVendor.trim() || 'CymbalMart Local',
      unitPrice: price,
      unitLabel: customUnitLabel.trim() || '1 unit',
      quantity: qty,
    });
    setCustomName('');
    setCustomPrice('');
    setCustomQty('1');
    setCustomUnitLabel('1 pack');
    setShowCustomForm(false);
  };

  const liveCustomSubtotal = (parseFloat(customPrice) || 0) * Math.max(1, parseInt(customQty, 10) || 1);
  const liveEditSubtotal = editDraft
    ? (parseFloat(editDraft.unitPrice) || 0) * Math.max(1, parseInt(editDraft.quantity, 10) || 1)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#5A6577] mb-1">Step 2 of 3</div>
          <h1 className="font-display text-3xl font-semibold text-[#14181F]">
            Review List & Budget
          </h1>
          <p className="text-sm text-[#5A6577] mt-1 tabular-nums">
            Edit items, prices, or quantities — all totals recalculate live for {plan.guestCount} guests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCustomForm((prev) => !prev)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={onProceedToCheckout}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Refine & Checkout
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Recalculating Budget Summary Card */}
      <section className="bg-white border border-[#E4E7EB] rounded-xl overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E4E7EB]">
          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-[11px] font-medium text-[#5A6577]">Items Subtotal</div>
            <div className="font-mono text-xl font-medium tabular-nums text-[#14181F]">
              {formatMoney(totals.subtotal)}
            </div>
            <div className="text-[11px] text-[#5A6577] tabular-nums">
              {totals.totalUnits} packs · {totals.itemCount} items
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-[11px] font-medium text-[#5A6577]">Budget Cap (Edit)</div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm text-[#5A6577]">$</span>
              <input
                type="number"
                min="25"
                step="10"
                aria-label="Event budget cap"
                value={plan.budgetCap}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val) && val >= 0) {
                    onUpdateBudgetCap(val);
                  }
                }}
                className="w-28 h-8 px-2 font-mono text-base font-medium tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-md text-[#14181F] focus:bg-white"
              />
            </div>
            <div className="text-[11px] text-[#5A6577] tabular-nums">
              {formatMoney(totals.perGuest)} per guest actual
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-[11px] font-medium text-[#5A6577]">Remaining Budget</div>
            <div
              className={`font-mono text-xl font-medium tabular-nums ${
                totals.isOverBudget
                  ? 'text-[#B91C1C]'
                  : totals.isNearBudget
                    ? 'text-[#B45309]'
                    : 'text-[#0F5C4D]'
              }`}
            >
              {totals.isOverBudget ? '-' : ''}
              {formatMoney(Math.abs(totals.remaining))}
            </div>
            <div className="text-[11px] text-[#5A6577] tabular-nums">
              {totals.isOverBudget
                ? 'Over cap — trim or edit below'
                : `${Math.round(totals.percentUsed)}% of budget allocated`}
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-[11px] font-medium text-[#5A6577]">Est. Checkout Total</div>
            <div className="font-mono text-xl font-medium tabular-nums text-[#14181F]">
              {formatMoney(totals.grandTotal)}
            </div>
            <div className="text-[11px] text-[#5A6577] tabular-nums">
              {formatMoney(totals.checkedTotal)} ready · {formatMoney(toBuyTotal)} to buy
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-[#F8F9FA] border-t border-[#E4E7EB] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className={totals.isOverBudget ? 'text-[#B91C1C] font-medium' : 'text-[#5A6577]'}>
              {totals.isOverBudget
                ? `Over budget by ${formatMoney(Math.abs(totals.remaining))}. Edit prices/quantities below or click Auto-Align.`
                : totals.subtotal >= FREE_DELIVERY_THRESHOLD
                  ? `Within budget · Qualifies for free Same-Day Delivery (orders over ${formatMoney(FREE_DELIVERY_THRESHOLD)}).`
                  : `Within budget · Add ${formatMoney(FREE_DELIVERY_THRESHOLD - totals.subtotal)} to unlock free Same-Day Delivery.`}
            </span>

            {totals.isOverBudget && (
              <button
                type="button"
                onClick={onAlignBudget}
                className="h-7 px-3 text-xs font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
              >
                Auto-Align to Budget
              </button>
            )}
          </div>

          <div className="h-2 w-full bg-[#E4E7EB] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totals.isOverBudget
                  ? 'bg-[#B91C1C]'
                  : totals.isNearBudget
                    ? 'bg-[#B45309]'
                    : 'bg-[#0F5C4D]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Add Custom Item Inline Form */}
      {showCustomForm && (
        <form
          onSubmit={handleAddCustom}
          className="bg-white border border-[#E4E7EB] rounded-xl p-5 space-y-4 no-print"
        >
          <div className="flex items-center justify-between border-b border-[#E4E7EB] pb-2.5">
            <h2 className="text-sm font-semibold text-[#14181F]">Add Item to Shopping List</h2>
            <span className="font-mono text-xs tabular-nums text-[#0F5C4D] font-medium">
              Line subtotal: {formatMoney(liveCustomSubtotal)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="lg:col-span-2 space-y-1">
              <label className="text-xs font-medium text-[#5A6577]">Item Name</label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Extra salsa & chips tray"
                className="w-full h-9 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#5A6577]">Category</label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as CategoryId)}
                className="w-full h-9 px-2.5 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#5A6577]">Department</label>
              <input
                type="text"
                value={customVendor}
                onChange={(e) => setCustomVendor(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#5A6577]">Pack / Unit</label>
              <input
                type="text"
                value={customUnitLabel}
                onChange={(e) => setCustomUnitLabel(e.target.value)}
                placeholder="serves 10"
                className="w-full h-9 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#5A6577]">Price ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="15.00"
                  className="w-full h-9 px-2.5 text-sm font-mono tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#5A6577]">Qty</label>
                <input
                  type="number"
                  min="1"
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full h-9 px-2.5 text-sm font-mono tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="h-9 px-3 text-xs font-medium text-[#5A6577] hover:text-[#14181F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-md transition-colors cursor-pointer"
            >
              Add to List & Recalculate
            </button>
          </div>
        </form>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4E7EB] rounded-xl px-4 py-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-[#F0F2F5] rounded-lg">
          {(['all', 'remaining', 'checked'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setStatusFilter(mode)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === mode
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#5A6577] hover:text-[#14181F]'
              }`}
            >
              {mode === 'all' ? 'All Items' : mode === 'remaining' ? 'To Buy' : 'Ready'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#5A6577]">Group by</span>
          <div className="flex items-center gap-1 p-1 bg-[#F0F2F5] rounded-lg">
            <button
              type="button"
              onClick={() => setGroupBy('category')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupBy === 'category'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#5A6577] hover:text-[#14181F]'
              }`}
            >
              Category
            </button>
            <button
              type="button"
              onClick={() => setGroupBy('vendor')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupBy === 'vendor'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#5A6577] hover:text-[#14181F]'
              }`}
            >
              Department
            </button>
          </div>
        </div>
      </div>

      {/* Grouped Table */}
      {plan.items.length === 0 ? (
        <div className="bg-white border border-[#E4E7EB] rounded-xl p-12 text-center space-y-3">
          <h3 className="font-display text-xl font-semibold text-[#14181F]">Your list is empty</h3>
          <p className="text-sm text-[#5A6577]">
            Add custom items above, browse the CymbalMart catalog, or generate a list from Step 1.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="bg-white border border-[#E4E7EB] rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#14181F]">No items in this filter.</p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="text-xs font-medium text-[#0F5C4D] hover:underline cursor-pointer"
          >
            Show all items
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map(([groupName, entries]) => {
            const groupSubtotal = entries.reduce((sum, e) => sum + e.unitPrice * e.quantity, 0);
            return (
              <section
                key={groupName}
                className="bg-white border border-[#E4E7EB] rounded-xl overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 bg-[#F8F9FA] border-b border-[#E4E7EB]">
                  <h2 className="text-sm font-semibold text-[#14181F]">{groupName}</h2>
                  <span className="font-mono text-xs tabular-nums text-[#5A6577]">
                    {entries.length} items · {formatMoney(groupSubtotal)}
                  </span>
                </div>

                <div className="divide-y divide-[#E4E7EB]">
                  {entries.map((item) => {
                    const isEditing = editingId === item.id && editDraft !== null;
                    const swaps =
                      swapOpenFor === item.id && !item.isCustom
                        ? findSwapAlternatives(item.id)
                        : [];

                    return (
                      <div
                        key={item.id}
                        className="px-5 py-3.5 hover:bg-[#F8F9FA]/60 transition-colors"
                      >
                        {isEditing ? (
                          <div className="space-y-3 bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg p-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#14181F]">Edit Item Details</span>
                              <span className="font-mono tabular-nums text-[#0F5C4D] font-medium">
                                New line total: {formatMoney(liveEditSubtotal)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                              <div className="lg:col-span-2 space-y-1">
                                <label className="text-[11px] font-medium text-[#5A6577]">Name</label>
                                <input
                                  type="text"
                                  value={editDraft.name}
                                  onChange={(e) =>
                                    setEditDraft({ ...editDraft, name: e.target.value })
                                  }
                                  className="w-full h-8 px-2.5 text-xs bg-white border border-[#E4E7EB] rounded-md"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-medium text-[#5A6577]">Category</label>
                                <select
                                  value={editDraft.category}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      category: e.target.value as CategoryId,
                                    })
                                  }
                                  className="w-full h-8 px-2 text-xs bg-white border border-[#E4E7EB] rounded-md"
                                >
                                  {CATEGORIES.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.shortLabel}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-medium text-[#5A6577]">Pack / Unit</label>
                                <input
                                  type="text"
                                  value={editDraft.unitLabel}
                                  onChange={(e) =>
                                    setEditDraft({ ...editDraft, unitLabel: e.target.value })
                                  }
                                  className="w-full h-8 px-2.5 text-xs bg-white border border-[#E4E7EB] rounded-md"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-medium text-[#5A6577]">Unit Price ($)</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={editDraft.unitPrice}
                                  onChange={(e) =>
                                    setEditDraft({ ...editDraft, unitPrice: e.target.value })
                                  }
                                  className="w-full h-8 px-2 font-mono text-xs tabular-nums bg-white border border-[#E4E7EB] rounded-md"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-medium text-[#5A6577]">Quantity</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={editDraft.quantity}
                                  onChange={(e) =>
                                    setEditDraft({ ...editDraft, quantity: e.target.value })
                                  }
                                  className="w-full h-8 px-2 font-mono text-xs tabular-nums bg-white border border-[#E4E7EB] rounded-md"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <input
                                type="text"
                                value={editDraft.notes}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, notes: e.target.value })
                                }
                                placeholder="Optional note (e.g., substitute with gluten-free crackers)"
                                className="flex-1 h-8 px-2.5 text-xs bg-white border border-[#E4E7EB] rounded-md"
                              />
                              <div className="flex items-center gap-2 shrink-0 justify-end">
                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  className="h-8 px-3 text-xs font-medium text-[#5A6577] hover:text-[#14181F] cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => saveEdit(item.id)}
                                  className="h-8 px-3.5 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-md transition-colors cursor-pointer"
                                >
                                  Save Changes
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => onToggleChecked(item.id)}
                                className={`mt-0.5 h-5 w-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  item.checked
                                    ? 'bg-[#0F5C4D] border-[#0F5C4D] text-white'
                                    : 'bg-white border-[#CBD2D9] hover:border-[#0F5C4D]'
                                }`}
                                aria-label={
                                  item.checked
                                    ? `Uncheck ${item.name}`
                                    : `Mark ${item.name} as ready`
                                }
                              >
                                {item.checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-sm font-medium ${
                                    item.checked
                                      ? 'line-through text-[#5A6577]'
                                      : 'text-[#14181F]'
                                  }`}
                                >
                                  {item.name}
                                </div>
                                <div className="text-xs text-[#5A6577] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                                  <span>
                                    {groupBy === 'category'
                                      ? item.vendor
                                      : CATEGORY_MAP[item.category].shortLabel}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.unitLabel}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    {formatMoney(item.unitPrice)} each
                                  </span>
                                  {item.notes && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="italic">{item.notes}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-3.5 pl-8 md:pl-0 shrink-0">
                              <div className="inline-flex items-center border border-[#E4E7EB] rounded-md bg-white no-print">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                                  className="h-8 w-8 inline-flex items-center justify-center text-[#14181F] hover:bg-[#F0F2F5] rounded-l-md cursor-pointer"
                                  aria-label={`Decrease quantity of ${item.name}`}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  aria-label={`Quantity of ${item.name}`}
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const parsed = parseInt(e.target.value, 10);
                                    if (!Number.isNaN(parsed) && parsed >= 1) {
                                      onUpdateQty(item.id, parsed);
                                    }
                                  }}
                                  className="w-10 h-8 text-center font-mono text-xs tabular-nums text-[#14181F] bg-transparent border-x border-[#E4E7EB] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                                  className="h-8 w-8 inline-flex items-center justify-center text-[#14181F] hover:bg-[#F0F2F5] rounded-r-md cursor-pointer"
                                  aria-label={`Increase quantity of ${item.name}`}
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <div className="w-20 text-right font-mono text-sm font-medium tabular-nums text-[#14181F]">
                                {formatMoney(item.unitPrice * item.quantity)}
                              </div>

                              <div className="flex items-center gap-0.5 no-print">
                                <button
                                  type="button"
                                  onClick={() => startEditing(item)}
                                  className="p-1.5 rounded-md text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F] transition-colors cursor-pointer"
                                  title="Edit item details"
                                  aria-label={`Edit ${item.name}`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                {!item.isCustom && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSwapOpenFor((prev) =>
                                        prev === item.id ? null : item.id,
                                      )
                                    }
                                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                      swapOpenFor === item.id
                                        ? 'bg-[#EEF5F3] text-[#0F5C4D]'
                                        : 'text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F]'
                                    }`}
                                    title="Swap alternative"
                                    aria-label={`Swap ${item.name}`}
                                  >
                                    <ArrowLeftRight className="h-4 w-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.id)}
                                  className="p-1.5 rounded-md text-[#5A6577] hover:bg-red-50 hover:text-[#B91C1C] transition-colors cursor-pointer"
                                  title="Remove item"
                                  aria-label={`Remove ${item.name}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {swapOpenFor === item.id && !isEditing && (
                          <div className="mt-3 ml-8 p-3.5 bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg space-y-2.5 no-print">
                            <div className="flex items-center justify-between text-xs font-medium text-[#5A6577]">
                              <span>CymbalMart alternatives</span>
                              <button
                                type="button"
                                onClick={() => setSwapOpenFor(null)}
                                className="text-[#14181F] hover:underline cursor-pointer"
                              >
                                Close
                              </button>
                            </div>
                            {swaps.length === 0 ? (
                              <p className="text-xs text-[#5A6577]">
                                No direct alternatives available.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {swaps.map((alt) => {
                                  const altQty = recommendedQuantityForItem(
                                    alt,
                                    plan.guestCount,
                                    plan.kidsCount,
                                  );
                                  const delta =
                                    alt.price * altQty - item.unitPrice * item.quantity;
                                  return (
                                    <button
                                      key={alt.id}
                                      type="button"
                                      onClick={() => {
                                        onSwapItem(item.id, alt);
                                        setSwapOpenFor(null);
                                      }}
                                      className="p-2.5 bg-white border border-[#E4E7EB] hover:border-[#0F5C4D] rounded-md text-left transition-colors cursor-pointer"
                                    >
                                      <div className="text-xs font-semibold text-[#14181F] leading-snug">
                                        {alt.name}
                                      </div>
                                      <div className="text-[11px] text-[#5A6577] tabular-nums mt-1 flex items-center justify-between gap-2">
                                        <span>
                                          {altQty} × {formatMoney(alt.price)}
                                        </span>
                                        <span
                                          className={`font-mono font-medium ${
                                            delta < 0 ? 'text-[#0F5C4D]' : 'text-[#5A6577]'
                                          }`}
                                        >
                                          {delta === 0
                                            ? 'Same'
                                            : `${delta > 0 ? '+' : ''}${formatMoney(delta)}`}
                                        </span>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Bottom Step Progression Bar */}
      {plan.items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E4E7EB] no-print">
          <div className="text-xs text-[#5A6577] tabular-nums">
            Subtotal:{' '}
            <span className="font-mono font-medium text-[#14181F]">
              {formatMoney(totals.subtotal)}
            </span>{' '}
            · Est. checkout:{' '}
            <span className="font-mono font-medium text-[#14181F]">
              {formatMoney(totals.grandTotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={onProceedToCheckout}
            className="h-11 px-6 inline-flex items-center gap-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
          >
            Continue to Refine & Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
