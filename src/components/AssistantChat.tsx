"use client";

import { useEffect, useRef, useState } from "react";
import { useVoice } from "@/lib/useVoice";
import { Sparkles, Send, Mic, MicOff, Volume2 } from "lucide-react";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "What should I do first?",
  "Plan my interview prep",
  "Remind me to pay rent tomorrow",
  "I'm overwhelmed, help",
];

export function AssistantChat({
  messages,
  busy,
  speakReplies,
  onSend,
  onSpeak,
}: {
  messages: ChatMessage[];
  busy: boolean;
  speakReplies: boolean;
  onSend: (text: string, viaVoice: boolean) => void;
  onSpeak: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { supported, listening, interim, start, stop } = useVoice((t) => {
    onSend(t, true);
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  function submit(value?: string) {
    const v = (value ?? text).trim();
    if (!v) return;
    onSend(v, false);
    setText("");
  }

  return (
    <div className="card flex h-[28rem] flex-col">
      <div className="flex items-center justify-between border-b border-white/5 p-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600/30 text-brand-300">
            <Sparkles size={16} />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-100">Life Saver Assistant</p>
            <p className="text-[11px] text-gray-500">
              {speakReplies ? "🔊 voice replies on" : "ask, plan, or just vent"}
            </p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && (
          <div className="grid gap-2">
            <p className="px-1 text-sm text-gray-400">Hi! I&apos;ll help you beat your deadlines. Try:</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => submit(s)}
                className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-left text-sm text-gray-300 hover:border-brand-500/30 hover:bg-white/5"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`group max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-sm bg-brand-600 text-white"
                  : "rounded-bl-sm bg-ink-800 text-gray-200"
              }`}
            >
              {m.content}
              {m.role === "assistant" && (
                <button
                  onClick={() => onSpeak(m.content)}
                  className="ml-2 align-middle text-gray-500 opacity-0 transition group-hover:opacity-100 hover:text-white"
                  title="Read aloud"
                >
                  <Volume2 size={13} className="inline" />
                </button>
              )}
            </div>
          </div>
        ))}

        {busy && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-ink-800 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-white/5 p-3">
        <input
          value={listening && interim ? interim : text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={listening ? "Listening…" : "Ask your Life Saver…"}
          className="flex-1 rounded-xl border border-white/10 bg-ink-900/60 px-3.5 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-brand-500/50"
        />
        {supported && (
          <button
            onClick={listening ? stop : start}
            className={`btn ${listening ? "animate-pulse-ring bg-red-500/90 text-white" : "bg-white/5 text-gray-200 hover:bg-white/10"}`}
            title="Speak"
          >
            {listening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        )}
        <button onClick={() => submit()} className="btn-primary" disabled={busy}>
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
