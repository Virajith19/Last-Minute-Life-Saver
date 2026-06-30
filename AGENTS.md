# AGENTS.md — context for agentic IDEs (Google Antigravity, etc.)

This file gives AI coding agents the context they need to work on this project.
Open the `lifesaver/` folder in **Google Antigravity** (or any agentic IDE) and its
Gemini-powered agents can use the notes below to continue building, testing, and shipping.

## Project
**The Last-Minute Life Saver** — an AI productivity companion that proactively plans,
prioritizes, and helps users finish tasks before deadlines are missed. Built for the
"move beyond passive reminders" challenge.

## Stack
- Next.js 15 (App Router) + React 18 + TypeScript + Tailwind CSS
- Google **Gemini** via `@google/genai` (model `gemini-2.5-flash`) — key from Google AI Studio
- Web Speech API for voice in/out (no server needed)

## Run / verify
```bash
npm install
cp .env.local.example .env.local   # add GEMINI_API_KEY (optional — app falls back to a heuristic engine)
npm run dev                         # http://localhost:3000
npm run build                       # type-check + production build
```
The app runs with **no key** (heuristic fallback). Add `GEMINI_API_KEY` for full AI.

## Map of the code
- `src/app/page.tsx` — renders the Dashboard.
- `src/app/api/prioritize/route.ts` — ranks tasks, picks the "do this right now" task.
- `src/app/api/plan/route.ts` — autonomous task breakdown + schedules steps into free calendar gaps.
- `src/app/api/scan-email/route.ts` — Gmail → suggested tasks (bills, deadlines, interviews).
- `src/app/api/assistant/route.ts` — conversational coach that can add/complete/plan tasks.
- `src/lib/gemini.ts` — Gemini wrapper (`generateJSON` / `generateText`), returns `{ok,data}` so callers fall back cleanly.
- `src/lib/priority.ts` — heuristic engine (Eisenhower-style); fallback + instant first paint.
- `src/lib/mockData.ts` — stand-in Google Calendar / Gmail / Tasks data (shapes mirror the real APIs).
- `src/lib/useVoice.ts` — speech-to-text + text-to-speech hook.
- `src/components/*` — Dashboard (state owner) + UI panels.

## Conventions for agents
- **Every AI route must keep a heuristic fallback** with the same response shape — the demo must never break without a key.
- The UI depends only on the typed shapes in `src/lib/types.ts`. Keep those stable.
- Validate/clamp anything Gemini returns before using it (see existing routes).

## Highest-value next task: real Google integration
Swap the mock layer (`src/lib/mockData.ts`) for live Google data:
1. Google Cloud project + OAuth consent screen.
2. Enable Calendar API, Gmail API, Tasks API.
3. Add `next-auth` with scopes: `calendar.events`, `gmail.readonly`, `tasks`.
4. Add API routes that call Google with the user's token and return the same `types.ts` shapes,
   then replace the `seed*()` calls in `Dashboard.tsx`. No component rewrites needed.
