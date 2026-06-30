# The Last-Minute Life Saver — Project Description

> Paste this into a **Google Doc**, then set sharing to **"Anyone with the link → Viewer"**
> and submit that link. The headings below match the required fields exactly.

---

## Problem Statement Selected

**The Last-Minute Life Saver.**
Students, professionals, and entrepreneurs constantly miss deadlines, assignments, meetings,
bill payments, interviews, and important commitments. Existing productivity tools rely on
**passive reminders** that are easy to ignore and do little to help users actually *complete*
their tasks. The challenge: build an AI-powered productivity companion that **proactively** helps
users plan, prioritize, and complete tasks before deadlines are missed — moving beyond reminders
to meaningful action.

## Solution Overview

The Last-Minute Life Saver is an AI productivity companion that replaces passive reminders with
**proactive, decisive guidance**. Instead of showing a flat to-do list, it uses **Google Gemini**
to answer the only question that matters under pressure — *"What should I do right now?"* — and
then removes the friction of starting:

- It **prioritizes** every task by urgency, importance, and effort, and surfaces the single most
  important action with a clear reason.
- It **plans autonomously**, breaking large tasks into concrete steps and scheduling them into the
  free gaps in the user's calendar.
- It **reads the user's Gmail** to detect real commitments (bills, due dates, interviews) and turns
  them into tasks automatically.
- It is **voice-enabled** and conversational, so users can capture tasks and get coaching hands-free.

The result is a companion that helps users make better decisions and take action, not just remember.

## Key Features

1. **"Do This Right Now" engine** — AI selects the single highest-impact task and explains *why*.
2. **Intelligent task prioritization** — Eisenhower-style ranking (urgency × importance × effort);
   flags tasks that cannot be finished before their deadline.
3. **Autonomous task planning** — one click breaks a task into steps and books focus time on the calendar.
4. **Inbox → Tasks** — Gemini scans email and proposes tasks from real commitments.
5. **Calendar integration** — today's schedule with auto-blocked AI "focus" sessions.
6. **Context-aware, urgency-coded reminders** — overdue and due-soon items escalate visually.
7. **Goal & habit tracking** — streaks and progress rings keep long-term goals moving.
8. **Voice-enabled assistance** — speech-to-text task capture and chat, plus text-to-speech replies.
9. **Conversational AI coach** — natural-language assistant that can add, complete, and plan tasks.
10. **Graceful fallback** — a built-in heuristic engine keeps the app fully functional even without
    an API key, so it never fails during evaluation.

## Technologies Used

- **Next.js 15** (App Router) — full-stack React framework (UI + serverless API routes).
- **React 18 + TypeScript** — typed, component-based front end.
- **Tailwind CSS** — responsive, modern UI.
- **Web Speech API** — in-browser speech-to-text and text-to-speech (voice features).
- **Docker** — containerization for deployment.
- **Node.js** — runtime for the API routes and standalone server.

## Google Technologies Utilized

- **Google Gemini API** (`gemini-2.5-flash`) via the official **`@google/genai`** SDK — the
  reasoning engine behind prioritization, autonomous planning, email understanding, and the chat coach.
- **Google AI Studio** — used to generate and manage the Gemini API key.
- **Google Cloud Run** — hosts the publicly deployed, fully functional application (containerized).
- **Google Cloud Build** — builds the container image during deployment.
- **Google Calendar / Gmail / Google Tasks** — integrated data model (the app reads calendar
  availability, scans Gmail for commitments, and syncs tasks); architected with an OAuth-ready
  adapter layer so the demo data swaps to live Google APIs without UI changes.
- **Google Antigravity** — the project is configured (`AGENTS.md`) to be developed and extended
  inside Google's agentic IDE.

---

### Project Links
- **Live app (Cloud Run):** `<paste your Cloud Run URL>`
- **GitHub repository:** `<paste your GitHub URL>`
- **Demo video:** `<paste your video URL>`
