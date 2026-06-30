"use client";

import type { Task, PlanResult } from "@/lib/types";
import { minutesToLabel } from "@/lib/time";
import { X, ListChecks, Clock, Sparkles, Plus, Loader2 } from "lucide-react";

export function PlanModal({
  task,
  plan,
  loading,
  onClose,
  onApply,
}: {
  task: Task | null;
  plan: PlanResult | null;
  loading: boolean;
  onClose: () => void;
  onApply: () => void;
}) {
  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg animate-fade-up p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600/30 text-brand-300">
              <ListChecks size={18} />
            </span>
            <div>
              <h3 className="font-semibold text-gray-100">Autonomous plan</h3>
              <p className="text-xs text-gray-500">{task.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
            <Loader2 size={28} className="animate-spin text-brand-400" />
            <p className="text-sm">Breaking this down and finding time in your day…</p>
          </div>
        ) : plan ? (
          <>
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-500/20 bg-brand-500/5 p-3">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-brand-300" />
              <p className="text-sm text-gray-200">{plan.summary}</p>
            </div>

            <div className="mt-4 space-y-2">
              {plan.subtasks.map((s, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-800/50 p-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/5 text-xs font-bold text-brand-300">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-gray-100">{s.title}</span>
                  {plan.schedule[i]?.suggestedSlot && (
                    <span className="chip shrink-0 bg-white/5 text-gray-400">
                      <Clock size={11} /> {plan.schedule[i].suggestedSlot}
                    </span>
                  )}
                  <span className="shrink-0 text-xs text-gray-500">{minutesToLabel(s.estimatedMinutes)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="chip bg-white/5 text-[10px] text-gray-400">
                <Sparkles size={11} /> {plan.engine === "gemini" ? "Planned by Gemini" : "Smart engine"}
              </span>
              <div className="flex gap-2">
                <button onClick={onClose} className="btn-ghost">
                  Cancel
                </button>
                <button onClick={onApply} className="btn-primary">
                  <Plus size={15} /> Add steps to task
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500">Couldn&apos;t build a plan. Try again.</p>
        )}
      </div>
    </div>
  );
}
