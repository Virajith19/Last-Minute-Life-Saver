"use client";

import type { Task } from "@/lib/types";
import { countdown, minutesToLabel, urgencyLevel } from "@/lib/time";
import { CategoryChip } from "./ui";
import { Zap, Play, ListChecks, Check, Sparkles, Volume2 } from "lucide-react";

export function RightNowCard({
  task,
  summary,
  engine,
  loading,
  onStart,
  onPlan,
  onDone,
  onSpeak,
}: {
  task: Task | null;
  summary: string;
  engine: "gemini" | "heuristic";
  loading: boolean;
  onStart: (t: Task) => void;
  onPlan: (t: Task) => void;
  onDone: (t: Task) => void;
  onSpeak: (text: string) => void;
}) {
  const level = task ? urgencyLevel(task.deadline) : "none";
  const accent =
    level === "overdue" || level === "critical"
      ? "from-orange-500/20 to-red-500/10 ring-orange-500/30"
      : level === "soon"
        ? "from-amber-500/20 to-brand-600/10 ring-amber-500/30"
        : "from-brand-600/25 to-violet-600/10 ring-brand-500/30";

  return (
    <div className={`card relative overflow-hidden bg-gradient-to-br ${accent} ring-1`}>
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-200">
            <Zap size={14} className="text-amber-300" />
            Do this right now
          </div>
          <span className="chip bg-white/10 text-[10px] text-gray-300">
            <Sparkles size={11} className="text-brand-300" />
            {engine === "gemini" ? "Gemini" : "Smart engine"}
          </span>
        </div>

        {loading && !task ? (
          <div className="animate-pulse space-y-3">
            <div className="h-6 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-1/2 rounded bg-white/10" />
          </div>
        ) : task ? (
          <>
            <h1 className="text-xl font-bold leading-snug text-white sm:text-2xl">{task.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <CategoryChip category={task.category} />
              <span className="chip bg-white/10 text-gray-200">⏱ {minutesToLabel(task.estimatedMinutes)}</span>
              <span
                className={`chip ${
                  level === "overdue" || level === "critical"
                    ? "bg-red-500/20 text-red-200"
                    : "bg-white/10 text-gray-200"
                }`}
              >
                ⏰ {countdown(task.deadline)}
              </span>
            </div>

            {task.reason && (
              <p className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-gray-200">
                <span className="font-semibold text-brand-300">Why now: </span>
                {task.reason}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => onStart(task)}>
                <Play size={15} /> Start focus
              </button>
              <button className="btn-ghost" onClick={() => onPlan(task)}>
                <ListChecks size={15} /> Auto-plan it
              </button>
              <button className="btn-ghost" onClick={() => onDone(task)}>
                <Check size={15} /> Mark done
              </button>
            </div>
          </>
        ) : (
          <p className="py-4 text-lg font-medium text-gray-200">
            🎉 Nothing on fire — you&apos;re ahead of the game. Add a task or get ahead on a goal.
          </p>
        )}

        {summary && (
          <div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4">
            <p className="text-sm leading-relaxed text-gray-300">
              <span className="font-semibold text-gray-100">Coach: </span>
              {summary}
            </p>
            <button
              onClick={() => onSpeak(summary)}
              title="Read aloud"
              className="shrink-0 rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
            >
              <Volume2 size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
