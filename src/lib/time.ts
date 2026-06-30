// ============================================================
//  Time + deadline helpers
// ============================================================

export function hoursUntil(iso?: string, now: Date = new Date()): number | null {
  if (!iso) return null;
  return (new Date(iso).getTime() - now.getTime()) / 36e5;
}

export function isOverdue(iso?: string, now: Date = new Date()): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < now.getTime();
}

/** "in 3h 20m", "in 2 days", "5h overdue", "—". */
export function countdown(iso?: string, now: Date = new Date()): string {
  if (!iso) return "no deadline";
  const ms = new Date(iso).getTime() - now.getTime();
  const overdue = ms < 0;
  const abs = Math.abs(ms);
  const mins = Math.round(abs / 6e4);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  let label: string;
  if (days >= 1) label = `${days}d ${hrs % 24}h`;
  else if (hrs >= 1) label = `${hrs}h ${mins % 60}m`;
  else label = `${mins}m`;

  return overdue ? `${label} overdue` : `in ${label}`;
}

/** Urgency bucket used purely for colour-coding the UI. */
export function urgencyLevel(
  iso?: string,
  now: Date = new Date()
): "overdue" | "critical" | "soon" | "later" | "none" {
  const h = hoursUntil(iso, now);
  if (h === null) return "none";
  if (h < 0) return "overdue";
  if (h <= 6) return "critical";
  if (h <= 24) return "soon";
  return "later";
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDayTime(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const sameDay = d.toDateString() === today.toDateString();
  const isTomorrow = d.toDateString() === tomorrow.toDateString();

  const time = formatClock(iso);
  if (sameDay) return `Today ${time}`;
  if (isTomorrow) return `Tomorrow ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} ${time}`;
}

export function minutesToLabel(m: number): string {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
}
