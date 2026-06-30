"use client";

import { useState } from "react";
import type { TaskCategory } from "@/lib/types";
import { useVoice } from "@/lib/useVoice";
import { CATEGORY_META } from "./ui";
import { Plus, Mic, MicOff } from "lucide-react";

const DEADLINES: { label: string; hours: number | null }[] = [
  { label: "No deadline", hours: null },
  { label: "In 2 hours", hours: 2 },
  { label: "Tonight", hours: 8 },
  { label: "Tomorrow", hours: 24 },
  { label: "In 3 days", hours: 72 },
];

export function AddTask({
  onAdd,
}: {
  onAdd: (t: { title: string; category: TaskCategory; estimatedMinutes: number; deadlineHours: number | null; source: "manual" | "voice" }) => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("assignment");
  const [minutes, setMinutes] = useState(30);
  const [deadlineIdx, setDeadlineIdx] = useState(3);
  const [fromVoice, setFromVoice] = useState(false);

  const { supported, listening, interim, start, stop } = useVoice((text) => {
    setTitle((prev) => (prev ? `${prev} ${text}` : text));
    setFromVoice(true);
  });

  function submit() {
    const t = title.trim();
    if (!t) return;
    onAdd({
      title: t,
      category,
      estimatedMinutes: minutes,
      deadlineHours: DEADLINES[deadlineIdx].hours,
      source: fromVoice ? "voice" : "manual",
    });
    setTitle("");
    setFromVoice(false);
  }

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <input
          value={listening && interim ? `${title} ${interim}`.trim() : title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Add a task… e.g. 'Finish lab report by tomorrow'"
          className="flex-1 rounded-xl border border-white/10 bg-ink-900/60 px-4 py-2.5 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-brand-500/50"
        />
        {supported && (
          <button
            onClick={listening ? stop : start}
            title={listening ? "Stop" : "Speak your task"}
            className={`btn ${
              listening
                ? "animate-pulse-ring bg-red-500/90 text-white"
                : "bg-white/5 text-gray-200 hover:bg-white/10"
            }`}
          >
            {listening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        )}
        <button onClick={submit} className="btn-primary">
          <Plus size={16} /> Add
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TaskCategory)}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-2 py-1.5 text-gray-200 outline-none"
        >
          {(Object.keys(CATEGORY_META) as TaskCategory[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_META[c].label}
            </option>
          ))}
        </select>

        <select
          value={deadlineIdx}
          onChange={(e) => setDeadlineIdx(Number(e.target.value))}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-2 py-1.5 text-gray-200 outline-none"
        >
          {DEADLINES.map((d, i) => (
            <option key={d.label} value={i}>
              {d.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-900/60 px-2 py-1.5 text-gray-300">
          <span>⏱</span>
          <input
            type="range"
            min={10}
            max={180}
            step={10}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-24 accent-brand-500"
          />
          <span className="w-12 tabular-nums">{minutes}m</span>
        </div>

        {listening && <span className="text-red-300">● listening… speak now</span>}
      </div>
    </div>
  );
}
