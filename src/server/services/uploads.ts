import "server-only";

import { getServerSupabaseEnv } from "@/lib/env.server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatUploadLimit, getServerlessUploadCeiling } from "@/server/services/upload-limits";
import { validateUploadFile } from "@/server/services/upload-validation";

export interface StoredUpload {
  bucket: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export async function validateAndStoreUpload(
  file: File,
  options: { isPublic: boolean; folder: string; maximumBytes: number },
): Promise<StoredUpload> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const serverlessCeiling = getServerlessUploadCeiling();
  const platformCeiling =
    serverlessCeiling !== null && serverlessCeiling < options.maximumBytes
      ? serverlessCeiling
      : null;
  const maximumBytes = platformCeiling ?? options.maximumBytes;

  if (platformCeiling !== null && file.size > maximumBytes) {
    throw new Error(
      `This file is larger than the ${formatUploadLimit(maximumBytes)} recommended maximum for the current hosting platform. Upload a smaller file, or use direct browser-to-Supabase signed uploads.`,
    );
  }

  const { extension } = validateUploadFile(
    {
      mimeType: file.type,
      fileName: file.name,
      size: file.size,
      bytes,
    },
    maximumBytes,
  );
  const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120);

  const env = getServerSupabaseEnv();
  const supabase = getSupabaseAdminClient();

  if (!env || !supabase) {
    throw new Error("File storage is not configured");
  }

  const bucket = options.isPublic
    ? env.SUPABASE_STORAGE_PUBLIC_BUCKET
    : env.SUPABASE_STORAGE_PRIVATE_BUCKET;
  const safeFolder = options.folder.replace(/[^a-zA-Z0-9/_-]/g, "-");
  const storagePath = `${safeFolder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(storagePath, bytes, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error("The file could not be uploaded");
  }

  return {
    bucket,
    storagePath,
    fileName: originalName,
    mimeType: file.type,
    fileSize: file.size,
  };
}

export async function removeStoredFile(bucket: string, storagePath: string) {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return;
  }

  await supabase.storage.from(bucket).remove([storagePath]);
}
