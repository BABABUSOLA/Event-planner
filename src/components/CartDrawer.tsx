import { ArrowRight, Download, Minus, Plus, Trash2, X } from 'lucide-react';
import type { PartyPlan } from '../types/party';
import { formatMoney, getPlanTotals } from '../utils/agentEngine';

interface CartDrawerProps {
  open: boolean;
  plan: PartyPlan;
  onClose: () => void;
  onUpdateQty: (itemId: string, qty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onExportCsv: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  plan,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onExportCsv,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!open) return null;
  const totals = getPlanTotals(plan);
  const progressPct = Math.min(100, totals.percentUsed);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="CymbalMart cart summary"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-[#14181F]/35 backdrop-blur-[1px] cursor-pointer"
        aria-label="Close cart drawer"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E4E7EB] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E7EB]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#14181F]">CymbalMart Cart</h2>
            <p className="text-xs text-[#5A6577] tabular-nums">
              {totals.totalUnits} packs · {totals.itemCount} unique items
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Budget Meter */}
        <div className="px-6 py-4 bg-[#F8F9FA] border-b border-[#E4E7EB] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#5A6577]">Budget Alignment</span>
            <span
              className={`font-mono font-medium tabular-nums ${
                totals.isOverBudget ? 'text-[#B91C1C]' : 'text-[#0F5C4D]'
              }`}
            >
              {formatMoney(totals.subtotal)} / {formatMoney(plan.budgetCap)}
            </span>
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

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-3 divide-y divide-[#E4E7EB]">
          {plan.items.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#5A6577]">
              No items in your cart yet.
            </div>
          ) : (
            plan.items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[#14181F] truncate">{item.name}</div>
                  <div className="text-xs text-[#5A6577] tabular-nums mt-0.5">
                    {item.vendor} · {formatMoney(item.unitPrice)} each
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center border border-[#E4E7EB] rounded-md">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                      className="h-7 w-7 inline-flex items-center justify-center hover:bg-[#F0F2F5] rounded-l-md cursor-pointer"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                      className="h-7 w-7 inline-flex items-center justify-center hover:bg-[#F0F2F5] rounded-r-md cursor-pointer"
                      aria-label={`Increase ${item.name}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="w-16 text-right font-mono text-xs font-medium tabular-nums text-[#14181F]">
                    {formatMoney(item.unitPrice * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1 text-[#5A6577] hover:text-[#B91C1C] cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#E4E7EB] space-y-3 bg-white">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5A6577]">
              <span>Per guest ({plan.guestCount})</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.perGuest)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#14181F] text-base pt-1">
              <span>Estimated Subtotal</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.subtotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={plan.items.length === 0}
            onClick={() => {
              onClose();
              onProceedToCheckout();
            }}
            className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
          >
            Refine & Checkout
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={plan.items.length === 0}
            className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#14181F] bg-[#F8F9FA] hover:bg-[#ECEFF3] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV Shopping List
          </button>
        </div>
      </aside>
    </div>
  );
}
