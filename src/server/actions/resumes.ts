"use server";

import { revalidatePath } from "next/cache";

import { getServerSupabaseEnv } from "@/lib/env.server";
import { logger } from "@/lib/logger";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminMutation } from "@/server/auth/owner";
import { removeStoredFile, validateAndStoreUpload } from "@/server/services/uploads";

export interface ResumeActionState {
  success?: string;
  error?: string;
}

async function refreshResumePaths() {
  revalidatePath("/admin/resume");
  revalidatePath("/resume");
  revalidatePath("/");
}

export async function uploadResume(
  _state: ResumeActionState,
  formData: FormData,
): Promise<ResumeActionState> {
  const identity = await requireAdminMutation();
  const file = formData.get("file");
  const versionLabel = String(formData.get("version_label") ?? "").trim();
  const variant = String(formData.get("variant") ?? "general").trim().toLowerCase() || "general";
  const variantLabel = String(formData.get("variant_label") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const isPublic = formData.get("is_public") === "on";
  const makeCurrent = formData.get("is_current") === "on";

  if (!versionLabel) {
    return { error: "A version label is required" };
  }

  if (makeCurrent && !isPublic) {
    return { error: "A current résumé must be uploaded as a public file" };
  }

  if (!(file instanceof File) || file.type !== "application/pdf") {
    return { error: "Choose a PDF résumé file" };
  }

  try {
    const upload = await validateAndStoreUpload(file, {
      isPublic,
      folder: "resumes",
      maximumBytes: 10 * 1024 * 1024,
    });
    const supabase = getSupabaseAdminClient();

    if (!supabase) {
      throw new Error("File storage is not configured");
    }

    const { error: mediaError } = await supabase.from("media").insert({
      storage_path: upload.storagePath,
      bucket: upload.bucket,
      file_name: upload.fileName,
      mime_type: upload.mimeType,
      file_size: upload.fileSize,
      is_public: isPublic,
      uploaded_by: identity.adminUser.id,
    });

    if (mediaError) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      throw new Error("The résumé file record could not be created");
    }

    const { data: media, error: mediaLookupError } = await supabase
      .from("media")
      .select("id")
      .eq("bucket", upload.bucket)
      .eq("storage_path", upload.storagePath)
      .single();

    if (mediaLookupError || !media) {
      throw new Error("The résumé file could not be registered");
    }

    if (makeCurrent) {
      await supabase
        .from("resumes")
        .update({ is_current: false })
        .neq("id", "00000000-0000-0000-0000-000000000000");
    }

    const { error: resumeError } = await supabase.from("resumes").insert({
      version_label: versionLabel,
      variant,
      variant_label: variantLabel || null,
      media_id: media.id,
      is_current: makeCurrent,
      is_public: isPublic,
      notes: notes || null,
    });

    if (resumeError) {
      await removeStoredFile(upload.bucket, upload.storagePath);
      throw new Error("The résumé version could not be created");
    }

    await refreshResumePaths();
    return { success: "Résumé version uploaded" };
  } catch (error) {
    logger.error("resume_upload_failed", {
      reason: error instanceof Error ? error.message : "unknown",
      fileSize: file.size,
      variant,
    });

    return {
      error: error instanceof Error ? error.message : "The résumé could not be uploaded",
    };
  }
}

export async function setCurrentResume(resumeId: string, _formData: FormData): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();
  const env = getServerSupabaseEnv();

  if (!supabase || !env) {
    throw new Error("File storage is not configured");
  }

  const { data: resume } = await supabase
    .from("resumes")
    .select("id, media_id")
    .eq("id", resumeId)
    .maybeSingle();

  if (!resume) {
    throw new Error("The résumé version no longer exists");
  }

  const { data: media } = await supabase
    .from("media")
    .select("id, bucket, is_public")
    .eq("id", resume.media_id)
    .maybeSingle();

  if (!media?.is_public || media.bucket !== env.SUPABASE_STORAGE_PUBLIC_BUCKET) {
    throw new Error("Only a résumé uploaded as a public file can become current");
  }

  await supabase.from("resumes").update({ is_current: false }).neq("id", resumeId);
  const { error } = await supabase
    .from("resumes")
    .update({ is_current: true, is_public: true })
    .eq("id", resumeId);

  if (error) {
    throw new Error("The current résumé could not be updated");
  }

  await refreshResumePaths();
}

export async function setResumePublic(resumeId: string, isPublic: boolean, _formData: FormData): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("File storage is not configured");
  }

  const { error } = await supabase
    .from("resumes")
    .update({ is_public: isPublic })
    .eq("id", resumeId);

  if (error) {
    throw new Error("The résumé visibility could not be updated");
  }

  await refreshResumePaths();
}

export async function deleteResume(resumeId: string, _formData: FormData): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("File storage is not configured");
  }

  const { data: resume } = await supabase
    .from("resumes")
    .select("id, media_id, is_current")
    .eq("id", resumeId)
    .maybeSingle();

  if (!resume) {
    throw new Error("The résumé version no longer exists");
  }

  if (resume.is_current) {
    throw new Error("Set another résumé as current before deleting this version");
  }

  const { data: media } = await supabase
    .from("media")
    .select("bucket, storage_path")
    .eq("id", resume.media_id)
    .maybeSingle();

  const { error } = await supabase.from("resumes").delete().eq("id", resumeId);

  if (error) {
    throw new Error("The résumé version could not be deleted");
  }

  if (media) {
    await supabase.from("media").delete().eq("id", resume.media_id);
    await removeStoredFile(media.bucket, media.storage_path);
  }

  await refreshResumePaths();
}
