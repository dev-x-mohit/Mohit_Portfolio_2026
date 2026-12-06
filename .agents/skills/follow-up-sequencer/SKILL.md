---
name: follow-up-sequencer
description: >-
  Generate and schedule the 3-step follow-up sequence (Day 2 reminder, Day 4 different
  angle, Day 7 final short note, then stop) for contacted prospects who haven't replied.
  Use when the user asks to write follow-ups, check who is due for a Day 2/4/7 nudge,
  or build a follow-up cadence.
---

# Follow-Up Sequencer (Day 2 / Day 4 / Day 7 -> Stop)

Manages the disciplined 3-touch follow-up cadence after an initial outreach message so Mohit follows up consistently without spamming or burning domain/WhatsApp reputation.

## Trigger
Use this skill when the user asks to draft follow-ups for unreturned outreach, check who is due for follow-up in `crm/pipeline.db` / Prisma `Prospect`, or generate the Day 2 / Day 4 / Day 7 sequence for a prospect.

## Inputs
- **Prospect & Channel**: Business name, primary channel (`WhatsApp` for local Jaipur businesses; `Email` for agencies & remote leads), original hook, and `/preview/[slug]` link.
- **Days Since First Touch**: `Day 2`, `Day 4`, `Day 7`, or `All 3`.

## Steps
1. **Check reply status first**:
   - Confirm the prospect has **not** replied (`status = Contacted`) and is not marked `Do Not Contact` or `Replied`.
2. **Draft each touch under 60 words** (pass through `humanizer` before presenting):
   - **Day 2 (Gentle bump + preview reminder)**: Short 2-line nudge referencing the `/preview/[slug]` link you already built.
   - **Day 4 (Different angle)**: Shift from the first problem to a concrete business outcome (e.g., direct WhatsApp bookings, Google Maps visibility, or mobile speed).
   - **Day 7 (Final short close-out)**: Zero-pressure sign-off ("Last note from me—if timing isn't right, no worries at all. The preview stays live here if you ever want a look.").
3. **Hard Stop after Day 7**:
   - After Day 7 with no reply, recommend setting `status = Deferred` (revisit in 45–60 days) or `Lost`. Never send a 4th cold follow-up.
4. **Human Approval Gate**:
   - Present the drafts and next `nextFollowUpAt` dates for Mohit's approval before saving to `outreachFollowUpDraft` or sending.

## Output Format
```markdown
## Follow-Up Sequence: <Business Name> (<Channel>)

- **Day 2** (<YYYY-MM-DD>):
  > <message (<60 words)>
- **Day 4** (<YYYY-MM-DD> — New Angle):
  > <message (<60 words)>
- **Day 7** (<YYYY-MM-DD> — Final Note -> Stop):
  > <message (<60 words)>

**After Day 7:** Stop sequence and mark `Deferred` if no reply.
**Approval required:** Reply to approve or edit. Nothing has been sent.
```

## Rules
- **NEVER** auto-send follow-ups without explicit human approval.
- Never guilt-trip ("just checking if you saw my email?!")—keep every touch calm, brief, and helpful.
