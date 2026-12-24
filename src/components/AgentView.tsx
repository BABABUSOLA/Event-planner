import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check, Plus, RotateCcw } from 'lucide-react';
import type { AgentAction, AgentMessage, CatalogItem, PartyPlan, WorkspaceTab } from '../types/party';
import { formatMoney, getPlanTotals, QUICK_PROMPTS } from '../utils/agentEngine';
import { ItemMedia } from './ItemMedia';

interface AgentViewProps {
  plan: PartyPlan;
  messages: AgentMessage[];
  onSendPrompt: (prompt: string) => void;
  onApplyAction: (messageId: string, action: AgentAction) => void;
  onQuickAddItem: (item: CatalogItem) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  canUndo: boolean;
  onUndo: () => void;
  onResetChat: () => void;
}

export function AgentView({
  plan,
  messages,
  onSendPrompt,
  onApplyAction,
  onQuickAddItem,
  onNavigate,
  canUndo,
  onUndo,
  onResetChat,
}: AgentViewProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const totals = getPlanTotals(plan);
  const existingIds = new Set(plan.items.map((i) => i.id));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Agent Thread */}
      <section className="lg:col-span-8 bg-white border border-[#E4E7EB] rounded-xl flex flex-col min-h-[600px] max-h-[calc(100vh-140px)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E4E7EB]">
          <div>
            <h1 className="font-display text-xl font-semibold text-[#14181F]">
              CymbalMart Assistant
            </h1>
            <p className="text-xs text-[#5A6577] mt-0.5">
              Built-in rule-based chatbot connected to the CymbalMart catalog — no API key required.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canUndo && (
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14181F] bg-[#F8F9FA] hover:bg-[#ECEFF3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Undo Change
              </button>
            )}
            <button
              type="button"
              onClick={onResetChat}
              className="px-3 py-1.5 text-xs font-medium text-[#5A6577] hover:text-[#14181F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 text-[11px] text-[#5A6577] mb-1.5">
                <span>{msg.role === 'user' ? 'You' : 'CymbalMart Assistant'}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[92%] md:max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#0F5C4D] text-white'
                    : 'bg-[#F8F9FA] text-[#14181F] border border-[#E4E7EB]'
                }`}
              >
                <p>{msg.text}</p>

                {msg.reasoning && msg.reasoning.length > 0 && (
                  <ul className="mt-3 pt-3 border-t border-[#E4E7EB] space-y-1 text-xs text-[#5A6577]">
                    {msg.reasoning.map((line, idx) => (
                      <li key={idx} className="tabular-nums">
                        — {line}
                      </li>
                    ))}
                  </ul>
                )}

                {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {msg.suggestedItems.map((item) => {
                      const inList = existingIds.has(item.id);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-2 bg-white border border-[#E4E7EB] rounded-lg"
                        >
                          <ItemMedia
                            src={item.image}
                            alt={item.name}
                            category={item.category}
                            className="h-12 w-12 rounded-md shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#14181F] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#5A6577] tabular-nums">
                              {formatMoney(item.price)} · {item.unitLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onQuickAddItem(item)}
                            className="p-1.5 rounded-md text-[#0F5C4D] hover:bg-[#EEF5F3] transition-colors shrink-0 cursor-pointer"
                            title={inList ? 'Add another pack' : 'Add to shopping list'}
                            aria-label={`Add ${item.name} to list`}
                          >
                            {inList ? <Plus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#E4E7EB] space-y-2">
                    {msg.actions.map((action) => (
                      <div
                        key={action.id}
                        className="flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="text-xs text-[#5A6577] tabular-nums">
                          {action.summary}
                          {action.deltaCost !== 0 && (
                            <span
                              className={`ml-2 font-mono font-medium ${
                                action.deltaCost < 0 ? 'text-[#0F5C4D]' : 'text-[#14181F]'
                              }`}
                            >
                              ({action.deltaCost > 0 ? '+' : ''}
                              {formatMoney(action.deltaCost)})
                            </span>
                          )}
                        </div>
                        {action.applied ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5C4D]">
                            <Check className="h-3.5 w-3.5" />
                            Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onApplyAction(msg.id, action)}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {action.label}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {msg.navigateTo && (
                  <button
                    type="button"
                    onClick={() => onNavigate(msg.navigateTo!.tab)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C4D] hover:underline cursor-pointer"
                  >
                    {msg.navigateTo.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-[#E4E7EB] bg-white rounded-b-xl">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask to trim budget, add vegan dishes, swap tableware, or find items..."
              className="flex-1 h-11 px-4 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F] placeholder:text-[#5A6577]/80 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="h-11 px-4 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Send request"
            >
              <ArrowUp className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </section>

      {/* Side Context & Quick Commands */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#14181F]">
            Quick Requests
          </h2>
          <p className="text-xs text-[#5A6577]">
            Click any command below to run an instant check or build an adjustment proposal.
          </p>
          <div className="flex flex-col divide-y divide-[#E4E7EB]">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendPrompt(prompt)}
                className="py-2.5 text-left text-sm text-[#14181F] hover:text-[#0F5C4D] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#14181F]">
            Active Plan Snapshot
          </h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Guests</dt>
              <dd className="font-mono tabular-nums text-[#14181F]">
                {plan.guestCount}
                {plan.kidsCount > 0 ? ` (${plan.kidsCount} kids)` : ''}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Budget Cap</dt>
              <dd className="font-mono tabular-nums text-[#14181F]">{formatMoney(plan.budgetCap)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Current Total</dt>
              <dd
                className={`font-mono tabular-nums font-medium ${
                  totals.isOverBudget ? 'text-[#B91C1C]' : 'text-[#0F5C4D]'
                }`}
              >
                {formatMoney(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Eco Preference</dt>
              <dd className="text-[#14181F]">{plan.preferEco ? 'Preferred' : 'Standard'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Dietary Focus</dt>
              <dd className="text-[#14181F] text-right">
                {Object.entries(plan.dietary)
                  .filter(([, v]) => v)
                  .map(([k]) =>
                    k
                      .replace('glutenFree', 'Gluten-free')
                      .replace('dairyFree', 'Dairy-free')
                      .replace('nonAlcoholic', 'Non-alc')
                      .replace(/^./, (c) => c.toUpperCase()),
                  )
                  .join(', ') || 'None specified'}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
