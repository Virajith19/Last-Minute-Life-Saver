// ============================================================
//  Mock "Google" data layer
//
//  This stands in for the real Google Calendar / Gmail / Tasks
//  APIs so the app runs instantly with no OAuth. Everything is
//  dated relative to *now* so the demo always looks live.
//
//  The shapes mirror the real APIs closely, so swapping in a
//  Google OAuth client later is a localized change (see README).
// ============================================================

import type { Task, CalendarEvent, EmailItem, Habit, Goal } from "./types";

const H = 36e5;
const M = 6e4;

function iso(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString();
}

/** At a given hour today (24h clock), returns ISO; rolls to tomorrow if past. */
function atHour(hour: number, minute = 0, dayOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function seedTasks(): Task[] {
  return [
    {
      id: "t1",
      title: "Submit Data Structures assignment",
      notes: "Module 6 — linked lists + Big-O analysis. Upload PDF to portal.",
      category: "assignment",
      deadline: iso(5 * H),
      estimatedMinutes: 120,
      status: "todo",
      source: "manual",
    },
    {
      id: "t2",
      title: "Pay electricity bill",
      notes: "₹2,480 — late fee kicks in after due date.",
      category: "bill",
      deadline: iso(9 * H),
      estimatedMinutes: 10,
      status: "todo",
      source: "email",
    },
    {
      id: "t3",
      title: "Prep for Google internship interview",
      notes: "DSA round + behavioral. Revise trees, DP, and STAR stories.",
      category: "interview",
      deadline: iso(26 * H),
      estimatedMinutes: 180,
      status: "in_progress",
      source: "calendar",
    },
    {
      id: "t4",
      title: "Team standup with project group",
      notes: "Demo the prioritization feature.",
      category: "meeting",
      deadline: atHour(16, 0),
      estimatedMinutes: 30,
      status: "todo",
      source: "calendar",
    },
    {
      id: "t5",
      title: "Refactor auth module for hackathon repo",
      notes: "Split the 600-line file, add tests.",
      category: "work",
      deadline: iso(2 * 24 * H),
      estimatedMinutes: 90,
      status: "todo",
      source: "manual",
    },
    {
      id: "t6",
      title: "Renew gym membership",
      category: "personal",
      deadline: iso(4 * 24 * H),
      estimatedMinutes: 15,
      status: "todo",
      source: "manual",
    },
    {
      id: "t7",
      title: "Email professor about extension",
      notes: "Ask about the lab report grace period.",
      category: "assignment",
      deadline: iso(-2 * H), // already overdue — shows the urgency UI
      estimatedMinutes: 10,
      status: "todo",
      source: "manual",
    },
  ];
}

export function seedCalendar(): CalendarEvent[] {
  return [
    {
      id: "c1",
      title: "Morning lecture — Operating Systems",
      start: atHour(9, 0),
      end: atHour(10, 30),
      kind: "event",
      location: "Block C, Room 204",
    },
    {
      id: "c2",
      title: "Lunch with mentor",
      start: atHour(13, 0),
      end: atHour(14, 0),
      kind: "event",
    },
    {
      id: "c3",
      title: "Team standup",
      start: atHour(16, 0),
      end: atHour(16, 30),
      kind: "event",
      taskId: "t4",
    },
    {
      id: "c4",
      title: "Gym",
      start: atHour(19, 0),
      end: atHour(20, 0),
      kind: "event",
    },
  ];
}

export function seedEmails(): EmailItem[] {
  return [
    {
      id: "e1",
      from: "billing@citypower.example",
      subject: "Your electricity bill is due — ₹2,480",
      snippet:
        "Dear customer, your bill of ₹2,480 for May is due on the upcoming due date. Avoid a late fee of ₹150 by paying on time.",
      receivedAt: iso(-3 * H),
    },
    {
      id: "e2",
      from: "recruiting@google.example",
      subject: "Interview confirmation — SWE Intern",
      snippet:
        "Hi! Your virtual interview is scheduled for tomorrow. Please join 5 minutes early. The round covers data structures & algorithms.",
      receivedAt: iso(-20 * H),
    },
    {
      id: "e3",
      from: "noreply@university.example",
      subject: "Reminder: Lab report submission closes soon",
      snippet:
        "This is a reminder that your Networks lab report must be submitted before the portal closes in 2 days. Late submissions are not accepted.",
      receivedAt: iso(-6 * H),
    },
    {
      id: "e4",
      from: "newsletter@devweekly.example",
      subject: "This week in JavaScript 🚀",
      snippet: "The top 10 libraries you should know about this month, plus a deep dive on signals.",
      receivedAt: iso(-30 * M),
    },
  ];
}

export function seedHabits(): Habit[] {
  return [
    {
      id: "h1",
      title: "Deep work block",
      emoji: "🎯",
      cadence: "daily",
      streak: 4,
      doneToday: false,
      history: [true, true, false, true, true, true, false],
    },
    {
      id: "h2",
      title: "Inbox to zero",
      emoji: "📨",
      cadence: "daily",
      streak: 2,
      doneToday: false,
      history: [false, true, true, false, true, true, false],
    },
    {
      id: "h3",
      title: "Revise DSA",
      emoji: "🧠",
      cadence: "daily",
      streak: 7,
      doneToday: true,
      history: [true, true, true, true, true, true, true],
    },
  ];
}

export function seedGoals(): Goal[] {
  return [
    { id: "g1", title: "Land summer internship", emoji: "💼", progress: 65, due: iso(20 * 24 * H) },
    { id: "g2", title: "Finish DS course with A", emoji: "📚", progress: 80, due: iso(35 * 24 * H) },
    { id: "g3", title: "Ship hackathon project", emoji: "🚀", progress: 40, due: iso(2 * 24 * H) },
  ];
}
