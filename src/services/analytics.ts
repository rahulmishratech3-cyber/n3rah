import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { DeviceType } from '../types';

const CONSENT_KEY = 'n3rah_analytics_consent';
const SESSION_KEY = 'n3rah_visit_session_id';
const TRACKED_PATHS_KEY = 'n3rah_tracked_paths';

export type AnalyticsConsent = 'accepted' | 'declined' | 'unset';

export function getAnalyticsConsent(): AnalyticsConsent {
  try {
    const val = window.localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted' || val === 'declined') return val;
    return 'unset';
  } catch {
    return 'unset';
  }
}

export function setAnalyticsConsent(choice: 'accepted' | 'declined'): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage unavailable in restricted frames
  }
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const randomPart = Math.random().toString(36).slice(2, 12);
    const created = `sess_${Date.now().toString(36)}_${randomPart}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `sess_${Date.now().toString(36)}_anon`;
  }
}

function getTrackedPaths(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(TRACKED_PATHS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function markPathTracked(path: string): void {
  try {
    const set = getTrackedPaths();
    set.add(path);
    window.sessionStorage.setItem(
      TRACKED_PATHS_KEY,
      JSON.stringify(Array.from(set).slice(-30))
    );
  } catch {
    // Ignore storage quota issues
  }
}

function detectDeviceType(width: number): DeviceType {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function sanitizePath(rawPath: string): string {
  const cleaned = rawPath.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 150);
  if (!cleaned.startsWith('/')) return `/${cleaned}`;
  return cleaned || '/';
}

function sanitizeReferrer(): string {
  try {
    const ref = document.referrer?.trim();
    if (!ref) return 'Direct';
    const url = new URL(ref);
    if (url.hostname === window.location.hostname) return 'Internal Navigation';
    return url.hostname.slice(0, 200);
  } catch {
    return 'Direct';
  }
}

export async function recordPageVisit(
  rawPath: string,
  pageTitle: string,
  forceConsentAccepted = false
): Promise<void> {
  // Never track internal admin portal views as public visitor traffic
  if (rawPath.startsWith('/admin')) return;

  const consent = forceConsentAccepted ? 'accepted' : getAnalyticsConsent();
  if (consent === 'declined') return;

  const path = sanitizePath(rawPath);
  const tracked = getTrackedPaths();
  if (tracked.has(path)) return;

  markPathTracked(path);

  const width = Math.max(320, Math.min(8192, Math.round(window.innerWidth || 1440)));

  try {
    await addDoc(collection(db, 'page_visits'), {
      path,
      pageTitle: (pageTitle || 'N3Rah Tech').trim().slice(0, 150),
      referrer: sanitizeReferrer(),
      deviceType: detectDeviceType(width),
      sessionId: getOrCreateSessionId(),
      screenWidth: width,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Analytics must never interrupt user browsing
  }
}
