# Submission — The Last-Minute Life Saver

> Copy/paste these fields into Devpost (or your hackathon form). Fill the `<…>` blanks.

**Project name:** The Last-Minute Life Saver

**Tagline:** An AI companion that doesn't just remind you — it decides what to do *right now*, plans it, and books the time, so deadlines stop slipping.

**Live demo:** `<your Vercel URL>`
**Repo:** `<your GitHub URL>`
**Demo video:** `<your 2–3 min video link>`

---

## Inspiration
Students, professionals, and entrepreneurs miss deadlines not because they lack reminders, but because reminders are passive. We wanted a tool that moves from *notifying* to *acting* — one that tells you the single most important thing to do next and removes the friction of starting it.

## What it does
- **"Do this right now":** picks the single highest-impact task and explains *why*.
- **Intelligent prioritization:** ranks every task by urgency × importance × effort (and flags tasks that can't be finished in time).
- **Autonomous planning:** breaks a big task into concrete steps and schedules them into free calendar gaps.
- **Inbox → tasks:** reads Gmail and turns real commitments (bills, due dates, interviews) into tasks.
- **Voice-enabled:** add tasks and talk to the assistant hands-free; it reads answers back.
- **Calendar, habits & goals:** today's schedule with auto-blocked focus sessions, streaks, and progress rings.

## How we built it
- **Next.js 15 + React + TypeScript + Tailwind** for the app.
- **Google Gemini** (`gemini-2.5-flash`, via Google AI Studio) as the reasoning brain behind prioritization, planning, email understanding, and the chat coach.
- **Google Calendar / Gmail / Tasks**-shaped data layer (mock now, OAuth-ready).
- **Web Speech API** for voice in/out.
- Built to run in **Google Antigravity** (see `AGENTS.md`).
- Every AI feature has a heuristic fallback, so it works even without an API key.

## Google technologies used
Gemini (Google AI Studio) · Gmail · Google Calendar · Google Tasks · Google Antigravity

## Challenges
- Designing the AI output to be *trustworthy and actionable* (every score has a short reason).
- Graceful degradation: same response shape from Gemini and the fallback engine, so demos never break.

## What's next
Real Google OAuth for live Calendar/Gmail/Tasks, push notifications, and a built-in focus timer.

## How to run
```bash
cd lifesaver
npm install
cp .env.local.example .env.local   # add GEMINI_API_KEY (optional)
npm run dev                         # http://localhost:3000
```
