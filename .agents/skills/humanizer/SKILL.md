---
name: humanizer
description: >-
  Rewrite outreach messages, follow-ups, proposals, and portfolio/blog copy to remove
  AI-sounding phrasing, corporate buzzwords, em-dash spam, and robotic structure so it
  reads like Mohit texting or emailing another human. Use when the user asks to
  "humanize", "make this sound natural", or before finalizing any outreach draft.
---

# Humanizer

Strips AI writing tells and stiff corporate phrasing from outreach drafts, follow-ups, replies, and copy so every message sounds like a real, direct developer from Jaipur (`Mohit`) talking to a real person.

## Trigger
Use this skill whenever the user asks to humanize text, make a draft sound less like AI/ChatGPT, or as a final polish pass inside `outreach-drafter`, `follow-up-sequencer`, `reply-triage`, and `close-and-deliver`.

## Inputs
- **Draft Text** (WhatsApp message, cold email, LinkedIn note, proposal blurb, or post)
- **Channel & Tone** (`WhatsApp` = casual/direct; `Cold Email` = polite/concise; `LinkedIn` = brief peer note)

## AI Tells to Strip Immediately
1. **Banned buzzwords & filler**:
   - `delve`, `elevate`, `leverage`, `synergy`, `tapestry`, `robust`, `seamless`, `cutting-edge`, `tailored solutions`, `digital presence`, `unlock`, `streamline`, `comprehensive`, `testament`, `landscape`, `game-changer`, `I hope this email finds you well`.
2. **Structural AI patterns**:
   - Em-dash (`—`) overuse in casual messages.
   - "Not only X, but also Y" / "Whether you're A or B" / Rule-of-three adjective lists.
   - Over-formatted bullet lists inside short cold emails or WhatsApp texts.
   - Fake enthusiasm ("I've been admiring...", "thrilled to reach out", "excited to connect").
3. **Hollow claims**:
   - Replace vague praise with **1 concrete observation** (e.g., *"your cafe's site takes ~7s to load on phones"*).

## Steps
1. **Scan for AI tells** (buzzwords, em-dashes, stiff openers, feature lists, bloated word count).
2. **Rewrite in plain, spoken English**:
   - Use contractions (`I'm`, `it's`, `you've`).
   - Use short sentences a busy business owner can read in 5 seconds on a phone.
   - Keep **all factual numbers, links, and the single ask** intact—never invent or soften the specific problem.
3. **Verify channel fit & word count**:
   - WhatsApp / Cold Email / Follow-up: keep strictly within the target word limit (`< 80` words for first touch, `< 60` for follow-ups).
   - Read it aloud mentally: if you wouldn't actually text or say it to someone in Jaipur, simplify it again.

## Output Format
```markdown
## Humanized Draft (<Channel> — <N> words)

> <rewritten message>

**Removed AI tells:** <brief 1-line note on what was cut, e.g. "Removed 'digital presence' + em-dashes; shortened from 94 to 44 words">
```

## Rules
- Never change facts, metrics, URLs, or pricing when rewriting.
- Do not over-casualize into slang (`bro`, `hey there!!`)—aim for **calm, direct, respectful peer**.
