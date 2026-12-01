'use client';

import type { AnalyticsEventName } from './schema';

const SESSION_KEY = 'pi_session_id';
const VISITOR_KEY = 'pi_visitor_token';
const FIRST_TOUCH_KEY = 'pi_first_touch';
const LAST_TOUCH_KEY = 'pi_last_touch';
const CONSENT_KEY = 'pi_consent_pref';

export interface AttributionSnapshot {
  sessionId: string;
  visitorToken: string;
  firstTouchSource?: string;
  firstTouchCampaign?: string;
  lastTouchSource?: string;
  lastTouchCampaign?: string;
  landingPage?: string;
  referrerCategory?: string;
}

interface QueuedEvent {
  eventId: string;
  name: AnalyticsEventName;
  path: string;
  sectionId?: string;
  projectSlug?: string;
  ctaId?: string;
  destinationCategory?: string;
  formId?: string;
  outcome?: string;
  durationMs?: number;
  metadata?: Record<string, string | number | boolean>;
  timestamp: number;
}

function randomId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

function isDntEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const dnt =
    navigator.doNotTrack ||
    (window as unknown as { doNotTrack?: string }).doNotTrack ||
    (navigator as unknown as { msDoNotTrack?: string }).msDoNotTrack;
  return dnt === '1' || dnt === 'yes';
}

function isAutomatedClient(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (navigator.webdriver) return true;
  return /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|linkedinbot|whatsapp|headless|puppeteer|playwright|lighthouse/i.test(
    navigator.userAgent || ''
  );
}

export function getConsentPreference(): { decided: boolean; analyticsAllowed: boolean } {
  if (typeof window === 'undefined') return { decided: false, analyticsAllowed: true };
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return { decided: false, analyticsAllowed: !isDntEnabled() };
    const parsed = JSON.parse(raw);
    return {
      decided: true,
      analyticsAllowed: Boolean(parsed.analyticsAllowed),
    };
  } catch {
    return { decided: false, analyticsAllowed: !isDntEnabled() };
  }
}

export async function saveConsentPreference(analyticsAllowed: boolean): Promise<void> {
  if (typeof window === 'undefined') return;
  const visitorToken = getOrCreateVisitorToken();
  try {
    window.localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ analyticsAllowed, updatedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }

  try {
    await fetch('/api/privacy/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorToken,
        analyticsAllowed,
        functionalAllowed: true,
        policyVersion: '2026-01',
      }),
    });
  } catch {
    // non-blocking
  }
}

export function getOrCreateVisitorToken(): string {
  if (typeof window === 'undefined') return 'server_visitor';
  try {
    let token = window.localStorage.getItem(VISITOR_KEY);
    if (!token) {
      token = randomId('vis');
      window.localStorage.setItem(VISITOR_KEY, token);
    }
    return token;
  } catch {
    return randomId('vis');
  }
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'server_session';
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = randomId('ses');
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return randomId('ses');
  }
}

function captureUtmAndReferrer() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utmSource =
    params.get('utm_source') ||
    params.get('ref') ||
    params.get('via') ||
    params.get('source') ||
    params.get('src') ||
    undefined;
  const utmMedium =
    params.get('utm_medium') || params.get('medium') || undefined;
  const utmCampaign =
    params.get('utm_campaign') ||
    params.get('campaign') ||
    params.get('tag') ||
    undefined;
  const utmTerm = params.get('utm_term') || undefined;
  const utmContent = params.get('utm_content') || undefined;
  const referrer = document.referrer || undefined;

  const sourceLabel = utmSource || (referrer ? safeHost(referrer) : 'direct');

  try {
    if (!window.localStorage.getItem(FIRST_TOUCH_KEY)) {
      window.localStorage.setItem(
        FIRST_TOUCH_KEY,
        JSON.stringify({
          source: sourceLabel,
          campaign: utmCampaign,
          landingPage: window.location.pathname,
        })
      );
    }
    if (utmSource || utmCampaign || referrer) {
      window.sessionStorage.setItem(
        LAST_TOUCH_KEY,
        JSON.stringify({
          source: sourceLabel,
          campaign: utmCampaign,
        })
      );
    }
  } catch {
    // ignore storage errors
  }

  return {
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
    referrer,
    landingPage: window.location.pathname,
  };
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return 'referral';
  }
}

export function getAttributionSnapshot(): AttributionSnapshot {
  const sessionId = getOrCreateSessionId();
  const visitorToken = getOrCreateVisitorToken();
  let firstTouch: { source?: string; campaign?: string; landingPage?: string } = {};
  let lastTouch: { source?: string; campaign?: string } = {};

  if (typeof window !== 'undefined') {
    try {
      const f = window.localStorage.getItem(FIRST_TOUCH_KEY);
      if (f) firstTouch = JSON.parse(f);
      const l = window.sessionStorage.getItem(LAST_TOUCH_KEY);
      if (l) lastTouch = JSON.parse(l);
    } catch {
      // ignore
    }
  }

  return {
    sessionId,
    visitorToken,
    firstTouchSource: firstTouch.source,
    firstTouchCampaign: firstTouch.campaign,
    lastTouchSource: lastTouch.source || firstTouch.source,
    lastTouchCampaign: lastTouch.campaign || firstTouch.campaign,
    landingPage: firstTouch.landingPage,
  };
}

class PortfolioAnalyticsClient {
  private queue: QueuedEvent[] = [];
  private flushTimer: number | null = null;
  private seenSections = new Set<string>();
  private sessionStarted = false;
  private lastVisibleAt = 0;

  track(
    name: AnalyticsEventName,
    props: Omit<QueuedEvent, 'eventId' | 'name' | 'path' | 'timestamp'> & { path?: string } = {}
  ) {
    if (typeof window === 'undefined') return;
    const path = props.path || window.location.pathname;
    if (path.startsWith('/admin')) return;

    const consent = getConsentPreference();
    if (!consent.analyticsAllowed || isDntEnabled() || isAutomatedClient()) return;

    if (name === 'section_view' && props.sectionId) {
      const key = `${path}:${props.sectionId}`;
      if (this.seenSections.has(key)) return;
      this.seenSections.add(key);
    }

    if (name === 'session_start') {
      if (this.sessionStarted) return;
      this.sessionStarted = true;
    }

    this.queue.push({
      eventId: randomId('evt'),
      name,
      path,
      sectionId: props.sectionId,
      projectSlug: props.projectSlug,
      ctaId: props.ctaId,
      destinationCategory: props.destinationCategory,
      formId: props.formId,
      outcome: props.outcome,
      durationMs: props.durationMs,
      metadata: props.metadata,
      timestamp: Date.now(),
    });

    if (this.queue.length >= 8) {
      this.flush(false);
    } else if (this.flushTimer === null) {
      this.flushTimer = window.setTimeout(() => {
        this.flushTimer = null;
        this.flush(false);
      }, 2500);
    }
  }

  startEngagementClock() {
    if (typeof window === 'undefined') return;
    this.lastVisibleAt = Date.now();
  }

  flushEngagement() {
    if (typeof window === 'undefined' || !this.lastVisibleAt) return;
    const elapsed = Date.now() - this.lastVisibleAt;
    this.lastVisibleAt = Date.now();
    if (elapsed > 1000 && elapsed < 300_000) {
      this.track('engagement_ping', { durationMs: elapsed });
    }
  }

  flush(useBeacon = false) {
    if (typeof window === 'undefined' || this.queue.length === 0) return;
    if (this.flushTimer !== null) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    const events = this.queue.splice(0, 30);
    const meta = captureUtmAndReferrer();
    const consent = getConsentPreference();

    const payload = JSON.stringify({
      sessionId: getOrCreateSessionId(),
      visitorToken: getOrCreateVisitorToken(),
      isReturning: false,
      landingPage: meta.landingPage || window.location.pathname,
      referrer: meta.referrer,
      utmSource: meta.utmSource,
      utmMedium: meta.utmMedium,
      utmCampaign: meta.utmCampaign,
      utmTerm: meta.utmTerm,
      utmContent: meta.utmContent,
      dntEnabled: isDntEnabled(),
      consentGranted: consent.analyticsAllowed,
      events,
    });

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/events', blob);
      return;
    }

    fetch('/api/analytics/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Never block UI on analytics failure
    });
  }
}

export const analytics = new PortfolioAnalyticsClient();
