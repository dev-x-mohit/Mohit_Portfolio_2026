'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import AmbientBackground from '@/components/AmbientBackground';
import HeroNavigation from '@/components/hero/HeroNavigation';
import CustomCursor from '@/components/CustomCursor';
import { LETS_BUILD_DATA } from '@/components/lets-build/lets-build.data';
import { analytics, getAttributionSnapshot } from '@/lib/analytics/client';
import {
  BUDGET_RANGES,
  PREFERRED_CONTACT_METHODS,
  PROJECT_TYPES,
  TIMELINES,
} from '@/lib/leads/schema';

const SOCIAL_LINKS = [
  { label: 'GitHub', href: LETS_BUILD_DATA.links.githubUrl },
  { label: 'LinkedIn', href: LETS_BUILD_DATA.links.linkedinUrl },
  { label: 'Twitter / X', href: 'https://x.com/dev_x_mohit' },
  { label: 'Instagram', href: 'https://instagram.com/dev_x_mohit' },
  { label: 'CodePen', href: 'https://codepen.io/mohitlakhara' },
];

export default function ContactPageClient() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionRef, setSubmissionRef] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showOptionalScope, setShowOptionalScope] = useState(false);
  const formStartedRef = useRef(false);
  const idempotencyKeyRef = useRef<string>('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    projectType: 'SaaS / Web App',
    budgetRange: '',
    timeline: '',
    preferredContactMethod: 'Email',
    message: '',
    privacyAcknowledged: true,
    website: '', // honeypot
  });

  // Pre-fill inquiry context from URL query params (?type=, ?budget=, ?project=, ?subject=)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    const budgetParam = params.get('budget');
    const projectParam = params.get('project');
    const subjectParam = params.get('subject');

    if (!typeParam && !budgetParam && !projectParam && !subjectParam) return;

    setFormData((prev) => {
      const matchedType =
        typeParam && PROJECT_TYPES.find((t) => t.toLowerCase() === typeParam.toLowerCase());
      const matchedBudget =
        budgetParam && BUDGET_RANGES.find((b) => b.toLowerCase() === budgetParam.toLowerCase());
      const prefillLines = [
        subjectParam ? `Subject: ${subjectParam}` : null,
        projectParam ? `Regarding project: ${projectParam}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      return {
        ...prev,
        projectType: matchedType || prev.projectType,
        budgetRange: matchedBudget || prev.budgetRange,
        message: prev.message || (prefillLines ? `${prefillLines}\n\n` : ''),
      };
    });

    if (budgetParam) {
      setShowOptionalScope(true);
    }
  }, []);

  const markFormStarted = () => {
    if (!formStartedRef.current) {
      formStartedRef.current = true;
      analytics.track('contact_form_start', {
        path: '/contact',
        formId: 'portfolio-contact',
      });
    }
  };

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(LETS_BUILD_DATA.links.email);
    } catch {
      const el = document.createElement('textarea');
      el.value = LETS_BUILD_DATA.links.email;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;

    setErrorMessage(null);

    if (formData.name.trim().length < 2) {
      setErrorMessage('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (formData.message.trim().length < 10) {
      setErrorMessage('Please share at least 10 characters about your project or inquiry.');
      return;
    }
    if (!formData.privacyAcknowledged) {
      setErrorMessage('Please acknowledge the privacy notice before submitting.');
      return;
    }

    setStatus('loading');
    analytics.track('contact_form_submit', {
      path: '/contact',
      formId: 'portfolio-contact',
      metadata: { projectType: formData.projectType },
    });

    try {
      const attribution = getAttributionSnapshot();
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          organization: formData.organization.trim(),
          projectType: formData.projectType,
          budgetRange: formData.budgetRange,
          timeline: formData.timeline,
          preferredContactMethod: formData.preferredContactMethod,
          message: formData.message.trim(),
          privacyAcknowledged: formData.privacyAcknowledged,
          website: formData.website,
          idempotencyKey:
            idempotencyKeyRef.current ||
            (idempotencyKeyRef.current =
              typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                ? `sub_${crypto.randomUUID()}`
                : `sub_${Date.now()}`),
          attribution: {
            sessionId: attribution.sessionId,
            firstTouchSource: attribution.firstTouchSource,
            firstTouchCampaign: attribution.firstTouchCampaign,
            lastTouchSource: attribution.lastTouchSource,
            lastTouchCampaign: attribution.lastTouchCampaign,
            landingPage: attribution.landingPage,
            sourcePage: '/contact',
          },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        submissionReference?: string;
        error?: string;
      };

      if (response.ok && data.ok) {
        analytics.track('contact_form_success', {
          path: '/contact',
          formId: 'portfolio-contact',
          outcome: 'saved',
        });
        analytics.flush(false);
        setSubmissionRef(data.submissionReference || null);
        setStatus('success');
        setFormData({
          name: '',
          email: '',
          organization: '',
          projectType: 'SaaS / Web App',
          budgetRange: '',
          timeline: '',
          preferredContactMethod: 'Email',
          message: '',
          privacyAcknowledged: true,
          website: '',
        });
        idempotencyKeyRef.current =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? `sub_${crypto.randomUUID()}`
            : `sub_${Date.now()}`;
      } else {
        analytics.track('contact_form_error', {
          path: '/contact',
          formId: 'portfolio-contact',
          outcome: `http_${response.status}`,
        });
        setErrorMessage(data.error || 'Unable to send message right now. Please try again.');
        setStatus('error');
        window.setTimeout(() => setStatus('idle'), 3000);
      }
    } catch {
      analytics.track('contact_form_error', {
        path: '/contact',
        formId: 'portfolio-contact',
        outcome: 'network_error',
      });
      setErrorMessage('Network error while sending. Please check your connection and retry.');
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 3000);
    }
  };

  const inputClasses =
    'w-full bg-transparent border-b border-[var(--line)] py-2.5 lg:py-3.5 outline-none transition-all duration-300 placeholder:text-[var(--muted-blue-gray)]/35 text-base sm:text-lg lg:text-xl font-light text-[var(--soft-mist)] focus:ring-0';

  const selectClasses =
    'w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3.5 py-2.5 text-sm text-[var(--soft-mist)] outline-none transition-colors focus:border-[var(--sunset-peach)]';

  return (
    <main id="main-content" tabIndex={-1} className="relative min-h-screen w-full overflow-hidden bg-transparent text-[var(--soft-mist)] outline-none flex flex-col lg:flex-row selection:bg-[var(--sunset-peach)]/25 selection:text-white">
      <AmbientBackground defaultSection="lets-build" />
      <HeroNavigation />
      <CustomCursor />

      {/* Left Column: 40% Width — Architectural Dark Sidebar */}
      <div className="relative flex w-full flex-col justify-between overflow-hidden border-b border-[var(--line)] bg-[var(--cosmic-navy)]/65 px-5 py-6 backdrop-blur-md sm:p-10 md:p-14 lg:min-h-screen lg:w-[40%] lg:border-r lg:border-b-0 lg:p-20 lg:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099166/portfolio_2026/images/cosmic-marble-bg.jpg')] bg-cover bg-center opacity-[0.42]"
          style={{
            maskImage:
              'radial-gradient(ellipse at 20% 25%, black 0%, transparent 78%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at 20% 25%, black 0%, transparent 78%)',
          }}
        />

        {/* Top: Status & Display Headline */}
        <div className="relative z-10 flex flex-col gap-3.5 lg:gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--line)] bg-[var(--cosmic-navy)]/70 px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--soft-mist)] backdrop-blur-md lg:gap-2.5 lg:px-4 lg:py-2 lg:text-[11px] lg:tracking-[0.2em]"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--sunset-peach)]" />
            Accepting New Projects
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl font-bold leading-[0.95] tracking-tighter text-[var(--soft-mist)] sm:text-5xl md:text-7xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Hello. <br />
            <span className="text-[var(--sunset-peach)]">
              Let&apos;s talk.
            </span>
          </motion.h1>
        </div>

        {/* Bottom: Direct Contact Details & Socials */}
        <div className="relative z-10 mt-6 flex flex-col gap-5 lg:mt-0 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6"
          >
            <div className="group">
              <h2 className="mb-1 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted-blue-gray)] lg:mb-2 lg:text-xs lg:tracking-[0.2em]">
                <Mail className="h-3.5 w-3.5 text-[var(--sunset-peach)]" />
                Email
                {copiedEmail && (
                  <span className="ml-1 text-[10px] text-emerald-400">
                    (Copied ✓)
                  </span>
                )}
              </h2>
              <a
                href={`mailto:${LETS_BUILD_DATA.links.email}`}
                onClick={handleCopyEmail}
                title="Click to copy email"
                className="break-all text-base font-medium text-[var(--soft-mist)] transition-colors group-hover:text-[var(--sunset-peach)] sm:text-lg md:text-2xl"
              >
                {LETS_BUILD_DATA.links.email}
              </a>
            </div>

            <div>
              <h2 className="mb-1 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted-blue-gray)] lg:mb-2 lg:text-xs lg:tracking-[0.2em]">
                <MapPin className="h-3.5 w-3.5 text-[var(--powder-blue)]" />
                Base
              </h2>
              <p className="text-base font-medium text-[var(--soft-mist)] sm:text-lg md:text-2xl">
                Remote / Worldwide
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[var(--line)] pt-4 lg:gap-x-5 lg:gap-y-3 lg:pt-8"
          >
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[36px] items-center gap-1 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted-blue-gray)] transition-colors hover:text-[var(--sunset-peach)] lg:min-h-0 lg:py-0 lg:text-xs"
              >
                {social.label}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right Column: 60% Width — Open Architectural Form Area */}
      <div className="relative z-10 flex w-full items-center justify-center px-5 py-7 pb-28 sm:p-10 sm:pb-28 md:p-16 md:pb-28 lg:min-h-screen lg:w-[60%] lg:p-20 lg:pt-28">
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl"
        >
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl border border-[var(--line)] bg-[var(--cosmic-navy)]/60 p-8 backdrop-blur-md md:p-12"
              >
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#ffa287]/40 bg-[#ffa287]/15 text-[#ffa287]">
                  <Check className="h-7 w-7" />
                </div>
                {submissionRef && (
                  <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--powder-blue)]">
                    Reference · {submissionRef}
                  </p>
                )}
                <h2
                  className="text-3xl font-bold text-white md:text-4xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Inquiry logged.
                </h2>
                <p className="mt-3 max-w-md text-lg font-light leading-relaxed text-[var(--muted-blue-gray)]">
                  Thanks for reaching out — your project brief has been saved and
                  I&apos;ll get back to you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    setSubmissionRef(null);
                  }}
                  className="mt-8 inline-flex items-center justify-center gap-2.5 rounded-full border border-[var(--ink)] bg-[var(--peach)] px-7 py-3.5 text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)] transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-[var(--lavender)] hover:shadow-[4px_4px_0_var(--ink)] active:translate-y-0 active:shadow-none"
                >
                  Send Another Inquiry
                </button>
              </motion.div>
            ) : (
              <motion.div key="form-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="mb-6 text-base font-light leading-relaxed text-[var(--muted-blue-gray)] sm:text-xl md:text-2xl lg:mb-10">
                  Got a vision that needs executing? Share a quick brief below and
                  I&apos;ll reply within 24 hours.
                </p>

                <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:space-y-8">
                  {/* Honeypot field for bot filtering */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                    />
                  </div>

                  {/* 01 / Name & 02 / Email */}
                  <div className="grid gap-8 md:grid-cols-2">
                    <div className="group relative space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-xs font-bold uppercase tracking-widest text-[var(--muted-blue-gray)] transition-colors group-focus-within:text-[var(--sunset-peach)]"
                      >
                        01 / Your Name *
                      </label>
                      <div className="relative">
                        <input
                          id="contact-name"
                          required
                          type="text"
                          placeholder="John Doe"
                          className={inputClasses}
                          value={formData.name}
                          onFocus={markFormStarted}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                        />
                        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[url('https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/watercolor-texture.webp')] bg-cover bg-center transition-all duration-500 ease-out group-focus-within:w-full" />
                      </div>
                    </div>

                    <div className="group relative space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-xs font-bold uppercase tracking-widest text-[var(--muted-blue-gray)] transition-colors group-focus-within:text-[var(--sunset-peach)]"
                      >
                        02 / Email Address *
                      </label>
                      <div className="relative">
                        <input
                          id="contact-email"
                          required
                          type="email"
                          placeholder="john@example.com"
                          className={inputClasses}
                          value={formData.email}
                          onFocus={markFormStarted}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                        />
                        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[url('https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/watercolor-texture.webp')] bg-cover bg-center transition-all duration-500 ease-out group-focus-within:w-full" />
                      </div>
                    </div>
                  </div>

                  {/* 03 / Project Type */}
                  <div className="space-y-3">
                    <span className="block font-mono text-xs font-bold uppercase tracking-widest text-[var(--muted-blue-gray)]">
                      03 / What are we building? *
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PROJECT_TYPES.map((type) => {
                        const active = formData.projectType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              markFormStarted();
                              setFormData({ ...formData, projectType: type });
                            }}
                            className={`min-h-[40px] rounded-full border px-4 py-2 font-mono text-xs transition-all lg:min-h-0 ${active
                                ? 'border-[var(--sunset-peach)] bg-[var(--sunset-peach)]/15 text-[var(--sunset-peach)]'
                                : 'border-[var(--line)] bg-[var(--cosmic-navy)]/50 text-[var(--muted-blue-gray)] hover:border-[var(--lunar-lavender)]/40 hover:text-[var(--soft-mist)]'
                              }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Scope Toggle */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowOptionalScope((v) => !v)}
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--powder-blue)] transition-colors hover:text-[var(--sunset-peach)]"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${showOptionalScope ? 'rotate-180' : ''
                          }`}
                      />
                      {showOptionalScope
                        ? 'Hide optional project scope'
                        : 'Add organization, budget, or timeline (optional)'}
                    </button>

                    {showOptionalScope && (
                      <div className="mt-4 grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--cosmic-navy)]/45 p-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-org"
                            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted-blue-gray)]"
                          >
                            Company / Organization
                          </label>
                          <input
                            id="contact-org"
                            type="text"
                            placeholder="Acme Labs"
                            className={selectClasses}
                            value={formData.organization}
                            onChange={(e) =>
                              setFormData({ ...formData, organization: e.target.value })
                            }
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-budget"
                            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted-blue-gray)]"
                          >
                            Budget Range
                          </label>
                          <select
                            id="contact-budget"
                            className={selectClasses}
                            value={formData.budgetRange}
                            onChange={(e) =>
                              setFormData({ ...formData, budgetRange: e.target.value })
                            }
                          >
                            <option value="">Prefer not to say</option>
                            {BUDGET_RANGES.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-timeline"
                            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted-blue-gray)]"
                          >
                            Target Timeline
                          </label>
                          <select
                            id="contact-timeline"
                            className={selectClasses}
                            value={formData.timeline}
                            onChange={(e) =>
                              setFormData({ ...formData, timeline: e.target.value })
                            }
                          >
                            <option value="">Flexible</option>
                            {TIMELINES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-method"
                            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted-blue-gray)]"
                          >
                            Preferred Contact
                          </label>
                          <select
                            id="contact-method"
                            className={selectClasses}
                            value={formData.preferredContactMethod}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                preferredContactMethod: e.target.value,
                              })
                            }
                          >
                            {PREFERRED_CONTACT_METHODS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 04 / Message */}
                  <div className="group relative space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-xs font-bold uppercase tracking-widest text-[var(--muted-blue-gray)] transition-colors group-focus-within:text-[var(--sunset-peach)]"
                    >
                      04 / Tell me about your project *
                    </label>
                    <div className="relative">
                      <textarea
                        id="contact-message"
                        required
                        rows={3}
                        placeholder="Goals, scope, links, or anything helpful..."
                        className={`${inputClasses} resize-none`}
                        value={formData.message}
                        onFocus={markFormStarted}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                      />
                      <div className="absolute bottom-1 left-0 h-[2px] w-0 bg-[url('https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/watercolor-texture.webp')] bg-cover bg-center transition-all duration-500 ease-out group-focus-within:w-full" />
                    </div>
                  </div>

                  {/* Privacy Notice Acknowledgment */}
                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[var(--muted-blue-gray)]">
                    <input
                      type="checkbox"
                      checked={formData.privacyAcknowledged}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          privacyAcknowledged: e.target.checked,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-[var(--line)] bg-[var(--cosmic-navy)] accent-[var(--sunset-peach)]"
                    />
                    <span>
                      I agree to share these details so Mohit can respond to my inquiry.{' '}
                      <Link
                        href="/privacy"
                        className="text-[var(--powder-blue)] underline underline-offset-4 hover:text-[var(--sunset-peach)]"
                      >
                        Privacy Notice
                      </Link>
                      .
                    </span>
                  </label>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#FF7E8A]/40 bg-[#FF7E8A]/10 px-4 py-3 text-sm text-[#FF7E8A]"
                    >
                      {errorMessage}
                    </div>
                  )}

                  {/* Branded Submit Button */}
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[var(--ink)] bg-[var(--peach)] px-8 py-4 text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)] transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-[var(--lavender)] hover:shadow-[4px_4px_0_var(--ink)] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
                    >
                      {status === 'loading' ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Transmitting...</span>
                        </>
                      ) : status === 'error' ? (
                        <span>Error — Try Again</span>
                      ) : (
                        <>
                          <span>Send Inquiry</span>
                          <Send className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted-blue-gray)]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[var(--powder-blue)]" />
                      Protected &amp; persisted directly
                    </span>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </main>
  );
}
