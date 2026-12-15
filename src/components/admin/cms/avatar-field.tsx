"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { isValidAvatarUrl } from "@/domain/avatar/strings";
import type { RelationOption } from "@/server/repositories/cms";
import {
  removeAvatar,
  setAvatarUrl,
  uploadAvatar,
  useAvatarMedia,
  type AvatarActionState,
} from "@/server/actions/profile";

interface AvatarFieldProps {
  mediaId: string | null;
  avatarUrl: string | null;
  options: RelationOption[];
}

function SubmitButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex min-h-10 items-center justify-center rounded-xl border border-line px-4 text-xs font-semibold transition-colors hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

export function AvatarField({ mediaId, avatarUrl, options }: AvatarFieldProps) {
  const [uploadState, uploadAction] = useActionState<AvatarActionState, FormData>(
    uploadAvatar,
    {},
  );
  const [mediaState, mediaAction] = useActionState<AvatarActionState, FormData>(
    useAvatarMedia,
    {},
  );
  const [urlState, urlAction] = useActionState<AvatarActionState, FormData>(setAvatarUrl, {});
  const [removeState, removeAction] = useActionState<AvatarActionState, FormData>(removeAvatar, {});
  const [selectedMediaId, setSelectedMediaId] = useState(mediaId ?? "");
  const [urlValue, setUrlValue] = useState(avatarUrl ?? "");
  const [previousMediaId, setPreviousMediaId] = useState(mediaId);
  const [previousAvatarUrl, setPreviousAvatarUrl] = useState(avatarUrl);

  if (mediaId !== previousMediaId || avatarUrl !== previousAvatarUrl) {
    setPreviousMediaId(mediaId);
    setPreviousAvatarUrl(avatarUrl);
    setSelectedMediaId(mediaId ?? "");
    setUrlValue(avatarUrl ?? "");
  }

  const activeMediaOption = options.find((option) => option.value === mediaId);
  const previewUrl = avatarUrl ?? activeMediaOption?.previewUrl ?? null;
  const message = uploadState.error ?? mediaState.error ?? urlState.error ?? removeState.error;
  const success = uploadState.success ?? mediaState.success ?? urlState.success ?? removeState.success;

  return (
    <fieldset className="grid gap-4 rounded-xl border border-line bg-background p-4 lg:col-span-2">
      <legend className="px-1 text-sm font-medium">Avatar</legend>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-surface">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="font-mono text-xs text-muted">None</span>
          )}
        </div>

        <div className="grid flex-1 gap-4">
          <form action={uploadAction} className="flex flex-wrap items-center gap-3">
            <label className="grid gap-2">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">
                Upload a new image
              </span>
              <input
                type="file"
                name="file"
                accept="image/*"
                className="text-xs text-muted file:mr-3 file:min-h-10 file:rounded-xl file:border file:border-line file:bg-surface file:px-4 file:text-xs file:font-semibold"
              />
            </label>
            <SubmitButton>Upload</SubmitButton>
          </form>

          <form action={mediaAction} className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-2">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">
                Use an existing public image
              </span>
              <select
                name="media_id"
                value={selectedMediaId}
                onChange={(event) => setSelectedMediaId(event.target.value)}
                className="min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none transition-colors focus:border-accent"
              >
                <option value="">Select an image</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton>Use image</SubmitButton>
          </form>

          <form action={urlAction} className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-2">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">
                Or link an image URL
              </span>
              <input
                type="url"
                name="avatar_url"
                value={urlValue}
                onChange={(event) => setUrlValue(event.target.value)}
                placeholder="https://project.supabase.co/storage/v1/object/public/..."
                aria-invalid={urlValue.length > 0 && !isValidAvatarUrl(urlValue)}
                className="min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none transition-colors focus:border-accent"
              />
            </label>
            <SubmitButton>Save link</SubmitButton>
          </form>

          <form action={removeAction}>
            <SubmitButton className="hover:border-red-300 hover:text-red-300">Remove avatar</SubmitButton>
          </form>
        </div>
      </div>

      <p className="text-xs text-muted">
        Avatars must be public images. Links are limited to this site and supabase.co or supabase.in hosts so the
        image stays available under the site content security policy.
      </p>

      <div aria-live="polite" className="min-h-5 text-sm">
        {message ? <p className="text-red-300">{message}</p> : null}
        {success ? <p className="text-accent">{success}</p> : null}
      </div>
    </fieldset>
  );
}
