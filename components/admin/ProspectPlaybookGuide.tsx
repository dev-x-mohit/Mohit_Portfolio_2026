'use client';

import React from 'react';
import { BookOpen, CheckCircle2, Mail, Bell, ShieldCheck, Search, PhoneCall } from 'lucide-react';

export default function ProspectPlaybookGuide() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-indigo-950">
              Freelance Client Acquisition SOP &amp; Admin Playbook
            </h2>
            <p className="mt-1 text-sm text-indigo-900/80">
              Your step-by-step operating manual for qualifying leads, sending approved cold emails,
              running follow-up reminders, and closing paid ₹10,000–₹25,000+ projects.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Step 1 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Search className="h-4 w-4 text-indigo-600" />
            1. Daily 5-Minute Morning Routine
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              Open <strong>Reminders &amp; Email Queue</strong> tab to see <strong>Follow-Ups Due Today</strong> and{' '}
              <strong>Ready for Approval</strong> leads.
            </li>
            <li>
              Click <strong>Process Due Follow-Ups</strong> (or let your daily cron hit{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5">/api/admin/prospects/reminders</code>) to send
              scheduled Day-4 follow-ups for leads that haven&apos;t replied yet.
            </li>
            <li>
              Send <strong>3–5 high-quality personalized messages</strong> per day rather than mass-blasting.
            </li>
          </ol>
        </div>

        {/* Step 2 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            2. Reviewing &amp; Approving a Lead
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              Click any row in <strong>Pipeline</strong> to open the detail drawer and check{' '}
              <strong>Verified Audit Evidence</strong> (load time, broken images, missing WhatsApp/forms).
            </li>
            <li>
              If the contact email or decision-maker is marked <code className="rounded bg-slate-100 px-1">UNKNOWN</code>,
              visit their <code className="rounded bg-slate-100 px-1">/contact</code> page, update{' '}
              <strong>Decision-Maker</strong> &amp; <strong>Public Contact Route</strong>, and click{' '}
              <strong>Save Changes</strong>.
            </li>
            <li>
              Never guess an email address or invent results. Stick strictly to what was observed.
            </li>
          </ol>
        </div>

        {/* Step 3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Mail className="h-4 w-4 text-sky-600" />
            3. Cold Email Automation &amp; Follow-Ups
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              In a prospect&apos;s drawer, use <strong>Send Cold Email</strong> (pre-filled with their email and
              personalized draft). Nothing is ever sent without your click.
            </li>
            <li>
              Keep <strong>Auto-schedule Day-4 Follow-Up</strong> checked to queue a polite follow-up automatically.
            </li>
            <li>
              If they reply or you change their status to <strong>Replied</strong>, <strong>Meeting</strong>,{' '}
              <strong>Won</strong>, <strong>Lost</strong>, or <strong>Do Not Contact</strong>, any scheduled
              follow-up email is <strong>automatically cancelled</strong>.
            </li>
            <li>
              <strong>Env setup required for sending:</strong> set <code className="rounded bg-slate-100 px-1">RESEND_API_KEY</code> +{' '}
              <code className="rounded bg-slate-100 px-1">EMAIL_FROM</code> (or{' '}
              <code className="rounded bg-slate-100 px-1">SMTP_HOST</code>/<code className="rounded bg-slate-100 px-1">SMTP_USER</code>/<code className="rounded bg-slate-100 px-1">SMTP_PASS</code>) and{' '}
              <code className="rounded bg-slate-100 px-1">ADMIN_NOTIFICATION_EMAIL</code>.
            </li>
          </ol>
        </div>

        {/* Step 4 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Bell className="h-4 w-4 text-amber-600" />
            4. Reminders &amp; Daily Digest Setup
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              Set a <strong>Next Follow-Up Date</strong> on any prospect to get flagged in the{' '}
              <strong>Follow-Ups Due</strong> filter and KPI card.
            </li>
            <li>
              Click <strong>Send Daily Digest to My Email</strong> in the Reminders tab to email yourself a
              summary of due follow-ups and uncontacted Tier-B/A leads.
            </li>
            <li>
              <strong>Optional Cron Automation:</strong> Hit{' '}
              <code className="rounded bg-slate-100 px-1">POST /api/admin/prospects/reminders</code> daily with header{' '}
              <code className="rounded bg-slate-100 px-1">Authorization: Bearer &lt;CRON_SECRET&gt;</code>.
            </li>
          </ol>
        </div>

        {/* Step 5 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <PhoneCall className="h-4 w-4 text-violet-600" />
            5. When a Prospect Replies (Discovery → Close)
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              Immediately update status to <strong>Replied</strong> and paste their reply in{' '}
              <strong>Last Prospect Response</strong>.
            </li>
            <li>
              On a 10–15 min discovery call, qualify: (a) what problem matters most to them, (b) timeline,
              (c) budget range (<code className="rounded bg-slate-100 px-1">₹10k–₹25k</code> for scoped site; higher for custom portals).
            </li>
            <li>
              Move to <strong>Proposal</strong>: send a written scope with explicit exclusions, 2 revision rounds,
              and 40–50% advance milestone before starting full work.
            </li>
          </ol>
        </div>

        {/* Step 6 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-teal-600" />
            6. How Future Searches Sync With This CRM
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-600">
            <li>
              Every prospect is deduplicated by <code className="rounded bg-slate-100 px-1">normalizedDomain</code>{' '}
              (e.g. <code className="rounded bg-slate-100 px-1">kailashheritage.com</code>).
            </li>
            <li>
              Future AI research runs check this PostgreSQL table first—never re-adding businesses you&apos;ve
              already contacted, deferred, rejected, or marked <strong>Do Not Contact</strong>.
            </li>
            <li>
              You can also use <strong>+ Add Prospect</strong> or <strong>Export CSV</strong> anytime.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
