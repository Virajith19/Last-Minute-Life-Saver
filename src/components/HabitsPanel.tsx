"use client";

import type { Habit, Goal } from "@/lib/types";
import { countdown } from "@/lib/time";
import { Ring, SectionTitle } from "./ui";
import { Flame, Target, Trophy } from "lucide-react";

export function HabitsPanel({
  habits,
  goals,
  onToggleHabit,
}: {
  habits: Habit[];
  goals: Goal[];
  onToggleHabit: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle icon={Flame} title="Habits" />
        <ul className="space-y-2">
          {habits.map((h) => (
            <li key={h.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-800/50 p-2.5">
              <button
                onClick={() => onToggleHabit(h.id)}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg transition ${
                  h.doneToday ? "bg-emerald-500/20 ring-1 ring-emerald-500/40" : "bg-white/5 hover:bg-white/10"
                }`}
                title={h.doneToday ? "Done today" : "Mark done today"}
              >
                {h.emoji}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-100">{h.title}</p>
                <div className="mt-1 flex items-center gap-1">
                  {h.history.map((d, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-4 rounded-full ${d ? "bg-emerald-400" : "bg-white/10"}`}
                    />
                  ))}
                </div>
              </div>
              <span className="chip shrink-0 bg-orange-500/10 text-orange-300">
                <Flame size={12} /> {h.streak}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card p-4">
        <SectionTitle icon={Trophy} title="Goals" />
        <ul className="space-y-3">
          {goals.map((g) => (
            <li key={g.id} className="flex items-center gap-3">
              <Ring value={g.progress} color={g.progress >= 75 ? "#34d399" : "#818cf8"}>
                {g.progress}%
              </Ring>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-100">
                  {g.emoji} {g.title}
                </p>
                {g.due && (
                  <p className="text-xs text-gray-500">
                    <Target size={11} className="mr-1 inline" />
                    target {countdown(g.due)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
