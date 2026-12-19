import { useState } from 'react';
import {
  getAnalyticsConsent,
  recordPageVisit,
  setAnalyticsConsent,
} from '../services/analytics';
import { LegalSlug } from '../types';

interface CookieBannerProps {
  currentPath: string;
  currentTitle: string;
  onNavigateLegal: (slug: LegalSlug) => void;
}

export function CookieBanner({
  currentPath,
  currentTitle,
  onNavigateLegal,
}: CookieBannerProps) {
  const [visible, setVisible] = useState(
    () => getAnalyticsConsent() === 'unset'
  );

  if (!visible) return null;

  const handleAccept = () => {
    setAnalyticsConsent('accepted');
    setVisible(false);
    recordPageVisit(currentPath, currentTitle, true);
  };

  const handleDecline = () => {
    setAnalyticsConsent('declined');
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie and analytics preferences"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-40 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl rounded-xl p-4 no-print transition-colors"
    >
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
        We use privacy-respecting first-party page analytics (no third-party ad
        trackers) to improve our studio website. Read our{' '}
        <button
          type="button"
          onClick={() => onNavigateLegal('cookie-policy')}
          className="text-blue-700 dark:text-sky-400 underline hover:text-blue-900 dark:hover:text-sky-300 cursor-pointer"
        >
          Cookie Policy
        </button>{' '}
        and{' '}
        <button
          type="button"
          onClick={() => onNavigateLegal('privacy-policy')}
          className="text-blue-700 dark:text-sky-400 underline hover:text-blue-900 dark:hover:text-sky-300 cursor-pointer"
        >
          Privacy Policy
        </button>
        .
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleDecline}
          className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
}
