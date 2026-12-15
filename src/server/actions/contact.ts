"use server";

import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";

import { contactMessageSchema } from "@/domain/contact/validation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";
import { consumeContactAttempt } from "@/server/rate-limit/contact-attempts";

export interface ContactActionState {
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

async function getRequestAddress() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

const fallbackRateLimitSalt = randomBytes(32).toString("hex");
let hasWarnedAboutMissingSalt = false;

function getRateLimitSalt() {
  const configured = process.env.CONTACT_RATE_LIMIT_SALT?.trim();

  if (configured) {
    return configured;
  }

  if (!hasWarnedAboutMissingSalt) {
    hasWarnedAboutMissingSalt = true;
    logger.warn("contact_rate_limit_salt_missing");
  }

  return fallbackRateLimitSalt;
}

function getAbuseKey(address: string) {
  return createHash("sha256").update(`${getRateLimitSalt()}:${address}`).digest("hex");
}

async function verifyTurnstile(token: string, address: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return true;
  }

  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: address,
  });
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    return false;
  }

  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

async function sendOwnerNotification(input: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const destination = process.env.CONTACT_NOTIFICATION_EMAIL;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !destination || !from) {
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [destination],
      reply_to: input.email,
      subject: input.subject ? `Portfolio: ${input.subject}` : "New portfolio message",
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    }),
    cache: "no-store",
  });
}

export async function submitContactMessage(
  _state: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const address = await getRequestAddress();
  const rateLimit = consumeContactAttempt(getAbuseKey(address));

  if (!rateLimit.allowed) {
    return {
      error: `Too many messages were submitted. Try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minutes.`,
    };
  }

  const parsed = contactMessageSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    consent: formData.get("consent"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const turnstileToken = String(formData.get("cf-turnstile-response") ?? "");
  const turnstileValid = await verifyTurnstile(turnstileToken, address);

  if (!turnstileValid) {
    return { error: "The spam verification could not be completed. Please try again." };
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return { error: "The contact inbox is not configured yet. Please use the email link instead." };
  }

  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject || null,
    message: parsed.data.message,
    status: "unread",
    abuse_key: getAbuseKey(address),
  });

  if (error) {
    logger.error("contact_message_store_failed", { reason: error.message });
    return { error: "Your message could not be sent. Please try again or use email." };
  }

  try {
    await sendOwnerNotification(parsed.data);
  } catch {
    logger.warn("contact_message_notification_failed");

    return {
      success: "Your message was received. The email notification could not be sent.",
    };
  }

  return {
    success: "Your message was received. Thank you.",
  };
}
