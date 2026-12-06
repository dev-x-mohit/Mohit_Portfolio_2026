---
name: close-and-deliver
description: >-
  Manage Stage 8 closing and delivery: 30-50% upfront deposit checklist, fast delivery
  handoff, and post-launch testimonial + 1 referral ask. Use when a prospect accepts a
  proposal, pays a deposit, or is ready for project handoff and referral outreach.
---

# Close & Deliver (Stage 8)

Runs the post-yes execution checklist: securing the **30–50% upfront deposit**, shipping fast, handing over cleanly, and turning every happy client into a **testimonial + 1 referral**.

## Trigger
Use this skill when a prospect accepts a proposal (`Won`), when starting delivery for a paid client, or when wrapping up a launch to ask for a testimonial and referral.

## Inputs
- **Client / Business Name** & **Contact Name**
- **Agreed Price & Deposit %** (`30%`–`50%` upfront)
- **Live URL** & **Launch Date**

## Steps
1. **Kickoff & Deposit Gate**:
   - Confirm `30–50%` upfront payment is received before starting full build work.
   - Collect the 3 essentials in one short message: logo/brand colors, final service/menu list or photos, and domain/DNS access (if applicable).
2. **Fast Delivery & Launch Handoff**:
   - Verify mobile layout (`375px`), HTTPS, WhatsApp/Call CTAs, Google Maps link, and Lighthouse performance.
   - Send the live site link + 2-minute Loom/walkthrough + final balance request (`50–70%` on delivery).
3. **Day 3–5 Post-Launch: Testimonial & Referral Ask**:
   - Once the client confirms they're happy (and final balance is settled), draft a short, natural WhatsApp/email ask (passed through `humanizer`):
     - Ask for a **2-sentence Google/portfolio testimonial**.
     - Ask for **1 business owner they know in Jaipur** (or their network) who also needs a site.
4. **Update CRM**:
   - Mark prospect `Won` in `crm/pipeline.db` / Prisma `Prospect` and log the testimonial/referral status.

## Output Format
```markdown
## Close & Deliver: <Business Name>
- **Status**: Deposit Pending / In Delivery / Launched / Testimonial Requested
- **Payment Split**: <X>% upfront (<amount>) | <Y>% on delivery (<amount>)

### Handoff Checklist
- [ ] Deposit received
- [ ] Mobile + HTTPS + WhatsApp CTA + Maps verified
- [ ] Final balance settled

### Draft Message (Approval Required)
> <kickoff / handoff / testimonial + 1 referral ask (<75 words)>
```

## Rules
- Never send payment links, handoff messages, or testimonial asks without Mohit's approval.
- Ask for **one** referral, not a vague "refer anyone you know"—specific asks get replies.
