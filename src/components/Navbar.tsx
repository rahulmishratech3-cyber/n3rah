import { useState } from 'react';
import { Lock, Menu, Moon, Sun, X } from 'lucide-react';
import { FIRM_LOGO_URL } from '../data/studioData';
import { AppRoute, LegalSlug, PublicPage } from '../types';

interface NavbarProps {
  route: AppRoute;
  theme: 'dark' | 'light';
  fontSize: 'sm' | 'md' | 'lg';
  onToggleTheme: () => void;
  onCycleFontSize: () => void;
  onNavigatePage: (page: PublicPage) => void;
  onNavigateLegal: (slug: LegalSlug) => void;
}

const NAV_LINKS: { label: string; page?: PublicPage; legal?: LegalSlug }[] = [
  { label: 'Services', page: 'services' },
  { label: 'Work', page: 'work' },
  { label: 'NFC Card', page: 'nfc-card' },
  { label: 'Blogs', page: 'blogs' },
  { label: 'Team', page: 'team' },
  { label: 'Pricing', page: 'pricing' },
];

const FONT_SIZE_LABELS: Record<'sm' | 'md' | 'lg', { short: string; title: string }> = {
  sm: { short: 'A-', title: 'Text size: Compact (click to enlarge)' },
  md: { short: 'Aa', title: 'Text size: Standard (click for larger text)' },
  lg: { short: 'A+', title: 'Text size: Large (click for compact text)' },
};

export function Navbar({
  route,
  theme,
  fontSize,
  onToggleTheme,
  onCycleFontSize,
  onNavigatePage,
  onNavigateLegal,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (link: (typeof NAV_LINKS)[number]) => {
    if (link.legal) return route.view === 'legal';
    return route.view === link.page;
  };

  const handleNav = (link: (typeof NAV_LINKS)[number]) => {
    setMobileOpen(false);
    if (link.legal) {
      onNavigateLegal(link.legal);
    } else if (link.page) {
      onNavigatePage(link.page);
    }
  };

  const fontMeta = FONT_SIZE_LABELS[fontSize];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#060B14]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Firm emblem + single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigatePage('home');
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 rounded"
        >
          <img
            src={FIRM_LOGO_URL}
            alt="N3Rah Tech logo"
            className="w-9 h-9 object-contain shrink-0 rounded-full"
          />
          <span>N3Rah Tech</span>
        </button>

        {/* Zone 2: Concise single-line page navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link);
            return (
              <button
                key={link.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(link)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                  active
                    ? 'text-blue-700 dark:text-sky-400 border-blue-700 dark:border-sky-400'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-white/30'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme, Font Size & Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCycleFontSize}
            title={fontMeta.title}
            aria-label={fontMeta.title}
            className="inline-flex items-center justify-center h-9 px-2.5 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400"
          >
            {fontMeta.short}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-400 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigatePage('portal');
            }}
            aria-current={route.view === 'portal' ? 'page' : undefined}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 ${
              route.view === 'portal'
                ? 'text-blue-700 dark:text-sky-400 bg-blue-50 dark:bg-sky-400/10 border-blue-200 dark:border-sky-400/40'
                : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border-slate-200 dark:border-white/15'
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Client Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigatePage('contact');
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#060B14]"
          >
            Start a Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white rounded-lg border border-slate-300 dark:border-white/15 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1120] px-6 py-4 space-y-1.5">
          {NAV_LINKS.map((link) => {
            const active = isActive(link);
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNav(link)}
                className={`block w-full text-left py-2.5 text-sm font-medium cursor-pointer ${
                  active
                    ? 'text-blue-700 dark:text-sky-400'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigatePage('about');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateLegal('privacy-policy');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            Legal & Compliance
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigatePage('contact');
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigatePage('portal');
            }}
            className={`flex items-center gap-2 w-full text-left py-2.5 text-sm font-medium cursor-pointer ${
              route.view === 'portal'
                ? 'text-blue-700 dark:text-sky-400'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Client Portal</span>
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigatePage('contact');
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
            >
              Start a Project
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
