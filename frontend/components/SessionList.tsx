
import Link from "next/link";
import type { Session } from "@/types";

const statusStyles = {
  waiting: {
    label: "Waiting",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  active: {
    label: "Active",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  ended: {
    label: "Completed",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
  },
};

export default function SessionList({ rows }: { rows: Session[] }) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
          <span aria-hidden="true">⌘</span>
        </div>

        <h3 className="text-base font-bold text-slate-800">
          No sessions yet
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
          Your learning journey starts with your first session.
          Once you create or join a room, it will show up here.
        </p>

        <span className="mt-5 rounded-full bg-slate-50 px-4 py-2 text-xs font-medium text-slate-400">
          Your activity will appear here
        </span>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {rows.map((s) => {
        const status = statusStyles[s.status];
        const date = new Date(s.start_time);

        return (
          <li
            key={s.id}
            className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-600">
                #
              </div>

              <div className="min-w-0">
                <p className="truncate font-mono text-sm font-bold text-slate-800">
                  {s.id.slice(0, 8)}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {Number.isNaN(date.getTime())
                    ? "Date unavailable"
                    : date.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              <span
                className={`badge ring-1 ring-inset ${status.badge}`}
              >
                <span
                  className={`mr-2 h-1.5 w-1.5 rounded-full ${status.dot}`}
                />
                {status.label}
              </span>

              {s.status !== "ended" ? (
                <Link
                  href={`/session/${s.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  Open room
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <span className="px-4 py-2.5 text-xs font-medium text-slate-400">
                  Session finished
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
