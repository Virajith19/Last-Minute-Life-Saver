import { NextResponse } from "next/server";
import type { Task, PrioritizeResult } from "@/lib/types";
import { generateJSON, hasGemini } from "@/lib/gemini";
import { heuristicPrioritize } from "@/lib/priority";
import { countdown, minutesToLabel } from "@/lib/time";

export const runtime = "nodejs";

const SYSTEM = `You are "Life Saver", a sharp, action-first productivity coach.
You help students, professionals and entrepreneurs decide what to do RIGHT NOW so they never miss a deadline.
You think like the Eisenhower matrix (urgent vs important) but you also account for: time left before the deadline, how long a task takes (can it even be finished in time?), money/career stakes, and momentum from quick wins.
Be decisive and concrete. Never hedge. Reasons must be short (max ~14 words) and tell the user WHY this beats the others.
Return STRICT JSON only.`;

interface Body {
  tasks: Task[];
  nowISO?: string;
}

export async function POST(req: Request) {
  const { tasks }: Body = await req.json();
  const now = new Date();
  const active = (tasks || []).filter((t) => t.status !== "done");

  // Always compute the heuristic first — it's our fallback and our merge base.
  const fallback = heuristicPrioritize(tasks || [], now);

  if (!hasGemini() || active.length === 0) {
    return NextResponse.json(fallback);
  }

  const lines = active
    .map(
      (t) =>
        `- id=${t.id} | "${t.title}" | category=${t.category} | takes=${minutesToLabel(
          t.estimatedMinutes
        )} | deadline=${t.deadline ? countdown(t.deadline, now) : "none"} | status=${t.status}`
    )
    .join("\n");

  const prompt = `Current time: ${now.toString()}.
Here are the user's open tasks:
${lines}

Rank ALL tasks from most to least urgent-to-act-on. Then pick the single best thing to start RIGHT NOW.
Return JSON exactly like:
{
  "ranked": [{ "id": "t1", "priorityScore": 0-100, "reason": "short why" }],
  "rightNowId": "t1",
  "summary": "2-3 sentence coaching note: what's on fire, what to do first, and a nudge to start."
}
Every task id must appear exactly once in "ranked".`;

  const res = await generateJSON<Omit<PrioritizeResult, "engine">>(prompt, SYSTEM, 0.4);

  if (!res.ok || !res.data || !Array.isArray(res.data.ranked)) {
    return NextResponse.json(fallback);
  }

  // Validate: keep only known ids, backfill any the model dropped.
  const ids = new Set(active.map((t) => t.id));
  const seen = new Set<string>();
  const ranked = res.data.ranked
    .filter((r) => r && ids.has(r.id) && !seen.has(r.id) && seen.add(r.id))
    .map((r) => ({
      id: r.id,
      priorityScore: Math.max(0, Math.min(100, Math.round(Number(r.priorityScore) || 0))),
      reason: String(r.reason || "").slice(0, 140),
    }));

  for (const t of active) {
    if (!seen.has(t.id)) {
      const h = fallback.ranked.find((r) => r.id === t.id);
      if (h) ranked.push(h);
    }
  }
  ranked.sort((a, b) => b.priorityScore - a.priorityScore);

  const rightNowId =
    res.data.rightNowId && ids.has(res.data.rightNowId)
      ? res.data.rightNowId
      : ranked[0]?.id ?? null;

  const result: PrioritizeResult = {
    ranked,
    rightNowId,
    summary: String(res.data.summary || fallback.summary),
    engine: "gemini",
  };

  return NextResponse.json(result);
}
