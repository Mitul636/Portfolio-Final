import { z } from "zod";

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.email("Enter a valid email address").max(200),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(20, "Enter a message of at least 20 characters").max(5000),
  consent: z.literal("on", { error: "Consent is required to send a message" }),
  website: z.string().max(0, "Invalid submission").optional(),
});
