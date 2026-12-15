"use server";

import { revalidatePath } from "next/cache";

import { normalizeAvatarUrl } from "@/domain/avatar/strings";
import { getPublicSupabaseEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminMutation } from "@/server/auth/owner";
import { getCmsRecords } from "@/server/repositories/cms";
import { isMediaReferenced } from "@/server/services/media-usage";
import { removeStoredFile, validateAndStoreUpload } from "@/server/services/uploads";

export interface AvatarActionState {
  success?: string;
  error?: string;
  avatarUrl?: string;
  mediaId?: string | null;
}

const avatarMaximumBytes = 5 * 1024 * 1024;

function refreshAvatarPaths() {
  revalidatePath("/admin/profile");
  revalidatePath("/");
  revalidatePath("/about");
}

async function getProfileId() {
  const records = await getCmsRecords("profile");
  return records[0]?.id ?? null;
}

async function getAvatarMedia() {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("profiles")
    .select("avatar_media_id, avatar_url")
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

function buildPublicUrl(bucket: string, storagePath: string) {
  const env = getPublicSupabaseEnv();

  if (!env) {
    return null;
  }

  return `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`;
}

async function clearPreviousAvatarMedia(previousMediaId: string | null) {
  if (!previousMediaId) {
    return;
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return;
  }

  const { data: media } = await supabase
    .from("media")
    .select("id, bucket, storage_path")
    .eq("id", previousMediaId)
    .maybeSingle();

  if (!media) {
    return;
  }

  if (await isMediaReferenced(media.id)) {
    return;
  }

  const { error } = await supabase.from("media").delete().eq("id", media.id);

  if (!error) {
    await removeStoredFile(media.bucket, media.storage_path);
  }
}

export async function uploadAvatar(
  _state: AvatarActionState,
  formData: FormData,
): Promise<AvatarActionState> {
  const identity = await requireAdminMutation();

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return { error: "Choose an image to upload" };
  }

  if (!file.type.startsWith("image/")) {
    return { error: "Only image files can be used as an avatar" };
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return { error: "File storage is not configured" };
  }

  const profileId = await getProfileId();

  if (!profileId) {
    return { error: "The profile record could not be found" };
  }

  try {
    const upload = await validateAndStoreUpload(file, {
      isPublic: true,
      folder: "avatars",
      maximumBytes: avatarMaximumBytes,
    });

    const { data: media, error: mediaError } = await supabase
      .from("media")
      .insert({
        storage_path: upload.storagePath,
        bucket: upload.bucket,
        file_name: upload.fileName,
        mime_type: upload.mimeType,
        file_size: upload.fileSize,
        alt_text: "Profile avatar",
        is_public: true,
        uploaded_by: identity.adminUser.id,
      })
      .select("id")
      .single();

    if (mediaError || !media) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      return { error: "The avatar could not be stored" };
    }

    const previous = await getAvatarMedia();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_media_id: media.id, avatar_url: null })
      .eq("id", profileId);

    if (updateError) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      await supabase.from("media").delete().eq("id", media.id);
      return { error: "The avatar could not be linked to the profile" };
    }

    await clearPreviousAvatarMedia(previous?.avatar_media_id ?? null);
    refreshAvatarPaths();

    return {
      success: "Avatar uploaded",
      mediaId: media.id,
      avatarUrl: buildPublicUrl(upload.bucket, upload.storagePath) ?? undefined,
    };
  } catch (error) {
    logger.error("avatar_upload_failed", {
      reason: error instanceof Error ? error.message : "unknown",
      mimeType: file.type,
      fileSize: file.size,
    });

    return {
      error: error instanceof Error ? error.message : "The avatar could not be uploaded",
    };
  }
}

export async function useAvatarMedia(
  _state: AvatarActionState,
  formData: FormData,
): Promise<AvatarActionState> {
  await requireAdminMutation();

  const mediaId = String(formData.get("media_id") ?? "").trim();
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return { error: "File storage is not configured" };
  }

  const profileId = await getProfileId();

  if (!profileId) {
    return { error: "The profile record could not be found" };
  }

  if (!mediaId) {
    return { error: "Choose an image first" };
  }

  const { data: media } = await supabase
    .from("media")
    .select("id, bucket, storage_path, mime_type, is_public")
    .eq("id", mediaId)
    .maybeSingle();

  if (!media) {
    return { error: "That image no longer exists" };
  }

  if (!media.is_public || !media.mime_type.startsWith("image/")) {
    return { error: "Only public images can be used as an avatar" };
  }

  const previous = await getAvatarMedia();

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_media_id: media.id, avatar_url: null })
    .eq("id", profileId);

  if (error) {
    return { error: "The avatar could not be linked to the profile" };
  }

  await clearPreviousAvatarMedia(previous?.avatar_media_id ?? null);
  refreshAvatarPaths();

  return {
    success: "Avatar updated",
    mediaId: media.id,
    avatarUrl: buildPublicUrl(media.bucket, media.storage_path) ?? undefined,
  };
}

export async function setAvatarUrl(
  _state: AvatarActionState,
  formData: FormData,
): Promise<AvatarActionState> {
  await requireAdminMutation();

  const rawValue = String(formData.get("avatar_url") ?? "").trim();
  const normalized = normalizeAvatarUrl(rawValue);
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return { error: "File storage is not configured" };
  }

  const profileId = await getProfileId();

  if (!profileId) {
    return { error: "The profile record could not be found" };
  }

  if (rawValue && !normalized) {
    return {
      error:
        "Use a same-origin path or an https link on a supabase.co or supabase.in host",
    };
  }

  const previous = await getAvatarMedia();

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: normalized, avatar_media_id: null })
    .eq("id", profileId);

  if (error) {
    return { error: "The avatar link could not be saved" };
  }

  await clearPreviousAvatarMedia(previous?.avatar_media_id ?? null);
  refreshAvatarPaths();

  return {
    success: normalized ? "Avatar link saved" : "Avatar removed",
    mediaId: null,
    avatarUrl: normalized ?? undefined,
  };
}

export async function removeAvatar(
  _state: AvatarActionState,
  _formData: FormData,
): Promise<AvatarActionState> {
  void _state;
  void _formData;

  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return { error: "File storage is not configured" };
  }

  const profileId = await getProfileId();

  if (!profileId) {
    return { error: "The profile record could not be found" };
  }

  const previous = await getAvatarMedia();

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_media_id: null, avatar_url: null })
    .eq("id", profileId);

  if (error) {
    return { error: "The avatar could not be removed" };
  }

  await clearPreviousAvatarMedia(previous?.avatar_media_id ?? null);
  refreshAvatarPaths();

  return { success: "Avatar removed", mediaId: null };
}
