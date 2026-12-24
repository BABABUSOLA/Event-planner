import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AgentAction, AgentMessage, CatalogItem, PartyPlan, WorkspaceTab } from '../types/party';
import { formatMoney, getPlanTotals, QUICK_PROMPTS } from '../utils/agentEngine';
import { ItemMedia } from './ItemMedia';

export interface VoiceControlState {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  voiceError: string | null;
  speakingMessageId: string | null;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  onToggleListening: () => void;
  onSpeakMessage: (messageId: string, text: string) => void;
  onStopSpeaking: () => void;
  onClearVoiceError: () => void;
}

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
  voice: VoiceControlState;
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
  voice,
}: AgentViewProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const totals = getPlanTotals(plan);
  const existingIds = new Set(plan.items.map((i) => i.id));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, voice.interimTranscript]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Assistant Thread */}
      <section className="lg:col-span-8 bg-white border border-[#E4E7EB] rounded-xl flex flex-col min-h-[600px] max-h-[calc(100vh-140px)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#E4E7EB]">
          <div>
            <h1 className="font-display text-xl font-semibold text-[#14181F]">
              CymbalMart Assistant
            </h1>
            <p className="text-xs text-[#5A6577] mt-0.5">
              Voice and text helper powered by browser speech APIs — no API key required.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {voice.synthesisSupported && (
              <button
                type="button"
                onClick={voice.onToggleAutoSpeak}
                className={`h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voice.autoSpeak
                    ? 'bg-[#EEF5F3] border-[#0F5C4D]/40 text-[#0F5C4D]'
                    : 'bg-white border-[#E4E7EB] text-[#5A6577] hover:text-[#14181F]'
                }`}
                aria-pressed={voice.autoSpeak}
              >
                {voice.autoSpeak ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>{voice.autoSpeak ? 'Voice Replies On' : 'Voice Replies Off'}</span>
              </button>
            )}
            {canUndo && (
              <button
                type="button"
                onClick={onUndo}
                className="h-8 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-[#14181F] bg-[#F8F9FA] hover:bg-[#ECEFF3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                voice.onStopSpeaking();
                onResetChat();
              }}
              className="px-2.5 py-1.5 text-xs font-medium text-[#5A6577] hover:text-[#14181F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.map((msg) => {
            const isSpeakingThis = voice.speakingMessageId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-[11px] text-[#5A6577] mb-1.5">
                  <span>{msg.role === 'user' ? 'You' : 'CymbalMart Assistant'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{msg.timestamp}</span>
                  {msg.role === 'agent' && voice.synthesisSupported && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          isSpeakingThis
                            ? voice.onStopSpeaking()
                            : voice.onSpeakMessage(msg.id, msg.text)
                        }
                        className="inline-flex items-center gap-1 text-[#0F5C4D] hover:underline cursor-pointer"
                        aria-label={
                          isSpeakingThis ? 'Stop reading reply aloud' : 'Read reply aloud'
                        }
                      >
                        {isSpeakingThis ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-current" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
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
                              <Plus className="h-4 w-4" />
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
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Live Voice Status & Manual Fallback Notice */}
        {(voice.isListening || voice.voiceError || !voice.recognitionSupported) && (
          <div className="px-6 py-2.5 border-t border-[#E4E7EB] bg-[#F8F9FA] text-xs flex items-center justify-between gap-3">
            {voice.isListening ? (
              <>
                <div className="flex items-center gap-2 text-[#0F5C4D] min-w-0">
                  <span className="h-2 w-2 rounded-full bg-[#B91C1C] animate-pulse shrink-0" aria-hidden="true" />
                  <span className="font-medium shrink-0">Listening…</span>
                  <span className="text-[#5A6577] truncate">
                    {voice.interimTranscript || 'Speak your request (e.g., "Align my budget" or "Add vegan desserts")'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={voice.onToggleListening}
                  className="text-xs font-medium text-[#14181F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Stop
                </button>
              </>
            ) : voice.voiceError ? (
              <>
                <span className="text-[#B45309]">{voice.voiceError}</span>
                <button
                  type="button"
                  onClick={() => {
                    voice.onClearVoiceError();
                    inputRef.current?.focus();
                  }}
                  className="p-1 text-[#5A6577] hover:text-[#14181F] cursor-pointer shrink-0"
                  aria-label="Dismiss voice notice"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <span className="text-[#5A6577]">
                Voice input is unavailable in this browser — use the manual text input below.
              </span>
            )}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-[#E4E7EB] bg-white rounded-b-xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={voice.onToggleListening}
              disabled={!voice.recognitionSupported && !voice.isListening}
              className={`h-11 w-11 inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                voice.isListening
                  ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                  : 'bg-[#F8F9FA] border-[#E4E7EB] text-[#14181F] hover:bg-[#ECEFF3]'
              }`}
              title={
                !voice.recognitionSupported
                  ? 'Voice input not supported — type your request instead'
                  : voice.isListening
                    ? 'Stop voice input'
                    : 'Start hands-free voice input'
              }
              aria-label={voice.isListening ? 'Stop listening' : 'Start voice input'}
            >
              {voice.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                voice.isListening
                  ? 'Listening… or type manually here'
                  : 'Speak with the mic or type a request (e.g., vegan desserts, align budget)...'
              }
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
            Quick Voice & Text Commands
          </h2>
          <p className="text-xs text-[#5A6577]">
            Speak any phrase below using the microphone or click to send right away.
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
              <dt className="text-[#5A6577]">Current Subtotal</dt>
              <dd
                className={`font-mono tabular-nums font-medium ${
                  totals.isOverBudget ? 'text-[#B91C1C]' : 'text-[#0F5C4D]'
                }`}
              >
                {formatMoney(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Speech Input</dt>
              <dd className="text-[#14181F]">
                {voice.recognitionSupported ? 'Available (browser)' : 'Text fallback active'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5A6577]">Speech Output</dt>
              <dd className="text-[#14181F]">
                {voice.synthesisSupported ? (voice.autoSpeak ? 'Auto-read on' : 'On demand') : 'Unavailable'}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
