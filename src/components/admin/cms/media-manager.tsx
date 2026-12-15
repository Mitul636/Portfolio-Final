"use client";

import { useActionState } from "react";

import { ActionButton } from "@/components/admin/cms/action-button";
import { CmsStatusBadge } from "@/components/admin/cms/cms-status-badge";
import type { CmsRecord } from "@/server/repositories/cms";
import {
  deleteMedia,
  replaceMediaFile,
  updateMediaMetadata,
  uploadMedia,
} from "@/server/actions/media";

function MediaReplaceForm({ mediaId }: { mediaId: string }) {
  const replaceAction = replaceMediaFile.bind(null, mediaId);
  const [state, formAction] = useActionState(replaceAction, {});

  return (
    <form action={formAction} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
      <label className="grid gap-2">
        <span className="text-xs text-muted">Replacement file</span>
        <input
          type="file"
          name="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          required
          className="text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/5 file:px-3 file:py-2 file:text-foreground"
        />
      </label>
      <ActionButton>Replace file</ActionButton>
      <div aria-live="polite" className="sm:col-span-2">
        {state.error ? <p className="text-xs text-red-300">{state.error}</p> : null}
        {state.success ? <p className="text-xs text-accent">{state.success}</p> : null}
      </div>
    </form>
  );
}

export function MediaManager({
  records,
  publicBaseUrl,
}: {
  records: CmsRecord[];
  publicBaseUrl: string;
}) {
  const [state, formAction] = useActionState(uploadMedia, {});

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl tracking-[-0.03em]">Upload a file</h2>
        <p className="mt-2 text-sm text-muted">Public files are placed in the public bucket. Private files remain access-controlled.</p>
        <form action={formAction} className="mt-6 grid gap-5 lg:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium">File</span>
            <input
              type="file"
              name="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              required
              className="text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-white/5 file:px-3 file:py-2 file:text-foreground"
            />
            <span className="text-xs text-muted">PDF up to 15 MB; images up to 8 MB.</span>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium">Alt text</span>
            <input
              name="alt_text"
              className="min-h-11 rounded-xl border border-line bg-background px-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium">Caption</span>
            <textarea
              name="caption"
              rows={3}
              className="rounded-xl border border-line bg-background px-3 py-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-line bg-background px-4 text-sm">
            <input type="checkbox" name="is_public" className="h-4 w-4 accent-[#B7F36B]" />
            Public file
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
              Upload file
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-2xl tracking-[-0.03em]">Library</h2>
        {records.length > 0 ? (
          records.map((record) => {
            const isPublic = record.is_public === true;
            const fileName = String(record.file_name ?? "Untitled");
            const mimeType = String(record.mime_type ?? "");
            const publicUrl = isPublic
              ? `${publicBaseUrl}/storage/v1/object/public/${String(record.bucket)}/${String(record.storage_path)}`
              : null;

            return (
              <article key={record.id} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="grid gap-5 lg:grid-cols-[10rem_1fr]">
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-line bg-background">
                    {publicUrl && mimeType.startsWith("image/") ? (
                      <div
                        role="img"
                        aria-label={String(record.alt_text ?? fileName)}
                        className="h-full w-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${publicUrl})` }}
                      />
                    ) : (
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                        {mimeType.split("/")[1] ?? "File"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <CmsStatusBadge status={isPublic ? "published" : "private"} />
                      <span className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted">
                        {Number(record.file_size ?? 0)} bytes
                      </span>
                    </div>
                    <h3 className="mt-4 break-all font-display text-xl tracking-[-0.025em]">{fileName}</h3>

                    <form
                      action={updateMediaMetadata.bind(null, String(record.id))}
                      className="mt-5 grid gap-4 sm:grid-cols-2"
                    >
                      <label className="grid gap-2">
                        <span className="text-xs font-medium">Alt text</span>
                        <input
                          name="alt_text"
                          defaultValue={String(record.alt_text ?? "")}
                          className="min-h-10 rounded-lg border border-line bg-background px-3 text-sm outline-none focus:border-accent"
                        />
                      </label>
                      <label className="grid gap-2">
                        <span className="text-xs font-medium">Caption</span>
                        <input
                          name="caption"
                          defaultValue={String(record.caption ?? "")}
                          className="min-h-10 rounded-lg border border-line bg-background px-3 text-sm outline-none focus:border-accent"
                        />
                      </label>
                      <label className="flex items-center gap-3 text-sm">
                        <input type="checkbox" name="is_public" defaultChecked={isPublic} className="h-4 w-4 accent-[#B7F36B]" />
                        Public file
                      </label>
                      <div className="flex items-center justify-end">
                        <ActionButton>Save metadata</ActionButton>
                      </div>
                    </form>

                    <MediaReplaceForm mediaId={String(record.id)} />

                    <div className="mt-4 flex flex-wrap gap-2">
                      {publicUrl ? (
                        <a
                          href={publicUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-xs font-semibold hover:border-accent hover:text-accent"
                        >
                          Open file
                        </a>
                      ) : null}
                      <form
                        action={deleteMedia.bind(null, String(record.id))}
                        onSubmit={(event) => {
                          if (!window.confirm(`Delete ${fileName}?`)) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <ActionButton className="hover:border-red-300 hover:text-red-300">Delete file</ActionButton>
                      </form>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center text-muted">
            No media files have been uploaded.
          </div>
        )}
      </section>
    </div>
  );
}
