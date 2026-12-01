'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import {
  ArrowUpRight,
  Folder,
  Home,
  MessageSquare,
  User,
} from 'lucide-react';
import { navigateWithTransition } from '@/components/about/transitions';

const NAV_LINKS = [
  { label: 'HOME', href: '/', icon: Home },
  { label: 'ABOUT', href: '/about', icon: User },
  { label: 'PROJECTS', href: '/projects', icon: Folder },
] as const;

const MOBILE_ALL_LINKS = [
  ...NAV_LINKS,
  { label: 'CONTACT', href: '/contact', icon: MessageSquare },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function HeroNavigation() {
  const shouldReduceMotion = useReducedMotionSafe();
  const pathname = usePathname();
  const router = useRouter();

  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextScrolled = latest > 24;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  const handleNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href === pathname) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
      return;
    }
    e.preventDefault();
    navigateWithTransition(router, href);
  };

  const isContactActive = isRouteActive(pathname, '/contact');

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 hidden justify-center px-3 sm:top-4 sm:px-6 lg:flex">
        <div
          className={`pointer-events-auto relative flex w-full max-w-fit items-center justify-between gap-2 rounded-full border bg-transparent px-3 py-1.5 backdrop-blur-md transition-all duration-300 sm:gap-3 sm:px-4 sm:py-2 ${isScrolled
            ? 'border-[#C9B9FF]/28 shadow-[inset_0_1px_0_rgba(234,233,255,0.14),0_16px_40px_rgba(9,13,34,0.35)]'
            : 'border-[#C9B9FF]/18 shadow-[inset_0_1px_0_rgba(234,233,255,0.1)]'
            }`}
        >
          {/* LEFT: Brand Image Icon */}
          <Link
            href="/"
            onClick={(e) => handleNavigate(e, '/')}
            aria-label="DEV × MOHIT — Home"
            className="group relative flex h-11 w-11 shrink-0 items-center justify-center transition-transform duration-300 hover:scale-105 focus-visible:outline-none sm:h-12 sm:w-12"
          >
            <Image
              src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
              alt="DEV × MOHIT"
              width={48}
              height={48}
              className="h-full w-full object-contain"
            />
          </Link>

          {/* Subtle Vertical Divider */}
          <span
            aria-hidden="true"
            className="hidden h-6 w-px shrink-0 bg-[#C9B9FF]/20 lg:block"
          />

          {/* CENTER: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item.href);
              const hovered = hoveredHref === item.href && !active;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onClick={(e) => handleNavigate(e, item.href)}
                  className={`relative z-10 flex items-center gap-2.5 rounded-full font-display text-sm font-semibold tracking-[0.08em] transition-colors duration-200 ${active
                    ? 'py-0 pl-0 pr-4 text-[#FFAA91]'
                    : hovered
                      ? 'px-4 py-2 text-[#EAE9FF]'
                      : 'px-4 py-2 text-[#A0A8C8] hover:text-[#EAE9FF]'
                    }`}
                >
                  {/* Active Link Capsule */}
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 400, damping: 32 }
                      }
                      className="absolute inset-0 -z-10 rounded-full border border-[#C9B9FF]/35 bg-gradient-to-b from-[#7279F7]/30 to-[#151B3B]/95 shadow-[inset_0_1px_0_rgba(234,233,255,0.16)]"
                    />
                  )}

                  {/* Distinct Hovered Link Capsule (Periwinkle / Powder Blue) */}
                  {hovered && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 460, damping: 34 }
                      }
                      className="absolute inset-0 -z-20 rounded-full border border-[#91C9FF]/30 bg-[#7279F7]/15"
                    />
                  )}

                  <span
                    style={
                      active
                        ? {
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.24'/%3E%3C/svg%3E\"), linear-gradient(135deg, #FFAA91 0%, #FF7E8A 100%)",
                        }
                        : undefined
                    }
                    className={`flex shrink-0 items-center justify-center rounded-full transition-all duration-200 ${active
                      ? 'h-9 w-9 shadow-[inset_0_1px_1px_rgba(234,233,255,0.45)]'
                      : ''
                      }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] transition-colors duration-200 ${active
                        ? 'text-[#090D22]'
                        : hovered
                          ? 'text-[#91C9FF]'
                          : 'text-[#91C9FF]/70'
                        }`}
                      aria-hidden={true}
                    />
                  </span>
                  <span className={active ? 'relative flex h-9 items-center' : 'relative'}>
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-[1px] left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-[#FFAA91]"
                      />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* RIGHT: Unique LET'S TALK CTA (Replaces Contact) */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/contact"
              aria-current={isContactActive ? 'page' : undefined}
              onClick={(e) => handleNavigate(e, '/contact')}
              className={`group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#FFAA91] to-[#FF7E8A] py-1.5 pl-4 pr-1.5 font-display text-xs font-semibold tracking-[0.08em] text-[#090D22] shadow-[inset_0_1px_0_rgba(234,233,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(234,233,255,0.6)] sm:pl-5 sm:pr-2 sm:text-sm ${isContactActive ? 'ring-2 ring-[#EAE9FF]/75 ring-offset-2 ring-offset-[#090D22]' : ''
                }`}
            >
              {/* Subtle Shimmer Sweep on Hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#EAE9FF]/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <span className="relative z-10">LET&apos;S TALK</span>
              <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#090D22]/15 text-[#090D22] transition-all duration-300 group-hover:bg-[#090D22] group-hover:text-[#FFAA91]">
                <ArrowUpRight
                  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Bottom Tab Bar for Small / Tablet Devices */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-x border-t border-[#C9B9FF]/25 bg-[#090D22]/90 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(234,233,255,0.14),0_-12px_32px_rgba(9,13,34,0.55)] lg:hidden"
      >
        <div className="mx-auto flex w-full max-w-lg items-center justify-around gap-1">
          {MOBILE_ALL_LINKS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleNavigate(e, item.href)}
                className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-1.5 font-display text-[10px] font-semibold tracking-[0.06em] transition-colors duration-200 ${active
                  ? 'text-[#FFAA91]'
                  : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                  }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-active-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 400, damping: 32 }
                    }
                    className="absolute inset-0 -z-10 rounded-full border border-[#C9B9FF]/35 bg-gradient-to-b from-[#7279F7]/30 to-[#151B3B]/95 shadow-[inset_0_1px_0_rgba(234,233,255,0.16)]"
                  />
                )}

                <span
                  style={
                    active
                      ? {
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.24'/%3E%3C/svg%3E\"), linear-gradient(135deg, #FFAA91 0%, #FF7E8A 100%)",
                      }
                      : undefined
                  }
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${active
                    ? 'shadow-[inset_0_1px_1px_rgba(234,233,255,0.45)]'
                    : ''
                    }`}
                >
                  <Icon
                    className={`h-4 w-4 transition-colors duration-200 ${active ? 'text-[#090D22]' : 'text-[#91C9FF]/75'
                      }`}
                    aria-hidden="true"
                  />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
