---
name: outreach-drafter
description: >-
  Draft 3 channel-specific outreach messages (WhatsApp, cold email, LinkedIn note) from
  a website audit and optional /preview/[slug] link, strictly under 80 words each with
  one problem, one link, one ask, and no skill list. Use when the user asks to write
  outreach, draft a pitch, or create WhatsApp/email/LinkedIn messages for a prospect.
---

# Outreach Drafter by Channel

Turns a prospect's verified problem (from `website-auditor` or `jaipur-lead-finder`) and optional `/preview/[slug]` demo link into **three concise, channel-native drafts**: WhatsApp, Cold Email, and LinkedIn Note.

## Trigger
Use this skill when the user asks to draft outreach messages for a specific business or prospect. Do **not** use this skill to send emails/messages automatically, and do **not** use it for replying to incoming messages (use `reply-triage`).

## Inputs
- **Business Name & Contact Name** (if known)
- **One Verified Problem** (from `website-auditor`, or `"no website — only Maps/Instagram"`)
- **One Link** (either `https://mohitlakhara.vercel.app/preview/<slug>` or portfolio link)
- **Channel Routing**:
  - **Local Jaipur businesses**: WhatsApp first (default), LinkedIn/Email only if no WhatsApp.
  - **Agencies & remote leads**: Cold Email first, LinkedIn Note second.
- **Channel focus** (default: all 3 — WhatsApp, Cold Email, LinkedIn)

## Steps
1. **Enforce the 4 Hard Rules** on every draft:
   - **Under 80 words** per message (LinkedIn connection note: **under 280 characters**).
   - **One problem**: state the single strongest verified issue (e.g., *"your site takes 7s to load on mobile"* or *"you have 140+ Google reviews but no website"*).
   - **One link**: include only the `/preview/[slug]` demo link (or portfolio link if no preview exists). Never stack multiple URLs.
   - **One ask**: low-friction next step (e.g., *"Worth a 10-minute call this week?"* or *"Want me to send the 2-minute walkthrough?"*).
   - **No skill list**: never list tech stacks (`React, Next.js, TypeScript, Tailwind...`) or generic agency fluff.
   - **Reference pattern (Jaipur WhatsApp)**:
     > *Hi, I'm Mohit from Jaipur. I noticed your cafe's site takes about 7 seconds to load on phones, so I made a quick redesign: [preview link]. Worth a 10-minute call this week?*
2. **Draft all 3 channels**:
   - **WhatsApp**: conversational, direct, 2–3 short lines, easy to read on a phone.
   - **Cold Email**: clear subject line (<= 7 words, specific to their business), 3–4 short lines, plain text feel.
   - **LinkedIn Note**: ultra-short connection note or DM fitting LinkedIn's character limit.
3. **Humanize & word-count check**: run every draft through the `humanizer` rules (no AI buzzwords, no em-dash spam) and verify `< 80` words before presenting.
4. **Human Approval Gate**:
   - Present the drafts to Mohit for explicit approval (`draftReviewStatus = 'pending_review'`).
   - Only after approval, save to `Prospect` (`outreachEmailDraft`, `outreachDmDraft`, `outreachShortDraft`, `outreachObjectionReplyDraft`) or queue for sending.
   - **Never** send messages automatically, **never** claim a business has no website or poor mobile UX without verified evidence, **never** promise guaranteed revenue/rankings, and **never** draft/send to `opted_out`, `channel_restricted`, or `Do not contact` prospects. Use `lib/acquisition/outreach.ts`.

## Output Format
```markdown
## Outreach Drafts: <Business Name>

### 1. WhatsApp (<N> words)
> <message>

### 2. Cold Email (<N> words)
- **Subject**: <subject>
> <body_text>

### 3. LinkedIn Note (<N> chars / <M> words)
> <message>

---
**Approval required:** Reply with which channel(s) to approve, edit, or send. Nothing has been sent.
```

## Rules
- **NEVER** send an email, WhatsApp message, or LinkedIn DM without explicit human approval in the conversation.
- Never fabricate audit findings or claim a `/preview/[slug]` exists unless it was created or verified.
