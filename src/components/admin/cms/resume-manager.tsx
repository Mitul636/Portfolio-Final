"use client";

import { useActionState } from "react";

import { ActionButton } from "@/components/admin/cms/action-button";
import { CmsStatusBadge } from "@/components/admin/cms/cms-status-badge";
import type { CmsRecord } from "@/server/repositories/cms";
import {
  deleteResume,
  setCurrentResume,
  setResumePublic,
  uploadResume,
} from "@/server/actions/resumes";

export function ResumeManager({ records }: { records: CmsRecord[] }) {
  const [state, formAction] = useActionState(uploadResume, {});

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl tracking-[-0.03em]">Upload a résumé version</h2>
        <p className="mt-2 text-sm text-muted">Only the current public PDF appears in the public résumé action.</p>
        <form action={formAction} className="mt-6 grid gap-5 lg:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium">PDF file</span>
            <input
              type="file"
              name="file"
              accept="application/pdf"
              required
              className="text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/5 file:px-3 file:py-2 file:text-foreground"
            />
            <span className="text-xs text-muted">PDF only, up to 10 MB.</span>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium">Version label</span>
            <input
              name="version_label"
              required
              placeholder="December 2026"
              className="min-h-11 rounded-xl border border-line bg-background px-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium">Variant key</span>
            <input
              name="variant"
              defaultValue="general"
              placeholder="general"
              className="min-h-11 rounded-xl border border-line bg-background px-3 text-sm outline-none focus:border-accent"
            />
            <span className="text-xs text-muted">Short key such as general, ai, or infrastructure.</span>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium">Variant label</span>
            <input
              name="variant_label"
              placeholder="General engineering résumé"
              className="min-h-11 rounded-xl border border-line bg-background px-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-2 lg:col-span-2">
            <span className="text-sm font-medium">Notes</span>
            <textarea
              name="notes"
              rows={3}
              className="rounded-xl border border-line bg-background px-3 py-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-background px-4 text-sm">
            <input type="checkbox" name="is_public" className="h-4 w-4 accent-[#B7F36B]" />
            Public file
          </label>
          <label className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-background px-4 text-sm">
            <input type="checkbox" name="is_current" className="h-4 w-4 accent-[#B7F36B]" />
            Make current
          </label>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" className="text-sm">
              {state.error ? <p className="text-red-300">{state.error}</p> : null}
              {state.success ? <p className="text-accent">{state.success}</p> : null}
            </div>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background hover:bg-foreground"
            >
              Upload résumé
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-2xl tracking-[-0.03em]">Versions</h2>
        {records.length > 0 ? (
          records.map((record) => {
            const isCurrent = record.is_current === true;
            const isPublic = record.is_public === true;
            const media = record.media as Record<string, unknown> | null;

            return (
              <article key={record.id} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <CmsStatusBadge status={isCurrent && isPublic ? "published" : isPublic ? "draft" : "private"} />
                      {isCurrent ? (
                        <span className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-accent">Current version</span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 font-display text-2xl tracking-[-0.03em]">
                      {String(record.version_label ?? "Untitled version")}
                    </h3>
                    <p className="mt-2 break-all text-xs text-muted">
                      {String(media?.file_name ?? "PDF file")} · {String(record.uploaded_at ?? "")}
                    </p>
                    <p className="mt-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-accent">
                      {String(record.variant ?? "general")}
                      {record.variant_label ? ` · ${String(record.variant_label)}` : ""}
                    </p>
                    {record.notes ? <p className="mt-3 text-sm text-muted">{String(record.notes)}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!isCurrent ? (
                      <form action={setCurrentResume.bind(null, String(record.id))}>
                        <ActionButton>Set current</ActionButton>
                      </form>
                    ) : null}
                    <form action={setResumePublic.bind(null, String(record.id), !isPublic)}>
                      <ActionButton>{isPublic ? "Make private" : "Make public"}</ActionButton>
                    </form>
                    {!isCurrent ? (
                      <form
                        action={deleteResume.bind(null, String(record.id))}
                        onSubmit={(event) => {
                          if (!window.confirm(`Delete ${String(record.version_label ?? "this résumé version")}?`)) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <ActionButton className="hover:border-red-300 hover:text-red-300">Delete</ActionButton>
                      </form>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center text-muted">
            No résumé versions have been uploaded.
          </div>
        )}
      </section>
    </div>
  );
}
