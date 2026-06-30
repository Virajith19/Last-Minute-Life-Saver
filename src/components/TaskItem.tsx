"use client";

import { useState } from "react";
import type { Task } from "@/lib/types";
import { countdown, minutesToLabel, urgencyLevel } from "@/lib/time";
import { CategoryChip } from "./ui";
import { ChevronDown, ListChecks, Check, Circle, Trash2, Flame } from "lucide-react";

const BAR: Record<string, string> = {
  overdue: "bg-red-500",
  critical: "bg-orange-500",
  soon: "bg-amber-400",
  later: "bg-brand-500",
  none: "bg-gray-600",
};

export function TaskItem({
  task,
  rank,
  onPlan,
  onToggle,
  onToggleSub,
  onDelete,
}: {
  task: Task;
  rank: number;
  onPlan: (t: Task) => void;
  onToggle: (t: Task) => void;
  onToggleSub: (taskId: string, subId: string) => void;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const level = urgencyLevel(task.deadline);
  const done = task.status === "done";
  const score = task.priorityScore ?? 0;
  const hasSubs = (task.subtasks?.length ?? 0) > 0;

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border border-white/5 bg-ink-800/60 transition hover:border-white/10 ${
        done ? "opacity-50" : ""
      }`}
    >
      <div className={`absolute left-0 top-0 h-full w-1 ${BAR[level]}`} />
      <div className="flex items-start gap-3 p-3 pl-4">
        <button
          onClick={() => onToggle(task)}
          className="mt-0.5 shrink-0 text-gray-400 transition hover:text-emerald-400"
          title={done ? "Mark not done" : "Mark done"}
        >
          {done ? <Check size={20} className="text-emerald-400" /> : <Circle size={20} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`font-medium leading-snug ${done ? "line-through text-gray-400" : "text-gray-100"}`}>
              {rank <= 3 && !done && score >= 60 && (
                <Flame size={14} className="mr-1 inline text-orange-400" />
              )}
              {task.title}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <span
                className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-xs font-bold text-brand-300"
                title="AI priority score"
              >
                {score}
              </span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <CategoryChip category={task.category} />
            <span className="chip bg-white/5 text-gray-300">⏱ {minutesToLabel(task.estimatedMinutes)}</span>
            <span
              className={`chip ${
                level === "overdue"
                  ? "bg-red-500/15 text-red-300"
                  : level === "critical"
                    ? "bg-orange-500/15 text-orange-300"
                    : "bg-white/5 text-gray-300"
              }`}
            >
              ⏰ {countdown(task.deadline)}
            </span>
            {task.source !== "manual" && (
              <span className="chip bg-white/5 text-gray-400">via {task.source}</span>
            )}
          </div>

          {task.reason && !done && (
            <p className="mt-2 text-xs italic text-gray-400">{task.reason}</p>
          )}

          {(hasSubs || task.notes) && (
            <button
              onClick={() => setOpen((v) => !v)}
              className="mt-2 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200"
            >
              <ChevronDown size={13} className={`transition ${open ? "rotate-180" : ""}`} />
              {hasSubs ? `${task.subtasks!.filter((s) => s.done).length}/${task.subtasks!.length} steps` : "details"}
            </button>
          )}

          {open && (
            <div className="mt-2 space-y-1.5 border-l border-white/10 pl-3">
              {task.notes && <p className="text-xs text-gray-400">{task.notes}</p>}
              {task.subtasks?.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onToggleSub(task.id, s.id)}
                  className="flex w-full items-center gap-2 text-left text-xs text-gray-300 hover:text-white"
                >
                  {s.done ? (
                    <Check size={13} className="shrink-0 text-emerald-400" />
                  ) : (
                    <Circle size={13} className="shrink-0 text-gray-500" />
                  )}
                  <span className={s.done ? "line-through text-gray-500" : ""}>{s.title}</span>
                  <span className="ml-auto shrink-0 text-gray-500">{minutesToLabel(s.estimatedMinutes)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 border-t border-white/5 px-3 py-1.5 opacity-0 transition group-hover:opacity-100">
        <button
          onClick={() => onPlan(task)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-brand-300 hover:bg-white/5"
        >
          <ListChecks size={13} /> Auto-plan
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-500 hover:bg-white/5 hover:text-red-300"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}
