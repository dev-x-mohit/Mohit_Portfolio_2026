---
name: reply-triage
description: >-
  Classify incoming outreach replies into tags (interested, job_offer, not_now, spam)
  and draft the appropriate next message, catching hiring-process redirects vs. real
  freelance client interest. Use when the user pastes an incoming email/DM/WhatsApp
  reply or asks how to respond to a prospect reply.
---

# Reply Triage & Follow-Up

Reads incoming replies from email, WhatsApp, or LinkedIn, accurately classifies the sender's intent—specifically distinguishing **real client/freelance interest** from **full-time hiring/recruiter funnels** (e.g., DocsDocs-style "apply via our careers portal" replies)—and drafts the next step for human approval.

## Trigger
Use this skill when the user pastes an incoming reply and asks to triage it, tag it, or draft a follow-up response.

## Inputs
- **Incoming Reply Text** (required)
- **Original Outreach Context** (optional): prospect name, channel, what was pitched (freelance website vs. studio contract vs. job).

## Classification Tags
- **`interested`**: Wants to see the preview, asks for pricing/timeline, or agrees to a call/WhatsApp chat.
- **`job_offer`**: Recruiting/hiring pipeline, "apply on our careers page", "send your CV for a full-time role", or HR screening—NOT a freelance client.
- **`not_now`**: Polite timing rejection ("maybe next quarter", "already have a dev", "busy right now").
- **`spam`**: Automated bounce, auto-responder, marketing blast, or irrelevant solicitation.

## Steps
1. **Analyze intent & red flags**:
   - Check for hiring-process language (`careers page`, `interview loop`, `full-time`, `HR`, `assessment`, `resume`) -> tag `job_offer`.
   - Check for buying signals (`cost`, `how much`, `call`, `send link`, `WhatsApp`) -> tag `interested`.
   - Check for deferral (`later`, `next month`, `not right now`) -> tag `not_now`.
   - Check for auto-replies/bounces/solicitations -> tag `spam`.
2. **Recommend CRM status update**:
   - `interested` -> `Replied` / `Meeting`
   - `job_offer` -> `Deferred` or `Rejected` (unless Mohit wants full-time; ask first)
   - `not_now` -> `Deferred` (set `nextFollowUpAt` +30–45 days)
   - `spam` -> `Do Not Contact` or ignore
3. **Draft the next message** (except for `spam`):
   - Keep under **70 words**, one clear next step.
   - For `job_offer`: politely clarify freelance/project-only availability (or decline) unless Mohit explicitly wants the full-time role.
   - For `interested`: propose 2 concrete time slots (IST) or ask 1 qualifying question.
   - For `not_now`: graceful 2-line close leaving the door open.
4. **Human Approval Gate**:
   - Never send the reply automatically; wait for Mohit's approval.

## Output Format
```markdown
## Reply Triage
- **Tag**: `interested` | `job_offer` | `not_now` | `spam`
- **Why**: <1-sentence evidence from the reply>
- **Recommended CRM Status**: `<status>` (Next follow-up: `<date or N/A>`)

### Draft Next Message (Approval Required)
> <draft reply, or "No reply needed (spam/auto-responder)">
```

## Rules
- Never send a reply without explicit user approval.
- Never confuse an HR/hiring funnel for a paying freelance client—flag `job_offer` explicitly.
