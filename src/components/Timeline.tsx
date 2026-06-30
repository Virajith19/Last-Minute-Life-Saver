"use client";

import type { CalendarEvent } from "@/lib/types";
import { formatClock } from "@/lib/time";
import { SectionTitle } from "./ui";
import { CalendarDays, Target } from "lucide-react";

export function Timeline({ events }: { events: CalendarEvent[] }) {
  const sorted = [...events].sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const now = Date.now();

  return (
    <div className="card p-4">
      <SectionTitle
        icon={CalendarDays}
        title="Today's schedule"
        right={<span className="text-xs text-gray-500">Google Calendar</span>}
      />
      {sorted.length === 0 ? (
        <p className="py-4 text-sm text-gray-500">No events today.</p>
      ) : (
        <ol className="relative space-y-1 border-l border-white/10 pl-4">
          {sorted.map((e) => {
            const start = +new Date(e.start);
            const end = +new Date(e.end);
            const isNow = now >= start && now <= end;
            const isPast = now > end;
            const focus = e.kind === "focus";
            return (
              <li key={e.id} className="relative py-1.5">
                <span
                  className={`absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full ring-4 ring-ink-850 ${
                    isNow ? "bg-brand-400 animate-pulse-ring" : focus ? "bg-emerald-400" : isPast ? "bg-gray-600" : "bg-gray-400"
                  }`}
                />
                <div
                  className={`rounded-lg border px-3 py-2 ${
                    focus
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : isNow
                        ? "border-brand-500/40 bg-brand-500/10"
                        : "border-white/5 bg-white/[0.02]"
                  } ${isPast ? "opacity-50" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-medium ${focus ? "text-emerald-200" : "text-gray-100"}`}>
                      {focus && <Target size={12} className="mr-1 inline" />}
                      {e.title}
                    </span>
                    <span className="shrink-0 text-xs text-gray-400">
                      {formatClock(e.start)}–{formatClock(e.end)}
                    </span>
                  </div>
                  {e.location && <p className="mt-0.5 text-xs text-gray-500">📍 {e.location}</p>}
                  {isNow && <p className="mt-0.5 text-xs font-medium text-brand-300">● happening now</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
