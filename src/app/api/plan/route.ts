import { NextResponse } from "next/server";
import type { Task, PlanResult, CalendarEvent } from "@/lib/types";
import { generateJSON, hasGemini } from "@/lib/gemini";
import { countdown, formatClock, minutesToLabel } from "@/lib/time";

export const runtime = "nodejs";

const SYSTEM = `You are an autonomous planning agent inside a productivity app.
Given one task and the user's existing calendar, you break the task into concrete, do-able subtasks and schedule them into REAL free gaps before the deadline.
Rules: subtasks are specific actions (verbs), 10–60 minutes each. Total should roughly match the estimate. Account for the deadline — front-load if time is tight. Use the free calendar gaps you're given. Return STRICT JSON only.`;

interface Body {
  task: Task;
  events?: CalendarEvent[];
}

/** Naive local breakdown used when Gemini is unavailable. */
function heuristicPlan(task: Task): PlanResult {
  const total = task.estimatedMinutes;
  const parts = total > 60 ? 4 : total > 30 ? 3 : 2;
  const per = Math.max(10, Math.round(total / parts / 5) * 5);
  const verbs = ["Outline & gather what you need for", "Do the core work on", "Review and polish", "Finalize and submit"];
  const subtasks = Array.from({ length: parts }, (_, i) => ({
    title: `${verbs[Math.min(i, verbs.length - 1)]} "${task.title}"`,
    estimatedMinutes: per,
  }));
  return {
    subtasks,
    schedule: subtasks.map((s, i) => ({
      step: s.title,
      suggestedSlot: i === 0 ? "Start now" : `+${i * per} min`,
    })),
    summary: `Broken into ${parts} steps of ~${minutesToLabel(per)}. Start the first step now to stay ahead of ${countdown(
      task.deadline
    )}.`,
    engine: "heuristic",
  };
}

export async function POST(req: Request) {
  const { task, events = [] }: Body = await req.json();
  if (!task) return NextResponse.json({ error: "no task" }, { status: 400 });

  const fallback = heuristicPlan(task);
  if (!hasGemini()) return NextResponse.json(fallback);

  const busy = events
    .map((e) => `${formatClock(e.start)}–${formatClock(e.end)}: ${e.title}`)
    .join("; ") || "no events today";

  const prompt = `Task: "${task.title}" (${task.category})
Notes: ${task.notes || "none"}
Estimated effort: ${minutesToLabel(task.estimatedMinutes)}
Deadline: ${task.deadline ? countdown(task.deadline) : "none"}
Today's calendar (busy): ${busy}
Current time: ${new Date().toString()}

Break this into concrete subtasks and schedule them into free time before the deadline.
Return JSON exactly like:
{
  "subtasks": [{ "title": "verb-first action", "estimatedMinutes": 25 }],
  "schedule": [{ "step": "the action", "suggestedSlot": "e.g. 'Now', '2:30–3:00 PM', 'After standup'" }],
  "summary": "1-2 sentences: the plan and a push to start the first step."
}`;

  const res = await generateJSON<Omit<PlanResult, "engine">>(prompt, SYSTEM, 0.5);
  if (!res.ok || !res.data || !Array.isArray(res.data.subtasks) || res.data.subtasks.length === 0) {
    return NextResponse.json(fallback);
  }

  const subtasks = res.data.subtasks.slice(0, 8).map((s) => ({
    title: String(s.title || "").slice(0, 160),
    estimatedMinutes: Math.max(5, Math.min(120, Math.round(Number(s.estimatedMinutes) || 25))),
  }));
  const schedule = (res.data.schedule || []).slice(0, 8).map((s) => ({
    step: String(s.step || "").slice(0, 160),
    suggestedSlot: String(s.suggestedSlot || "").slice(0, 60),
  }));

  return NextResponse.json({
    subtasks,
    schedule: schedule.length ? schedule : fallback.schedule,
    summary: String(res.data.summary || fallback.summary),
    engine: "gemini",
  } satisfies PlanResult);
}
