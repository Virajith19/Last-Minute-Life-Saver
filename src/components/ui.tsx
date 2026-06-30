"use client";

import type { TaskCategory } from "@/lib/types";
import { urgencyLevel } from "@/lib/time";
import {
  GraduationCap,
  Receipt,
  Users,
  Briefcase,
  User,
  Mic,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_META: Record<
  TaskCategory,
  { label: string; icon: LucideIcon; text: string; bg: string; dot: string }
> = {
  assignment: { label: "Assignment", icon: GraduationCap, text: "text-sky-300", bg: "bg-sky-500/10", dot: "bg-sky-400" },
  bill: { label: "Bill", icon: Receipt, text: "text-emerald-300", bg: "bg-emerald-500/10", dot: "bg-emerald-400" },
  meeting: { label: "Meeting", icon: Users, text: "text-violet-300", bg: "bg-violet-500/10", dot: "bg-violet-400" },
  interview: { label: "Interview", icon: Mic, text: "text-amber-300", bg: "bg-amber-500/10", dot: "bg-amber-400" },
  work: { label: "Work", icon: Briefcase, text: "text-indigo-300", bg: "bg-indigo-500/10", dot: "bg-indigo-400" },
  personal: { label: "Personal", icon: User, text: "text-rose-300", bg: "bg-rose-500/10", dot: "bg-rose-400" },
};

export function CategoryChip({ category }: { category: TaskCategory }) {
  const m = CATEGORY_META[category];
  const Icon = m.icon;
  return (
    <span className={`chip ${m.bg} ${m.text}`}>
      <Icon size={12} />
      {m.label}
    </span>
  );
}

const URGENCY_STYLE: Record<string, string> = {
  overdue: "bg-red-500/15 text-red-300 ring-1 ring-red-500/30",
  critical: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30",
  soon: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
  later: "bg-white/5 text-gray-300",
  none: "bg-white/5 text-gray-400",
};

export function UrgencyBadge({ deadline, label }: { deadline?: string; label: string }) {
  const level = urgencyLevel(deadline);
  return <span className={`chip ${URGENCY_STYLE[level]}`}>{label}</span>;
}

/** Small circular progress ring (SVG). */
export function Ring({
  value,
  size = 44,
  stroke = 4,
  color = "#818cf8",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <span className="absolute text-[11px] font-semibold text-gray-200">{children}</span>
    </div>
  );
}

export function SectionTitle({
  icon: Icon,
  title,
  right,
}: {
  icon: LucideIcon;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
        <Icon size={15} className="text-brand-400" />
        {title}
      </h2>
      {right}
    </div>
  );
}
