import { NextResponse } from "next/server";
import type { Task, AssistantResult } from "@/lib/types";
import { generateJSON, hasGemini } from "@/lib/gemini";
import { countdown } from "@/lib/time";

export const runtime = "nodejs";

const SYSTEM = `You are "Life Saver", a warm but no-nonsense productivity companion (think a great chief-of-staff).
You can chat AND take actions in the app. You help the user beat deadlines: prioritize, plan, and actually start tasks.
Keep replies tight (1-4 sentences), encouraging, and specific. If the user wants to add, finish, or plan a task, emit a matching action.
You receive the user's current task list for context. Return STRICT JSON only.`;

interface Body {
  messages: { role: "user" | "assistant"; content: string }[];
  tasks: Task[];
}

function heuristicReply(messages: Body["messages"], tasks: Task[]): AssistantResult {
  const last = messages[messages.length - 1]?.content || "";
  const lower = last.toLowerCase();

  // very small intent detector for the no-key demo path
  if (/^(add|remind me to|i need to|create task)/.test(lower)) {
    const title = last.replace(/^(add|remind me to|i need to|create task)[:\s]*/i, "").trim();
    return {
      reply: `Added "${title}" to your list. Want me to break it into steps and find time for it?`,
      actions: [{ type: "add_task", payload: { title } }],
      engine: "heuristic",
    };
  }
  if (/what.*(do|next|first|now)/.test(lower)) {
    const top = [...tasks]
      .filter((t) => t.status !== "done")
      .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))[0];
    return {
      reply: top
        ? `Start with "${top.title}" — it's due ${countdown(top.deadline)}. Want a step-by-step plan?`
        : "You're all caught up! Great moment to get ahead on something.",
      actions: [],
      engine: "heuristic",
    };
  }
  return {
    reply:
      "I'm your Life Saver — tell me what you need to get done and I'll prioritize it, plan it, and keep you on track. (Add a Gemini API key to unlock smarter conversation.)",
    actions: [],
    engine: "heuristic",
  };
}

export async function POST(req: Request) {
  const { messages, tasks }: Body = await req.json();

  if (!hasGemini()) {
    return NextResponse.json(heuristicReply(messages || [], tasks || []));
  }

  const taskCtx =
    (tasks || [])
      .filter((t) => t.status !== "done")
      .map((t) => `- "${t.title}" (${t.category}, due ${countdown(t.deadline)})`)
      .join("\n") || "no open tasks";

  const convo = (messages || [])
    .slice(-8)
    .map((m) => `${m.role === "user" ? "User" : "You"}: ${m.content}`)
    .join("\n");

  const prompt = `Current time: ${new Date().toString()}.
User's open tasks:
${taskCtx}

Conversation so far:
${convo}

Reply to the user. If they want to add / complete / plan a task, include an action.
Return JSON exactly like:
{
  "reply": "your message",
  "actions": [
    { "type": "add_task", "payload": { "title": "...", "category": "assignment|bill|meeting|interview|work|personal", "estimatedMinutes": 30, "deadlineHoursFromNow": 24 } },
    { "type": "complete_task", "payload": { "titleQuery": "partial task title" } },
    { "type": "plan_task", "payload": { "titleQuery": "partial task title" } }
  ]
}
Use an empty actions array if no action is needed.`;

  const res = await generateJSON<AssistantResult>(prompt, SYSTEM, 0.6);
  if (!res.ok || !res.data || typeof res.data.reply !== "string") {
    return NextResponse.json(heuristicReply(messages || [], tasks || []));
  }

  return NextResponse.json({
    reply: res.data.reply,
    actions: Array.isArray(res.data.actions) ? res.data.actions.slice(0, 4) : [],
    engine: "gemini",
  } satisfies AssistantResult);
}
