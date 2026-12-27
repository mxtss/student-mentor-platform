import { useEffect, useRef, useState } from "react";
import { API, getToken } from "@/lib/client";

import type { Chat } from "@/types";

export function useRoom(sessionId: string) {
  const [status, setStatus] = useState("Connecting");
  const [online, setOnline] = useState(false);
  const [code, setCode] = useState("");
  const [chat, setChat] = useState<Chat[]>([]);
  const [local, setLocal] = useState<MediaStream | null>(null);
  const [remote, setRemote] = useState<MediaStream | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const latest = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = (data: object) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(data));
  };

  useEffect(() => {
    let stopped = false;
    let media: MediaStream | null = null;
    let pc: RTCPeerConnection | null = null;
    let retry: ReturnType<typeof setTimeout>;
    let queue: Promise<void> = Promise.resolve();

    const hangUp = () => {
      pc?.close();
      pc = null;
      setRemote(null);
    };

    const newPeer = () => {
      hangUp();
      const peer = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      media?.getTracks().forEach((t) => peer.addTrack(t, media!));
      peer.onicecandidate = (e) => e.candidate && send({ type: "ice", candidate: e.candidate });
      peer.ontrack = (e) => setRemote(e.streams[0] ?? new MediaStream([e.track]));
      pc = peer;
      return peer;
    };

    async function handle(msg: any) {
      if (msg.type === "welcome") {
        latest.current = msg.code;
        setCode(msg.code);
        setChat(msg.history);
        setOnline(true);
        setStatus(msg.peer ? "Both of you are here" : "Waiting for the other person");
      } else if (msg.type === "code") {
        latest.current = msg.code;
        setCode(msg.code);
      } else if (msg.type === "chat") {
        setChat((c) => [...c, msg]);
      } else if (msg.type === "peer-joined") {
        setStatus("Both of you are here");
        const peer = newPeer();
        for (const kind of ["audio", "video"] as const)
          if (!media?.getTracks().some((t) => t.kind === kind)) peer.addTransceiver(kind, { direction: "recvonly" });
        await peer.setLocalDescription(await peer.createOffer());
        send({ type: "offer", sdp: peer.localDescription });
      } else if (msg.type === "offer") {
        const peer = newPeer();
        await peer.setRemoteDescription(msg.sdp);
        await peer.setLocalDescription(await peer.createAnswer());
        send({ type: "answer", sdp: peer.localDescription });
      } else if (msg.type === "answer") {
        await pc?.setRemoteDescription(msg.sdp);
      } else if (msg.type === "ice") {
        await pc?.addIceCandidate(msg.candidate);
      } else if (msg.type === "peer-left") {
        setStatus("The other person disconnected");
        hangUp();
      } else if (msg.type === "ended") {
        setStatus("Session ended");
      }
    }

    async function connect() {
      const token = await getToken();
      if (stopped) return;
      if (!token) return setStatus("Please sign in first");
      const ws = new WebSocket(`${API.replace(/^http/, "ws")}/ws/session/${sessionId}`);
      socket.current = ws;
      ws.onopen = () => ws.send(JSON.stringify({ token }));
      ws.onmessage = (e) => {
        queue = queue.then(() => handle(JSON.parse(e.data))).catch(console.error);
      };
      ws.onclose = (e) => {
        if (stopped) return;
        setOnline(false);
        hangUp();
        if (e.code === 4000) setStatus("Session ended");
        else if (e.code === 4001) setStatus("Opened in another window");
        else if (e.code === 4403) setStatus("This session is closed or not yours");
        else {
          setStatus("Reconnecting");
          retry = setTimeout(connect, 2000);
        }
      };
    }

    async function start() {
      for (const wanted of [{ video: true, audio: true }, { audio: true }]) {
        try {
          media = await navigator.mediaDevices.getUserMedia(wanted);
          break;
        } catch {
          // try audio only, then continue without a camera or microphone
        }
      }
      if (stopped) return media?.getTracks().forEach((t) => t.stop());
      setLocal(media);
      connect();
    }

    start();
    const ping = setInterval(() => send({ type: "ping" }), 25000);
    return () => {
      stopped = true;
      clearInterval(ping);
      clearTimeout(retry);
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      socket.current?.close();
      hangUp();
      media?.getTracks().forEach((t) => t.stop());
    };
  }, [sessionId]);

  // Throttled, last write wins.
  const editCode = (value: string) => {
    latest.current = value;
    setCode(value);
    if (!timer.current)
      timer.current = setTimeout(() => {
        timer.current = null;
        send({ type: "code", code: latest.current });
      }, 200);
  };

  return { status, online, code, editCode, chat, send, local, remote };
}
