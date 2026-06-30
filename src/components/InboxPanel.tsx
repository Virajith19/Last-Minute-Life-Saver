"use client";

import type { EmailItem } from "@/lib/types";
import { countdown } from "@/lib/time";
import { CategoryChip, SectionTitle } from "./ui";
import { Mail, Sparkles, Plus, Check, RefreshCw } from "lucide-react";

export function InboxPanel({
  emails,
  scanning,
  onScan,
  onConvert,
}: {
  emails: EmailItem[];
  scanning: boolean;
  onScan: () => void;
  onConvert: (email: EmailItem) => void;
}) {
  const actionable = emails.filter((e) => e.suggestedTask);

  return (
    <div className="card p-4">
      <SectionTitle
        icon={Mail}
        title="Inbox → tasks"
        right={
          <button
            onClick={onScan}
            disabled={scanning}
            className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-xs text-brand-300 hover:bg-white/10"
          >
            <RefreshCw size={12} className={scanning ? "animate-spin" : ""} />
            {scanning ? "Scanning…" : "Scan with AI"}
          </button>
        }
      />

      <p className="mb-3 text-xs text-gray-500">
        Gemini reads your Gmail and turns real commitments into tasks — bills, deadlines, interviews.
      </p>

      {actionable.length === 0 ? (
        <p className="py-3 text-sm text-gray-500">
          {scanning ? "Reading your inbox…" : 'No actionable mail detected. Hit "Scan with AI".'}
        </p>
      ) : (
        <ul className="space-y-2">
          {actionable.map((e) => {
            const s = e.suggestedTask!;
            return (
              <li key={e.id} className="rounded-xl border border-white/5 bg-ink-800/50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs text-gray-500">{e.from}</p>
                    <p className="truncate text-sm font-medium text-gray-200">{e.subject}</p>
                  </div>
                </div>
                <div className="mt-2 rounded-lg border border-brand-500/20 bg-brand-500/5 p-2">
                  <div className="flex items-center gap-1.5 text-xs text-brand-300">
                    <Sparkles size={12} /> Suggested task
                  </div>
                  <p className="mt-1 text-sm font-medium text-gray-100">{s.title}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <CategoryChip category={s.category} />
                    {s.deadline && (
                      <span className="chip bg-white/5 text-gray-300">⏰ {countdown(s.deadline)}</span>
                    )}
                  </div>
                  {s.why && <p className="mt-1.5 text-xs italic text-gray-400">{s.why}</p>}
                  <button
                    onClick={() => onConvert(e)}
                    disabled={e.converted}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-500 disabled:bg-emerald-600/80"
                  >
                    {e.converted ? (
                      <>
                        <Check size={12} /> Added
                      </>
                    ) : (
                      <>
                        <Plus size={12} /> Add as task
                      </>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
