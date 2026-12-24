import { ArrowRight, Check, Plus } from 'lucide-react';
import { CATEGORIES, PARTY_TYPES, THEME_META } from '../data/catalog';
import type { AgentAction, PartyPlan, WorkspaceTab } from '../types/party';
import { computePlanInsights, formatMoney, getPlanTotals } from '../utils/agentEngine';
import { ItemMedia } from './ItemMedia';

interface OverviewViewProps {
  plan: PartyPlan;
  onApplyAction: (action: AgentAction) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenNewPlan: () => void;
}

export function OverviewView({
  plan,
  onApplyAction,
  onNavigate,
  onOpenNewPlan,
}: OverviewViewProps) {
  const totals = getPlanTotals(plan);
  const insights = computePlanInsights(plan);
  const theme = THEME_META[plan.theme];
  const partyTypeLabel = PARTY_TYPES.find((p) => p.id === plan.partyType)?.label || 'Event';
  const eventDate = new Date(`${plan.eventDate}T12:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const daysAway = Math.max(
    0,
    Math.ceil((new Date(`${plan.eventDate}T12:00:00`).getTime() - Date.now()) / 86_400_000),
  );
  const readinessPct =
    totals.itemCount > 0 ? Math.round((totals.checkedCount / totals.itemCount) * 100) : 0;

  const cujSteps: Array<{
    id: WorkspaceTab;
    step: string;
    title: string;
    status: string;
    done: boolean;
  }> = [
    {
      id: 'define',
      step: 'Step 1',
      title: 'Define Event',
      status: `${partyTypeLabel} · ${plan.guestCount} guests · ${formatMoney(plan.budgetCap)} cap`,
      done: Boolean(plan.eventDefined),
    },
    {
      id: 'list',
      step: 'Step 2',
      title: 'Review List',
      status: totals.isOverBudget
        ? `${formatMoney(Math.abs(totals.remaining))} over budget`
        : `${totals.itemCount} items · ${formatMoney(totals.subtotal)} aligned`,
      done: Boolean(plan.listReviewed || !totals.isOverBudget),
    },
    {
      id: 'checkout',
      step: 'Step 3',
      title: 'Refine & Checkout',
      status: plan.orderNumber
        ? `Order #${plan.orderNumber} finalized`
        : `${plan.fulfillment === 'pickup' ? 'Curbside pickup' : 'Same-day delivery'} ready`,
      done: Boolean(plan.finalizedAt),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Guided 3-Step Host Journey Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#E4E7EB] rounded-xl divide-y md:divide-y-0 md:divide-x divide-[#E4E7EB]">
        {cujSteps.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onNavigate(s.id)}
            className="p-5 text-left hover:bg-[#F8F9FA] transition-colors flex items-start justify-between gap-3 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#5A6577]">{s.step}</div>
              <div className="text-sm font-semibold text-[#14181F] mt-0.5">{s.title}</div>
              <div className="text-xs text-[#5A6577] mt-1 truncate tabular-nums">{s.status}</div>
            </div>
            {s.done ? (
              <span className="h-6 w-6 rounded-full bg-[#EEF5F3] text-[#0F5C4D] flex items-center justify-center shrink-0 mt-1">
                <Check className="h-3.5 w-3.5" />
              </span>
            ) : (
              <ArrowRight className="h-4 w-4 text-[#5A6577] shrink-0 mt-1.5" />
            )}
          </button>
        ))}
      </section>

      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E4E7EB] rounded-xl overflow-hidden">
        <div className="lg:col-span-6 p-7 md:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A6577]">
              <span>{partyTypeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{theme.label}</span>
              <span aria-hidden="true">·</span>
              <span>{eventDate}</span>
              <span aria-hidden="true">·</span>
              <span>{daysAway === 0 ? 'Today' : `${daysAway} days away`}</span>
            </div>
            <h1 className="font-display text-3xl md:text-[2.25rem] leading-[1.15] font-semibold tracking-tight text-[#14181F]">
              {plan.name}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#5A6577] max-w-lg">
              {plan.venue} — curated from CymbalMart’s built-in catalog for {plan.guestCount} guests
              {plan.kidsCount > 0 ? ` (${plan.kidsCount} kids)` : ''} over {plan.durationHours} hours.
            </p>
            {plan.specialRequests && (
              <p className="text-xs text-[#5A6577] pt-1">
                <span className="font-medium text-[#14181F]">Special requests: </span>
                {plan.specialRequests}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('define')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Define Event
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('list')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14181F] bg-white border border-[#E4E7EB] hover:bg-[#F8F9FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Review List
            </button>
            <button
              type="button"
              onClick={onOpenNewPlan}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#5A6577] hover:text-[#14181F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Event
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[300px]">
          <ItemMedia
            src={theme.heroImage}
            alt={`${plan.name} preview`}
            category="decor"
            className="h-full w-full"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/25 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
            <p className="text-xs font-medium tracking-wide opacity-95">{theme.subtitle}</p>
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#E4E7EB] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E4E7EB]">
        <div className="p-6 space-y-1.5">
          <div className="text-xs font-medium text-[#5A6577]">Estimated Subtotal</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#14181F]">
            {formatMoney(totals.subtotal)}
          </div>
          <div className="text-xs text-[#5A6577] tabular-nums">
            of {formatMoney(plan.budgetCap)} budget ({Math.round(totals.percentUsed)}%)
          </div>
        </div>

        <div className="p-6 space-y-1.5">
          <div className="text-xs font-medium text-[#5A6577]">Budget Remaining</div>
          <div
            className={`font-mono text-2xl font-medium tabular-nums ${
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
          <div className="text-xs text-[#5A6577]">
            {totals.isOverBudget
              ? 'Over target — align in Review List'
              : totals.isNearBudget
                ? 'Close to cap — watch extras'
                : 'Aligned within budget'}
          </div>
        </div>

        <div className="p-6 space-y-1.5">
          <div className="text-xs font-medium text-[#5A6577]">Cost per Guest</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#14181F]">
            {formatMoney(totals.perGuest)}
          </div>
          <div className="text-xs text-[#5A6577] tabular-nums">
            {plan.guestCount} guests · {totals.totalUnits} packs total
          </div>
        </div>

        <div className="p-6 space-y-1.5">
          <div className="text-xs font-medium text-[#5A6577]">List Readiness</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#14181F]">
            {plan.finalizedAt ? '100%' : `${readinessPct}%`}
          </div>
          <div className="text-xs text-[#5A6577] tabular-nums">
            {plan.finalizedAt
              ? `Order #${plan.orderNumber}`
              : `${totals.checkedCount} of ${totals.itemCount} items checked`}
          </div>
        </div>
      </section>

      {/* Budget Breakdown + Smart Agent Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-[#E4E7EB] rounded-xl p-6 md:p-7 space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E4E7EB] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#14181F]">
                Spend by CymbalMart Department
              </h2>
              <p className="text-xs text-[#5A6577] mt-1">
                Current basket compared to a balanced allocation of {formatMoney(plan.budgetCap)}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="text-xs font-medium text-[#0F5C4D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Catalog
            </button>
          </div>

          <div className="space-y-5">
            {CATEGORIES.map((cat) => {
              const actual = totals.byCategory[cat.id] || 0;
              const target = plan.budgetCap * cat.targetShare;
              const maxRef = Math.max(target * 1.15, actual, 1);
              const actualWidth = Math.min(100, (actual / maxRef) * 100);
              const targetPos = Math.min(100, (target / maxRef) * 100);
              const isOverCat = actual > target * 1.1;

              return (
                <div key={cat.id} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-medium text-[#14181F] truncate">{cat.label}</span>
                      <span className="text-xs text-[#5A6577] hidden sm:inline">
                        {Math.round(cat.targetShare * 100)}% guideline
                      </span>
                    </div>
                    <div className="font-mono text-xs tabular-nums shrink-0 text-[#14181F]">
                      {formatMoney(actual)}{' '}
                      <span className="text-[#5A6577]">/ {formatMoney(Math.round(target))}</span>
                    </div>
                  </div>
                  <div className="relative h-2 w-full bg-[#F0F2F5] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOverCat ? 'bg-[#B45309]' : 'bg-[#0F5C4D]'
                      }`}
                      style={{ width: `${actualWidth}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-px bg-[#14181F]/35"
                      style={{ left: `${targetPos}%` }}
                      title={`Target guideline: ${formatMoney(Math.round(target))}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E4E7EB] rounded-xl p-6 md:p-7 space-y-5">
          <div className="border-b border-[#E4E7EB] pb-4">
            <h2 className="font-display text-xl font-semibold text-[#14181F]">
              Constraint Check
            </h2>
            <p className="text-xs text-[#5A6577] mt-1">
              Rule-based recommendations computed locally from your CymbalMart list.
            </p>
          </div>

          <div className="divide-y divide-[#E4E7EB]">
            {insights.map((insight) => (
              <div key={insight.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#14181F] leading-snug">
                    {insight.title}
                  </h3>
                  {insight.severity === 'good' && (
                    <Check className="h-4 w-4 text-[#0F5C4D] shrink-0 mt-0.5" />
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#5A6577]">{insight.detail}</p>
                {insight.action && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-xs tabular-nums text-[#5A6577]">
                      {insight.action.deltaCost > 0 ? '+' : ''}
                      {formatMoney(insight.action.deltaCost)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyAction(insight.action!)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0F5C4D] bg-[#EEF5F3] hover:bg-[#DFECE8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {insight.action.label}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E4E7EB]">
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full py-2.5 text-xs font-medium text-[#14181F] bg-[#F8F9FA] hover:bg-[#EEF0F3] rounded-lg transition-colors cursor-pointer"
            >
              Proceed to Refine & Checkout
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
