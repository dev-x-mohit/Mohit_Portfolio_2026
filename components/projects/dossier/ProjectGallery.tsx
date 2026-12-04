'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { getScreenshotCaption, getScreenshotShortLabel } from '@/lib/projects';

interface ProjectGalleryProps {
  screenshots: string[];
  projectTitle: string;
  accentColor?: string;
}

export default function ProjectGallery({
  screenshots,
  projectTitle,
}: ProjectGalleryProps) {
  const reducedMotion = useReducedMotionSafe();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const openLightbox = (idx: number, buttonEl: HTMLButtonElement) => {
    triggerRef.current = buttonEl;
    setLightboxIndex(idx);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + screenshots.length) % screenshots.length;
    });
  }, [screenshots.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % screenshots.length;
    });
  }, [screenshots.length]);

  const isOpen = lightboxIndex !== null;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeLightbox, showPrev, showNext]);

  if (screenshots.length <= 1) {
    return null;
  }

  const safeSelectedIndex = selectedIndex < screenshots.length ? selectedIndex : 0;
  const activePreviewShot = screenshots[safeSelectedIndex];
  const isPreviewMobile =
    activePreviewShot?.toLowerCase().includes('mobile') ||
    activePreviewShot?.toLowerCase().includes('-app.');

  const lightboxShot = lightboxIndex !== null ? screenshots[lightboxIndex] : null;
  const isLightboxMobile =
    lightboxShot?.toLowerCase().includes('mobile') ||
    lightboxShot?.toLowerCase().includes('-app.');

  return (
    <section aria-label="Interface gallery" className="pt-2">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Active Surface Preview */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#C9B9FF]/16 bg-[#0F152B]/85 p-3 sm:p-4">
            <div
              className={`relative w-full overflow-hidden rounded-xl bg-[#070B19] ${
                isPreviewMobile ? 'aspect-[16/10] flex items-center justify-center' : 'aspect-[16/10]'
              }`}
            >
              <Image
                src={activePreviewShot}
                alt={getScreenshotCaption(activePreviewShot, projectTitle)}
                fill
                unoptimized={activePreviewShot.startsWith('https://opengraph.githubassets.com')}
                sizes="(max-width: 1024px) 100vw, 760px"
                className={isPreviewMobile ? 'object-contain p-3' : 'object-cover object-top'}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <span className="truncate text-xs text-[#A0A8C8] sm:text-sm">
                {getScreenshotShortLabel(activePreviewShot)} —{' '}
                {getScreenshotCaption(activePreviewShot, projectTitle)}
              </span>
              <button
                type="button"
                onClick={(e) => openLightbox(safeSelectedIndex, e.currentTarget)}
                className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-[#FFAA91] transition-opacity hover:opacity-80"
              >
                <span>Expand</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Surface Selector Cards (Horizontal on mobile, Vertical stack on desktop) */}
        <div className="lg:col-span-5">
          <div className="flex gap-3 overflow-x-auto pb-2 lg:max-h-[460px] lg:flex-col lg:gap-2.5 lg:overflow-y-auto lg:pb-0 lg:pr-1 [scrollbar-width:thin]">
            {screenshots.map((shot, idx) => {
              const isSelected = idx === safeSelectedIndex;
              const shortLabel = getScreenshotShortLabel(shot);
              const caption = getScreenshotCaption(shot, projectTitle);
              return (
                <button
                  key={`${shot}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`group flex w-56 shrink-0 items-center gap-3 rounded-xl border p-2.5 text-left transition-colors lg:w-full ${
                    isSelected
                      ? 'border-[#FFAA91]/60 bg-[#141B35]'
                      : 'border-[#C9B9FF]/14 bg-[#10162B]/70 hover:border-[#C9B9FF]/30'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-lg bg-[#070B19]">
                    <Image
                      src={shot}
                      alt=""
                      fill
                      unoptimized={shot.startsWith('https://opengraph.githubassets.com')}
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                        isSelected ? 'text-[#FFAA91]' : 'text-[#A0A8C8]'
                      }`}
                    >
                      {shortLabel}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium text-[#EAE9FF]">
                      {caption}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {isOpen && lightboxShot && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} screenshot viewer`}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#020617]/95 p-4 backdrop-blur-md sm:p-8"
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 48) {
              if (delta > 0) showPrev();
              else showNext();
            }
          }}
        >
          <div
            className="flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#C9B9FF]">
              {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
              {String(screenshots.length).padStart(2, '0')} —{' '}
              {getScreenshotCaption(lightboxShot, projectTitle)}
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close screenshot viewer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#090D22]/90 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`relative h-full max-h-[75vh] w-full overflow-hidden rounded-2xl border border-[#C9B9FF]/20 bg-[#090D22] ${
                isLightboxMobile ? 'max-w-sm' : 'max-w-5xl'
              } ${reducedMotion ? '' : 'transition-opacity duration-200'}`}
            >
              <Image
                src={lightboxShot}
                alt={getScreenshotCaption(lightboxShot, projectTitle)}
                fill
                unoptimized={lightboxShot.startsWith('https://opengraph.githubassets.com')}
                sizes="100vw"
                className="object-contain p-2 sm:p-4"
              />
            </div>

            {screenshots.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous screenshot"
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#090D22]/85 text-[#EAE9FF] backdrop-blur-md transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next screenshot"
                  className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#C9B9FF]/25 bg-[#090D22]/85 text-[#EAE9FF] backdrop-blur-md transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] sm:right-4"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <div
            className="flex justify-center gap-2 overflow-x-auto py-1"
            onClick={(e) => e.stopPropagation()}
          >
            {screenshots.map((shot, idx) => (
              <button
                key={`${shot}-thumb-${idx}`}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View screenshot ${idx + 1}`}
                className={`relative h-11 w-16 shrink-0 overflow-hidden rounded-md border transition-all ${
                  idx === lightboxIndex
                    ? 'border-[#FFAA91] opacity-100'
                    : 'border-[#C9B9FF]/20 opacity-50 hover:opacity-85'
                }`}
              >
                <Image
                  src={shot}
                  alt=""
                  fill
                  unoptimized={shot.startsWith('https://opengraph.githubassets.com')}
                  sizes="64px"
                  className="object-cover object-top"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
