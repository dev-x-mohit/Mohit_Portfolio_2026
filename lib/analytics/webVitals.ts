export type WebVitalName = 'LCP' | 'FCP' | 'TTFB' | 'INP' | 'CLS' | 'LOAD';
export type WebVitalRating = 'good' | 'needs-improvement' | 'poor';

export const WEB_VITAL_THRESHOLDS: Record<
  WebVitalName,
  { good: number; poor: number; unit: 'ms' | 'score'; label: string }
> = {
  LCP: { good: 2500, poor: 4000, unit: 'ms', label: 'Largest Contentful Paint' },
  FCP: { good: 1800, poor: 3000, unit: 'ms', label: 'First Contentful Paint' },
  TTFB: { good: 800, poor: 1800, unit: 'ms', label: 'Time to First Byte' },
  INP: { good: 200, poor: 500, unit: 'ms', label: 'Interaction to Next Paint' },
  CLS: { good: 0.1, poor: 0.25, unit: 'score', label: 'Cumulative Layout Shift' },
  LOAD: { good: 3000, poor: 6000, unit: 'ms', label: 'Page Load Time' },
};

export function rateWebVital(name: WebVitalName, value: number): WebVitalRating {
  const { good, poor } = WEB_VITAL_THRESHOLDS[name];
  if (value <= good) return 'good';
  if (value <= poor) return 'needs-improvement';
  return 'poor';
}

export interface WebVitalSample {
  metric: WebVitalName;
  value: number;
  rating: WebVitalRating;
  unit: 'ms' | 'score';
}

/**
 * Observes Core Web Vitals and Navigation Timing on the current page
 * and invokes `onReport` once per metric when finalized or on page hide.
 */
export function observeWebVitals(onReport: (sample: WebVitalSample) => void): () => void {
  if (typeof window === 'undefined' || typeof performance === 'undefined') {
    return () => {};
  }

  const reported = new Set<WebVitalName>();
  const emit = (metric: WebVitalName, rawValue: number) => {
    if (reported.has(metric) || !Number.isFinite(rawValue) || rawValue < 0) return;
    reported.add(metric);
    const value =
      metric === 'CLS' ? Math.round(rawValue * 1000) / 1000 : Math.round(rawValue);
    emitSample(metric, value);
  };

  const emitSample = (metric: WebVitalName, value: number) => {
    onReport({
      metric,
      value,
      rating: rateWebVital(metric, value),
      unit: WEB_VITAL_THRESHOLDS[metric].unit,
    });
  };

  let latestLcp = 0;
  let clsValue = 0;
  let worstInp = 0;
  const observers: PerformanceObserver[] = [];

  // Navigation timing: TTFB & Page Load
  const captureNavTiming = () => {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (!nav) return;
    if (nav.responseStart > 0 && nav.requestStart >= 0) {
      emit('TTFB', nav.responseStart - nav.requestStart);
    }
    if (nav.loadEventEnd > 0) {
      emit('LOAD', nav.loadEventEnd - nav.startTime);
    }
  };

  if (document.readyState === 'complete') {
    captureNavTiming();
  } else {
    window.addEventListener('load', captureNavTiming, { once: true });
  }

  if (typeof PerformanceObserver !== 'undefined') {
    // FCP
    try {
      const paintObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            emit('FCP', entry.startTime);
            paintObs.disconnect();
          }
        }
      });
      paintObs.observe({ type: 'paint', buffered: true });
      observers.push(paintObs);
    } catch {
      // unsupported entry type
    }

    // LCP
    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) latestLcp = last.startTime;
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
      observers.push(lcpObs);
    } catch {
      // unsupported entry type
    }

    // CLS
    try {
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { value?: number; hadRecentInput?: boolean }
        >) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') {
            clsValue += entry.value;
          }
        }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });
      observers.push(clsObs);
    } catch {
      // unsupported entry type
    }

    // INP (approximate max interaction duration)
    try {
      const inpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > worstInp) {
            worstInp = entry.duration;
          }
        }
      });
      inpObs.observe({
        type: 'event',
        buffered: true,
        durationThreshold: 40,
      } as PerformanceObserverInit);
      observers.push(inpObs);
    } catch {
      // unsupported entry type
    }
  }

  const flushDeferredVitals = () => {
    captureNavTiming();
    if (latestLcp > 0) emit('LCP', latestLcp);
    if (clsValue >= 0 && reported.size > 0) emit('CLS', clsValue);
    if (worstInp > 0) emit('INP', worstInp);
  };

  const onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      flushDeferredVitals();
    }
  };

  // Report initial LCP/CLS snapshot after settle if user stays on page
  const settleTimer = window.setTimeout(() => {
    if (latestLcp > 0) emit('LCP', latestLcp);
    emit('CLS', clsValue);
  }, 4500);

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', flushDeferredVitals);

  return () => {
    clearTimeout(settleTimer);
    window.removeEventListener('load', captureNavTiming);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', flushDeferredVitals);
    for (const obs of observers) {
      obs.disconnect();
    }
  };
}
