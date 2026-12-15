export interface UploadValidationInput {
  mimeType: string;
  fileName: string;
  size: number;
  bytes: Uint8Array;
}

export interface UploadValidationResult {
  extension: "pdf" | "jpg" | "png" | "webp";
}

const allowedTypes = new Map<
  string,
  { extension: "pdf" | "jpg" | "png" | "webp"; signature: number[] | null }
>([
  ["application/pdf", { extension: "pdf", signature: [0x25, 0x50, 0x44, 0x46] }],
  ["image/jpeg", { extension: "jpg", signature: [0xff, 0xd8, 0xff] }],
  ["image/png", { extension: "png", signature: [0x89, 0x50, 0x4e, 0x47] }],
  ["image/webp", { extension: "webp", signature: null }],
]);

function hasSignature(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

function hasWebpSignature(bytes: Uint8Array) {
  return (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

export function validateUploadFile(
  input: UploadValidationInput,
  maximumBytes: number,
): UploadValidationResult {
  const type = allowedTypes.get(input.mimeType);

  if (!type) {
    throw new Error("Only PDF, JPG, PNG, and WebP files are allowed");
  }

  if (input.size <= 0) {
    throw new Error("The selected file is empty");
  }

  if (input.size > maximumBytes) {
    throw new Error(`The file exceeds the ${Math.floor(maximumBytes / 1024 / 1024)} MB limit`);
  }

  const originalName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120);
  const extension = originalName.split(".").pop()?.toLowerCase();

  if (extension !== type.extension && !(type.extension === "jpg" && extension === "jpeg")) {
    throw new Error("The file extension does not match its type");
  }

  const validSignature =
    type.signature === null ? hasWebpSignature(input.bytes) : hasSignature(input.bytes, type.signature);

  if (!validSignature) {
    throw new Error("The file signature does not match the declared type");
  }

  return { extension: type.extension };
}
