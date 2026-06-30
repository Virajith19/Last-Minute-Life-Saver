"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  Task,
  CalendarEvent,
  EmailItem,
  Habit,
  Goal,
  TaskCategory,
  PrioritizeResult,
  PlanResult,
  AssistantAction,
} from "@/lib/types";
import {
  seedTasks,
  seedCalendar,
  seedEmails,
  seedHabits,
  seedGoals,
} from "@/lib/mockData";
import { heuristicPrioritize } from "@/lib/priority";
import { hoursUntil } from "@/lib/time";

import { RightNowCard } from "./RightNowCard";
import { TaskItem } from "./TaskItem";
import { AddTask } from "./AddTask";
import { Timeline } from "./Timeline";
import { InboxPanel } from "./InboxPanel";
import { HabitsPanel } from "./HabitsPanel";
import { AssistantChat, type ChatMessage } from "./AssistantChat";
import { PlanModal } from "./PlanModal";
import { SectionTitle } from "./ui";
import {
  LifeBuoy,
  ListTodo,
  AlarmClock,
  CheckCircle2,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
} from "lucide-react";

const STORE_KEY = "lms_state_v1";
const uid = () => Math.random().toString(36).slice(2, 9);

function speakText(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.05;
  window.speechSynthesis.speak(u);
}

export function Dashboard() {
  const [hydrated, setHydrated] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  const [prio, setPrio] = useState<Pick<PrioritizeResult, "rightNowId" | "summary" | "engine">>({
    rightNowId: null,
    summary: "",
    engine: "heuristic",
  });
  const [prioLoading, setPrioLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  const [planTask, setPlanTask] = useState<Task | null>(null);
  const [planResult, setPlanResult] = useState<PlanResult | null>(null);
  const [planLoading, setPlanLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);

  // ---------- load / persist ----------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setTasks(s.tasks ?? seedTasks());
        setEvents(s.events ?? seedCalendar());
        setEmails(s.emails ?? seedEmails());
        setHabits(s.habits ?? seedHabits());
        setGoals(s.goals ?? seedGoals());
      } else {
        setTasks(seedTasks());
        setEvents(seedCalendar());
        setEmails(seedEmails());
        setHabits(seedHabits());
        setGoals(seedGoals());
      }
    } catch {
      setTasks(seedTasks());
      setEvents(seedCalendar());
      setEmails(seedEmails());
      setHabits(seedHabits());
      setGoals(seedGoals());
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORE_KEY, JSON.stringify({ tasks, events, emails, habits, goals }));
  }, [hydrated, tasks, events, emails, habits, goals]);

  // ---------- prioritization (AI, with instant heuristic first paint) ----------
  // Signature of the "meaningful" task fields so we don't re-run when only
  // AI-derived score/reason change (which would loop forever).
  const taskSig = useMemo(
    () =>
      tasks
        .map((t) => `${t.id}:${t.status}:${t.deadline}:${t.estimatedMinutes}:${t.category}:${t.title}`)
        .join("|"),
    [tasks]
  );

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  useEffect(() => {
    if (!hydrated) return;
    const current = tasksRef.current;
    if (current.filter((t) => t.status !== "done").length === 0) {
      setPrio({ rightNowId: null, summary: "", engine: "heuristic" });
      return;
    }

    // 1) instant local scoring so the UI never shows a blank/zeroed list
    const local = heuristicPrioritize(current);
    applyRanking(local.ranked);
    setPrio({ rightNowId: local.rightNowId, summary: local.summary, engine: "heuristic" });

    // 2) refine with Gemini
    let cancelled = false;
    setPrioLoading(true);
    (async () => {
      try {
        const res = await fetch("/api/prioritize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tasks: current }),
        });
        const data: PrioritizeResult = await res.json();
        if (cancelled) return;
        applyRanking(data.ranked);
        setPrio({ rightNowId: data.rightNowId, summary: data.summary, engine: data.engine });
      } catch {
        /* keep heuristic */
      } finally {
        if (!cancelled) setPrioLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskSig, hydrated]);

  function applyRanking(ranked: { id: string; priorityScore: number; reason: string }[]) {
    const map = new Map(ranked.map((r) => [r.id, r]));
    setTasks((prev) =>
      prev.map((t) => {
        const r = map.get(t.id);
        return r ? { ...t, priorityScore: r.priorityScore, reason: r.reason } : { ...t, priorityScore: 0 };
      })
    );
  }

  // ---------- derived ----------
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.status === "done" && b.status !== "done") return 1;
      if (b.status === "done" && a.status !== "done") return -1;
      return (b.priorityScore ?? 0) - (a.priorityScore ?? 0);
    });
  }, [tasks]);

  const rightNowTask = useMemo(
    () => tasks.find((t) => t.id === prio.rightNowId && t.status !== "done") ?? null,
    [tasks, prio.rightNowId]
  );

  const stats = useMemo(() => {
    const active = tasks.filter((t) => t.status !== "done");
    const overdue = active.filter((t) => (hoursUntil(t.deadline) ?? 1) < 0).length;
    const dueToday = active.filter((t) => {
      const h = hoursUntil(t.deadline);
      return h !== null && h >= 0 && h <= 24;
    }).length;
    const done = tasks.filter((t) => t.status === "done").length;
    return { open: active.length, overdue, dueToday, done };
  }, [tasks]);

  // ---------- task ops ----------
  const addTaskRaw = useCallback(
    (input: {
      title: string;
      category?: TaskCategory;
      estimatedMinutes?: number;
      deadlineHours?: number | null;
      source?: Task["source"];
    }) => {
      const t: Task = {
        id: uid(),
        title: input.title,
        category: input.category ?? "personal",
        estimatedMinutes: input.estimatedMinutes ?? 30,
        deadline:
          input.deadlineHours != null
            ? new Date(Date.now() + input.deadlineHours * 36e5).toISOString()
            : undefined,
        status: "todo",
        source: input.source ?? "manual",
      };
      setTasks((prev) => [t, ...prev]);
      return t;
    },
    []
  );

  const toggleTask = useCallback((task: Task) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
      )
    );
  }, []);

  const toggleSub = useCallback((taskId: string, subId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks?.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) }
          : t
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const startFocus = useCallback((task: Task) => {
    const dur = Math.min(task.estimatedMinutes, 60);
    const ev: CalendarEvent = {
      id: uid(),
      title: `Focus: ${task.title}`,
      start: new Date().toISOString(),
      end: new Date(Date.now() + dur * 6e4).toISOString(),
      kind: "focus",
      taskId: task.id,
    };
    setEvents((prev) => [...prev, ev]);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: "in_progress" } : t)));
  }, []);

  // ---------- autonomous planning ----------
  const openPlan = useCallback(
    async (task: Task) => {
      setPlanTask(task);
      setPlanResult(null);
      setPlanLoading(true);
      try {
        const res = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ task, events }),
        });
        setPlanResult(await res.json());
      } catch {
        setPlanResult(null);
      } finally {
        setPlanLoading(false);
      }
    },
    [events]
  );

  const applyPlan = useCallback(() => {
    if (!planTask || !planResult) return;
    const subtasks = planResult.subtasks.map((s) => ({
      id: uid(),
      title: s.title,
      estimatedMinutes: s.estimatedMinutes,
      done: false,
    }));
    setTasks((prev) =>
      prev.map((t) => (t.id === planTask.id ? { ...t, subtasks, status: "in_progress" } : t))
    );
    // Block the first step into the calendar right now.
    const first = subtasks[0];
    if (first) {
      setEvents((prev) => [
        ...prev,
        {
          id: uid(),
          title: `Focus: ${first.title}`,
          start: new Date().toISOString(),
          end: new Date(Date.now() + first.estimatedMinutes * 6e4).toISOString(),
          kind: "focus",
          taskId: planTask.id,
        },
      ]);
    }
    setPlanTask(null);
    setPlanResult(null);
  }, [planTask, planResult]);

  // ---------- email scan ----------
  const scanEmails = useCallback(async () => {
    setScanning(true);
    try {
      const res = await fetch("/api/scan-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails }),
      });
      const data = await res.json();
      if (Array.isArray(data.emails)) {
        // preserve "converted" flags
        setEmails((prev) =>
          data.emails.map((e: EmailItem) => ({
            ...e,
            converted: prev.find((p) => p.id === e.id)?.converted ?? false,
          }))
        );
      }
    } catch {
      /* ignore */
    } finally {
      setScanning(false);
    }
  }, [emails]);

  const convertEmail = useCallback(
    (email: EmailItem) => {
      const s = email.suggestedTask;
      if (!s) return;
      addTaskRaw({
        title: s.title,
        category: s.category,
        estimatedMinutes: s.estimatedMinutes,
        deadlineHours: s.deadline ? (new Date(s.deadline).getTime() - Date.now()) / 36e5 : null,
        source: "email",
      });
      setEmails((prev) => prev.map((e) => (e.id === email.id ? { ...e, converted: true } : e)));
    },
    [addTaskRaw]
  );

  // ---------- habits ----------
  const toggleHabit = useCallback((id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              doneToday: !h.doneToday,
              streak: h.doneToday ? Math.max(0, h.streak - 1) : h.streak + 1,
              history: [...h.history.slice(1), !h.doneToday],
            }
          : h
      )
    );
  }, []);

  // ---------- assistant ----------
  const runActions = useCallback(
    (actions: AssistantAction[]) => {
      for (const a of actions) {
        if (a.type === "add_task" && a.payload) {
          const p = a.payload as Record<string, unknown>;
          addTaskRaw({
            title: String(p.title || "New task"),
            category: (p.category as TaskCategory) || "personal",
            estimatedMinutes: Number(p.estimatedMinutes) || 30,
            deadlineHours: p.deadlineHoursFromNow != null ? Number(p.deadlineHoursFromNow) : null,
          });
        } else if (a.type === "complete_task" && a.payload) {
          const q = String((a.payload as Record<string, unknown>).titleQuery || "").toLowerCase();
          const match = tasksRef.current.find(
            (t) => t.status !== "done" && t.title.toLowerCase().includes(q)
          );
          if (match) toggleTask(match);
        } else if (a.type === "plan_task" && a.payload) {
          const q = String((a.payload as Record<string, unknown>).titleQuery || "").toLowerCase();
          const match = tasksRef.current.find((t) => t.title.toLowerCase().includes(q));
          if (match) openPlan(match);
        }
      }
    },
    [addTaskRaw, toggleTask, openPlan]
  );

  const sendChat = useCallback(
    async (text: string) => {
      const next = [...messages, { role: "user" as const, content: text }];
      setMessages(next);
      setChatBusy(true);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: next, tasks: tasksRef.current }),
        });
        const data = await res.json();
        const reply = String(data.reply || "Okay!");
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
        if (Array.isArray(data.actions)) runActions(data.actions);
        if (speakReplies) speakText(reply);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "I hit a snag reaching the AI. Try again in a moment." },
        ]);
      } finally {
        setChatBusy(false);
      }
    },
    [messages, runActions, speakReplies]
  );

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORE_KEY);
    setTasks(seedTasks());
    setEvents(seedCalendar());
    setEmails(seedEmails());
    setHabits(seedHabits());
    setGoals(seedGoals());
    setMessages([]);
  }, []);

  if (!hydrated) {
    return (
      <div className="grid min-h-screen place-items-center text-gray-500">
        <div className="flex items-center gap-2">
          <LifeBuoy className="animate-spin text-brand-400" /> Loading your day…
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-600/30">
            <LifeBuoy className="text-white" size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-white">Last-Minute Life Saver</h1>
            <p className="text-xs text-gray-400">
              {new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })} ·{" "}
              <span className="inline-flex items-center gap-1">
                <Sparkles size={11} className="text-brand-400" />
                {prio.engine === "gemini" ? "Gemini connected" : "Smart engine (add Gemini key for more)"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSpeakReplies((v) => !v)}
            className={`btn ${speakReplies ? "bg-brand-600 text-white" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
            title="Toggle spoken replies"
          >
            {speakReplies ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="hidden sm:inline">Voice</span>
          </button>
          <button onClick={resetDemo} className="btn-ghost" title="Reset demo data">
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      {/* Stats strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={ListTodo} label="Open tasks" value={stats.open} tone="default" />
        <StatCard icon={AlarmClock} label="Overdue" value={stats.overdue} tone={stats.overdue ? "danger" : "default"} />
        <StatCard icon={AlarmClock} label="Due ≤ 24h" value={stats.dueToday} tone={stats.dueToday ? "warn" : "default"} />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.done} tone="good" />
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left + center */}
        <div className="space-y-6 lg:col-span-2">
          <RightNowCard
            task={rightNowTask}
            summary={prio.summary}
            engine={prio.engine}
            loading={prioLoading}
            onStart={startFocus}
            onPlan={openPlan}
            onDone={toggleTask}
            onSpeak={speakText}
          />

          <AddTask onAdd={addTaskRaw} />

          <div>
            <SectionTitle
              icon={ListTodo}
              title="Your tasks, prioritized"
              right={
                prioLoading ? (
                  <span className="text-xs text-brand-300">↻ re-prioritizing…</span>
                ) : (
                  <span className="text-xs text-gray-500">{stats.open} open</span>
                )
              }
            />
            <div className="space-y-2">
              {sortedTasks.length === 0 ? (
                <div className="card p-8 text-center text-sm text-gray-500">
                  No tasks yet — add one above or scan your inbox.
                </div>
              ) : (
                sortedTasks.map((t, i) => (
                  <TaskItem
                    key={t.id}
                    task={t}
                    rank={i + 1}
                    onPlan={openPlan}
                    onToggle={toggleTask}
                    onToggleSub={toggleSub}
                    onDelete={deleteTask}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <AssistantChat
            messages={messages}
            busy={chatBusy}
            speakReplies={speakReplies}
            onSend={sendChat}
            onSpeak={speakText}
          />
          <Timeline events={events} />
          <InboxPanel emails={emails} scanning={scanning} onScan={scanEmails} onConvert={convertEmail} />
          <HabitsPanel habits={habits} goals={goals} onToggleHabit={toggleHabit} />
        </div>
      </div>

      <footer className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-gray-600">
        Built with Next.js + Google Gemini · Calendar / Gmail / Tasks-ready · The Last-Minute Life Saver
      </footer>

      <PlanModal
        task={planTask}
        plan={planResult}
        loading={planLoading}
        onClose={() => setPlanTask(null)}
        onApply={applyPlan}
      />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof ListTodo;
  label: string;
  value: number;
  tone: "default" | "danger" | "warn" | "good";
}) {
  const tones = {
    default: "text-gray-200",
    danger: "text-red-300",
    warn: "text-amber-300",
    good: "text-emerald-300",
  };
  return (
    <div className="card flex items-center gap-3 p-3.5">
      <span className={`grid h-9 w-9 place-items-center rounded-xl bg-white/5 ${tones[tone]}`}>
        <Icon size={17} />
      </span>
      <div>
        <p className={`text-xl font-bold leading-none ${tones[tone]}`}>{value}</p>
        <p className="mt-1 text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}
