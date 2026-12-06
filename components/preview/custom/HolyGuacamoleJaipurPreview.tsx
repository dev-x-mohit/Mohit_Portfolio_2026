'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { familjen, lora } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function HolyGuacamoleJaipurPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to order pickup / book a table.`
  )}`;

  const allDishes = profile.categories.flatMap((cat) =>
    cat.items.map((item) => ({ ...item, category: cat.name }))
  );

  return (
    <div
      className={`${familjen.variable} ${lora.variable} min-h-screen bg-[#FFFDF7] pb-20 text-[#1E3A2F] sm:pb-0`}
      style={{ fontFamily: 'var(--font-lora), Georgia, serif' }}
    >
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#1E3A2F]/15 bg-[#FFFDF7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-xl font-bold tracking-tight text-[#1E3A2F]"
              style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#BE185D]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-full border border-[#1E3A2F]/25 px-4 py-2 text-sm font-semibold text-[#1E3A2F] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#BE185D]" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#BE185D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#9D174D]"
              style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
            >
              <MessageCircle className="h-4 w-4" />
              Order direct
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F3F7EC] px-3.5 py-1 text-xs font-semibold text-[#1E3A2F]">
                <Star className="h-3.5 w-3.5 fill-[#65A30D] text-[#65A30D]" />
                {profile.rating} ★ · {profile.reviewCountLabel}
              </div>

              <h1
                className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight text-[#1E3A2F] sm:text-5xl"
                style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
              >
                {profile.heroTitle}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[#3B5247]">
                {profile.heroSubtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1E3A2F] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#BE185D]"
                  style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
                >
                  Order on WhatsApp
                </a>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B5247]">
                  <Clock className="h-3.5 w-3.5 text-[#BE185D]" />
                  {profile.timings}
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#1E3A2F]/15 bg-[#F3F7EC] p-2 lg:col-span-6">
              <img
                src={profile.photos[0]}
                alt={`${businessName} pure-veg Mexican spread`}
                className="h-[280px] w-full rounded-2xl object-cover sm:h-[360px]"
              />
            </div>
          </div>
        </section>

        {/* Horizontal Journey Strip */}
        <section className="border-y border-[#1E3A2F]/15 bg-[#F3F7EC] py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p
                  className="text-xs font-bold text-[#BE185D]"
                  style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
                >
                  Scroll the kitchen journey
                </p>
                <h2
                  className="mt-1 text-2xl font-bold text-[#1E3A2F] sm:text-3xl"
                  style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
                >
                  From Fresh Guac to Loaded Tacos
                </h2>
              </div>
              <span className="hidden text-xs font-semibold text-[#3B5247] sm:inline">
                Swipe horizontally →
              </span>
            </div>

            <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
              {allDishes.map((dish, idx) => (
                <article
                  key={dish.title}
                  className="flex w-[290px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#1E3A2F]/15 bg-white p-5 sm:w-[320px]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#BE185D]">0{idx + 1} · {dish.category}</span>
                      <span className="rounded bg-[#F3F7EC] px-2 py-0.5 text-[#1E3A2F]">
                        {dish.tag}
                      </span>
                    </div>
                    <h3
                      className="mt-3 text-xl font-bold text-[#1E3A2F]"
                      style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
                    >
                      {dish.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3B5247]">{dish.detail}</p>
                  </div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex text-xs font-bold text-[#BE185D] underline"
                    style={{ fontFamily: 'var(--font-familjen), system-ui, sans-serif' }}
                  >
                    Order this direct
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Ambience Gallery */}
        {profile.photos.length > 1 && (
          <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {profile.photos.slice(1, 4).map((src, idx) => (
                <div key={src} className="overflow-hidden rounded-2xl border border-[#1E3A2F]/15 bg-[#F3F7EC] p-1.5">
                  <img
                    src={src}
                    alt={`${businessName} kitchen spread ${idx + 2}`}
                    className="h-[190px] w-full rounded-xl object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Reviews */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {profile.reviews.map((rev) => (
              <blockquote
                key={rev.author}
                className="rounded-2xl border border-[#1E3A2F]/15 bg-white p-5"
              >
                <p className="text-sm leading-relaxed text-[#1E3A2F]">&ldquo;{rev.quote}&rdquo;</p>
                <footer className="mt-3 text-xs font-semibold text-[#BE185D]">
                  {rev.author} · {rev.source}
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Location & Hours */}
          <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#1E3A2F]/15 bg-[#F3F7EC] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold text-[#BE185D]">{location}</p>
              <p className="mt-1 text-sm text-[#1E3A2F]">
                {profile.timings} · {profile.costForTwo}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#1E3A2F]/25 bg-white px-4 text-sm font-semibold text-[#1E3A2F]"
              >
                Directions
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#BE185D] px-5 text-sm font-semibold text-white"
              >
                Order on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1E3A2F]/15 bg-[#1E3A2F] py-8 text-[#F3F7EC]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm font-medium">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#BEF264] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-semibold text-[#BEF264] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#1E3A2F]/15 bg-[#FFFDF7]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#BE185D] text-sm font-bold text-white"
        >
          Order Direct
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-full border border-[#1E3A2F]/25 bg-white px-4 text-sm font-semibold text-[#1E3A2F]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
