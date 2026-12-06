'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, MessageCircle, Phone, Sparkles, Star } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { cormorant, outfit } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

const VIBE_SPOTS = {
  rooftop: {
    label: 'Open Rooftop',
    note: 'Fairy lights, breezy Malviya Nagar evenings, and group tables for late-night catch-ups.',
  },
  indoor: {
    label: 'Indoor Lounge',
    note: 'Air-conditioned comfort for daytime coffee dates, waffles, and unhurried work sessions.',
  },
};

export default function CafeLazyMojoPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const [spot, setSpot] = useState<'rooftop' | 'indoor'>('rooftop');

  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to book a ${VIBE_SPOTS[spot].label} table.`
  )}`;

  return (
    <div
      className={`${cormorant.variable} ${outfit.variable} min-h-screen bg-[#0F172A] pb-20 text-[#F8FAFC] sm:pb-0`}
      style={{ fontFamily: 'var(--font-outfit), system-ui, sans-serif' }}
    >
      {/* Twinkling Fairy-Light String */}
      <div className="border-b border-white/10 bg-[#0F172A]" aria-hidden="true">
        <svg viewBox="0 0 1200 32" className="h-7 w-full" preserveAspectRatio="none">
          <path
            d="M0 4 Q 150 26, 300 6 T 600 6 T 900 6 T 1200 4"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
          />
          {[80, 220, 380, 520, 680, 820, 980, 1120].map((cx, idx) => (
            <circle
              key={cx}
              cx={cx}
              cy={idx % 2 === 0 ? 15 : 10}
              r="3.5"
              fill={idx % 3 === 0 ? '#FBBF24' : '#FDE68A'}
              opacity={idx % 2 === 0 ? 0.95 : 0.65}
            />
          ))}
        </svg>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0F172A]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-2xl font-bold tracking-tight text-[#F8FAFC]"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#94A3B8]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:border-[#FBBF24] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#FBBF24]" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FBBF24] px-5 py-2 text-sm font-bold text-[#0F172A] transition hover:bg-[#FDE68A]"
            >
              <MessageCircle className="h-4 w-4" />
              Reserve rooftop
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        {/* Giant Type Hero */}
        <section className="border-b border-white/10 pb-14">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#FBBF24]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E293B] px-3 py-1">
              <Star className="h-3.5 w-3.5 fill-[#FBBF24]" />
              {profile.rating} ★ · {profile.reviewCountLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
              <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
              {profile.timings}
            </span>
          </div>

          <h1
            className="mt-6 text-5xl font-bold leading-[0.95] tracking-tight text-[#F8FAFC] sm:text-7xl lg:text-8xl"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {businessName}
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#CBD5E1]">
            {profile.heroTitle}. {profile.heroSubtitle}
          </p>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              {/* Rooftop vs Indoor Toggle */}
              <div className="rounded-2xl border border-white/10 bg-[#1E293B] p-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Pick your seating mood
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(['rooftop', 'indoor'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSpot(key)}
                      aria-pressed={spot === key}
                      className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold transition ${
                        spot === key
                          ? 'bg-[#FBBF24] text-[#0F172A]'
                          : 'bg-[#0F172A] text-[#CBD5E1] hover:text-white'
                      }`}
                    >
                      {VIBE_SPOTS[key].label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                  {VIBE_SPOTS[spot].note}
                </p>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-3 text-base font-bold text-[#0F172A] transition hover:bg-[#FDE68A]"
              >
                <MessageCircle className="h-4 w-4" />
                Book {VIBE_SPOTS[spot].label} on WhatsApp
              </a>
            </div>

            {/* Single Contained Photo */}
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#1E293B] p-2 lg:col-span-7">
              <img
                src={profile.photos[0]}
                alt={`${businessName} evening rooftop and cafe vibe`}
                className="h-[300px] w-full rounded-2xl object-cover sm:h-[380px]"
              />
            </div>
          </div>
        </section>

        {/* Menu Chapters */}
        <section className="mt-14 grid gap-8 md:grid-cols-2">
          {profile.categories.map((cat) => (
            <div key={cat.name} className="rounded-3xl border border-white/10 bg-[#1E293B] p-6 sm:p-8">
              <h2
                className="text-3xl font-bold text-[#FBBF24]"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {cat.name}
              </h2>
              <div className="mt-5 divide-y divide-white/10">
                {cat.items.map((item) => (
                  <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-[#F8FAFC]">{item.title}</h3>
                      <span className="shrink-0 text-xs font-medium text-[#F472B6]">{item.tag}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#94A3B8]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Ambience Gallery */}
        {profile.photos.length > 1 && (
          <section className="mt-14 grid gap-4 sm:grid-cols-3">
            {profile.photos.slice(1, 4).map((src, idx) => (
              <div key={src} className="overflow-hidden rounded-2xl border border-white/10 bg-[#1E293B] p-1.5">
                <img
                  src={src}
                  alt={`${businessName} ambience view ${idx + 2}`}
                  className="h-[200px] w-full rounded-xl object-cover"
                />
              </div>
            ))}
          </section>
        )}

        {/* Reviews */}
        <section className="mt-14 grid gap-4 md:grid-cols-3">
          {profile.reviews.map((rev) => (
            <blockquote
              key={rev.author}
              className="rounded-2xl border border-white/10 bg-[#1E293B]/60 p-5"
            >
              <p className="text-sm leading-relaxed text-[#E2E8F0]">&ldquo;{rev.quote}&rdquo;</p>
              <footer className="mt-3 text-xs font-medium text-[#FBBF24]">
                {rev.author} · {rev.source}
              </footer>
            </blockquote>
          ))}
        </section>

        {/* Location & Hours */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#1E293B] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#FBBF24]">{location}</p>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              {profile.timings} · {profile.costForTwo}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-white/20 px-4 text-sm font-medium text-[#F8FAFC] hover:border-[#FBBF24]"
            >
              Directions
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#FBBF24] px-5 text-sm font-bold text-[#0F172A]"
            >
              Reserve rooftop
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#0B1120] py-8 text-[#94A3B8]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm text-[#F8FAFC]">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#FBBF24] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-medium text-[#FBBF24] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-white/15 bg-[#0F172A]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#FBBF24] text-sm font-bold text-[#0F172A]"
        >
          Reserve Rooftop
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-[#F8FAFC]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
