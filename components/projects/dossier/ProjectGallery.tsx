'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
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
  accentColor = '#FFAA91',
}: ProjectGalleryProps) {
  const reducedMotion = useReducedMotionSafe();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const openLightbox = (shotPath: string, buttonEl: HTMLButtonElement) => {
    triggerRef.current = buttonEl;
    const idx = screenshots.indexOf(shotPath);
    setLightboxIndex(idx >= 0 ? idx : 0);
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

  if (screenshots.length <= 1) {
    return null;
  }

  const galleryShots = screenshots.slice(1);
  const primaryShot = galleryShots[0];
  const supportingShots = galleryShots.slice(1);

  return (
    <GalleryBody
      screenshots={screenshots}
      primaryShot={primaryShot}
      supportingShots={supportingShots}
      projectTitle={projectTitle}
      accentColor={accentColor}
      lightboxIndex={lightboxIndex}
      reducedMotion={reducedMotion}
      closeButtonRef={closeButtonRef}
      onOpen={openLightbox}
      onClose={closeLightbox}
      onPrev={showPrev}
      onNext={showNext}
      onSelect={setLightboxIndex}
    />
  );
}

function GalleryBody({
  screenshots,
  primaryShot,
  supportingShots,
  projectTitle,
  accentColor,
  lightboxIndex,
  reducedMotion,
  closeButtonRef,
  onOpen,
  onClose,
  onPrev,
  onNext,
  onSelect,
}: {
  screenshots: string[];
  primaryShot: string;
  supportingShots: string[];
  projectTitle: string;
  accentColor: string;
  lightboxIndex: number | null;
  reducedMotion: boolean;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
  onOpen: (shotPath: string, buttonEl: HTMLButtonElement) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}) {
  const touchStartXRef = useRef<number | null>(null);
  const isOpen = lightboxIndex !== null;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, onPrev, onNext, closeButtonRef]);

  const activeShot = lightboxIndex !== null ? screenshots[lightboxIndex] : null;
  const isActiveMobile =
    activeShot?.toLowerCase().includes('mobile') ||
    activeShot?.toLowerCase().includes('-app.');

  return (
    <section aria-labelledby="gallery-heading" className="border-t border-[#C9B9FF]/16 pt-14 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
            02 / INTERFACE GALLERY
          </span>
          <h2
            id="gallery-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
          >
            Product surfaces in detail
          </h2>
        </div>
        <span className="font-mono text-xs text-[#A0A8C8]">
          Click any view to inspect ({screenshots.length} total)
        </span>
      </div>

      {/* Primary Gallery View */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={supportingShots.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <button
            type="button"
            onClick={(e) => onOpen(primaryShot, e.currentTarget)}
            aria-label={`Inspect ${getScreenshotCaption(primaryShot, projectTitle)}`}
            className="group relative block w-full overflow-hidden rounded-xl border border-[#C9B9FF]/18 bg-[#090D22]/85 p-2 text-left transition-colors hover:border-[#FFAA91]/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFAA91]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#020617]">
              <Image
                src={primaryShot}
                alt={getScreenshotCaption(primaryShot, projectTitle)}
                fill
                sizes="(max-width: 1023px) 100vw, 64vw"
                className={`object-cover object-top ${
                  reducedMotion ? '' : 'transition-transform duration-500 group-hover:scale-[1.02]'
                }`}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between px-1.5 py-1">
              <span className="font-mono text-xs text-[#EAE9FF]/90">
                {getScreenshotCaption(primaryShot, projectTitle)}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFAA91]">
                <Maximize2 className="h-3 w-3" />
                <span>Expand</span>
              </span>
            </div>
          </button>
        </div>

        {/* Supporting Thumbnails */}
        {supportingShots.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {supportingShots.map((shot) => {
              const isMob =
                shot.toLowerCase().includes('mobile') ||
                shot.toLowerCase().includes('-app.');
              return (
                <button
                  key={shot}
                  type="button"
                  onClick={(e) => onOpen(shot, e.currentTarget)}
                  aria-label={`Inspect ${getScreenshotCaption(shot, projectTitle)}`}
                  className="group flex items-center gap-4 overflow-hidden rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/80 p-2.5 text-left transition-colors hover:border-[#91C9FF]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
                >
                  <div
                    className={`relative shrink-0 overflow-hidden rounded-md border border-[#C9B9FF]/14 bg-[#020617] ${
                      isMob ? 'aspect-[9/14] w-14' : 'aspect-[16/10] w-28'
                    }`}
                  >
                    <Image
                      src={shot}
                      alt={getScreenshotCaption(shot, projectTitle)}
                      fill
                      sizes="140px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#91C9FF]">
                      {getScreenshotShortLabel(shot)}
                    </div>
                    <div className="mt-1 truncate text-sm font-medium text-[#EAE9FF] group-hover:text-[#FFAA91]">
                      {getScreenshotCaption(shot, projectTitle)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Accessible Lightbox Modal */}
      {isOpen && activeShot && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} screenshot lightbox`}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#090D22]/95 p-4 backdrop-blur-md sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartXRef.current;
            const end = e.changedTouches[0]?.clientX ?? null;
            touchStartXRef.current = null;
            if (start === null || end === null) return;
            const delta = end - start;
            if (Math.abs(delta) > 48) {
              if (delta > 0) onPrev();
              else onNext();
            }
          }}
        >
          {/* Top Bar */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#A0A8C8]">
              <span className="text-[#FFAA91]">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(screenshots.length).padStart(2, '0')}
              </span>
              <span className="mx-2 text-[#C9B9FF]/35">—</span>
              <span className="text-[#EAE9FF]">
                {getScreenshotCaption(activeShot, projectTitle)}
              </span>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9B9FF]/30 bg-[#151B3B] text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center Image Stage */}
          <div className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center">
            {screenshots.length > 1 && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous screenshot"
                className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/30 bg-[#151B3B]/90 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:left-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              className={`relative overflow-hidden rounded-xl border bg-[#090D22] shadow-2xl ${
                isActiveMobile
                  ? 'aspect-[9/16] h-[72vh] max-h-[760px] w-auto'
                  : 'aspect-[16/10] w-full max-w-4xl'
              }`}
              style={{ borderColor: `${accentColor}44` }}
            >
              <Image
                src={activeShot}
                alt={getScreenshotCaption(activeShot, projectTitle)}
                fill
                sizes="90vw"
                className="object-contain bg-[#020617]"
              />
            </div>

            {screenshots.length > 1 && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next screenshot"
                className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9B9FF]/30 bg-[#151B3B]/90 text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:right-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Strip */}
          {screenshots.length > 1 && (
            <div className="mx-auto flex max-w-full items-center gap-2 overflow-x-auto pb-1">
              {screenshots.map((shot, i) => {
                const active = i === lightboxIndex;
                return (
                  <button
                    key={shot}
                    type="button"
                    onClick={() => onSelect(i)}
                    aria-label={`View screenshot ${i + 1}: ${getScreenshotShortLabel(shot)}`}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] ${
                      active
                        ? 'border-[#FFAA91] bg-[#FFAA91] font-semibold text-[#090D22]'
                        : 'border-[#C9B9FF]/25 bg-[#151B3B] text-[#A0A8C8] hover:text-[#EAE9FF]'
                    }`}
                  >
                    {getScreenshotShortLabel(shot)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
