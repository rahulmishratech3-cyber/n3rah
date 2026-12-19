import { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { SiteConfigRecord } from '../types';

interface WhatsAppChatWidgetProps {
  config: SiteConfigRecord;
}

const QUICK_PROMPTS = [
  'I need a website for my business',
  'I want to discuss custom software or an app',
  'Can I get a pricing estimate?',
  'I want to see N3Rah Rakt / Book / HRMS',
];

export function WhatsAppChatWidget({ config }: WhatsAppChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');

  if (!config.whatsappEnabled) return null;

  const digits = (config.whatsappNumber || '919811000000').replace(/\D/g, '');
  if (!digits) return null;

  const openWhatsApp = (messageText: string) => {
    const finalMsg =
      messageText.trim() ||
      config.whatsappDefaultMessage ||
      'Hi N3Rah Tech, I would like to discuss a project.';
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(finalMsg)}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setOpen(false);
    setDraft('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label={config.whatsappTitle || 'Chat on WhatsApp'}
          className="w-[min(340px,calc(100vw-2.5rem))] bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0B2A52] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold truncate">
                {config.whatsappTitle || 'Chat with N3Rah Tech'}
              </div>
              <div className="text-[11px] text-sky-200 truncate">
                {config.whatsappSubtitle || 'Typically replies within 15 minutes'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="p-1 text-white/80 hover:text-white rounded cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3.5">
            <div className="bg-slate-100 dark:bg-[#060B14] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {config.whatsappGreeting ||
                'Hi! Looking for a website, app, or quick estimate? Tell us what you need and we will reply right away.'}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Quick message starters
              </div>
              <div className="flex flex-col gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => openWhatsApp(prompt)}
                    className="text-left text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                openWhatsApp(draft);
              }}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-white dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                aria-label="Send message on WhatsApp"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#128C7E] hover:bg-[#0E7266] text-white transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp chat' : 'Chat on WhatsApp'}
        className="inline-flex items-center gap-2 h-12 px-4 rounded-full bg-[#128C7E] hover:bg-[#0E7266] text-white shadow-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span className="text-xs font-semibold whitespace-nowrap hidden sm:inline">
              WhatsApp Chat
            </span>
          </>
        )}
      </button>
    </div>
  );
}
