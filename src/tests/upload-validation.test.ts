import { describe, expect, it } from "vitest";

import { validateUploadFile } from "@/server/services/upload-validation";

describe("upload validation", () => {
  it("accepts a valid PDF signature", () => {
    const result = validateUploadFile(
      {
        mimeType: "application/pdf",
        fileName: "resume.pdf",
        size: 100,
        bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]),
      },
      1024,
    );

    expect(result.extension).toBe("pdf");
  });

  it("rejects a mismatched file signature", () => {
    expect(() =>
      validateUploadFile(
        {
          mimeType: "application/pdf",
          fileName: "resume.pdf",
          size: 100,
          bytes: new Uint8Array([0x00, 0x01, 0x02, 0x03]),
        },
        1024,
      ),
    ).toThrow("signature");
  });

  it("rejects unsupported file types", () => {
    expect(() =>
      validateUploadFile(
        {
          mimeType: "application/javascript",
          fileName: "script.js",
          size: 100,
          bytes: new Uint8Array([0x00]),
        },
        1024,
      ),
    ).toThrow("Only PDF");
  });

  it("rejects files above the configured limit", () => {
    expect(() =>
      validateUploadFile(
        {
          mimeType: "image/png",
          fileName: "image.png",
          size: 2048,
          bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
        },
        1024,
      ),
    ).toThrow("exceeds");
  });
});
