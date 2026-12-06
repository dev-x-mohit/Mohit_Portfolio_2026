---
name: outreach-weekly-review
description: >-
  Generate a weekly outreach performance report (sends, opens/clicks, replies, and calls
  booked per niche and channel) from crm/pipeline.db and Prisma Prospect tables so the
  user can double down on what converts and drop what doesn't. Use when the user asks
  for a weekly review, outreach metrics, or channel/niche performance summary.
---

# Weekly Outreach Review

Aggregates sends, preview views, replies, and calls/meetings by **niche/segment** and **channel** (WhatsApp, Email, LinkedIn, Job Boards) so Mohit can see what actually converts and cut dead segments.

## Trigger
Use this skill when the user asks for a weekly outreach review, pipeline report, or niche/channel conversion breakdown.

## Inputs
- **Date Range** (default: last 7 days, plus comparison to prior 7 days if available).
- **Data Sources**:
  - `crm/pipeline.db` (via `crm/crm.py`)
  - Prisma tables (`Prospect`, `ProspectActivity`, `ProspectEmail`, `ProspectLink`) if database is reachable.

## Steps
1. **Pull outreach & activity metrics**:
   - Count prospects contacted (`Contacted`), emails sent (`ProspectEmail` where `status = 'sent'`), preview clicks (`ProspectLink.clickCount` / `preview_viewed`), replies (`Replied`), and calls/meetings (`Meeting`, `Proposal`, `Won`).
2. **Break down by Segment (Niche) & Channel**:
   - Group by `niche` (e.g., Jaipur Dental, Jaipur Cafes, Foreign Studios, Remote/HN) and `channel` (`email`, `whatsapp`, `linkedin`).
   - Compute `Reply Rate = Replies / Sends` and `Call Rate = Calls / Sends` (mark `0` or `N/A` if sends = 0).
3. **Identify winners & dead weight**:
   - Highlight the **Top Performing Niche + Channel** (highest reply/call rate).
   - Flag any segment with `>= 15` sends and `0` replies as a candidate to **Pause / Drop** or rewrite the hook.
4. **Recommend next week's focus**:
   - Give 3 concrete actions (e.g., `"Double down on Jaipur clinics via WhatsApp + /preview"`, `"Drop generic cold emails to UK agencies"`).

## Output Format
```markdown
## Weekly Outreach Review (<Start Date> – <End Date>)

### Summary
- **Total Sends**: <N> | **Preview Views**: <N> | **Replies**: <N> (<X>%) | **Calls / Meetings**: <N>

### Performance by Niche & Channel
| Niche / Segment | Channel | Sends | Preview Views | Replies (%) | Calls | Verdict |
|---|---|---|---|---|---|---|
| ... | ... | ... | ... | ... | ... | Scale / Iterate / Drop |

### Next Week's Focus (Top 3 Actions)
1. ...
2. ...
3. ...
```

## Rules
- Report **only** numbers directly observed from `crm/pipeline.db`, Prisma queries, or user-provided logs. Never estimate or extrapolate missing metrics.
- If a data source is empty or unreachable, state which source was unavailable rather than filling in zeros as if they were measured.
