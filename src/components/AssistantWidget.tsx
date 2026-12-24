import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Maximize2,
  MessageSquareText,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AgentAction, AgentMessage, CatalogItem, WorkspaceTab } from '../types/party';
import { formatMoney, QUICK_PROMPTS } from '../utils/agentEngine';
import type { VoiceControlState } from './AgentView';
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
  voice: VoiceControlState;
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
  voice,
}: AssistantWidgetProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length, voice.interimTranscript]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInput('');
  };

  if (!open) {
    return (
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={() => {
            onToggleOpen(true);
            if (voice.recognitionSupported) {
              voice.onToggleListening();
            }
          }}
          className="h-11 w-11 inline-flex items-center justify-center text-[#0F5C4D] bg-white border border-[#E4E7EB] hover:bg-[#EEF5F3] rounded-full shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          title={
            voice.recognitionSupported
              ? 'Open assistant and speak hands-free'
              : 'Open assistant (text fallback)'
          }
          aria-label="Open CymbalMart Assistant with voice"
        >
          <Mic className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          className="h-11 px-4 inline-flex items-center gap-2 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-full shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          aria-label="Open CymbalMart Assistant chat"
        >
          <MessageSquareText className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">CymbalMart Assistant</span>
        </button>
      </div>
    );
  }

  return (
    <section
      className="fixed bottom-5 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[390px] h-[560px] max-h-[calc(100vh-5.5rem)] bg-white border border-[#E4E7EB] rounded-2xl shadow-2xl flex flex-col overflow-hidden no-print"
      role="dialog"
      aria-label="CymbalMart Assistant chatbot"
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-[#0F5C4D] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold truncate">CymbalMart Assistant</h2>
          <p className="text-[11px] text-white/80 truncate">
            Voice & text helper · No API key required
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {voice.synthesisSupported && (
            <button
              type="button"
              onClick={voice.onToggleAutoSpeak}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                voice.autoSpeak ? 'bg-white/25 text-white' : 'text-white/80 hover:bg-white/15'
              }`}
              title={voice.autoSpeak ? 'Turn off spoken replies' : 'Read replies aloud'}
              aria-label={voice.autoSpeak ? 'Turn off spoken replies' : 'Read replies aloud'}
              aria-pressed={voice.autoSpeak}
            >
              {voice.autoSpeak ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
          )}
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
            onClick={() => {
              voice.onStopSpeaking();
              onToggleOpen(false);
            }}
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
        {messages.map((msg) => {
          const isSpeakingThis = voice.speakingMessageId === msg.id;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 text-[10px] text-[#5A6577] mb-1 px-0.5 tabular-nums">
                <span>
                  {msg.role === 'user' ? 'You' : 'CymbalMart Assistant'} · {msg.timestamp}
                </span>
                {msg.role === 'agent' && voice.synthesisSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      isSpeakingThis
                        ? voice.onStopSpeaking()
                        : voice.onSpeakMessage(msg.id, msg.text)
                    }
                    className="inline-flex items-center gap-0.5 text-[#0F5C4D] hover:underline cursor-pointer"
                    aria-label={isSpeakingThis ? 'Stop reading aloud' : 'Read reply aloud'}
                  >
                    {isSpeakingThis ? (
                      <Square className="h-2.5 w-2.5 fill-current" />
                    ) : (
                      <Volume2 className="h-2.5 w-2.5" />
                    )}
                    <span>{isSpeakingThis ? 'Stop' : 'Listen'}</span>
                  </button>
                )}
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
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Live Voice Banner / Fallback Note */}
      {(voice.isListening || voice.voiceError) && (
        <div className="px-3 py-2 bg-[#EEF5F3] border-t border-[#E4E7EB] text-[11px] flex items-center justify-between gap-2 shrink-0">
          {voice.isListening ? (
            <>
              <div className="flex items-center gap-1.5 text-[#0F5C4D] min-w-0">
                <span className="h-2 w-2 rounded-full bg-[#B91C1C] animate-pulse shrink-0" aria-hidden="true" />
                <span className="truncate font-medium">
                  {voice.interimTranscript || 'Listening… speak now'}
                </span>
              </div>
              <button
                type="button"
                onClick={voice.onToggleListening}
                className="text-[#14181F] font-medium hover:underline shrink-0 cursor-pointer"
              >
                Stop
              </button>
            </>
          ) : (
            <>
              <span className="text-[#B45309] truncate">{voice.voiceError}</span>
              <button
                type="button"
                onClick={() => {
                  voice.onClearVoiceError();
                  inputRef.current?.focus();
                }}
                className="text-[#5A6577] hover:text-[#14181F] shrink-0 cursor-pointer"
                aria-label="Dismiss notice"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      )}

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
          onClick={() => {
            voice.onStopSpeaking();
            onResetChat();
          }}
          className="px-2 py-1 text-[11px] text-[#5A6577] hover:text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear
        </button>
      </div>

      {/* Input Composer with Mic + Manual Text Fallback */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#E4E7EB] flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={voice.onToggleListening}
          disabled={!voice.recognitionSupported && !voice.isListening}
          className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            voice.isListening
              ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
              : 'bg-[#F8F9FA] border-[#E4E7EB] text-[#14181F] hover:bg-[#ECEFF3]'
          }`}
          title={
            !voice.recognitionSupported
              ? 'Voice input unavailable — use text input'
              : voice.isListening
                ? 'Stop listening'
                : 'Speak your request'
          }
          aria-label={voice.isListening ? 'Stop voice input' : 'Start voice input'}
        >
          {voice.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            !voice.recognitionSupported
              ? 'Type request (voice unavailable)...'
              : 'Speak or type your request...'
          }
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
