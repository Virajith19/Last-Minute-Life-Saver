import { NextResponse } from "next/server";
import type { EmailItem, TaskCategory } from "@/lib/types";
import { generateJSON, hasGemini } from "@/lib/gemini";

export const runtime = "nodejs";

const SYSTEM = `You scan a user's inbox and extract ACTIONABLE commitments (bills to pay, assignments/reports due, interviews to prep for, meetings).
Ignore newsletters, promotions and pure FYI mail. For each actionable email, infer a task title (verb-first), a category, an effort estimate in minutes, and a deadline if one is stated or implied.
Return STRICT JSON only.`;

const H = 36e5;

/** Keyword fallback when Gemini is unavailable. */
function heuristicScan(emails: EmailItem[]): EmailItem[] {
  return emails.map((e) => {
    const text = `${e.subject} ${e.snippet}`.toLowerCase();
    let suggested: EmailItem["suggestedTask"] | undefined;
    if (/(bill|due|payment|invoice|₹|\$)/.test(text) && /(due|pay|late fee)/.test(text)) {
      suggested = {
        title: `Pay: ${e.subject.replace(/your |bill|—.*/gi, "").trim() || "bill"}`,
        category: "bill",
        estimatedMinutes: 10,
        deadline: new Date(Date.now() + 24 * H).toISOString(),
        why: "Mentions a payment that's due — avoid late fees.",
      };
    } else if (/interview/.test(text)) {
      suggested = {
        title: "Prep for interview",
        category: "interview",
        estimatedMinutes: 120,
        deadline: new Date(Date.now() + 24 * H).toISOString(),
        why: "Interview confirmed — preparation is high stakes.",
      };
    } else if (/(report|assignment|submission|submit|portal|deadline)/.test(text)) {
      suggested = {
        title: `Submit: ${e.subject.replace(/reminder:?/gi, "").trim()}`,
        category: "assignment",
        estimatedMinutes: 90,
        deadline: new Date(Date.now() + 2 * 24 * H).toISOString(),
        why: "An academic submission is closing soon.",
      };
    }
    return { ...e, suggestedTask: suggested };
  });
}

export async function POST(req: Request) {
  const { emails }: { emails: EmailItem[] } = await req.json();
  const list = emails || [];

  const fallback = heuristicScan(list);
  if (!hasGemini()) return NextResponse.json({ emails: fallback, engine: "heuristic" });

  const block = list
    .map((e) => `id=${e.id}\nfrom: ${e.from}\nsubject: ${e.subject}\nbody: ${e.snippet}`)
    .join("\n---\n");

  const prompt = `Current time: ${new Date().toString()}.
Inbox:
${block}

For ONLY the actionable emails, produce a task. Return JSON exactly like:
{
  "items": [
    {
      "id": "e1",
      "task": { "title": "verb-first", "category": "bill|assignment|interview|meeting|work|personal", "estimatedMinutes": 30, "deadlineHoursFromNow": 24, "why": "short reason" }
    }
  ]
}
Omit non-actionable emails (newsletters, promos) entirely.`;

  type AiItem = {
    id: string;
    task: {
      title: string;
      category: TaskCategory;
      estimatedMinutes: number;
      deadlineHoursFromNow?: number;
      why: string;
    };
  };
  const res = await generateJSON<{ items: AiItem[] }>(prompt, SYSTEM, 0.3);

  if (!res.ok || !res.data || !Array.isArray(res.data.items)) {
    return NextResponse.json({ emails: fallback, engine: "heuristic" });
  }

  const byId = new Map(res.data.items.map((i) => [i.id, i]));
  const merged = list.map((e) => {
    const ai = byId.get(e.id);
    if (!ai || !ai.task) return { ...e, suggestedTask: undefined };
    const hrs = Number(ai.task.deadlineHoursFromNow);
    return {
      ...e,
      suggestedTask: {
        title: String(ai.task.title).slice(0, 160),
        category: ai.task.category,
        estimatedMinutes: Math.max(5, Math.min(240, Math.round(Number(ai.task.estimatedMinutes) || 30))),
        deadline: Number.isFinite(hrs) ? new Date(Date.now() + hrs * H).toISOString() : undefined,
        why: String(ai.task.why || "").slice(0, 140),
      },
    };
  });

  return NextResponse.json({ emails: merged, engine: "gemini" });
}
