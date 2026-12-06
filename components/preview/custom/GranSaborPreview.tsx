'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, MessageCircle, Phone, Star, Utensils } from 'lucide-react';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';
import { dmSerif, plusJakarta } from '@/lib/prospects/previewFonts';

interface Props {
  businessName: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function GranSaborPreview({ businessName, location, phone, slug }: Props) {
  const profile = CUSTOM_PREVIEW_PROFILES[slug];
  const [activeCat, setActiveCat] = useState(0);
  const [partySize, setPartySize] = useState('4 Guests');

  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappHref = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I'd like to book a table for ${partySize} on Gandhi Path.`
  )}`;

  const currentCategory = profile.categories[activeCat] ?? profile.categories[0];

  return (
    <div
      className={`${dmSerif.variable} ${plusJakarta.variable} min-h-screen bg-[#F7F5EE] pb-20 text-[#2D3319] sm:pb-0`}
      style={{ fontFamily: 'var(--font-jakarta), system-ui, sans-serif' }}
    >
      {/* Header */}
      <header className="border-b-2 border-[#2D3319] bg-[#F7F5EE]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p
              className="truncate text-2xl tracking-tight text-[#2D3319]"
              style={{ fontFamily: 'var(--font-dm-serif), Georgia, serif' }}
            >
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs font-medium text-[#6B7B3A]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C85A17]" />
              {location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2D3319]/25 bg-white px-3.5 py-2 text-sm font-semibold text-[#2D3319] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#C85A17]" />
                Call
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#C85A17] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#A64810]"
            >
              <MessageCircle className="h-4 w-4" />
              Book a table
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Menu Board Header Card */}
        <section className="rounded-2xl border-2 border-[#2D3319] bg-[#2D3319] p-6 text-[#F7F5EE] sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 rounded bg-[#C85A17] px-2.5 py-1 text-white">
                  <Star className="h-3.5 w-3.5 fill-white" />
                  {profile.rating} ★ · {profile.reviewCountLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-[#D8DFB8]">
                  <Clock className="h-3.5 w-3.5" />
                  {profile.timings}
                </span>
              </div>

              <h1
                className="mt-4 text-3xl leading-[1.08] tracking-tight sm:text-5xl"
                style={{ fontFamily: 'var(--font-dm-serif), Georgia, serif' }}
              >
                {profile.heroTitle}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#D8DFB8] sm:text-base">
                {profile.heroSubtitle}
              </p>

              {/* Quick Party Size + WhatsApp Reserve */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <select
                  aria-label="Select party size"
                  value={partySize}
                  onChange={(e) => setPartySize(e.target.value)}
                  className="min-h-[48px] rounded-lg border border-[#F7F5EE]/25 bg-[#1F2411] px-3.5 text-sm font-semibold text-[#F7F5EE] focus:border-[#C85A17] focus:outline-none"
                >
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                  <option>Family Table (8+)</option>
                </select>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#C85A17] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E06D26]"
                >
                  Reserve {partySize} on WhatsApp
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#F7F5EE]/20 lg:col-span-5">
              <img
                src={profile.photos[0]}
                alt={`${businessName} signature pasta and bistro table`}
                className="h-[260px] w-full object-cover sm:h-[300px]"
              />
            </div>
          </div>
        </section>

        {/* Physical Menu Board */}
        <section className="mt-10 rounded-2xl border-2 border-[#2D3319] bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#2D3319] pb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85A17]">
                <Utensils className="h-3.5 w-3.5" />
                Gandhi Path Bistro Menu · {profile.costForTwo}
              </p>
              <h2
                className="mt-1 text-3xl text-[#2D3319]"
                style={{ fontFamily: 'var(--font-dm-serif), Georgia, serif' }}
              >
                Today&apos;s Kitchen Board
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bistro menu sections">
              {profile.categories.map((cat, idx) => (
                <button
                  key={cat.name}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === idx}
                  onClick={() => setActiveCat(idx)}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-sm font-bold transition ${
                    activeCat === idx
                      ? 'bg-[#2D3319] text-[#F7F5EE]'
                      : 'border border-[#2D3319]/20 bg-[#F7F5EE] text-[#2D3319] hover:bg-[#E8E4D3]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 divide-y divide-dotted divide-[#2D3319]/25">
            {currentCategory.items.map((item) => (
              <div key={item.title} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-baseline">
                <div>
                  <h3 className="text-lg font-bold text-[#2D3319]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#555E3D]">{item.detail}</p>
                </div>
                <span className="shrink-0 self-start rounded bg-[#F7F5EE] px-2.5 py-1 text-xs font-bold text-[#C85A17]">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Ambience Gallery */}
        {profile.photos.length > 1 && (
          <section className="mt-10 grid gap-4 sm:grid-cols-3">
            {profile.photos.slice(1, 4).map((src, idx) => (
              <div key={src} className="overflow-hidden rounded-xl border-2 border-[#2D3319] bg-white p-1.5">
                <img
                  src={src}
                  alt={`${businessName} dining and plates ${idx + 2}`}
                  className="h-[190px] w-full rounded-lg object-cover"
                />
              </div>
            ))}
          </section>
        )}

        {/* Diner Notes */}
        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {profile.reviews.map((rev) => (
            <blockquote
              key={rev.author}
              className="rounded-xl border border-[#2D3319]/20 bg-white p-5"
            >
              <p className="text-sm leading-relaxed text-[#2D3319]">&ldquo;{rev.quote}&rdquo;</p>
              <footer className="mt-3 text-xs font-bold text-[#6B7B3A]">
                {rev.author} · {rev.source}
              </footer>
            </blockquote>
          ))}
        </section>

        {/* Location & Hours */}
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-xl border-2 border-[#2D3319] bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold text-[#C85A17]">{location}</p>
            <p className="mt-1 text-sm text-[#2D3319]">
              {profile.timings} · {profile.costForTwo}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#2D3319]/25 px-4 text-sm font-bold text-[#2D3319]"
            >
              Directions
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#C85A17] px-5 text-sm font-bold text-white"
            >
              Book a table
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[#2D3319] bg-[#2D3319] py-8 text-[#D8DFB8]">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm font-medium text-white">
            Concept preview by{' '}
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the preview for ${businessName} (/preview/${slug}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#F7B267] underline"
            >
              Mohit
            </a>
            . Made for {businessName}. Not live.
          </p>
          <Link href="/" className="text-xs font-semibold text-[#F7B267] underline">
            Back to Portfolio
          </Link>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t-2 border-[#2D3319] bg-[#F7F5EE]/95 p-3 backdrop-blur-md sm:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#C85A17] text-sm font-bold text-white"
        >
          Book on WhatsApp
        </a>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(`${businessName} ${location}`)}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#2D3319]/25 bg-white px-4 text-sm font-bold text-[#2D3319]"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
