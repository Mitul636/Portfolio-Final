"use client";

import { useMemo, useState } from "react";

import { ActionButton } from "@/components/admin/cms/action-button";
import { CmsStatusBadge } from "@/components/admin/cms/cms-status-badge";
import type { CmsRecord } from "@/server/repositories/cms";
import { deleteMessage, setMessageStatus } from "@/server/actions/messages";

const filters = ["all", "unread", "read", "archived", "spam"] as const;

export function MessagesManager({ records }: { records: CmsRecord[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");

  const visibleMessages = useMemo(
    () => records.filter((record) => filter === "all" || record.status === filter),
    [filter, records],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter messages">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-10 rounded-full border px-4 text-xs font-semibold capitalize transition-colors ${
              filter === item
                ? "border-accent bg-accent text-background"
                : "border-line text-muted hover:border-accent hover:text-accent"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {visibleMessages.length > 0 ? (
        <div className="grid gap-4">
          {visibleMessages.map((record) => {
            const status = String(record.status ?? "unread");

            return (
              <article key={record.id} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <CmsStatusBadge status={status === "unread" ? "draft" : status === "spam" ? "archived" : "published"} />
                      <span className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted">
                        {String(record.received_at ?? "")}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl tracking-[-0.03em]">{String(record.name ?? "Anonymous")}</h2>
                    <a href={`mailto:${String(record.email ?? "")}`} className="mt-1 block break-all text-sm text-accent">
                      {String(record.email ?? "")}
                    </a>
                    {record.subject ? (
                      <p className="mt-4 font-display text-xl tracking-[-0.025em]">{String(record.subject)}</p>
                    ) : null}
                    <p className="mt-4 max-w-3xl whitespace-pre-wrap leading-7 text-muted">{String(record.message ?? "")}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:max-w-64 sm:justify-end">
                    {status !== "read" ? (
                      <form action={setMessageStatus.bind(null, String(record.id), "read")}>
                        <ActionButton>Mark read</ActionButton>
                      </form>
                    ) : null}
                    {status !== "unread" ? (
                      <form action={setMessageStatus.bind(null, String(record.id), "unread")}>
                        <ActionButton>Mark unread</ActionButton>
                      </form>
                    ) : null}
                    {status !== "archived" ? (
                      <form action={setMessageStatus.bind(null, String(record.id), "archived")}>
                        <ActionButton>Archive</ActionButton>
                      </form>
                    ) : null}
                    {status !== "spam" ? (
                      <form action={setMessageStatus.bind(null, String(record.id), "spam")}>
                        <ActionButton>Mark spam</ActionButton>
                      </form>
                    ) : null}
                    <form
                      action={deleteMessage.bind(null, String(record.id))}
                      onSubmit={(event) => {
                        if (!window.confirm("Permanently delete this message?")) {
                          event.preventDefault();
                        }
                      }}
                    >
                      <ActionButton className="hover:border-red-300 hover:text-red-300">Delete</ActionButton>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center text-muted">
          No messages match this filter.
        </div>
      )}
    </div>
  );
}
