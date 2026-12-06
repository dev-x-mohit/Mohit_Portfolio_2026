'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { newsreader, spaceGrotesk } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function TheMagnoliaPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to reserve a table at Garden Theatre, Smriti Van.`
  )}`;

  return (
    <div
      className={`${newsreader.variable} ${spaceGrotesk.variable} min-h-screen bg-[#FAF8F3] pb-20 text-[#1F2E1E] sm:pb-0`}
      style={{ fontFamily: 'var(--font-space), system-ui, sans-serif' }}
    >
      {/* Editorial Masthead */}
      <header className="border-b border-[#1F2E1E]/15 bg-[#FAF8F3]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-2xl font-semibold tracking-tight text-[#1F2E1E]"
              style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#4A6B46]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F2E1E]/25 px-3.5 py-2 text-sm font-medium text-[#1F2E1E] hover:bg-[#EAE5D9] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#A45A3F]" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1F2E1E] px-4 py-2 text-sm font-medium text-[#FAF8F3] transition hover:bg-[#4A6B46]"
            >
              <MessageCircle className="h-4 w-4" />
              Book a table
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Asymmetric Editorial Hero */}
        <section className="grid gap-10 border-b border-[#1F2E1E]/15 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A45A3F]">
              <Star className="h-3.5 w-3.5 fill-[#A45A3F]" />
              {profile.rating} ★ · {profile.reviewCountLabel}
            </p>

            <h1
              className="mt-4 text-4xl font-medium leading-[1.08] tracking-tight text-[#1F2E1E] sm:text-6xl"
              style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
            >
              {profile.heroTitle}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#425241]">
              {profile.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#A45A3F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8A4932]"
              >
                Reserve on WhatsApp
              </a>
              <a
                href="#editorial-menu"
                className="inline-flex min-h-[48px] items-center rounded-lg border border-[#1F2E1E]/25 px-5 py-3 text-sm font-medium text-[#1F2E1E] hover:bg-[#EAE5D9]"
              >
                Read the menu
              </a>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#1F2E1E]/15 bg-white p-2">
              <img
                src={profile.photos[0]}
                alt={`${businessName} sunlit forest-side seating`}
                className="h-[280px] w-full rounded-xl object-cover sm:h-[340px]"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#425241]">
              <span>{profile.timings}</span>
              <span className="font-semibold text-[#1F2E1E]">{profile.costForTwo}</span>
            </div>
          </div>
        </section>

        {/* Pull Quote Strip */}
        {profile.reviews[0] && (
          <section className="border-b border-[#1F2E1E]/15 py-12">
            <blockquote className="mx-auto max-w-3xl text-center">
              <p
                className="text-2xl italic leading-relaxed text-[#1F2E1E] sm:text-3xl"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                &ldquo;{profile.reviews[0].quote}&rdquo;
              </p>
              <footer className="mt-4 text-xs font-semibold text-[#4A6B46]">
                {profile.reviews[0].author} · {profile.reviews[0].source}
              </footer>
            </blockquote>
          </section>
        )}

        {/* Asymmetric Editorial Menu Columns */}
        <section id="editorial-menu" className="py-14">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-[#4A6B46]">Garden Theatre Kitchen</p>
              <h2
                className="mt-2 text-3xl font-medium text-[#1F2E1E]"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                Wood-Fired &amp; Slow-Brewed
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#425241]">
                {profile.tagline}. Built for quiet morning brunches and unhurried dinners beside
                Smriti Van.
              </p>
              <div className="mt-6 overflow-hidden rounded-2xl border border-[#1F2E1E]/15 bg-white p-1.5">
                <img
                  src={profile.photos[1]}
                  alt={`${businessName} signature dish`}
                  className="h-[220px] w-full rounded-xl object-cover"
                />
              </div>
            </div>

            <div className="space-y-10 lg:col-span-8">
              {profile.categories.map((cat) => (
                <div key={cat.name}>
                  <h3
                    className="border-b border-[#1F2E1E]/20 pb-2 text-2xl font-medium text-[#1F2E1E]"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    {cat.name}
                  </h3>
                  <div className="mt-4 divide-y divide-[#1F2E1E]/10">
                    {cat.items.map((item) => (
                      <div key={item.title} className="py-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold text-[#1F2E1E]">{item.title}</span>
                          <span className="text-xs font-medium text-[#A45A3F]">{item.tag}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#425241]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Location & Hours */}
        <section className="flex flex-col justify-between gap-4 border-t border-[#1F2E1E]/15 py-10 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#4A6B46]">Garden Theatre, Smriti Van</p>
            <p className="mt-1 text-base font-semibold text-[#1F2E1E]">{location}</p>
            <p className="mt-1 text-sm text-[#425241]">
              {profile.timings} · {profile.costForTwo}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#1F2E1E]/25 px-4 text-sm font-medium text-[#1F2E1E] hover:bg-[#EAE5D9]"
            >
              Directions
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#A45A3F] px-5 text-sm font-semibold text-white"
            >
              Book a table
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1F2E1E]/15 bg-[#EAE5D9]/60 py-8 text-[#425241]">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm text-[#1F2E1E]">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#A45A3F] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-medium text-[#1F2E1E] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#1F2E1E]/15 bg-[#FAF8F3]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#1F2E1E] text-sm font-semibold text-[#FAF8F3]"
        >
          Book on WhatsApp
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#1F2E1E]/25 bg-white px-4 text-sm font-medium text-[#1F2E1E]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
