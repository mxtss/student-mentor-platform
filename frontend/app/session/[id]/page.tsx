
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ChatPanel from "@/components/room/ChatPanel";
import CodeEditor from "@/components/room/CodeEditor";
import VideoPanel from "@/components/room/VideoPanel";
import { useRoom } from "@/hooks/useRoom";
import { api } from "@/lib/client";
import type { Me } from "@/types";

export default function Room() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const room = useRoom(id);

  const [me, setMe] = useState<Me | null>(null);
  const [language, setLanguage] = useState("python");
  const [note, setNote] = useState("");
  const [ending, setEnding] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api<Me>("/me")
      .then(setMe)
      .catch((e) => setNote(e.message));
  }, []);

  async function copySessionId() {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setNote("Session ID copied successfully.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNote("Unable to copy the session ID.");
    }
  }

  async function end() {
    if (ending) return;

    setEnding(true);
    try {
      await api("/sessions/end", { session_id: id });
      router.push("/");
    } catch (e) {
      setNote((e as Error).message);
      setEnding(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#10111b] text-slate-100">

      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#171824]/95 backdrop-blur-xl">
        <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-lg font-black text-white shadow-lg shadow-violet-950/40"
            >
              M
            </Link>

            <div>
              <p className="text-sm font-extrabold tracking-tight text-white">
                Mentor Room
              </p>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                COLLABORATIVE WORKSPACE
              </p>
            </div>

            <div className="mx-2 hidden h-8 w-px bg-white/10 sm:block" />

            <div className="hidden sm:block">
              <p className="text-xs text-slate-500">CURRENT SESSION</p>
              <p className="font-mono text-xs font-semibold text-slate-300">
                {id.slice(0, 8)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span
              role="status"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${
                room.online
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/20 bg-amber-500/10 text-amber-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  room.online ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {room.status}
            </span>

            <button
              onClick={copySessionId}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
            >
              {copied ? "Copied!" : "Copy session ID"}
            </button>

            {me?.role === "mentor" && (
              <button
                onClick={end}
                disabled={ending}
                className="rounded-xl bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                {ending ? "Ending..." : "End session"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Workspace heading */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 px-4 py-4 sm:px-6">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">
            Live workspace
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Code together, communicate and learn in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <span className="text-xs text-slate-500">Signed in as</span>
          <span className="text-xs font-bold capitalize text-violet-300">
            {me?.role ?? "Loading"}
          </span>
        </div>
      </section>

      {/* Notification */}
      {note && (
        <div
          role="status"
          className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-3 text-sm text-violet-200 sm:mx-6"
        >
          <span>{note}</span>
          <button
            onClick={() => setNote("")}
            className="text-lg text-violet-300 hover:text-white"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* Main workspace */}
      <div className="grid flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_360px]">

        {/* Code editor */}
        <section className="flex min-h-[520px] min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191a28] shadow-2xl shadow-black/10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="h-5 w-px bg-white/10" />

              <span className="text-xs font-semibold text-slate-300">
                Code Editor
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-slate-500 sm:inline">
                Language
              </span>

              <select
                aria-label="Editor language"
                className="rounded-lg border border-white/10 bg-[#222333] px-3 py-2 text-xs font-semibold text-slate-200 outline-none transition focus:border-violet-400"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {["python", "javascript", "typescript", "java", "cpp"].map(
                  (l) => (
                    <option key={l} value={l}>
                      {l.charAt(0).toUpperCase() + l.slice(1)}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 bg-[#151622] px-4 py-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="text-violet-400">●</span>
              main
              <span className="text-slate-700">/</span>
              collaborative-editor
            </div>

            <span className="text-[11px] text-slate-500">
              {room.online ? "Live collaboration enabled" : "Waiting for connection"}
            </span>
          </div>

          <div className="min-h-0 flex-1 p-2">
            <CodeEditor
              code={room.code}
              language={language}
              readOnly={!room.online}
              onChange={room.editCode}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#151622] px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span
                className={`h-2 w-2 rounded-full ${
                  room.online ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {room.online ? "Connected" : "Reconnecting..."}
            </div>

            <span className="text-[11px] text-slate-500">
              Changes sync in real time
            </span>
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="flex min-w-0 flex-col gap-4">

          {/* Video */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#191a28] shadow-xl shadow-black/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Video call
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Face-to-face collaboration
                </p>
              </div>

              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
                LIVE
              </span>
            </div>

            <div className="p-3">
              <VideoPanel local={room.local} remote={room.remote} />
            </div>
          </section>

          {/* Chat */}
          <section className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191a28] shadow-xl shadow-black/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Session chat
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Discuss ideas and share updates
                </p>
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-sm text-violet-300">
                ✦
              </span>
            </div>

            <div className="min-h-0 flex-1 p-3">
              <ChatPanel
                chat={room.chat}
                myId={me?.id}
                online={room.online}
                onSend={(message) =>
                  room.send({ type: "chat", message })
                }
              />
            </div>
          </section>
        </aside>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-3 text-center text-[11px] text-slate-600">
        Mentor Room · Learn together, build together.
      </footer>
    </main>
  );
}
