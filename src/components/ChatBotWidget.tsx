import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquareText, Send, Trash2, X } from 'lucide-react';
import { PublicPage } from '../types';

interface ChatBotWidgetProps {
  onNavigatePage: (page: PublicPage) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
}

const STARTER_QUESTIONS = [
  'What services do you offer?',
  'How much does a website cost?',
  'Tell me about N3Rah Book & Rakt',
  'How long does a project take?',
];

export function ChatBotWidget({ onNavigatePage }: ChatBotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesRef = useRef<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  const sendQuestion = useCallback(async (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;

    setDraft('');
    setErrorMsg(null);

    const history = messagesRef.current.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev.slice(-39), userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, history }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error ||
            'Could not get a reply right now. Please try again or reach us on WhatsApp.'
        );
      }

      setMessages((prev) => [
        ...prev.slice(-39),
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: data.reply as string,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not get a reply right now. Please try again or reach us on WhatsApp.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    void sendQuestion(draft);
  };

  const handleClear = () => {
    setMessages([]);
    setErrorMsg(null);
  };

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start">
      {open && (
        <div
          role="dialog"
          aria-label="N3Rah Tech Help Bot"
          className="mb-3 w-[min(360px,calc(100vw-2.5rem))] rounded-2xl bg-white dark:bg-[#0A1120] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-[#0B2A52] dark:bg-[#0F182B] text-white px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 dark:bg-sky-400/20 text-white dark:text-sky-300 shrink-0">
                <MessageSquareText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-display font-semibold leading-tight truncate">
                  N3Rah Help Desk
                </div>
                <div className="text-[11px] text-white/75 leading-tight mt-0.5 truncate">
                  Quick answers on services &amp; pricing
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close help bot"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="h-[290px] overflow-y-auto bg-slate-50 dark:bg-[#060B14] px-4 py-3.5 space-y-2.5">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  Hi! Ask us anything about websites, apps, custom software, timelines, or pricing — or tap a common question below.
                </div>

                <div className="flex flex-col gap-1.5 items-start">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuestion(q)}
                      className="text-left text-[11px] font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-sky-400 hover:text-blue-700 dark:hover:text-sky-300 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 rounded-tr-sm'
                        : 'bg-white dark:bg-[#0F182B] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl rounded-tl-sm px-3 py-2 text-xs bg-white dark:bg-[#0F182B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Typing...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-400/30 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-200 leading-relaxed">
                {errorMsg}
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input & Quick Links */}
          <div className="p-3.5 bg-white dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10 space-y-2.5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a question..."
                maxLength={800}
                disabled={loading}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0F182B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!draft.trim() || loading}
                aria-label="Send question"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              <span>Need a custom quote?</span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigatePage('pricing');
                  }}
                  className="font-medium text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Pricing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigatePage('contact');
                  }}
                  className="font-medium text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Start a Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close help chat' : 'Ask N3Rah Tech'}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm shadow-lg shadow-slate-900/25 dark:shadow-sky-500/25 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="w-4 h-4 shrink-0" />
        ) : (
          <MessageSquareText className="w-5 h-5 shrink-0" />
        )}
        <span>{open ? 'Close' : 'Ask N3Rah'}</span>
      </button>
    </div>
  );
}
