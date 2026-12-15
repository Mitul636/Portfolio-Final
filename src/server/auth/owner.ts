import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { getServerSupabaseEnv } from "@/lib/env.server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminIdentity {
  user: User;
  adminUser: {
    id: string;
    email: string;
    display_name: string;
  };
}

export async function ensureOwnerAccess(user: User): Promise<boolean> {
  const env = getServerSupabaseEnv();
  const adminClient = getSupabaseAdminClient();
  const email = user.email?.toLowerCase();

  if (
    !env ||
    !adminClient ||
    !email ||
    email !== env.ADMIN_OWNER_EMAIL.toLowerCase() ||
    !user.email_confirmed_at
  ) {
    return false;
  }

  const { error } = await adminClient.from("admin_users").upsert(
    {
      auth_user_id: user.id,
      email,
      display_name: user.user_metadata.full_name ?? "Mitul",
      is_owner: true,
    },
    { onConflict: "auth_user_id" },
  );

  return !error;
}

export async function getAdminOwner(): Promise<AdminIdentity | null> {
  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const adminClient = getSupabaseAdminClient();

  if (!adminClient) {
    return null;
  }

  const { data: existingAdmin } = await adminClient
    .from("admin_users")
    .select("id, email, display_name")
    .eq("auth_user_id", user.id)
    .eq("is_owner", true)
    .maybeSingle();

  if (existingAdmin) {
    return { user, adminUser: existingAdmin };
  }

  const bootstrapped = await ensureOwnerAccess(user);

  if (!bootstrapped) {
    return null;
  }

  const { data: adminUser } = await adminClient
    .from("admin_users")
    .select("id, email, display_name")
    .eq("auth_user_id", user.id)
    .eq("is_owner", true)
    .maybeSingle();

  return adminUser ? { user, adminUser } : null;
}

export async function requireAdminOwner(): Promise<AdminIdentity> {
  const identity = await getAdminOwner();

  if (!identity) {
    redirect("/admin/login");
  }

  return identity;
}

export async function requireAdminMutation(): Promise<AdminIdentity> {
  const identity = await getAdminOwner();

  if (!identity) {
    throw new Error("Unauthorized");
  }

  return identity;
}
