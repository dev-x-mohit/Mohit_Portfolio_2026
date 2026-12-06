'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Coffee, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { fraunces, inter } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function KacobaPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const [photoIdx, setPhotoIdx] = useState(0);

  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to reserve a courtyard table at Narain Niwas Palace.`
  )}`;

  const activePhoto = profile.photos[photoIdx] ?? profile.photos[0];

  return (
    <div
      className={`${fraunces.variable} ${inter.variable} min-h-screen bg-[#F5EFE6] pb-20 text-[#292524] sm:pb-0`}
      style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
    >
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#8C3B2B]/15 bg-[#F5EFE6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-xl font-semibold tracking-tight text-[#134E4A]"
              style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#8C3B2B]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-full border border-[#134E4A]/25 bg-white px-4 py-2 text-sm font-medium text-[#134E4A] sm:inline-flex"
              >
                <Phone className="h-4 w-4" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#134E4A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0F3D3A]"
            >
              <MessageCircle className="h-4 w-4" />
              Book courtyard
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Sticky Story Split */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Sticky Left Visual */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#8C3B2B]/20 bg-white p-2.5">
              <img
                src={activePhoto}
                alt={`${businessName} at Narain Niwas Palace`}
                className="h-[320px] w-full rounded-2xl object-cover sm:h-[420px]"
              />
            </div>

            <div className="mt-3 flex gap-2">
              {profile.photos.slice(0, 3).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`min-h-[40px] flex-1 rounded-xl border text-xs font-semibold transition ${
                    photoIdx === idx
                      ? 'border-[#134E4A] bg-[#134E4A] text-white'
                      : 'border-[#8C3B2B]/20 bg-white text-[#292524] hover:bg-[#EAE1D3]'
                  }`}
                >
                  {idx === 0 ? 'Courtyard' : idx === 1 ? 'Specialty Brew' : 'Plates'}
                </button>
              ))}
            </div>
          </div>

          {/* Scrolling Right Story Chapters */}
          <div className="space-y-12 lg:col-span-7">
            <div className="border-b border-[#8C3B2B]/15 pb-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#134E4A]/10 px-3 py-1 text-xs font-semibold text-[#134E4A]">
                <Star className="h-3.5 w-3.5 fill-[#8C3B2B] text-[#8C3B2B]" />
                {profile.rating} ★ · {profile.reviewCountLabel}
              </div>

              <h1
                className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-[#292524] sm:text-5xl"
                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
              >
                {profile.heroTitle}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[#57534E]">
                {profile.heroSubtitle}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#8C3B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#702D20]"
                >
                  Reserve on WhatsApp
                </a>
                <span className="inline-flex min-h-[48px] items-center rounded-full border border-[#8C3B2B]/25 bg-white px-4 text-xs font-semibold text-[#292524]">
                  {profile.timings}
                </span>
              </div>
            </div>

            {profile.categories.map((cat) => (
              <div key={cat.name} className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8C3B2B]">
                  <Coffee className="h-4 w-4" />
                  {cat.name}
                </div>
                <div className="space-y-3">
                  {cat.items.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#8C3B2B]/15 bg-white p-5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h2
                          className="text-xl font-semibold text-[#134E4A]"
                          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
                        >
                          {item.title}
                        </h2>
                        <span className="shrink-0 text-xs font-semibold text-[#8C3B2B]">
                          {item.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="space-y-4 border-t border-[#8C3B2B]/15 pt-8">
              <h2
                className="text-2xl font-semibold text-[#292524]"
                style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
              >
                Notes from Narain Niwas guests
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {profile.reviews.map((rev) => (
                  <blockquote
                    key={rev.author}
                    className="rounded-2xl border border-[#8C3B2B]/15 bg-white p-5"
                  >
                    <p className="text-sm leading-relaxed text-[#292524]">&ldquo;{rev.quote}&rdquo;</p>
                    <footer className="mt-3 text-xs font-semibold text-[#134E4A]">
                      {rev.author} · {rev.source}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>

            {/* Location & Hours */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#8C3B2B]/15 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-[#8C3B2B]">{location}</p>
                <p className="mt-1 text-sm text-[#57534E]">
                  {profile.timings} · {profile.costForTwo}
                </p>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#134E4A]/25 px-4 text-sm font-semibold text-[#134E4A] hover:bg-[#F5EFE6]"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#8C3B2B]/15 bg-white py-8 text-[#57534E]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm font-medium text-[#292524]">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#134E4A] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-semibold text-[#134E4A] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#8C3B2B]/15 bg-[#F5EFE6]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#134E4A] text-sm font-semibold text-white"
        >
          Book Courtyard
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-full border border-[#134E4A]/25 bg-white px-4 text-sm font-semibold text-[#134E4A]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
