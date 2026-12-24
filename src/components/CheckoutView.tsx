import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Printer,
  Store,
  Truck,
} from 'lucide-react';
import {
  CYMBALMART_STORES,
  FREE_DELIVERY_THRESHOLD,
  FULFILLMENT_WINDOWS,
} from '../data/catalog';
import type { AgentAction, PartyPlan } from '../types/party';
import {
  checkConstraintAlignment,
  formatMoney,
  getPlanTotals,
} from '../utils/agentEngine';

interface CheckoutViewProps {
  plan: PartyPlan;
  onUpdatePlan: (patch: Partial<PartyPlan>) => void;
  onApplyAction: (action: AgentAction) => void;
  onFinalizePlan: () => void;
  onReopenPlan: () => void;
  onBackToList: () => void;
  onExportCsv: () => void;
}

export function CheckoutView({
  plan,
  onUpdatePlan,
  onApplyAction,
  onFinalizePlan,
  onReopenPlan,
  onBackToList,
  onExportCsv,
}: CheckoutViewProps) {
  const totals = getPlanTotals(plan);
  const checks = checkConstraintAlignment(plan);
  const hasWarnings = checks.some((c) => c.status === 'warn');

  // Confirmation Receipt View once finalized
  if (plan.finalizedAt && plan.orderNumber) {
    const finalizedDate = new Date(plan.finalizedAt).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    return (
      <div className="max-w-3xl space-y-6">
        <div className="bg-white border border-[#E4E7EB] rounded-xl p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E4E7EB] pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0F5C4D]">
                <CheckCircle2 className="h-4 w-4" />
                Order Confirmed Locally
              </div>
              <h1 className="font-display text-3xl font-semibold text-[#14181F]">
                Order #{plan.orderNumber}
              </h1>
              <p className="text-sm text-[#5A6577]">
                {plan.name} · Finalized {finalizedDate}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs text-[#5A6577]">Total Reserved</div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#14181F]">
                {formatMoney(totals.grandTotal)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="space-y-1">
              <div className="text-xs text-[#5A6577]">Fulfillment Method</div>
              <div className="font-medium text-[#14181F]">
                {plan.fulfillment === 'pickup' ? 'Curbside Pickup' : 'Same-Day Delivery'}
              </div>
              <div className="text-xs text-[#5A6577]">{plan.storeLocation}</div>
            </div>
            <div className="space-y-1">
              <div className="text-xs text-[#5A6577]">Scheduled Window</div>
              <div className="font-medium text-[#14181F]">{plan.fulfillmentWindow}</div>
              <div className="text-xs text-[#5A6577]">{plan.guestCount} guests · {totals.totalUnits} packs</div>
            </div>
          </div>

          {plan.orderNotes && (
            <div className="p-4 bg-[#F8F9FA] rounded-lg text-xs text-[#5A6577]">
              <span className="font-medium text-[#14181F]">Host Instructions: </span>
              {plan.orderNotes}
            </div>
          )}

          <div className="border-t border-[#E4E7EB] pt-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#14181F]">Itemized Receipt ({plan.items.length} items)</h2>
            <div className="divide-y divide-[#E4E7EB] max-h-72 overflow-y-auto pr-1">
              {plan.items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-[#14181F] truncate">
                      {item.quantity} × {item.name}
                    </div>
                    <div className="text-[#5A6577]">{item.vendor} · {item.unitLabel}</div>
                  </div>
                  <div className="font-mono tabular-nums text-[#14181F] shrink-0">
                    {formatMoney(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E4E7EB] pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5A6577]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5A6577]">
              <span>{plan.fulfillment === 'pickup' ? 'Curbside Pickup' : 'Delivery Fee'}</span>
              <span className="font-mono tabular-nums">
                {totals.fulfillmentFee === 0 ? 'Free' : formatMoney(totals.fulfillmentFee)}
              </span>
            </div>
            <div className="flex justify-between text-[#5A6577]">
              <span>Estimated Tax</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.estimatedTax)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#14181F] text-base pt-2 border-t border-[#E4E7EB]">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.grandTotal)}</span>
            </div>
          </div>

          <p className="text-xs text-[#5A6577]">
            Simulated local CymbalMart confirmation — no payment was charged and no external API was called.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={onExportCsv}
              className="h-10 px-4 inline-flex items-center gap-2 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV Receipt
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-10 px-4 inline-flex items-center gap-2 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Summary
            </button>
            <button
              type="button"
              onClick={onReopenPlan}
              className="h-10 px-4 text-xs font-medium text-[#5A6577] hover:text-[#14181F] transition-colors cursor-pointer"
            >
              Edit Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#5A6577] mb-1">Step 3 of 3</div>
          <h1 className="font-display text-3xl font-semibold text-[#14181F]">
            Refine & Checkout
          </h1>
          <p className="text-sm text-[#5A6577] mt-1">
            Verify constraints, pick your CymbalMart fulfillment window, and finalize your party order.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToList}
          className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Review List
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Constraint Checks & Fulfillment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Constraint Refinement Audit */}
          <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-3 border-b border-[#E4E7EB] pb-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#14181F]">
                  Constraint Check
                </h2>
                <p className="text-xs text-[#5A6577] mt-0.5">
                  Live check against your budget, dietary rules, eco preferences, and hosting essentials.
                </p>
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                  hasWarnings ? 'text-[#B45309]' : 'text-[#0F5C4D]'
                }`}
              >
                {hasWarnings ? 'Needs quick review' : 'All checks clear'}
              </span>
            </div>

            <div className="divide-y divide-[#E4E7EB]">
              {checks.map((chk) => (
                <div key={chk.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {chk.status === 'pass' ? (
                      <Check className="h-4 w-4 text-[#0F5C4D] mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-[#B45309] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-medium text-[#14181F]">{chk.label}</div>
                      <div className="text-xs text-[#5A6577] mt-0.5">{chk.detail}</div>
                    </div>
                  </div>
                  {chk.fixAction && (
                    <button
                      type="button"
                      onClick={() => onApplyAction(chk.fixAction!)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0F5C4D] bg-[#EEF5F3] hover:bg-[#DFECE8] rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      {chk.fixAction.label}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Fulfillment Method */}
          <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#14181F] border-b border-[#E4E7EB] pb-3">
              CymbalMart Fulfillment
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdatePlan({ fulfillment: 'pickup' })}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  plan.fulfillment === 'pickup'
                    ? 'border-[#0F5C4D] bg-[#EEF5F3]'
                    : 'border-[#E4E7EB] bg-white hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#14181F]">
                    <Store className="h-4 w-4 text-[#0F5C4D]" />
                    Curbside Pickup
                  </span>
                  <span className="text-xs font-mono text-[#0F5C4D]">Free</span>
                </div>
                <p className="text-xs text-[#5A6577] mt-1.5">
                  Loaded straight to your trunk at your preferred local store.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePlan({ fulfillment: 'delivery' })}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  plan.fulfillment === 'delivery'
                    ? 'border-[#0F5C4D] bg-[#EEF5F3]'
                    : 'border-[#E4E7EB] bg-white hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#14181F]">
                    <Truck className="h-4 w-4 text-[#0F5C4D]" />
                    Same-Day Delivery
                  </span>
                  <span className="text-xs font-mono text-[#5A6577]">
                    {totals.subtotal >= FREE_DELIVERY_THRESHOLD ? 'Free' : '$12.95'}
                  </span>
                </div>
                <p className="text-xs text-[#5A6577] mt-1.5">
                  Free on orders over {formatMoney(FREE_DELIVERY_THRESHOLD)}. Drop-off to your venue.
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5A6577]">
                  {plan.fulfillment === 'pickup' ? 'Pickup Store' : 'Fulfilling Store'}
                </label>
                <select
                  value={plan.storeLocation}
                  onChange={(e) => onUpdatePlan({ storeLocation: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg cursor-pointer"
                >
                  {CYMBALMART_STORES.map((store) => (
                    <option key={store} value={store}>
                      {store}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5A6577]">Time Window</label>
                <select
                  value={plan.fulfillmentWindow}
                  onChange={(e) => onUpdatePlan({ fulfillmentWindow: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg cursor-pointer"
                >
                  {FULFILLMENT_WINDOWS.map((win) => (
                    <option key={win} value={win}>
                      {win}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">
                Substitution & Delivery Notes
              </label>
              <textarea
                rows={2}
                value={plan.orderNotes || ''}
                onChange={(e) => onUpdatePlan({ orderNotes: e.target.value })}
                placeholder="e.g., No peanut substitutions, call on arrival at side gate..."
                className="w-full p-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              />
            </div>
          </section>
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
          <div className="border-b border-[#E4E7EB] pb-3">
            <h2 className="font-display text-xl font-semibold text-[#14181F]">Order Summary</h2>
            <p className="text-xs text-[#5A6577] mt-0.5 tabular-nums">
              {totals.totalUnits} packs across {totals.itemCount} CymbalMart items
            </p>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 divide-y divide-[#E4E7EB]">
            {plan.items.map((item) => (
              <div key={item.id} className="pt-2 first:pt-0 flex items-baseline justify-between gap-3 text-xs">
                <span className="text-[#14181F] truncate">
                  {item.quantity} × {item.name}
                </span>
                <span className="font-mono tabular-nums text-[#5A6577] shrink-0">
                  {formatMoney(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E4E7EB] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#5A6577]">
              <span>Items Subtotal</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5A6577]">
              <span>{plan.fulfillment === 'pickup' ? 'Curbside Pickup' : 'Delivery Fee'}</span>
              <span className="font-mono tabular-nums">
                {totals.fulfillmentFee === 0 ? 'Free' : formatMoney(totals.fulfillmentFee)}
              </span>
            </div>
            <div className="flex justify-between text-[#5A6577]">
              <span>Estimated Tax</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.estimatedTax)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#14181F] text-base pt-2 border-t border-[#E4E7EB]">
              <span>Estimated Total</span>
              <span className="font-mono tabular-nums">{formatMoney(totals.grandTotal)}</span>
            </div>
            <div className="flex justify-between text-xs pt-1 tabular-nums">
              <span className="text-[#5A6577]">Event Budget Cap</span>
              <span className={totals.isOverBudget ? 'text-[#B91C1C] font-medium' : 'text-[#0F5C4D]'}>
                {formatMoney(plan.budgetCap)} ({totals.isOverBudget ? 'Over' : 'Within cap'})
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={plan.items.length === 0}
            onClick={onFinalizePlan}
            className="w-full h-11 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
          >
            Finalize CymbalMart Order
          </button>

          <p className="text-[11px] text-[#5A6577] text-center">
            Demo checkout saved locally in your browser — no external payment or API calls.
          </p>
        </aside>
      </div>
    </div>
  );
}
