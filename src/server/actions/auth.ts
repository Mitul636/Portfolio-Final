"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { ensureOwnerAccess } from "@/server/auth/owner";
import { clearLoginAttempts, consumeLoginAttempt } from "@/server/rate-limit/login-attempts";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must contain at least 8 characters"),
});

export interface LoginState {
  error?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
}

async function getRequestAddress() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function loginOwner(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const address = await getRequestAddress();
  const rateLimit = consumeLoginAttempt(address);

  if (!rateLimit.allowed) {
    return {
      error: `Too many login attempts. Try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minutes.`,
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    return {
      error: "Authentication is not configured. Add the required Supabase environment variables.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: "The email or password is incorrect.",
    };
  }

  const isOwner = await ensureOwnerAccess(data.user);

  if (!isOwner) {
    await supabase.auth.signOut();
    return {
      error: "This account does not have owner access.",
    };
  }

  clearLoginAttempts(address);
  redirect("/admin");
}

export async function logoutOwner() {
  const supabase = await getSupabaseServerClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  redirect("/admin/login");
}
