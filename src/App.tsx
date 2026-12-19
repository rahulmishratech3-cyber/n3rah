import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/admin/AdminPanel';
import { CookieBanner } from './components/CookieBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { LegalPagesView } from './components/LegalPagesView';
import { Navbar } from './components/Navbar';
import { VoiceBotWidget } from './components/VoiceBotWidget';
import { WhatsAppChatWidget } from './components/WhatsAppChatWidget';
import { TEAM_NFC_CARDS } from './data/editorialData';
import { LEGAL_DOCUMENTS } from './data/legalDocuments';
import { AboutPage } from './pages/AboutPage';
import { BlogsPage } from './pages/BlogsPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NfcCardPage } from './pages/NfcCardPage';
import { PricingPage } from './pages/PricingPage';
import { ServicesPage } from './pages/ServicesPage';
import { Showcase3DPage } from './pages/Showcase3DPage';
import { TeamPage } from './pages/TeamPage';
import { WorkPage } from './pages/WorkPage';
import { recordPageVisit } from './services/analytics';
import { usePublicSiteConfig } from './services/siteConfig';
import { AppRoute, EstimatePrefill, LegalSlug, PublicPage } from './types';
import { applyRouteSeo, getRouteSeoMeta } from './utils/seo';

const PUBLIC_PAGES: PublicPage[] = [
  'home',
  'services',
  'work',
  'pricing',
  'blogs',
  'team',
  'nfc-card',
  'showcase-3d',
  'about',
  'contact',
  'portal',
];

function parseRouteString(raw: string): AppRoute | null {
  const normalized = raw.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  if (!normalized || normalized === 'home') {
    return null;
  }
  if (normalized === 'admin' || normalized.startsWith('admin/')) {
    return { view: 'admin' };
  }
  if (normalized.startsWith('legal/')) {
    const slug = normalized.slice('legal/'.length) as LegalSlug;
    if (LEGAL_DOCUMENTS.some((d) => d.slug === slug)) {
      return { view: 'legal', slug };
    }
    return { view: 'legal', slug: 'privacy-policy' };
  }
  if (normalized === 'nfc-card' || normalized.startsWith('nfc-card/')) {
    return { view: 'nfc-card' };
  }
  if ((PUBLIC_PAGES as string[]).includes(normalized)) {
    return { view: normalized as PublicPage };
  }
  return null;
}

function parseNfcPresetFromLocation(): string {
  const raw =
    window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() ||
    window.location.hash.replace(/^#\/?|\/+$/g, '').toLowerCase();
  if (raw.startsWith('nfc-card/')) {
    const slug = raw.slice('nfc-card/'.length);
    const matched = TEAM_NFC_CARDS.find(
      (c) => c.slug === slug || c.id === slug
    );
    if (matched) return matched.id;
    if (slug) return slug;
  }
  return 'rahul';
}

function parseCurrentRoute(): AppRoute {
  const pathRoute = parseRouteString(window.location.pathname);
  if (pathRoute) return pathRoute;

  const hashRoute = parseRouteString(window.location.hash.replace(/^#/, ''));
  if (hashRoute) return hashRoute;

  return { view: 'home' };
}

export type SiteTheme = 'dark' | 'light';
export type SiteFontSize = 'sm' | 'md' | 'lg';

function getInitialTheme(): SiteTheme {
  try {
    return localStorage.getItem('n3rah_theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getInitialFontSize(): SiteFontSize {
  try {
    const saved = localStorage.getItem('n3rah_font_size');
    if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
  } catch {
    // ignore storage errors
  }
  return 'md';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseCurrentRoute());
  const [contactPrefill, setContactPrefill] = useState<EstimatePrefill | null>(
    null
  );
  const [nfcPreset, setNfcPreset] = useState<string>(() =>
    parseNfcPresetFromLocation()
  );
  const [theme, setTheme] = useState<SiteTheme>(getInitialTheme);
  const [fontSize, setFontSize] = useState<SiteFontSize>(getInitialFontSize);
  const { config: siteConfig } = usePublicSiteConfig();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('n3rah_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    try {
      localStorage.setItem('n3rah_font_size', fontSize);
    } catch {
      // ignore storage errors
    }
  }, [fontSize]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const cycleFontSize = useCallback(() => {
    setFontSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseCurrentRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Sync per-route SEO metadata, canonical URL, Schema.org JSON-LD & first-party page visits
  useEffect(() => {
    const meta = applyRouteSeo(route);
    if (route.view !== 'admin' && route.view !== 'portal') {
      recordPageVisit(meta.path, meta.title);
    }
  }, [route]);

  const navigatePage = useCallback((page: PublicPage) => {
    const nextPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateLegal = useCallback((slug: LegalSlug) => {
    const nextPath = `/legal/${slug}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: 'legal', slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleApplyEstimate = useCallback(
    (prefill: EstimatePrefill) => {
      setContactPrefill(prefill);
      navigatePage('contact');
    },
    [navigatePage]
  );

  const handleQuickInquire = useCallback(
    (title: string, serviceType = 'Bespoke Business Website') => {
      setContactPrefill({
        serviceType,
        budgetRange: 'To be scoped on discovery call',
        estimatedValue: 0,
        currency: 'INR',
        summary: `Requesting technical consultation and fixed quotation for: ${title}.`,
      });
      navigatePage('contact');
    },
    [navigatePage]
  );

  const currentMeta = getRouteSeoMeta(route);

  return (
    <ErrorBoundary>
      {route.view === 'admin' ? (
        <AdminPanel onExitAdmin={() => navigatePage('home')} />
      ) : route.view === 'showcase-3d' ? (
        <Showcase3DPage onBack={() => navigatePage('nfc-card')} />
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors duration-200">
          {siteConfig.showAnnouncement && siteConfig.announcementText.trim() && (
            <div className="bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 text-xs font-medium py-2 px-4 text-center">
              <span>{siteConfig.announcementText}</span>
            </div>
          )}
          <Navbar
            route={route}
            theme={theme}
            fontSize={fontSize}
            onToggleTheme={toggleTheme}
            onCycleFontSize={cycleFontSize}
            onNavigatePage={navigatePage}
            onNavigateLegal={navigateLegal}
          />

          <div className="flex-1">
            {route.view === 'home' && (
              <HomePage
                siteConfig={siteConfig}
                onNavigatePage={navigatePage}
                onQuickInquire={handleQuickInquire}
              />
            )}
            {route.view === 'services' && (
              <ServicesPage
                onNavigatePage={navigatePage}
                onQuickInquire={handleQuickInquire}
              />
            )}
            {route.view === 'work' && (
              <WorkPage
                onNavigatePage={navigatePage}
                onQuickInquire={handleQuickInquire}
              />
            )}
            {route.view === 'pricing' && (
              <PricingPage
                onApplyEstimate={handleApplyEstimate}
                onNavigatePage={navigatePage}
              />
            )}
            {route.view === 'blogs' && (
              <BlogsPage
                onNavigatePage={navigatePage}
                onQuickInquire={handleQuickInquire}
              />
            )}
            {route.view === 'team' && (
              <TeamPage
                onNavigatePage={navigatePage}
                onOpenNfcPreset={(presetId) => {
                  const found = TEAM_NFC_CARDS.find(
                    (c) => c.id === presetId || c.slug === presetId
                  );
                  setNfcPreset(presetId);
                  const slug = found ? found.slug : presetId;
                  const nextPath = slug ? `/nfc-card/${slug}` : '/nfc-card';
                  window.history.pushState({}, '', nextPath);
                  setRoute({ view: 'nfc-card' });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
            {route.view === 'nfc-card' && (
              <NfcCardPage
                initialPreset={nfcPreset}
                onSelectPreset={(id, slug) => {
                  setNfcPreset(id);
                  window.history.replaceState({}, '', `/nfc-card/${slug}`);
                }}
                onNavigatePage={navigatePage}
                onQuickInquire={handleQuickInquire}
              />
            )}
            {route.view === 'about' && (
              <AboutPage
                onNavigatePage={navigatePage}
                onNavigateLegal={navigateLegal}
              />
            )}
            {route.view === 'contact' && (
              <ContactPage
                prefill={contactPrefill}
                onNavigateLegal={navigateLegal}
              />
            )}
            {route.view === 'portal' && (
              <ClientPortalPage onNavigatePage={navigatePage} />
            )}
            {route.view === 'legal' && (
              <LegalPagesView
                activeSlug={route.slug}
                onSelectSlug={navigateLegal}
                onBackHome={() => navigatePage('home')}
              />
            )}
          </div>

          <Footer
            siteConfig={siteConfig}
            onNavigatePage={navigatePage}
            onNavigateLegal={navigateLegal}
          />

          <VoiceBotWidget onNavigatePage={navigatePage} />

          <WhatsAppChatWidget config={siteConfig} />

          <CookieBanner
            currentPath={currentMeta.path}
            currentTitle={currentMeta.title}
            onNavigateLegal={navigateLegal}
          />
        </div>
      )}
    </ErrorBoundary>
  );
}
