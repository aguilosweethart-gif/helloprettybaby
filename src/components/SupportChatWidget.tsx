import { useState, type FormEvent } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import type { ChatMessage } from '../types/handaan';

interface SupportChatWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const QUICK_PROMPTS = [
  'Where is order HX-2026-4921?',
  'Catering bilao delivery rates',
  'GCash & Maya payment options',
];

export function SupportChatWidget({
  isOpen,
  onToggle,
  messages,
  onSendMessage,
}: SupportChatWidgetProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft('');
  };

  return (
    <>
      {/* Floating Support Trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Open customer support chat"
          className="fixed bottom-20 md:bottom-6 right-3 md:right-6 z-40 px-3.5 sm:px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg inline-flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95 min-h-[44px]"
        >
          <MessageCircle className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <span className="hidden sm:inline">Support Chat</span>
        </button>
      )}

      {/* Open Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="Customer support chat"
          className="fixed bottom-20 md:bottom-6 right-3 left-3 sm:left-auto sm:right-6 sm:w-96 z-50 bg-white border border-zinc-200 rounded-2xl shadow-2xl flex flex-col max-h-[75vh] overflow-hidden"
        >
          <div className="px-4 py-3.5 bg-emerald-950 text-white flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold">Handaan Support Desk</h2>
              <p className="text-xs text-emerald-200">
                Ask about order codes, catering, or PHP payments
              </p>
            </div>
            <button
              type="button"
              onClick={onToggle}
              aria-label="Close customer support chat"
              className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-50 min-h-[240px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-emerald-900 text-white rounded-br-sm'
                      : 'bg-white border border-zinc-200 text-zinc-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[11px] text-zinc-400 mt-1 px-1">
                  {msg.sender === 'user' ? 'You' : 'Support'} · {msg.timestamp}
                </span>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 border-t border-zinc-200 bg-white flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendMessage(prompt)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 min-h-[36px]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-zinc-200 bg-white flex items-center gap-2"
          >
            <label htmlFor="support-chat-input" className="sr-only">
              Type a support message
            </label>
            <input
              id="support-chat-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message support or enter HX-2026-XXXX..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800 min-h-[44px]"
            />
            <button
              type="submit"
              aria-label="Send support message"
              className="w-11 h-11 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
