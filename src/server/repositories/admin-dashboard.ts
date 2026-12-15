import "server-only";

import { selectCurrentPublicResume } from "@/domain/cms/workflow";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export interface AdminDashboardSummary {
  publishedProjects: number;
  draftProjects: number;
  publishedCertificates: number;
  unpublishedContent: number;
  unreadMessages: number;
  awaitingReview: number;
  currentResume: {
    versionLabel: string;
    uploadedAt: string;
  } | null;
  latestProjectUpdate: string | null;
}

async function getCount(
  table: string,
  filters?: { column: string; value: string | boolean }[],
): Promise<number> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return 0;
  }

  let query = supabase.from(table).select("id", { count: "exact", head: true });

  for (const filter of filters ?? []) {
    query = query.eq(filter.column, filter.value);
  }

  const { count, error } = await query;

  return error ? 0 : (count ?? 0);
}

async function getAwaitingReviewCount(): Promise<number> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return 0;
  }

  const reviewableModules = [
    { slug: "projects", table: "projects", field: "publication_status", value: "published" },
    { slug: "certifications", table: "certifications", field: "publication_status", value: "published" },
    { slug: "notes", table: "notes", field: "publication_status", value: "published" },
    { slug: "now", table: "now_entries", field: "publication_status", value: "published" },
  ];

  const { data: reviews } = await supabase.from("content_reviews").select("module_slug, record_id");

  const reviewed = new Set(
    (reviews ?? []).map((review) => `${review.module_slug}:${review.record_id}`),
  );

  let awaitingReview = 0;

  for (const reviewable of reviewableModules) {
    const { data, error } = await supabase
      .from(reviewable.table)
      .select("id")
      .eq(reviewable.field, reviewable.value);

    if (error) {
      continue;
    }

    awaitingReview += (data ?? []).filter(
      (record) => !reviewed.has(`${reviewable.slug}:${record.id}`),
    ).length;
  }

  return awaitingReview;
}

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("Supabase admin client is not configured");
  }

  const [
    publishedProjects,
    draftProjects,
    publishedCertificates,
    unreadMessages,
    skillDrafts,
    experienceDrafts,
    organizationDrafts,
    educationDrafts,
    achievementDrafts,
    awaitingReview,
  ] = await Promise.all([
    getCount("projects", [{ column: "publication_status", value: "published" }]),
    getCount("projects", [{ column: "publication_status", value: "draft" }]),
    getCount("certifications", [{ column: "publication_status", value: "published" }]),
    getCount("contact_messages", [{ column: "status", value: "unread" }]),
    getCount("skills", [{ column: "publication_status", value: "draft" }]),
    getCount("experience", [{ column: "publication_status", value: "draft" }]),
    getCount("organizations", [{ column: "publication_status", value: "draft" }]),
    getCount("education", [{ column: "publication_status", value: "draft" }]),
    getCount("achievements", [{ column: "publication_status", value: "draft" }]),
    getAwaitingReviewCount(),
  ]);

  const { data: resumeRows } = await supabase
    .from("resumes")
    .select("id, version_label, uploaded_at, is_current, is_public, media:media_id(is_public)")
    .eq("is_current", true)
    .eq("is_public", true);

  const selectedResume = selectCurrentPublicResume(
    (resumeRows ?? []).map((row) => {
      const media = row.media as { is_public?: boolean } | null;
      return {
        id: row.id,
        is_current: row.is_current,
        is_public: row.is_public,
        media_is_public: media?.is_public,
      };
    }),
  );

  const currentResumeRow = selectedResume
    ? (resumeRows ?? []).find((row) => row.id === selectedResume.id)
    : null;

  const { data: latestProject } = await supabase
    .from("projects")
    .select("updated_at")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    publishedProjects,
    draftProjects,
    publishedCertificates,
    unpublishedContent:
      draftProjects +
      skillDrafts +
      experienceDrafts +
      organizationDrafts +
      educationDrafts +
      achievementDrafts,
    unreadMessages,
    awaitingReview,
    currentResume: currentResumeRow
      ? {
          versionLabel: currentResumeRow.version_label,
          uploadedAt: currentResumeRow.uploaded_at,
        }
      : null,
    latestProjectUpdate: latestProject?.updated_at ?? null,
  };
}
