
"use client";

import { useEffect, useRef, useState } from "react";
import type { Chat } from "@/types";

type Props = {
  chat: Chat[];
  myId?: string;
  online: boolean;
  onSend: (message: string) => void;
};

export default function ChatPanel({
  chat,
  myId,
  online,
  onSend,
}: Props) {
  const [text, setText] = useState("");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [chat]);

  function send(e: React.FormEvent) {
    e.preventDefault();

    const message = text.trim();

    if (!message || !online) return;

    onSend(message);
    setText("");
  }

  return (
    <section className="flex h-full min-h-[360px] flex-col">
      <ul
        ref={list}
        aria-live="polite"
        className="min-h-[230px] flex-1 space-y-3 overflow-y-auto pr-1"
      >
        {chat.length === 0 && (
          <li className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-xl text-violet-300">
              ✦
            </div>

            <p className="text-sm font-semibold text-slate-300">
              Start a conversation
            </p>

            <p className="mt-1 max-w-[210px] text-xs leading-5 text-slate-500">
              Send a message to your mentor or student. Your discussion will appear here.
            </p>
          </li>
        )}

        {chat.map((m, i) => {
          const mine = m.sender_id === myId;

          return (
            <li
              key={i}
              className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[90%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                  mine
                    ? "rounded-br-sm bg-violet-600 text-white"
                    : "rounded-bl-sm border border-white/5 bg-[#292a3b] text-slate-200"
                }`}
              >
                {m.message}
              </div>

              <time className="mt-1 px-1 text-[10px] text-slate-600">
                {new Date(m.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </li>
          );
        })}
      </ul>

      <form
        className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3"
        onSubmit={send}
      >
        <input
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#222333] px-3.5 py-3 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-violet-400/60"
          aria-label="Message"
          placeholder={online ? "Write a message..." : "Connecting..."}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!online}
        />

        <button
          type="submit"
          aria-label="Send message"
          disabled={!online || !text.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          →
        </button>
      </form>

      <p className="mt-2 text-center text-[10px] text-slate-600">
        {online ? "Connected · Messages sync in real time" : "Waiting for connection"}
      </p>
    </section>
  );
}
