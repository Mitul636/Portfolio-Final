import "server-only";

const bytesPerMegabyte = 1024 * 1024;

export function getServerlessUploadCeiling(): number | null {
  const raw = process.env.SERVERLESS_UPLOAD_MAX_BYTES?.trim();

  if (!raw) {
    return null;
  }

  const parsed = Number.parseInt(raw, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function formatUploadLimit(bytes: number): string {
  if (bytes % bytesPerMegabyte === 0) {
    return `${bytes / bytesPerMegabyte} MB`;
  }

  return `${Math.round(bytes / 1024)} KB`;
}
