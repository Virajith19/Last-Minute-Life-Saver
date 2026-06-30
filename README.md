# 🛟 The Last-Minute Life Saver

An **AI-powered productivity companion** that doesn't just remind you — it *proactively* plans, prioritizes, and helps you **finish tasks before deadlines are missed**.

Built for students, professionals, and entrepreneurs who juggle assignments, bills, meetings, interviews, and commitments. Powered by **Google Gemini** (via Google AI Studio) and designed to plug into **Google Calendar, Gmail, and Tasks**.

---

## ✨ What it does

| Feature | How it helps |
|---|---|
| 🎯 **"Do this right now"** | The AI picks the single most important task and tells you *why* — no more decision paralysis. |
| 🧠 **Intelligent prioritization** | Gemini ranks every task by urgency × importance × effort (Eisenhower-style), accounting for whether you can even finish in time. |
| 🤖 **Autonomous planning** | One click breaks a big task into concrete steps and schedules them into the free gaps in your calendar. |
| 📅 **Calendar integration** | See today's schedule; the app auto-blocks "focus" sessions when you start a task. |
| 📨 **Inbox → tasks** | Gemini scans your Gmail and turns real commitments (bills, due dates, interviews) into tasks automatically. |
| 🔥 **Habits & goals** | Streak tracking and progress rings keep long-term goals moving. |
| 🎙️ **Voice enabled** | Add tasks and talk to the assistant hands-free; it can read replies back to you. |
| 💬 **AI assistant** | A chat coach that can add, complete, and plan tasks through natural language. |

---

## 🚀 Quick start

```bash
cd lifesaver
npm install
cp .env.local.example .env.local   # then paste your Gemini key (optional)
npm run dev
```

Open **http://localhost:3000**.

> **No API key? It still works.** Without a key the app runs on a built-in heuristic engine (Eisenhower scoring, keyword email parsing). Add a free **Gemini** key from [Google AI Studio](https://aistudio.google.com/app/apikey) to unlock smarter prioritization, planning, email understanding, and natural conversation.

---

## 🧩 Tech stack

- **Next.js 15** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** for the UI
- **Google Gemini** via `@google/genai` (`gemini-2.5-flash`)
- **Web Speech API** for voice in/out
- Deploy-ready for **Vercel**

---

## 🏗️ Architecture

```
src/
├─ app/
│  ├─ page.tsx              → renders the Dashboard
│  └─ api/
│     ├─ prioritize/        → ranks tasks + picks "right now"
│     ├─ plan/              → autonomous task breakdown + scheduling
│     ├─ scan-email/        → Gmail → suggested tasks
│     └─ assistant/         → conversational coach + actions
├─ lib/
│  ├─ gemini.ts             → Gemini wrapper (JSON + text, safe fallbacks)
│  ├─ priority.ts           → heuristic engine (fallback + instant paint)
│  ├─ mockData.ts           → stand-in Google Calendar/Gmail/Tasks data
│  ├─ useVoice.ts           → speech-to-text + text-to-speech hook
│  └─ types.ts, time.ts
└─ components/              → Dashboard + all UI panels
```

**Every AI route degrades gracefully**: if Gemini is missing or errors, it returns a heuristic result with the same shape, so the app never breaks during a demo.

---

## 🔌 Going from demo → real Google APIs

The app uses a **mock data layer** (`src/lib/mockData.ts`) whose shapes mirror the real Google APIs. To switch to live data:

1. Create a Google Cloud project + OAuth consent screen.
2. Enable **Calendar API**, **Gmail API**, **Tasks API**.
3. Add `next-auth` (or `google-auth-library`) with these scopes:
   - `calendar.readonly` / `calendar.events`
   - `gmail.readonly`
   - `tasks`
4. Replace the `seed*()` calls in `Dashboard.tsx` with fetches to small new API routes that call Google with the user's token.

Because the UI only depends on the typed shapes in `types.ts`, this is a localized change — no component rewrites.

---

## 📦 Deploy (Google Cloud Run)

The app is containerized and deploys to **Google Cloud Run** in one command:

```bash
gcloud run deploy last-minute-life-saver \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_KEY
```

This prints a public **Service URL** — your live demo link. Full instructions (Cloud Shell,
Secret Manager, redeploys) are in **[DEPLOY_GOOGLE_CLOUD.md](./DEPLOY_GOOGLE_CLOUD.md)**.

---

Built for the *"Last-Minute Life Saver"* challenge — moving beyond passive reminders to help users **take meaningful action**.
