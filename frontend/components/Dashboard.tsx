
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import type { Me, Session } from "@/types";
import SessionList from "./SessionList";

type MentorApplication = {
  id: string;
  email: string;
  full_name?: string | null;
  approval_status: string;
  application_details?: Record<string, unknown> | string | null;
};

export default function Dashboard({
  me,
  onSignOut,
}: {
  me: Me;
  onSignOut: () => void;
}) {
  const router = useRouter();

  const [rows, setRows] = useState<Session[]>([]);
  const [applications, setApplications] = useState<MentorApplication[]>([]);
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const isAdmin = me.role === "admin";
  const isMentor = me.role === "mentor";
  const firstName = me.email.split("@")[0];
  const initials = me.email.slice(0, 1).toUpperCase();

  useEffect(() => {
    if (isAdmin) {
      api<MentorApplication[]>("/admin/applications")
        .then(setApplications)
        .catch((e) => setNote(e.message));
    } else {
      api<Session[]>("/sessions")
        .then(setRows)
        .catch((e) => setNote(e.message));
    }
  }, [isAdmin]);

  async function open(path: string, body: object) {
    setBusy(true);
    setNote("");

    try {
      const s = await api<Session>(path, body);
      router.push(`/session/${s.id}`);
    } catch (e) {
      setNote((e as Error).message);
      setBusy(false);
    }
  }

  async function handleApplication(
    userId: string,
    action: "approve" | "reject"
  ) {
    setProcessingId(userId);
    setNote("");

    try {
      await api(`/admin/applications/${userId}/${action}`, {});

      const updated = await api<MentorApplication[]>(
        "/admin/applications"
      );

      setApplications(updated);
      setNote(
        action === "approve"
          ? "Mentor approved successfully!"
          : "Mentor application rejected."
      );
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setProcessingId(null);
    }
  }

  // ADMIN DASHBOARD
  if (isAdmin) {
    const pending = applications.filter(
      (a) => a.approval_status === "pending"
    );

    const approved = applications.filter(
      (a) => a.approval_status === "approved"
    );

    const rejected = applications.filter(
      (a) => a.approval_status === "rejected"
    );

    return (
      <div className="min-h-screen bg-[#f6f7fb]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Mentor Room
              </h1>
              <p className="text-xs text-slate-400">
                ADMINISTRATION PANEL
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700">
                ADMIN
              </span>

              <button
                onClick={onSignOut}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] space-y-8 px-5 py-10 sm:px-8">
          <section>
            <p className="text-sm font-bold text-violet-600">
              ADMIN CONTROL CENTER
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              Welcome, Administrator.
            </h2>

            <p className="mt-2 text-slate-500">
              Review mentor applications and manage platform access.
            </p>
          </section>

          {note && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              <span>{note}</span>
              <button
                onClick={() => setNote("")}
                className="font-bold"
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Pending", value: pending.length },
              { label: "Approved", value: approved.length },
              { label: "Rejected", value: rejected.length },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm font-semibold text-slate-500">
                  {item.label} applications
                </p>

                <p className="mt-3 text-4xl font-extrabold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </section>

          <section>
            <div className="mb-4">
              <h3 className="text-xl font-bold text-slate-900">
                Pending mentor applications
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Review each application before granting mentor access.
              </p>
            </div>

            {pending.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-lg font-bold text-slate-800">
                  All caught up!
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  There are no pending mentor applications.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pending.map((application) => (
                  <div
                    key={application.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <h4 className="text-lg font-bold text-slate-900">
                          {application.full_name || "Mentor applicant"}
                        </h4>

                        <p className="mt-1 break-all text-sm text-slate-500">
                          {application.email}
                        </p>

                        {application.application_details && (
                          <div className="mt-4 rounded-xl bg-slate-50 p-4">
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                              Application details
                            </p>

                            <pre className="whitespace-pre-wrap break-words text-sm text-slate-700">
                              {typeof application.application_details === "string"
                                ? application.application_details
                                : JSON.stringify(
                                    application.application_details,
                                    null,
                                    2
                                  )}
                            </pre>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          disabled={processingId === application.id}
                          onClick={() =>
                            handleApplication(application.id, "approve")
                          }
                          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {processingId === application.id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          disabled={processingId === application.id}
                          onClick={() =>
                            handleApplication(application.id, "reject")
                          }
                          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-slate-900">
                Approved mentors ({approved.length})
              </h3>

              <div className="mt-4 space-y-3">
                {approved.map((a) => (
                  <div
                    key={a.id}
                    className="border-b border-slate-100 pb-3"
                  >
                    <p className="font-semibold text-slate-800">
                      {a.full_name || a.email}
                    </p>
                    <p className="text-sm text-slate-500">{a.email}</p>
                  </div>
                ))}

                {approved.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No approved mentors yet.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-slate-900">
                Rejected applications ({rejected.length})
              </h3>

              <div className="mt-4 space-y-3">
                {rejected.map((a) => (
                  <div
                    key={a.id}
                    className="border-b border-slate-100 pb-3"
                  >
                    <p className="font-semibold text-slate-800">
                      {a.full_name || a.email}
                    </p>
                    <p className="text-sm text-slate-500">{a.email}</p>
                  </div>
                ))}

                {rejected.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No rejected applications.
                  </p>
                )}
              </div>
            </div>
          </section>

          <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
            Mentor Room · Administration
          </footer>
        </main>
      </div>
    );
  }

  // STUDENT / MENTOR DASHBOARD
  const stats = [
    {
      label: "Waiting",
      value: rows.filter((r) => r.status === "waiting").length,
      description: "Ready to get started",
      icon: "W",
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Active",
      value: rows.filter((r) => r.status === "active").length,
      description: "Sessions in progress",
      icon: "A",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Completed",
      value: rows.filter((r) => r.status === "ended").length,
      description: "Finished sessions",
      icon: "C",
      color: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-lg font-black text-white shadow-lg shadow-violet-200">
              M
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                Mentor Room
              </h1>
              <p className="text-[11px] font-medium tracking-wide text-slate-400">
                LEARN. BUILD. GROW.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-3 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                {initials}
              </div>

              <div className="max-w-[190px]">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {me.email}
                </p>
                <p className="text-xs capitalize text-slate-400">
                  {me.role} account
                </p>
              </div>
            </div>

            <span className="badge bg-violet-100 text-violet-700">
              {me.role}
            </span>

            <button
              onClick={onSignOut}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-8 px-5 py-8 sm:px-8 sm:py-10">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-violet-600">
              YOUR LEARNING SPACE
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Welcome back, {firstName}.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              {isMentor
                ? "Your next great mentoring session starts here. Create a room and bring your students in."
                : "Ready to learn something new? Join your mentor and start making progress."}
            </p>
          </div>

          <div className="hidden rounded-2xl border border-slate-200 bg-white px-5 py-3 text-right shadow-sm sm:block">
            <p className="text-xs font-medium text-slate-400">YOUR ROLE</p>
            <p className="mt-1 text-sm font-bold capitalize text-slate-800">
              {me.role}
            </p>
          </div>
        </section>

        {note && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{note}</span>
            <button
              onClick={() => setNote("")}
              className="font-bold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">
              Your overview
            </h3>
            <span className="text-xs font-medium text-slate-400">
              All your sessions
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    {stat.label}
                  </p>

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                </div>

                <p className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-800">
              {isMentor ? "Create a learning space" : "Join your mentor"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {isMentor
                ? "Set up a collaborative room and invite your student."
                : "Enter the session ID shared by your mentor to get started."}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-[#19172f] p-6 shadow-xl shadow-violet-950/10 sm:p-9">
            <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative z-10 flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
              <div className="max-w-lg">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-violet-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  COLLABORATE IN REAL TIME
                </div>

                <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                  {isMentor
                    ? "Make learning happen."
                    : "Your next session awaits."}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  {isMentor
                    ? "Create your own room for live coding, discussions and one-on-one guidance."
                    : "Connect with your mentor through a shared workspace built for learning together."}
                </p>
              </div>

              {isMentor ? (
                <button
                  className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  disabled={busy}
                  onClick={() => open("/sessions/create", {})}
                >
                  {busy ? "Creating room..." : "Create a session"}
                  <span className="text-lg">→</span>
                </button>
              ) : (
                <form
                  className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-[520px]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    open("/sessions/join", { session_id: code.trim() });
                  }}
                >
                  <input
                    className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-4 text-sm text-white outline-none placeholder:text-slate-400 focus:border-violet-300 focus:ring-4 focus:ring-violet-400/20"
                    aria-label="Session ID"
                    placeholder="Paste your session ID here..."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />

                  <button
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-bold text-violet-700 shadow-lg transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={busy || !code.trim()}
                  >
                    {busy ? "Joining..." : "Join room"}
                    <span className="text-lg">→</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Recent sessions
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of your mentoring activity.
              </p>
            </div>

            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200">
              {rows.length} total
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <SessionList rows={rows} />
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Mentor Room · A better way to learn together.
        </footer>
      </main>
    </div>
  );
}
