"use server";

import { revalidatePath } from "next/cache";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminMutation } from "@/server/auth/owner";

async function refreshMessages() {
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function setMessageStatus(
  messageId: string,
  status: "unread" | "read" | "archived" | "spam",
  _formData: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const { error } = await supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", messageId);

  if (error) {
    throw new Error("The message status could not be updated");
  }

  await refreshMessages();
}

export async function deleteMessage(messageId: string, _formData: FormData): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const { error } = await supabase.from("contact_messages").delete().eq("id", messageId);

  if (error) {
    throw new Error("The message could not be deleted");
  }

  await refreshMessages();
}
