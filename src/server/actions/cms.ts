"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCmsModuleConfig } from "@/domain/cms/modules";
import type { CmsFieldDefinition } from "@/domain/cms/types";
import { requireAdminMutation } from "@/server/auth/owner";
import { getCmsRecord, getCmsRecords } from "@/server/repositories/cms";

export interface CmsActionState {
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

function optionalString() {
  return z.string().trim().optional();
}

function fieldSchema(fieldDefinition: CmsFieldDefinition) {
  if (fieldDefinition.type === "checkbox") {
    return z.boolean();
  }

  if (fieldDefinition.type === "number") {
    return z.union([z.coerce.number().finite(), z.literal("")]);
  }

  if (fieldDefinition.type === "date") {
    return z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")
      .or(z.literal(""))
      .optional();
  }

  if (fieldDefinition.type === "email") {
    return z.union([z.email("Enter a valid email address"), z.literal("")]).optional();
  }

  if (fieldDefinition.type === "url") {
    return z
      .union([z.url("Enter a valid URL"), z.literal("")])
      .refine(
        (value) => !value || ["http:", "https:"].includes(new URL(value).protocol),
        "Only HTTP and HTTPS URLs are allowed",
      )
      .optional();
  }

  if (fieldDefinition.type === "json") {
    return z.string().superRefine((value, context) => {
      try {
        JSON.parse(value);
      } catch {
        context.addIssue({ code: "custom", message: "Enter valid JSON" });
      }
    });
  }

  if (fieldDefinition.required) {
    return z.string().trim().min(1, `${fieldDefinition.label} is required`);
  }

  return optionalString();
}

function parseRecordValues(
  fields: CmsFieldDefinition[],
  formData: FormData,
): { data?: Record<string, unknown>; fieldErrors?: Record<string, string> } {
  const shape: Record<string, z.ZodType> = {};
  const raw: Record<string, unknown> = {};

  for (const fieldDefinition of fields) {
    if (fieldDefinition.type === "multi-relation" || fieldDefinition.type === "avatar") {
      continue;
    }

    shape[fieldDefinition.name] = fieldSchema(fieldDefinition);
    raw[fieldDefinition.name] =
      fieldDefinition.type === "checkbox"
        ? formData.get(fieldDefinition.name) === "on"
        : formData.get(fieldDefinition.name);
  }

  const parsed = z.object(shape).safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};

    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }

    return { fieldErrors };
  }

  const data: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(parsed.data)) {
    if (value === "") {
      data[key] = null;
    } else if (typeof value === "string" && fields.find((fieldDefinition) => fieldDefinition.name === key)?.type === "json") {
      data[key] = JSON.parse(value);
    } else {
      data[key] = value;
    }
  }

  return { data };
}

function validateDateRules(table: string, data: Record<string, unknown>) {
  const start = typeof data.start_date === "string" ? data.start_date : null;
  const end = typeof data.end_date === "string" ? data.end_date : null;
  const expectedEnd =
    typeof data.expected_end_date === "string" ? data.expected_end_date : null;
  const issue = typeof data.issue_date === "string" ? data.issue_date : null;
  const expiry = typeof data.expiry_date === "string" ? data.expiry_date : null;

  if (start && end && end < start) {
    return "The end date cannot be before the start date";
  }

  if (start && expectedEnd && expectedEnd < start) {
    return "The expected completion date cannot be before the start date";
  }

  if (issue && expiry && expiry < issue) {
    return "The expiry date cannot be before the issue date";
  }

  if (data.is_current === true && (end || expectedEnd)) {
    return "A current record cannot have an end date";
  }

  if (table === "projects" && data.publication_status === "published" && !data.summary) {
    return "A published project needs a summary";
  }

  return null;
}

async function refreshPublicPaths(moduleSlug: string) {
  revalidatePath(`/admin/${moduleSlug}`);
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/work");
  revalidatePath("/experience");
  revalidatePath("/certifications");
  revalidatePath("/contact");
  revalidatePath("/resume");
  revalidatePath("/sitemap.xml");
}

async function updateLinkedRelations(
  moduleSlug: string,
  recordId: string,
  fields: CmsFieldDefinition[],
  formData: FormData,
) {
  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  for (const fieldDefinition of fields) {
    const relation = fieldDefinition.relation;

    if (
      fieldDefinition.type !== "multi-relation" ||
      !relation?.linkTable ||
      !relation.linkSourceField ||
      !relation.linkTargetField
    ) {
      continue;
    }

    const selectedIds = formData.getAll(fieldDefinition.name).map(String).filter(Boolean);
    const { error: deleteError } = await supabase
      .from(relation.linkTable)
      .delete()
      .eq(relation.linkSourceField, recordId);

    if (deleteError) {
      throw new Error(`Could not update ${fieldDefinition.label.toLowerCase()}`);
    }

    if (selectedIds.length === 0) {
      continue;
    }

    const rows = selectedIds.map((selectedId) => ({
      [relation.linkSourceField as string]: recordId,
      [relation.linkTargetField as string]: selectedId,
    }));

    const { error: insertError } = await supabase.from(relation.linkTable).insert(rows);

    if (insertError) {
      throw new Error(`Could not update ${fieldDefinition.label.toLowerCase()}`);
    }
  }
}

export async function saveCmsRecord(
  moduleSlug: string,
  recordId: string | null,
  _state: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig) {
    return { error: "Unknown content module" };
  }

  const { data, fieldErrors } = parseRecordValues(moduleConfig.fields, formData);

  if (fieldErrors) {
    return { fieldErrors };
  }

  if (!data) {
    return { error: "The record could not be validated" };
  }

  const dateError = validateDateRules(moduleConfig.table, data);

  if (dateError) {
    return { fieldErrors: { form: dateError } };
  }

  if (moduleConfig.table === "profile_links" && typeof data.url === "string") {
    try {
      const protocol = new URL(data.url).protocol;
      if (!["http:", "https:", "mailto:"].includes(protocol)) {
        return { fieldErrors: { url: "Use an HTTP, HTTPS, or email URL" } };
      }
    } catch {
      return { fieldErrors: { url: "Enter a valid URL" } };
    }
  }

  if (formData.get("__save_as_draft") === "true" && moduleConfig.publicationField) {
    if (moduleConfig.publicationField === "publication_status") {
      data.publication_status = "draft";
    } else {
      data[moduleConfig.publicationField] = false;
    }
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    return { error: "Supabase admin client is not configured" };
  }

  let targetRecordId = recordId;

  if (moduleConfig.singleton && !targetRecordId) {
    const existing = await getCmsRecords(moduleSlug);
    targetRecordId = existing[0]?.id ?? null;
  }

  if (moduleConfig.publicationField && !targetRecordId) {
    if (moduleConfig.publicationField === "publication_status") {
      data.publication_status = "draft";
    } else {
      data[moduleConfig.publicationField] = false;
    }
  }

  let savedId = targetRecordId;

  if (targetRecordId) {
    const { error } = await supabase.from(moduleConfig.table).update(data).eq("id", targetRecordId);

    if (error) {
      return { error: "The changes could not be saved" };
    }
  } else {
    const { data: inserted, error } = await supabase
      .from(moduleConfig.table)
      .insert(data)
      .select("id")
      .single();

    if (error || !inserted) {
      return { error: "The record could not be created" };
    }

    savedId = inserted.id;
  }

  if (!savedId) {
    return { error: "The record could not be created" };
  }

  try {
    await updateLinkedRelations(moduleSlug, savedId, moduleConfig.fields, formData);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Related records could not be updated",
    };
  }

  await refreshPublicPaths(moduleSlug);

  return {
    success: targetRecordId ? "Changes saved" : "Draft created",
  };
}

export async function setCmsPublication(
  moduleSlug: string,
  recordId: string,
  value: string,
  _formData?: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig?.publicationField) {
    throw new Error("This module does not support publication controls");
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const updateValue =
    moduleConfig.publicationField === "publication_status"
      ? value
      : value === "published" || value === "true";

  const { error } = await supabase
    .from(moduleConfig.table)
    .update({ [moduleConfig.publicationField]: updateValue })
    .eq("id", recordId);

  if (error) {
    throw new Error("The publication state could not be updated");
  }

  await refreshPublicPaths(moduleSlug);
}

export async function archiveCmsRecord(
  moduleSlug: string,
  recordId: string,
  _formData?: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig?.publicationField) {
    throw new Error("This module does not support archiving");
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const updateValue =
    moduleConfig.publicationField === "publication_status" ? "archived" : false;
  const { error } = await supabase
    .from(moduleConfig.table)
    .update({ [moduleConfig.publicationField]: updateValue })
    .eq("id", recordId);

  if (error) {
    throw new Error("The record could not be archived");
  }

  await refreshPublicPaths(moduleSlug);
}

export async function restoreCmsRecord(
  moduleSlug: string,
  recordId: string,
  _formData?: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig?.publicationField) {
    throw new Error("This module does not support restoring");
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const updateValue =
    moduleConfig.publicationField === "publication_status" ? "draft" : false;
  const { error } = await supabase
    .from(moduleConfig.table)
    .update({ [moduleConfig.publicationField]: updateValue })
    .eq("id", recordId);

  if (error) {
    throw new Error("The record could not be restored");
  }

  await refreshPublicPaths(moduleSlug);
}

export async function setContentReview(
  moduleSlug: string,
  recordId: string,
  reviewed: boolean,
  _formData?: FormData,
): Promise<void> {
  void _formData;
  const identity = await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig) {
    throw new Error("Unknown content module");
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  if (!reviewed) {
    const { error } = await supabase
      .from("content_reviews")
      .delete()
      .eq("module_slug", moduleSlug)
      .eq("record_id", recordId);

    if (error) {
      throw new Error("The review status could not be updated");
    }
  } else {
    const { error } = await supabase.from("content_reviews").upsert(
      {
        module_slug: moduleSlug,
        record_id: recordId,
        reviewed_at: new Date().toISOString(),
        reviewed_by: identity.adminUser.id,
      },
      { onConflict: "module_slug,record_id" },
    );

    if (error) {
      throw new Error("The review status could not be saved");
    }
  }

  revalidatePath(`/admin/${moduleSlug}`);
  revalidatePath("/admin");
}

export async function deleteCmsRecord(
  moduleSlug: string,
  recordId: string,
  _formData?: FormData,
): Promise<void> {
  void _formData;
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig || moduleConfig.singleton) {
    throw new Error("This record cannot be deleted");
  }

  const record = await getCmsRecord(moduleSlug, recordId);

  if (!record) {
    throw new Error("The record no longer exists");
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  if (moduleConfig.publicationField === "publication_status") {
    if (record.publication_status !== "draft") {
      await archiveCmsRecord(moduleSlug, recordId);
      return;
    }
  } else if (moduleConfig.publicationField) {
    if (record[moduleConfig.publicationField] === true) {
      await archiveCmsRecord(moduleSlug, recordId);
      return;
    }
  }

  const { error } = await supabase.from(moduleConfig.table).delete().eq("id", recordId);

  if (error) {
    throw new Error("The record could not be deleted");
  }

  await refreshPublicPaths(moduleSlug);
}

export async function reorderCmsRecords(
  moduleSlug: string,
  formData: FormData,
): Promise<void> {
  await requireAdminMutation();

  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig?.orderField) {
    throw new Error("This module does not support manual ordering");
  }

  const recordIds = JSON.parse(String(formData.get("record_ids") ?? "[]")) as string[];

  if (!Array.isArray(recordIds)) {
    throw new Error("The record order is invalid");
  }

  const targetIndex = Number(formData.get("target_index"));

  if (Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < recordIds.length) {
    const currentIndex = Number(formData.get("current_index"));

    if (Number.isInteger(currentIndex) && currentIndex !== targetIndex) {
      const [movedRecord] = recordIds.splice(currentIndex, 1);
      recordIds.splice(targetIndex, 0, movedRecord);
    }
  }

  const supabase = (await import("@/lib/supabase/admin")).getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  await Promise.all(
    recordIds.map((recordId, index) =>
      supabase.from(moduleConfig.table).update({ [moduleConfig.orderField as string]: index }).eq("id", recordId),
    ),
  );

  await refreshPublicPaths(moduleSlug);
}
