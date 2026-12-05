'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { analytics } from '@/lib/analytics/client';
import { observeWebVitals } from '@/lib/analytics/webVitals';

/**
 * Lightweight first-party analytics instrumentation mounted in RootLayout.
 * - Skips /admin routes
 * - Tracks session_start, page_view, project_view
 * - Observes [data-track-section] and [data-ambient-section] via IntersectionObserver
 * - Delegates clicks on links/CTAs/resume downloads without adding per-component rerenders
 */
export default function PortfolioTracker() {
  const pathname = usePathname();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    analytics.track('session_start', { path: pathname });
    analytics.startEngagementClock();

    if (lastPathRef.current !== pathname) {
      lastPathRef.current = pathname;
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      analytics.track('page_view', {
        path: pathname,
        metadata: {
          ...(search ? { query: search.slice(0, 160) } : {}),
          ...(hash ? { hash: hash.slice(0, 64) } : {}),
        },
      });

      if (hash) {
        const hashSection = hash.replace(/^#/, '');
        if (hashSection) {
          analytics.track('section_view', {
            path: pathname,
            sectionId: `hash:${hashSection}`,
          });
        }
      }

      if (pathname.startsWith('/projects/') && pathname !== '/projects/') {
        const slug = pathname.replace('/projects/', '').split('/')[0];
        if (slug) {
          analytics.track('project_view', { path: pathname, projectSlug: slug });
        }
      }
    }
  }, [pathname]);

  // IntersectionObserver for section_view events
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observed = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const sectionId =
            el.getAttribute('data-track-section') ||
            el.getAttribute('data-ambient-section') ||
            el.id;
          if (sectionId) {
            analytics.track('section_view', { path: pathname, sectionId });
          }
          io.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );

    const scan = () => {
      const nodes = document.querySelectorAll('[data-track-section], [data-ambient-section]');
      nodes.forEach((node) => {
        if (!observed.has(node)) {
          observed.add(node);
          io.observe(node);
        }
      });
    };

    scan();
    const timer = window.setTimeout(scan, 800);

    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [pathname]);

  // Passive click delegation for CTAs, social links, resume downloads, and outbound links
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const anchor = target.closest('a, button') as HTMLElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      const isDownload =
        anchor.hasAttribute('download') ||
        href.includes('resume.pdf') ||
        href.includes('cv.pdf');

      if (isDownload) {
        analytics.track('resume_download', {
          path: pathname,
          ctaId: 'resume_download',
          destinationCategory: 'resume',
        });
        return;
      }

      const explicitCta = anchor.getAttribute('data-track-cta');
      if (explicitCta || href === '/contact' || anchor.classList.contains('lb__cta')) {
        analytics.track('contact_cta_click', {
          path: pathname,
          ctaId: explicitCta || href || 'contact_cta',
          destinationCategory: 'contact',
        });
        return;
      }

      if (href.startsWith('http://') || href.startsWith('https://')) {
        try {
          const url = new URL(href);
          if (url.hostname !== window.location.hostname) {
            const host = url.hostname.toLowerCase();
            if (/github\.|linkedin\.|x\.com|twitter\.|instagram\.|codepen\./i.test(host)) {
              analytics.track('social_link_click', {
                path: pathname,
                ctaId: host.replace('www.', ''),
                destinationCategory: 'social',
              });
            } else if (pathname.startsWith('/projects/')) {
              const slug = pathname.replace('/projects/', '').split('/')[0];
              analytics.track('project_link_click', {
                path: pathname,
                projectSlug: slug,
                ctaId: host,
                destinationCategory: 'project_external',
              });
            } else {
              analytics.track('outbound_link_click', {
                path: pathname,
                ctaId: host,
                destinationCategory: 'external',
              });
            }
          }
        } catch {
          // ignore malformed href
        }
        return;
      }

      if (href.startsWith('/') && anchor.closest('nav')) {
        analytics.track('navigation_click', {
          path: pathname,
          ctaId: href,
          destinationCategory: 'internal_nav',
        });
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        analytics.flushEngagement();
        analytics.flush(true);
      } else {
        analytics.startEngagementClock();
      }
    };

    const onPageHide = () => {
      analytics.flushEngagement();
      analytics.flush(true);
    };

    document.addEventListener('click', onClick, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      document.removeEventListener('click', onClick, { capture: true });
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const host = window.location.hostname;
    // Do not pollute production Web Vitals with local dev/test runs
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return;
    const initialPath = window.location.pathname || '/';
    if (initialPath.startsWith('/admin')) return;

    return observeWebVitals((sample) => {
      analytics.track('web_vital', {
        path: initialPath,
        durationMs: sample.unit === 'ms' ? Math.round(sample.value) : Math.round(sample.value * 1000),
        metadata: {
          metric: sample.metric,
          value: sample.value,
          rating: sample.rating,
          unit: sample.unit,
        },
      });
    });
  }, []);

  return null;
}
