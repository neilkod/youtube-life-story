@AGENTS.md

# YouTube Life Story — Project Context

Web app that analyzes a user's Google Takeout YouTube watch history and uses Gemini AI to generate a narrative life story: chapters, obsessions, recurring themes, and memoir-style prose.

## Stack
- Next.js 16 App Router + TypeScript + Tailwind CSS v4
- Gemini 2.5 Flash (two-pass: chapters JSON → narrative prose)
- Deployed on Vercel, no database

## Key files
- `workers/parser.worker.ts` — client-side HTML/JSON parser (Web Worker)
- `lib/formatter.ts` — deduplicates entries, caps at 12k with even temporal sampling
- `lib/gemini.ts` — two Gemini functions: `identifyChapters` and `writeNarratives`
- `lib/share.ts` — URL hash encoding, JSON/Markdown export, localStorage persistence
- `app/api/analyze/chapters/route.ts` — Pass 1
- `app/api/analyze/narrative/route.ts` — Pass 2
- `components/ChapterAccordion.tsx` — collapsible chapter card with video link support

## Critical Gemini constraints
- Model is `gemini-2.5-flash` — a **thinking model**
- Do NOT add `responseMimeType: 'application/json'` to generationConfig — it conflicts with thinking mode and breaks JSON parsing
- Keep `maxOutputTokens: 32768` to prevent mid-JSON truncation
- `extractJSON()` strips thinking preamble before parsing

## Privacy rule
Raw watch history never leaves the browser. Only formatted `[date] "title" — channel` tuples reach the server. Never add database persistence of user data.

## Environment variable
`GEMINI_API_KEY` — requires billing enabled on Google Cloud project (free tier quota unavailable in some regions)

## Known issues / future work
- Rewatch counts from HTML parser seem inflated (~1.9x) — worth investigating
- Share URL is long (data encoded in hash) — Vercel KV would allow short IDs
- Search history from Takeout could add richer signal (user wants this as Phase 2)
- Browser extension approach was discussed for Watch Later playlist organizer (separate project idea)
