import "server-only";

import { getCmsModuleConfig } from "@/domain/cms/modules";
import type { CmsModuleConfig, CmsRelationDefinition } from "@/domain/cms/types";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export type CmsRecord = Record<string, unknown> & { id: string };

export interface RelationOption {
  label: string;
  value: string;
  previewUrl?: string;
}

const tablesWithoutCreatedAt = new Set(["project_media", "project_features", "project_links"]);

export function getPublicMediaPreviewUrl(bucket: string, storagePath: string) {
  const env = getPublicSupabaseEnv();

  if (!env || !bucket || !storagePath) {
    return null;
  }

  return `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`;
}

export async function getCmsRecords(moduleSlug: string): Promise<CmsRecord[]> {
  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig) {
    return [];
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return [];
  }

  let query = supabase.from(moduleConfig.table).select("*");

  if (moduleConfig.orderField) {
    query = query.order(moduleConfig.orderField, { ascending: true });
  } else if (moduleConfig.table === "contact_messages") {
    query = query.order("received_at", { ascending: false });
  } else if (moduleConfig.table === "site_settings") {
    query = query.order("updated_at", { ascending: false });
  } else if (!tablesWithoutCreatedAt.has(moduleConfig.table)) {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;

  return error ? [] : ((data ?? []) as CmsRecord[]);
}

export async function getCmsRecord(
  moduleSlug: string,
  recordId: string,
): Promise<CmsRecord | null> {
  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig) {
    return null;
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from(moduleConfig.table)
    .select("*")
    .eq("id", recordId)
    .maybeSingle();

  return error || !data ? null : (data as CmsRecord);
}

export async function getReviewedRecordIds(moduleSlug: string): Promise<string[]> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("content_reviews")
    .select("record_id")
    .eq("module_slug", moduleSlug);

  if (error) {
    return [];
  }

  return (data ?? []).map((row) => String(row.record_id));
}

export async function getRelationOptions(
  moduleConfig: CmsModuleConfig,
): Promise<Record<string, RelationOption[]>> {
  const supabase = getSupabaseAdminClient();
  const options: Record<string, RelationOption[]> = {};

  if (!supabase) {
    return options;
  }

  const relations = new Map<string, CmsRelationDefinition>();

  for (const field of moduleConfig.fields) {
    if (field.relation) {
      relations.set(field.relation.table, field.relation);
    }
  }

  for (const [table, relation] of relations) {
    const preview = relation.preview;
    const columns = [relation.valueField, relation.labelField];

    if (preview) {
      columns.push(preview.bucketField, preview.pathField);
    }

    let query = supabase.from(table).select(columns.join(", "));

    for (const filter of relation.filters ?? []) {
      query =
        filter.operator === "eq"
          ? query.eq(filter.column, filter.value)
          : query.like(filter.column, filter.value);
    }

    const { data, error } = await query.order(relation.labelField, { ascending: true });

    if (!error) {
      options[table] = (data ?? []).map((row) => {
        const relationRow = row as unknown as Record<string, unknown>;

        return {
          value: String(relationRow[relation.valueField]),
          label: String(relationRow[relation.labelField] ?? relationRow[relation.valueField]),
          previewUrl: preview
            ? (getPublicMediaPreviewUrl(
                String(relationRow[preview.bucketField] ?? ""),
                String(relationRow[preview.pathField] ?? ""),
              ) ?? undefined)
            : undefined,
        };
      });
    }
  }

  return options;
}

export async function getLinkedRelationIds(
  relation: CmsRelationDefinition,
  recordId: string,
): Promise<string[]> {
  const supabase = getSupabaseAdminClient();

  if (!supabase || !relation.linkTable || !relation.linkSourceField || !relation.linkTargetField) {
    return [];
  }

  const { data, error } = await supabase
    .from(relation.linkTable)
    .select(relation.linkTargetField)
    .eq(relation.linkSourceField, recordId);

  if (error) {
    return [];
  }

  return (data ?? []).map((row) => {
    const relationRow = row as unknown as Record<string, unknown>;
    return String(relationRow[relation.linkTargetField as string]);
  });
}
