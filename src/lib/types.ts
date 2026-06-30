// ============================================================
//  Shared domain types for The Last-Minute Life Saver
// ============================================================

export type TaskCategory =
  | "assignment"
  | "bill"
  | "meeting"
  | "interview"
  | "work"
  | "personal";

export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskSource = "manual" | "email" | "calendar" | "voice";

export interface Subtask {
  id: string;
  title: string;
  estimatedMinutes: number;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  category: TaskCategory;
  /** ISO timestamp of the hard deadline, if any. */
  deadline?: string;
  estimatedMinutes: number;
  status: TaskStatus;
  source: TaskSource;
  subtasks?: Subtask[];

  // ---- AI-derived fields (filled by /api/prioritize) ----
  /** 0–100, higher = do sooner. */
  priorityScore?: number;
  /** Short human reason for the score / placement. */
  reason?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // ISO
  end: string; // ISO
  /** "event" = real commitment, "focus" = AI-blocked work session. */
  kind: "event" | "focus";
  taskId?: string;
  location?: string;
}

export interface EmailItem {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  receivedAt: string; // ISO
  /** Filled by /api/scan-email — a task the AI thinks this email implies. */
  suggestedTask?: {
    title: string;
    category: TaskCategory;
    deadline?: string;
    estimatedMinutes: number;
    why: string;
  };
  /** Whether the user already turned this into a task. */
  converted?: boolean;
}

export interface Habit {
  id: string;
  title: string;
  emoji: string;
  cadence: "daily" | "weekly";
  streak: number;
  doneToday: boolean;
  /** Last 7 entries, most recent last. */
  history: boolean[];
}

export interface Goal {
  id: string;
  title: string;
  emoji: string;
  progress: number; // 0–100
  due?: string; // ISO
}

/** Response shape from /api/prioritize. */
export interface PrioritizeResult {
  ranked: { id: string; priorityScore: number; reason: string }[];
  rightNowId: string | null;
  /** One-paragraph coaching summary of the plan. */
  summary: string;
  /** Whether Gemini produced this or the local fallback did. */
  engine: "gemini" | "heuristic";
}

/** Response shape from /api/plan (autonomous task breakdown). */
export interface PlanResult {
  subtasks: { title: string; estimatedMinutes: number }[];
  /** Suggested ordered steps with when-to-do guidance. */
  schedule: { step: string; suggestedSlot: string }[];
  summary: string;
  engine: "gemini" | "heuristic";
}

export interface AssistantAction {
  type: "add_task" | "complete_task" | "plan_task" | "none";
  payload?: Record<string, unknown>;
}

export interface AssistantResult {
  reply: string;
  actions: AssistantAction[];
  engine: "gemini" | "heuristic";
}
