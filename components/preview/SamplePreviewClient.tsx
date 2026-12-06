'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  AtSign,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { getNichePreviewConfig } from '@/lib/prospects/previewData';
import { CUSTOM_PREVIEW_PROFILES } from '@/lib/prospects/customPreviewData';

interface SamplePreviewClientProps {
  businessName: string;
  niche: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function SamplePreviewClient({
  businessName,
  niche,
  location,
  phone,
  slug,
}: SamplePreviewClientProps) {
  const cfg = getNichePreviewConfig(niche);
  const custom = CUSTOM_PREVIEW_PROFILES[slug];
  const [activeCat, setActiveCat] = useState(0);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeCategories = custom ? custom.categories : cfg.categories;
  const accentBg = custom ? custom.accentBg : cfg.accentBg;
  const accentText = custom ? custom.accentText : cfg.accentText;
  const accentBorder = custom ? custom.accentBorder : cfg.accentBorder;
  const buttonBg = custom ? custom.buttonBg : cfg.buttonBg;
  const buttonHover = custom ? custom.buttonHover : cfg.buttonHover;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const whatsappTarget = phone ? `https://wa.me/${phone}` : 'https://wa.me/917850056228';
  const whatsappPrefill = `${whatsappTarget}?text=${encodeURIComponent(
    `Hi ${businessName}, I saw your website preview and would like to enquire.`
  )}`;

  return (
    <div className="min-h-screen overflow-x-clip bg-white pb-20 text-base text-slate-900 sm:pb-0">
      {/* Clear Sample Preview Disclaimer Banner */}
      <div className="border-b border-indigo-200 bg-indigo-950 px-4 py-2.5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <p className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong>Sample Concept Preview</strong> prepared for{' '}
              <strong>{businessName}</strong> by Mohit Lakhara (not the official business site).
            </span>
          </p>
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/917850056228?text=${encodeURIComponent(
                `Hi Mohit, I viewed the sample preview for ${businessName} (/preview/${slug}) and want to discuss.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Want this live? Chat on WhatsApp
            </a>
            <Link
              href="/"
              className="hidden text-xs font-medium text-indigo-200 underline hover:text-white sm:inline"
            >
              Portfolio
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold tracking-tight text-slate-900">
              {businessName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              {location}
            </p>
          </div>
          <nav aria-label="Preview navigation" className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
            <a href="#offerings" className="hover:text-slate-950">Offerings</a>
            <a href="#why-direct" className="hover:text-slate-950">Highlights</a>
            <a href="#enquiry" className="hover:text-slate-950">Enquiry</a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {phone && (
              <a
                href={`tel:+${phone}`}
                className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:inline-flex"
              >
                <Phone className="h-4 w-4" />
                Call
              </a>
            )}
            <a
              href="#enquiry"
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors ${cfg.buttonBg} ${cfg.buttonHover}`}
            >
              Book / Enquire
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {custom ? (
        <section className={`bg-gradient-to-br ${custom.heroGradient} px-4 py-12 text-white sm:px-6 sm:py-16`}>
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-3.5 py-1 text-xs font-bold text-amber-200">
                  <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  {custom.rating} ★ · {custom.reviewCountLabel}
                </span>
                {custom.instagramHandle && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                    <AtSign className="h-3.5 w-3.5" />
                    {custom.instagramHandle.replace(/^@/, '')}
                  </span>
                )}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-amber-300/90">
                {custom.tagline}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {custom.heroTitle}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {custom.heroSubtitle}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappPrefill}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Reserve Table on WhatsApp
                </a>
                <a
                  href="#offerings"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Explore Menu &amp; Reviews
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-200 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  {custom.timings}
                </span>
                <span className="flex items-center gap-1.5">
                  <UtensilsCrossed className="h-4 w-4 text-emerald-400" />
                  {custom.costForTwo}
                </span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-black/20 shadow-2xl">
                <img
                  src={custom.photos[0]}
                  alt={`${businessName} ambience in ${location}`}
                  className="h-72 w-full object-cover sm:h-96"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    {location}
                  </p>
                  <p className="text-sm font-bold text-white">{businessName}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className={`bg-gradient-to-br ${cfg.heroBg} px-4 py-14 text-white sm:px-6 sm:py-20`}>
          <div className="mx-auto max-w-6xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              {cfg.badge}
            </span>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {cfg.heroTitle(businessName, location)}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {cfg.heroSubtitle(location)}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={whatsappPrefill}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                {cfg.primaryCta}
              </a>
              <a
                href="#offerings"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                {cfg.secondaryCta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-xs text-slate-300 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-400" />
                Fast Mobile Load (&lt;1s)
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-400" />
                {location}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Direct WhatsApp &amp; Form Flow
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Real Cafe Gallery (Custom Profiles) */}
      {custom && (
        <section className="border-b border-slate-200 bg-slate-50 px-4 py-10 sm:px-6 sm:py-14">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${accentText}`}>
                  <Camera className="h-3.5 w-3.5" />
                  Inside {businessName}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  Real Photos &amp; Atmosphere
                </h2>
              </div>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                Zero stock photos — 100% {businessName}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:gap-4">
              <div className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:col-span-7">
                <img
                  src={custom.photos[0]}
                  alt={`${businessName} featured photo`}
                  loading="lazy"
                  className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-88"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:col-span-5 sm:gap-4">
                {custom.photos.slice(1, 5).map((photo, idx) => (
                  <div
                    key={photo}
                    className={`group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs ${
                      custom.photos.length === 3 && idx === 0 ? 'col-span-2' : ''
                    }`}
                  >
                    <img
                      src={photo}
                      alt={`${businessName} photo ${idx + 2}`}
                      loading="lazy"
                      className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-42"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Offerings / Menu / Services */}
      <section id="offerings" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider ${accentText}`}>
              {custom ? 'Guest Favorites & Menu' : 'What Visitors See First'}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {custom ? `Popular Picks at ${businessName}` : 'Clear Services & Offerings'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categories">
            {activeCategories.map((cat, idx) => (
              <button
                key={cat.name}
                type="button"
                role="tab"
                aria-selected={activeCat === idx}
                onClick={() => setActiveCat(idx)}
                className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeCat === idx
                    ? `${buttonBg} text-white`
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories[activeCat]?.items.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accentBg} ${accentText} ${accentBorder}`}
                >
                  {item.tag}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
              </div>
              <a
                href="#enquiry"
                className={`mt-4 inline-flex items-center gap-1 text-sm font-semibold ${accentText} hover:underline`}
              >
                {custom ? 'Reserve a table' : 'Enquire now'} <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Original Guest Reviews & Social Proof (Custom Profiles) */}
      {custom && (
        <section className="border-y border-slate-200 bg-slate-50 px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${accentText}`}>
                  Original Guest Reviews
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                  Why Jaipur Loves {businessName} ({custom.rating} ★)
                </h2>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
                {custom.reviewCountLabel}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {custom.reviews.map((rev) => (
                <div
                  key={rev.author}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-slate-500">{rev.source}</span>
                    </div>
                    <Quote className="mt-3 h-5 w-5 text-slate-300" />
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">&ldquo;{rev.quote}&rdquo;</p>
                  </div>
                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-bold text-slate-900">
                    — {rev.author}
                  </p>
                </div>
              ))}
            </div>

            {/* Owner Conversion Hook */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-950 p-6 text-white sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Built for {businessName} by Mohit Lakhara (Jaipur)
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-indigo-100">
                  {custom.ownerHook}
                </p>
              </div>
              <a
                href={`https://wa.me/917850056228?text=${encodeURIComponent(
                  `Hi Mohit, I'm from ${businessName} — saw our preview (/preview/${slug}) and want to discuss taking it live.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                Launch This Site
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Why Direct / Highlights */}
      <section id="why-direct" className="border-y border-slate-200 bg-slate-50 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Built for Mobile Customers in {location}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {cfg.highlights.map((h) => (
              <div key={h.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <CheckCircle2 className={`h-5 w-5 ${cfg.accentText}`} />
                <h3 className="mt-3 text-base font-bold text-slate-900">{h.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Enquiry Form */}
      <section id="enquiry" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">{cfg.formTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">
            Sample interactive enquiry flow for {businessName}.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
              <p className="font-bold">Sample Enquiry Ready for WhatsApp</p>
              <p className="mt-1 text-sm">
                In the live build, this sends directly to {businessName}&apos;s WhatsApp &amp; email inbox with one tap.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`${whatsappTarget}?text=${encodeURIComponent(
                    `Hi ${businessName}, enquiry from website preview: ${Object.entries(formValues)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' | ')}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  Open in WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormValues({});
                  }}
                  className="min-h-[44px] rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  Test Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {cfg.formFields.map((f) => (
                <div key={f.key}>
                  <label
                    htmlFor={`field-${f.key}`}
                    className="block text-sm font-medium text-slate-800"
                  >
                    {f.label}
                  </label>
                  <input
                    id={`field-${f.key}`}
                    type="text"
                    required
                    value={formValues[f.key] || ''}
                    onChange={(e) => setFormValues({ ...formValues, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              ))}
              <button
                type="submit"
                className={`min-h-[48px] w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-bold text-white transition-colors ${cfg.buttonBg} ${cfg.buttonHover}`}
              >
                {cfg.primaryCta}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-600">
        <p>
          Sample layout crafted for <strong>{businessName}</strong> ({location}) by{' '}
          <Link href="/" className="font-semibold text-indigo-700 underline">
            Mohit Lakhara
          </Link>{' '}
          · +91 7850056228
        </p>
      </footer>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md sm:hidden">
        {phone && (
          <a
            href={`tel:+${phone}`}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
          >
            <Phone className="h-4 w-4" />
            Call Now
          </a>
        )}
        <a
          href={whatsappPrefill}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-sm font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
