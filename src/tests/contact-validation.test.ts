import { describe, expect, it } from "vitest";

import { contactMessageSchema } from "@/domain/contact/validation";

describe("contact message validation", () => {
  const validMessage = {
    name: "Visitor",
    email: "visitor@example.com",
    subject: "Project",
    message: "This is a sufficiently detailed project message.",
    consent: "on",
    website: "",
  };

  it("accepts a valid consented message", () => {
    expect(contactMessageSchema.safeParse(validMessage).success).toBe(true);
  });

  it("rejects invalid email addresses", () => {
    const result = contactMessageSchema.safeParse({ ...validMessage, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("rejects short messages", () => {
    const result = contactMessageSchema.safeParse({ ...validMessage, message: "Too short" });
    expect(result.success).toBe(false);
  });

  it("rejects honeypot submissions", () => {
    const result = contactMessageSchema.safeParse({ ...validMessage, website: "spam.example" });
    expect(result.success).toBe(false);
  });
});
