// ============================================================
//  Heuristic priority engine
//  Used as a graceful fallback when no Gemini key is present,
//  and as a fast first paint before the AI responds.
// ============================================================

import type { Task, PrioritizeResult } from "./types";
import { hoursUntil, minutesToLabel } from "./time";

const CATEGORY_WEIGHT: Record<Task["category"], number> = {
  interview: 1.0,
  bill: 0.95,
  assignment: 0.9,
  meeting: 0.85,
  work: 0.8,
  personal: 0.6,
};

/**
 * Score a single task 0–100 using an Eisenhower-style blend of
 * urgency (time to deadline), importance (category) and effort.
 */
export function scoreTask(task: Task, now: Date = new Date()): number {
  if (task.status === "done") return 0;

  const importance = CATEGORY_WEIGHT[task.category] ?? 0.7;

  // Urgency: deadlines within ~72h ramp up steeply; overdue pins high.
  const h = hoursUntil(task.deadline, now);
  let urgency: number;
  if (h === null) {
    urgency = 0.35; // no deadline → low-ish baseline
  } else if (h < 0) {
    urgency = 1.0; // overdue
  } else {
    // 1 at 0h, ~0.5 at 24h, ~0.2 at 72h
    urgency = Math.max(0.1, Math.min(1, 24 / (h + 24)));
  }

  // Effort: short "quick wins" get a small nudge so they don't get buried.
  const effortBoost = task.estimatedMinutes <= 15 ? 0.08 : 0;

  // Can it even be finished before the deadline? If not, push it up hard.
  let crunch = 0;
  if (h !== null && h >= 0 && task.estimatedMinutes / 60 > h) crunch = 0.15;

  const raw = urgency * 0.6 + importance * 0.4 + effortBoost + crunch;
  return Math.round(Math.max(0, Math.min(1, raw)) * 100);
}

function reasonFor(task: Task, score: number, now: Date): string {
  const h = hoursUntil(task.deadline, now);
  if (h !== null && h < 0) return "Overdue — clear this first to stop the bleeding.";
  if (h !== null && task.estimatedMinutes / 60 > h)
    return `Tight: needs ${minutesToLabel(task.estimatedMinutes)} but only ${Math.max(
      0,
      Math.round(h)
    )}h left. Start now.`;
  if (h !== null && h <= 6) return `Due very soon (${Math.round(h)}h) — high stakes.`;
  if (task.category === "interview") return "Interviews are make-or-break — prep deserves priority.";
  if (task.category === "bill") return "Money on the line — avoid late fees.";
  if (task.estimatedMinutes <= 15) return "Quick win — knock it out to build momentum.";
  if (score >= 60) return "Important and time-sensitive.";
  return "On the radar, but not the fire right now.";
}

/** Full local prioritization that mirrors the AI response shape. */
export function heuristicPrioritize(
  tasks: Task[],
  now: Date = new Date()
): PrioritizeResult {
  const active = tasks.filter((t) => t.status !== "done");
  const ranked = active
    .map((t) => {
      const score = scoreTask(t, now);
      return { id: t.id, priorityScore: score, reason: reasonFor(t, score, now) };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const top = ranked[0];
  const topTask = active.find((t) => t.id === top?.id);

  const overdue = active.filter((t) => hoursUntil(t.deadline, now)! < 0).length;
  const next6h = active.filter((t) => {
    const h = hoursUntil(t.deadline, now);
    return h !== null && h >= 0 && h <= 6;
  }).length;

  let summary: string;
  if (!topTask) {
    summary = "You're all clear — nothing pressing on the board. Great time to get ahead.";
  } else {
    const bits: string[] = [];
    if (overdue) bits.push(`${overdue} overdue`);
    if (next6h) bits.push(`${next6h} due in the next 6 hours`);
    const status = bits.length ? `You have ${bits.join(" and ")}. ` : "";
    summary = `${status}Start with "${topTask.title}" — ${top.reason.toLowerCase()} Then work down the list while energy is high.`;
  }

  return { ranked, rightNowId: top?.id ?? null, summary, engine: "heuristic" };
}
