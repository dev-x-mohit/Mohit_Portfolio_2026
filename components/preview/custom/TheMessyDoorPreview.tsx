'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { bricolage, instrumentSans } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function TheMessyDoorPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const [filter, setFilter] = useState<'all' | number>('all');

  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to reserve a table from your website preview.`
  )}`;

  const visibleCategories =
    filter === 'all' ? profile.categories : [profile.categories[filter]].filter(Boolean);

  return (
    <div
      className={`${bricolage.variable} ${instrumentSans.variable} min-h-screen bg-[#F4F2ED] pb-20 text-[#1C2A22] sm:pb-0`}
      style={{ fontFamily: 'var(--font-instrument), system-ui, sans-serif' }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1C2A22]/10 bg-[#F4F2ED]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-lg font-bold tracking-tight text-[#1C2A22]"
              style={{ fontFamily: 'var(--font-bricolage), system-ui, sans-serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#4A5D52]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2C4A3E]" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1C2A22]/20 bg-white px-3.5 py-2 text-sm font-semibold text-[#1C2A22] hover:bg-[#E7ECE8] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#2C4A3E]" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2C4A3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1C2A22]"
            >
              <MessageCircle className="h-4 w-4" />
              Book a table
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Bento Mosaic Hero */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Tile 1: Main Typographic Pitch */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#2C4A3E] p-7 text-[#F4F2ED] md:col-span-7 md:p-10">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2ED]/15 px-3 py-1 text-xs font-semibold text-[#F4F2ED]">
                <Star className="h-3.5 w-3.5 fill-[#D97C54] text-[#D97C54]" />
                {profile.rating} ★ · {profile.reviewCountLabel}
              </div>
              <h1
                className="mt-5 text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl"
                style={{ fontFamily: 'var(--font-bricolage), system-ui, sans-serif' }}
              >
                {profile.heroTitle}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E7ECE8]">
                {profile.heroSubtitle}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#D97C54] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C4663E]"
              >
                Reserve on WhatsApp
              </a>
              <a
                href="#mosaic-menu"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-[#F4F2ED]/30 px-5 py-3 text-sm font-semibold text-[#F4F2ED] hover:bg-[#F4F2ED]/10"
              >
                Browse menu
              </a>
            </div>
          </div>

          {/* Tile 2: Tall Feature Photo */}
          <div className="overflow-hidden rounded-3xl bg-white p-2 md:col-span-5">
            <img
              src={profile.photos[0]}
              alt={`${businessName} signature matcha and cafe interior`}
              className="h-[280px] w-full rounded-2xl object-cover md:h-full"
            />
          </div>

          {/* Tile 3: Hours */}
          <div className="rounded-3xl border border-[#1C2A22]/10 bg-white p-6 md:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2C4A3E]">
              <Clock className="h-4 w-4 text-[#D97C54]" />
              Hours &amp; Spend
            </div>
            <p className="mt-2 text-base font-bold text-[#1C2A22]">{profile.timings}</p>
            <p className="mt-1 text-sm text-[#4A5D52]">{profile.costForTwo}</p>
          </div>

          {/* Tile 4 & 5: Secondary Photos */}
          <div className="overflow-hidden rounded-3xl bg-white p-2 md:col-span-4">
            <img
              src={profile.photos[1]}
              alt={`${businessName} handcrafted Italian plate`}
              className="h-[180px] w-full rounded-2xl object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-3xl bg-white p-2 md:col-span-4">
            <img
              src={profile.photos[2]}
              alt={`${businessName} cozy seating`}
              className="h-[180px] w-full rounded-2xl object-cover"
            />
          </div>
        </section>

        {/* Interactive Bento Menu Filter */}
        <section id="mosaic-menu" className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#D97C54]">Curated menu</p>
              <h2
                className="mt-1 text-2xl font-bold tracking-tight text-[#1C2A22] sm:text-4xl"
                style={{ fontFamily: 'var(--font-bricolage), system-ui, sans-serif' }}
              >
                Signature Drinks &amp; Italian Plates
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu filter">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  filter === 'all'
                    ? 'bg-[#2C4A3E] text-white'
                    : 'border border-[#1C2A22]/15 bg-white text-[#1C2A22] hover:bg-[#E7ECE8]'
                }`}
              >
                All
              </button>
              {profile.categories.map((cat, idx) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setFilter(idx)}
                  className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    filter === idx
                      ? 'bg-[#2C4A3E] text-white'
                      : 'border border-[#1C2A22]/15 bg-white text-[#1C2A22] hover:bg-[#E7ECE8]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {visibleCategories.flatMap((cat) =>
              cat.items.map((item, idx) => (
                <article
                  key={`${cat.name}-${item.title}`}
                  className={`flex flex-col justify-between rounded-3xl p-6 ${
                    idx === 0
                      ? 'bg-[#E7ECE8] md:col-span-2'
                      : 'border border-[#1C2A22]/10 bg-white'
                  }`}
                >
                  <div>
                    <span className="inline-block rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#2C4A3E]">
                      {item.tag}
                    </span>
                    <h3
                      className="mt-3 text-xl font-bold text-[#1C2A22]"
                      style={{ fontFamily: 'var(--font-bricolage), system-ui, sans-serif' }}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A5D52]">{item.detail}</p>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-[#D97C54]">{cat.name}</p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Real Guest Reviews */}
        <section className="mt-14 grid gap-4 md:grid-cols-3">
          {profile.reviews.map((rev) => (
            <blockquote
              key={rev.author}
              className="flex flex-col justify-between rounded-3xl border border-[#1C2A22]/10 bg-white p-6"
            >
              <p className="text-sm leading-relaxed text-[#1C2A22]">&ldquo;{rev.quote}&rdquo;</p>
              <footer className="mt-4 border-t border-[#1C2A22]/10 pt-3 text-xs font-semibold text-[#4A5D52]">
                {rev.author} · {rev.source} ({rev.rating}/5)
              </footer>
            </blockquote>
          ))}
        </section>

        {/* Location, Hours & Map */}
        <section className="mt-10 flex flex-col justify-between gap-6 rounded-3xl border border-[#1C2A22]/10 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xs font-semibold text-[#2C4A3E]">Visit {businessName}</p>
            <h2
              className="mt-1 text-2xl font-bold text-[#1C2A22]"
              style={{ fontFamily: 'var(--font-bricolage), system-ui, sans-serif' }}
            >
              {location}
            </h2>
            <p className="mt-1 text-sm text-[#4A5D52]">
              {profile.timings} · {profile.costForTwo}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#1C2A22]/20 px-4 text-sm font-semibold text-[#1C2A22] hover:bg-[#E7ECE8]"
            >
              Directions
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2C4A3E] px-5 text-sm font-semibold text-white hover:bg-[#1C2A22]"
            >
              Book a table
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1C2A22]/10 bg-white py-8 text-[#4A5D52]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm font-medium text-[#1C2A22]">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#2C4A3E] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-semibold text-[#2C4A3E] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#1C2A22]/15 bg-[#F4F2ED]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#2C4A3E] text-sm font-bold text-white"
        >
          Book on WhatsApp
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#1C2A22]/20 bg-white px-4 text-sm font-semibold text-[#1C2A22]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
