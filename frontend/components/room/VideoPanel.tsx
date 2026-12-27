
"use client";

import { useEffect, useRef, useState } from "react";

function Video({
  stream,
  label,
  muted,
  off = false,
}: {
  stream: MediaStream | null;
  label: string;
  muted?: boolean;
  off?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    video.srcObject = stream;

    return () => {
      if (video.srcObject === stream) {
        video.srcObject = null;
      }
    };
  }, [stream]);

  return (
    <figure className="relative overflow-hidden rounded-xl border border-white/10 bg-[#10111b]">
      <video
        ref={ref}
        autoPlay
        playsInline
        muted={muted}
        className={`aspect-video w-full object-cover ${
          off || !stream ? "invisible" : ""
        }`}
      />

      {(!stream || off) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#202132]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/20 text-lg font-bold text-violet-300">
            {label === "You" ? "Y" : "?"}
          </div>
          <p className="text-xs font-medium text-slate-400">
            {off ? "Camera turned off" : "Waiting for video"}
          </p>
        </div>
      )}

      <figcaption className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
        {label}
      </figcaption>
    </figure>
  );
}

export default function VideoPanel({
  local,
  remote,
}: {
  local: MediaStream | null;
  remote: MediaStream | null;
}) {
  const [off, setOff] = useState({
    audio: false,
    video: false,
  });

  const has = (kind: "audio" | "video") =>
    !!local?.getTracks().some((t) => t.kind === kind);

  const toggle = (kind: "audio" | "video") => {
    const next = !off[kind];

    local
      ?.getTracks()
      .filter((t) => t.kind === kind)
      .forEach((t) => {
        t.enabled = !next;
      });

    setOff((current) => ({
      ...current,
      [kind]: next,
    }));
  };

  return (
    <section className="space-y-3">
      <Video stream={remote} label="Mentor / Student" />
      <Video
        stream={local}
        label="You"
        muted
        off={off.video}
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          className={`rounded-xl border px-3 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
            off.audio
              ? "border-red-400/20 bg-red-500/10 text-red-300"
              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
          disabled={!has("audio")}
          onClick={() => toggle("audio")}
        >
          {off.audio ? "Unmute mic" : "Mute mic"}
        </button>

        <button
          className={`rounded-xl border px-3 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
            off.video
              ? "border-red-400/20 bg-red-500/10 text-red-300"
              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
          disabled={!has("video")}
          onClick={() => toggle("video")}
        >
          {off.video ? "Start camera" : "Stop camera"}
        </button>
      </div>
    </section>
  );
}
