import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Maximize2,
  MessageSquareText,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { AgentAction, AgentMessage, CatalogItem, WorkspaceTab } from '../types/party';
import { formatMoney, QUICK_PROMPTS } from '../utils/agentEngine';
import { ItemMedia } from './ItemMedia';

interface AssistantWidgetProps {
  open: boolean;
  onToggleOpen: (open: boolean) => void;
  messages: AgentMessage[];
  onSendPrompt: (prompt: string) => void;
  onApplyAction: (messageId: string, action: AgentAction) => void;
  onQuickAddItem: (item: CatalogItem) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onExpandFullView: () => void;
  onResetChat: () => void;
  canUndo: boolean;
  onUndo: () => void;
}

export function AssistantWidget({
  open,
  onToggleOpen,
  messages,
  onSendPrompt,
  onApplyAction,
  onQuickAddItem,
  onNavigate,
  onExpandFullView,
  onResetChat,
  canUndo,
  onUndo,
}: AssistantWidgetProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInput('');
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onToggleOpen(true)}
        className="fixed bottom-5 right-5 z-40 h-11 px-4 inline-flex items-center gap-2 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-full shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer no-print"
        aria-label="Open CymbalMart Assistant chat"
      >
        <MessageSquareText className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">CymbalMart Assistant</span>
      </button>
    );
  }

  return (
    <section
      className="fixed bottom-5 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[390px] h-[540px] max-h-[calc(100vh-5.5rem)] bg-white border border-[#E4E7EB] rounded-2xl shadow-2xl flex flex-col overflow-hidden no-print"
      role="dialog"
      aria-label="CymbalMart Assistant chatbot"
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-[#0F5C4D] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold truncate">CymbalMart Assistant</h2>
          <p className="text-[11px] text-white/80 truncate">
            Built-in helper · No API key required
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="p-1.5 rounded-md text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
              title="Undo last list change"
              aria-label="Undo last list change"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onExpandFullView}
            className="p-1.5 rounded-md text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
            title="Open full view"
            aria-label="Open full assistant view"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleOpen(false)}
            className="p-1.5 rounded-md text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
            title="Close chat"
            aria-label="Close CymbalMart Assistant"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F8F9FA]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="text-[10px] text-[#5A6577] mb-1 px-0.5 tabular-nums">
              {msg.role === 'user' ? 'You' : 'CymbalMart Assistant'} · {msg.timestamp}
            </div>

            <div
              className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#0F5C4D] text-white'
                  : 'bg-white text-[#14181F] border border-[#E4E7EB]'
              }`}
            >
              <p>{msg.text}</p>

              {msg.reasoning && msg.reasoning.length > 0 && (
                <ul className="mt-2 pt-2 border-t border-[#E4E7EB] space-y-1 text-[11px] text-[#5A6577]">
                  {msg.reasoning.map((line, i) => (
                    <li key={i} className="tabular-nums">
                      — {line}
                    </li>
                  ))}
                </ul>
              )}

              {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  {msg.suggestedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 p-1.5 bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
                    >
                      <ItemMedia
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        className="h-9 w-9 rounded shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-[#14181F] truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-[#5A6577] tabular-nums">
                          {formatMoney(item.price)} · {item.unitLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAddItem(item)}
                        className="p-1 text-[#0F5C4D] hover:bg-[#EEF5F3] rounded cursor-pointer shrink-0"
                        aria-label={`Add ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#E4E7EB] space-y-1.5">
                  {msg.actions.map((action) => (
                    <div key={action.id} className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-[#5A6577] truncate tabular-nums">
                        {action.deltaCost !== 0
                          ? `${action.deltaCost > 0 ? '+' : ''}${formatMoney(action.deltaCost)}`
                          : action.summary}
                      </span>
                      {action.applied ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C4D]">
                          <Check className="h-3 w-3" />
                          Applied
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyAction(msg.id, action)}
                          className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  onClick={() => {
                    onNavigate(msg.navigateTo!.tab);
                    onToggleOpen(false);
                  }}
                  className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C4D] hover:underline cursor-pointer"
                >
                  {msg.navigateTo.label}
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-white border-t border-[#E4E7EB] flex items-center gap-1.5 overflow-x-auto shrink-0">
        {QUICK_PROMPTS.slice(0, 4).map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSendPrompt(prompt)}
            className="px-2.5 py-1 text-[11px] font-medium text-[#14181F] bg-[#F0F2F5] hover:bg-[#E4E7EB] rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
        <button
          type="button"
          onClick={onResetChat}
          className="px-2 py-1 text-[11px] text-[#5A6577] hover:text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear
        </button>
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#E4E7EB] flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about budget, delivery, or items..."
          className="flex-1 h-9 px-3 text-xs bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F] placeholder:text-[#5A6577]/80 focus:bg-white"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="h-9 w-9 inline-flex items-center justify-center text-white bg-[#0F5C4D] hover:bg-[#0B463B] disabled:opacity-40 rounded-lg transition-colors shrink-0 cursor-pointer"
          aria-label="Send message to CymbalMart Assistant"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
