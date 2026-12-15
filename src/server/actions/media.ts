"use server";

import { revalidatePath } from "next/cache";

import { getServerSupabaseEnv } from "@/lib/env.server";
import { logger } from "@/lib/logger";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminMutation } from "@/server/auth/owner";
import { removeStoredFile, validateAndStoreUpload } from "@/server/services/uploads";

export interface UploadActionState {
  success?: string;
  error?: string;
}

async function refreshMediaPaths() {
  revalidatePath("/admin/media");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/certifications");
  revalidatePath("/admin/achievements");
  revalidatePath("/admin/profile");
  revalidatePath("/admin/resume");
  revalidatePath("/");
}

export async function uploadMedia(
  _state: UploadActionState,
  formData: FormData,
): Promise<UploadActionState> {
  const identity = await requireAdminMutation();
  const file = formData.get("file");
  const altText = String(formData.get("alt_text") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim();
  const isPublic = formData.get("is_public") === "on";

  if (!(file instanceof File)) {
    return { error: "Choose a file to upload" };
  }

  const maximumBytes = file.type.startsWith("image/") ? 8 * 1024 * 1024 : 15 * 1024 * 1024;

  try {
    const upload = await validateAndStoreUpload(file, {
      isPublic,
      folder: "media",
      maximumBytes,
    });
    const supabase = getSupabaseAdminClient();

    if (!supabase) {
      throw new Error("File storage is not configured");
    }

    const { error } = await supabase.from("media").insert({
      storage_path: upload.storagePath,
      bucket: upload.bucket,
      file_name: upload.fileName,
      mime_type: upload.mimeType,
      file_size: upload.fileSize,
      alt_text: altText || null,
      caption: caption || null,
      is_public: isPublic,
      uploaded_by: identity.adminUser.id,
    });

    if (error) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      throw new Error("The media record could not be created");
    }

    await refreshMediaPaths();
    return { success: "File uploaded" };
  } catch (error) {
    logger.error("media_upload_failed", {
      reason: error instanceof Error ? error.message : "unknown",
      mimeType: file.type,
      fileSize: file.size,
    });

    return {
      error: error instanceof Error ? error.message : "The file could not be uploaded",
    };
  }
}

export async function updateMediaMetadata(
  mediaId: string,
  formData: FormData,
): Promise<void> {
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("File storage is not configured");
  }

  const isPublic = formData.get("is_public") === "on";
  const { data: existing } = await supabase
    .from("media")
    .select("id, bucket, storage_path, mime_type, is_public")
    .eq("id", mediaId)
    .maybeSingle();

  if (!existing) {
    throw new Error("The media record no longer exists");
  }

  let bucket = existing.bucket;
  let storagePath = existing.storage_path;

  if (existing.is_public !== isPublic) {
    const env = getServerSupabaseEnv();

    if (!env) {
      throw new Error("File storage is not configured");
    }

    const targetBucket = isPublic
      ? env.SUPABASE_STORAGE_PUBLIC_BUCKET
      : env.SUPABASE_STORAGE_PRIVATE_BUCKET;
    const { data: file, error: downloadError } = await supabase.storage
      .from(existing.bucket)
      .download(existing.storage_path);

    if (downloadError || !file) {
      throw new Error("The existing file could not be moved");
    }

    const extension = existing.storage_path.split(".").pop() ?? "bin";
    storagePath = `media/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(targetBucket)
      .upload(storagePath, await file.arrayBuffer(), {
        contentType: existing.mime_type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error("The file could not be moved to the selected visibility");
    }

    bucket = targetBucket;
  }

  const { error } = await supabase
    .from("media")
    .update({
      alt_text: String(formData.get("alt_text") ?? "").trim() || null,
      caption: String(formData.get("caption") ?? "").trim() || null,
      is_public: isPublic,
      bucket,
      storage_path: storagePath,
    })
    .eq("id", mediaId);

  if (error) {
    throw new Error("The media details could not be saved");
  }

  if (bucket !== existing.bucket || storagePath !== existing.storage_path) {
    await removeStoredFile(existing.bucket, existing.storage_path);
  }

  await refreshMediaPaths();
}

export async function replaceMediaFile(
  mediaId: string,
  _state: UploadActionState,
  formData: FormData,
): Promise<UploadActionState> {
  await requireAdminMutation();

  const file = formData.get("file");
  const supabase = getSupabaseAdminClient();

  if (!supabase || !(file instanceof File)) {
    return { error: "Choose a replacement file" };
  }

  const { data: existing } = await supabase
    .from("media")
    .select("id, bucket, storage_path, is_public")
    .eq("id", mediaId)
    .maybeSingle();

  if (!existing) {
    return { error: "The media record no longer exists" };
  }

  const maximumBytes = file.type.startsWith("image/") ? 8 * 1024 * 1024 : 15 * 1024 * 1024;

  try {
    const upload = await validateAndStoreUpload(file, {
      isPublic: existing.is_public,
      folder: "media",
      maximumBytes,
    });
    const { error } = await supabase
      .from("media")
      .update({
        storage_path: upload.storagePath,
        bucket: upload.bucket,
        file_name: upload.fileName,
        mime_type: upload.mimeType,
        file_size: upload.fileSize,
      })
      .eq("id", mediaId);

    if (error) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      return { error: "The replacement file could not be saved" };
    }

    if (existing.storage_path !== upload.storagePath) {
      await removeStoredFile(existing.bucket, existing.storage_path);
    }

    await refreshMediaPaths();
    return { success: "File replaced" };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "The file could not be replaced",
    };
  }
}

export async function deleteMedia(
  mediaId: string,
  _formData: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("File storage is not configured");
  }

  const { data: media, error: mediaError } = await supabase
    .from("media")
    .select("id, bucket, storage_path")
    .eq("id", mediaId)
    .maybeSingle();

  if (mediaError || !media) {
    throw new Error("The media record no longer exists");
  }

  const usageChecks = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("avatar_media_id", mediaId),
    supabase.from("project_media").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("certifications").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("achievements").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("resumes").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
  ]);

  if (usageChecks.some((result) => (result.count ?? 0) > 0)) {
    throw new Error("This file is still used by another record");
  }

  const { error } = await supabase.from("media").delete().eq("id", mediaId);

  if (error) {
    throw new Error("The media record could not be deleted");
  }

  await removeStoredFile(media.bucket, media.storage_path);
  await refreshMediaPaths();
}
