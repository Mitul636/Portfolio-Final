import "server-only";

import { normalizeAvatarUrl } from "@/domain/avatar/strings";
import { formatDateLabel } from "@/lib/dates";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getSupabasePublicClient } from "@/lib/supabase/public";
import type {
  CertificationSummary,
  ChangelogEntry,
  EducationSummary,
  ExperienceSummary,
  FocusArea,
  HomeContent,
  NoteDetail,
  NoteSummary,
  NowEntry,
  ProjectDetail,
  ProjectFeature,
  ProjectGalleryImage,
  ProjectLink,
  ProjectSummary,
  PublicLink,
  PublicProfile,
  RelatedProject,
  SearchResult,
  SkillSummary,
  TimelineEntry,
} from "@/domain/content/types";
import {
  portfolioNotes,
  portfolioNowEntries,
  portfolioProjectDetails,
  portfolioSeed,
} from "@/server/seed/portfolio-seed";


const emptyHomeContent: HomeContent = {
  profile: {
    displayName: "",
    fullName: "",
    headline: "",
    summary: "",
    location: "",
    email: "",
    currentFocus: "",
    links: [],
  },
  projects: [],
  featuredProjects: [],
  focusAreas: [],
  experience: [],
  certifications: [],
  education: [],
  skills: [],
  hasPublicResume: false,
  resumeVariants: [],
};

function shouldUseDevelopmentSeed() {
  return process.env.NODE_ENV === "development";
}

function mapLinkKind(kind: string): PublicLink["kind"] {
  if (kind === "github" || kind === "instagram" || kind === "discord" || kind === "email") {
    return kind;
  }

  return "website";
}

function isSafePublicUrl(value: string) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function getPublicMediaUrl(bucket: string, storagePath: string) {
  const env = getPublicSupabaseEnv();

  if (!env) {
    return null;
  }

  return `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`;
}

function resolvePublicAvatarUrl(
  profileRow: Record<string, unknown> | null | undefined,
  mediaById: Map<string, { bucket: string; storage_path: string; mime_type: string }>,
) {
  const linkedUrl = normalizeAvatarUrl(
    typeof profileRow?.avatar_url === "string" ? profileRow.avatar_url : null,
  );

  if (linkedUrl) {
    return linkedUrl;
  }

  const mediaId = typeof profileRow?.avatar_media_id === "string" ? profileRow.avatar_media_id : null;
  const media = mediaId ? mediaById.get(mediaId) : undefined;

  if (!media || !media.mime_type.startsWith("image/")) {
    return undefined;
  }

  return getPublicMediaUrl(media.bucket, media.storage_path) ?? undefined;
}

async function fetchDatabaseContent(): Promise<HomeContent> {
  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return emptyHomeContent;
  }

  const [
    profileResult,
    linksResult,
    focusAreasResult,
    projectsResult,
    categoriesResult,
    categoryLinksResult,
    skillsResult,
    skillCategoriesResult,
    projectSkillsResult,
    experienceResult,
    organizationsResult,
    educationResult,
    certificationsResult,
    resumesResult,
    projectMediaResult,
    mediaResult,
    projectFeaturesResult,
    projectLinksResult,
  ] = await Promise.all([
    supabase.from("public_profiles").select("*").limit(1).maybeSingle(),
    supabase.from("public_profile_links").select("*").order("sort_order"),
    supabase.from("public_focus_areas").select("*").order("sort_order"),
    supabase.from("public_projects").select("*").order("sort_order"),
    supabase.from("public_project_categories").select("*").order("sort_order"),
    supabase.from("public_project_category_links").select("*"),
    supabase.from("public_skills").select("*").order("sort_order"),
    supabase.from("public_skill_categories").select("*").order("sort_order"),
    supabase.from("public_project_skills").select("*"),
    supabase.from("public_experience").select("*").order("sort_order"),
    supabase.from("public_organizations").select("*").order("sort_order"),
    supabase.from("public_education").select("*").order("sort_order"),
    supabase.from("public_certifications").select("*").order("sort_order"),
    supabase.from("public_resumes").select("*").limit(1),
    supabase.from("public_project_media").select("*").order("sort_order"),
    supabase.from("public_media").select("*"),
    supabase.from("public_project_features").select("*").order("sort_order"),
    supabase.from("public_project_links").select("*").order("sort_order"),
  ]);

  if (profileResult.error) {
    return emptyHomeContent;
  }

  const profileRow = profileResult.data;
  const categoryNames = new Map(
    (categoriesResult.data ?? []).map((category) => [category.id, category.name]),
  );
  const categoryByProject = new Map<string, string>();

  for (const link of categoryLinksResult.data ?? []) {
    const categoryName = categoryNames.get(link.category_id);
    if (categoryName && !categoryByProject.has(link.project_id)) {
      categoryByProject.set(link.project_id, categoryName);
    }
  }

  const skillNames = new Map((skillsResult.data ?? []).map((skill) => [skill.id, skill.name]));
  const technologiesByProject = new Map<string, string[]>();

  for (const link of projectSkillsResult.data ?? []) {
    const skillName = skillNames.get(link.skill_id);
    if (skillName) {
      const technologies = technologiesByProject.get(link.project_id) ?? [];
      technologies.push(skillName);
      technologiesByProject.set(link.project_id, technologies);
    }
  }

  const mediaById = new Map(
    (mediaResult.data ?? []).map((media) => [media.id, media] as const),
  );
  const galleryByProject = new Map<string, ProjectGalleryImage[]>();
  const coverByProject = new Map<string, string>();

  for (const projectMedia of projectMediaResult.data ?? []) {
    const media = mediaById.get(projectMedia.media_id);

    if (!media || media.mime_type !== "image/jpeg" && media.mime_type !== "image/png" && media.mime_type !== "image/webp") {
      continue;
    }

    const url = getPublicMediaUrl(media.bucket, media.storage_path);

    if (!url) {
      continue;
    }

    const image: ProjectGalleryImage = {
      id: projectMedia.id,
      url,
      altText: projectMedia.alt_text ?? media.alt_text ?? undefined,
      caption: projectMedia.caption ?? media.caption ?? undefined,
      isCover: projectMedia.is_cover,
    };
    const images = galleryByProject.get(projectMedia.project_id) ?? [];
    images.push(image);
    galleryByProject.set(projectMedia.project_id, images);

    if (projectMedia.is_cover) {
      coverByProject.set(projectMedia.project_id, url);
    }
  }

  const featuresByProject = new Map<string, ProjectFeature[]>();
  for (const feature of projectFeaturesResult.data ?? []) {
    const features = featuresByProject.get(feature.project_id) ?? [];
    features.push({
      id: feature.id,
      title: feature.title,
      description: feature.description ?? undefined,
    });
    featuresByProject.set(feature.project_id, features);
  }

  const linksByProject = new Map<string, ProjectLink[]>();
  for (const link of projectLinksResult.data ?? []) {
    if (!isSafePublicUrl(String(link.url))) {
      continue;
    }

    const links = linksByProject.get(link.project_id) ?? [];
    links.push({
      id: link.id,
      label: link.label,
      href: link.url,
      kind: link.kind,
    });
    linksByProject.set(link.project_id, links);
  }

  const projects: ProjectSummary[] = (projectsResult.data ?? []).map((project) => ({
    id: project.id,
    title: project.title,
    slug: project.slug,
    summary: project.summary ?? "",
    status: project.status,
    category: categoryByProject.get(project.id) ?? "Uncategorized",
    startDateLabel: formatDateLabel(project.start_date, project.date_display_text),
    technologies: technologiesByProject.get(project.id) ?? [],
    coverImageUrl: coverByProject.get(project.id),
    isFeatured: project.is_featured,
    titleBn: project.title_bn ?? undefined,
    summaryBn: project.summary_bn ?? undefined,
    publicationStatus: "published",
  }));

  const profile: PublicProfile = {
    displayName: profileRow?.display_name ?? "",
    fullName: profileRow?.full_name ?? "",
    headline: profileRow?.headline ?? "",
    summary: profileRow?.summary ?? "",
    location: profileRow?.location ?? "",
    email: profileRow?.email_public ?? "",
    currentFocus: profileRow?.current_focus ?? "",
    avatarUrl: resolvePublicAvatarUrl(profileRow, mediaById),
    headlineBn: profileRow?.headline_bn ?? undefined,
    summaryBn: profileRow?.summary_bn ?? undefined,
    currentFocusBn: profileRow?.current_focus_bn ?? undefined,
    links: (linksResult.data ?? [])
      .filter((link) => isSafePublicUrl(String(link.url)))
      .map((link) => ({
        id: link.id,
        label: link.label,
        href: link.url,
        kind: mapLinkKind(link.kind),
        isPublic: true,
      })),
  };

  const focusAreas: FocusArea[] = (focusAreasResult.data ?? []).map((area, index) => ({
    id: area.id,
    index: String(index + 1).padStart(2, "0"),
    title: area.title,
    description: area.description ?? "",
    details: [],
  }));

  const experience: ExperienceSummary[] = [
    ...(experienceResult.data ?? []).map((item) => ({
      id: item.id,
      organization: item.organization_name,
      role: item.role_title,
      kind: "work" as const,
      dateLabel: formatDateLabel(item.start_date, item.date_display_text),
      description: item.description ?? undefined,
    })),
    ...(organizationsResult.data ?? []).map((item) => ({
      id: item.id,
      organization: item.name,
      role: item.role_title,
      kind: "affiliation" as const,
      dateLabel: formatDateLabel(item.start_date, item.date_display_text),
      description: item.description ?? undefined,
    })),
  ];

  const education: EducationSummary[] = (educationResult.data ?? []).map((item) => ({
    id: item.id,
    institution: item.institution,
    level: item.level ?? "",
    field: item.field_of_study ?? "",
    location: item.location ?? "",
    dateLabel: formatDateLabel(item.start_date, item.date_display_text),
    isCurrent: item.is_current,
  }));

  const certifications: CertificationSummary[] = (certificationsResult.data ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    issuer: item.issuer ?? "",
    issuedLabel: formatDateLabel(item.issue_date, item.date_display_text) ?? "",
    credentialId: item.credential_id ?? undefined,
    credentialUrl: item.credential_url ?? undefined,
  }));

  const resumeRows = resumesResult.data ?? [];
  const resumeRow = resumeRows.find((resume) => resume.is_current) ?? resumeRows[0];
  const resumeVariants = resumeRows.map((resume) => ({
    id: resume.id,
    versionLabel: resume.version_label,
    bucket: resume.bucket,
    storagePath: resume.storage_path,
    fileName: resume.file_name,
    variant: resume.variant ?? "general",
    variantLabel: resume.variant_label ?? undefined,
  }));

  const skillCategoryNames = new Map(
    (skillCategoriesResult.data ?? []).map((category) => [category.id, category.name]),
  );

  const skills: SkillSummary[] = (skillsResult.data ?? []).map((skill) => ({
    id: skill.id,
    name: skill.name,
    category: skill.category_id ? skillCategoryNames.get(skill.category_id) : undefined,
    context: skill.context ?? undefined,
  }));

  return {
    profile,
    projects,
    featuredProjects: projects.filter((project) => project.isFeatured).slice(0, 3),
    focusAreas,
    experience,
    certifications,
    education,
    skills,
    hasPublicResume: Boolean(resumeRow),
    publicResume: resumeRow
      ? {
          id: resumeRow.id,
          versionLabel: resumeRow.version_label,
          bucket: resumeRow.bucket,
          storagePath: resumeRow.storage_path,
          fileName: resumeRow.file_name,
          variant: resumeRow.variant ?? "general",
          variantLabel: resumeRow.variant_label ?? undefined,
        }
      : undefined,
    resumeVariants,
  };
}

export async function getPublicNowEntries(): Promise<NowEntry[]> {
  if (!getPublicSupabaseEnv()) {
    return shouldUseDevelopmentSeed() ? portfolioNowEntries : [];
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("public_now_entries")
    .select("*")
    .order("sort_order", { ascending: true });

  return (data ?? []).map((entry) => ({
    id: entry.id,
    title: entry.title,
    summary: entry.summary,
    category: entry.category,
    status: entry.status,
    dateLabel: formatDateLabel(entry.published_at, undefined),
  }));
}

export async function getPublicNotes(): Promise<NoteSummary[]> {
  if (!getPublicSupabaseEnv()) {
    return shouldUseDevelopmentSeed() ? portfolioNotes : [];
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("public_notes")
    .select("id, title, slug, summary, tags, reading_time_minutes, published_at, title_bn, summary_bn")
    .order("published_at", { ascending: false });

  return (data ?? []).map((note) => ({
    id: note.id,
    title: note.title,
    slug: note.slug,
    summary: note.summary,
    tags: note.tags ?? [],
    readingTimeMinutes: note.reading_time_minutes ?? undefined,
    publishedAt: note.published_at ?? undefined,
    titleBn: note.title_bn ?? undefined,
    summaryBn: note.summary_bn ?? undefined,
  }));
}

export async function getPublicNote(slug: string): Promise<NoteDetail | null> {
  if (!getPublicSupabaseEnv()) {
    return shouldUseDevelopmentSeed()
      ? (portfolioNotes.find((note) => note.slug === slug) ?? null)
      : null;
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("public_notes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    summary: data.summary,
    body: data.body,
    tags: data.tags ?? [],
    readingTimeMinutes: data.reading_time_minutes ?? undefined,
    publishedAt: data.published_at ?? undefined,
    seoTitle: data.seo_title ?? undefined,
    seoDescription: data.seo_description ?? undefined,
    titleBn: data.title_bn ?? undefined,
    summaryBn: data.summary_bn ?? undefined,
    bodyBn: data.body_bn ?? undefined,
  };
}

export async function getPublicChangelog(projectId: string): Promise<ChangelogEntry[]> {
  const supabase = getSupabasePublicClient();

  if (!supabase || !getPublicSupabaseEnv()) {
    return [];
  }

  const { data } = await supabase
    .from("public_project_changelog")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  return (data ?? []).map((entry) => ({
    id: entry.id,
    projectId: entry.project_id,
    title: entry.title,
    body: entry.body ?? "",
    kind: entry.kind,
    occurredOn: entry.occurred_on ?? undefined,
    sortOrder: entry.sort_order,
  }));
}

export async function getPublicTimeline(): Promise<TimelineEntry[]> {
  const supabase = getSupabasePublicClient();

  if (!supabase || !getPublicSupabaseEnv()) {
    return [];
  }

  const [changelogResult, projectsResult] = await Promise.all([
    supabase.from("public_project_changelog").select("*").order("occurred_on", { ascending: false }),
    supabase.from("public_projects").select("id, title, title_bn, slug"),
  ]);

  const projectTitles = new Map(
    (projectsResult.data ?? []).map((project) => [project.id, project]),
  );

  const timeline: TimelineEntry[] = [];

  for (const entry of changelogResult.data ?? []) {
    const project = projectTitles.get(entry.project_id);

    if (!project) {
      continue;
    }

    timeline.push({
      id: entry.id,
      projectId: entry.project_id,
      projectTitle: project.title,
      projectSlug: project.slug,
      title: entry.title,
      body: entry.body ?? "",
      kind: entry.kind,
      occurredOn: entry.occurred_on ?? undefined,
      sortOrder: entry.sort_order,
    });
  }

  return timeline;
}

export async function searchPublicContent(query: string): Promise<SearchResult[]> {
  const trimmed = query.trim().toLowerCase();

  if (!trimmed) {
    return [];
  }

  const supabase = getSupabasePublicClient();

  if (!supabase || !getPublicSupabaseEnv()) {
    return [];
  }

  const [projectsResult, notesResult, skillsResult] = await Promise.all([
    supabase.from("public_projects").select("id, title, title_bn, slug, summary, summary_bn"),
    supabase.from("public_notes").select("id, title, title_bn, slug, summary, summary_bn"),
    supabase.from("public_skills").select("id, name, context"),
  ]);

  const matches = (values: (string | null | undefined)[]) =>
    values.some((value) => Boolean(value) && String(value).toLowerCase().includes(trimmed));

  const projectResults: SearchResult[] = (projectsResult.data ?? [])
    .filter((project) => matches([project.title, project.title_bn, project.summary, project.summary_bn]))
    .map((project) => ({
      type: "project" as const,
      title: project.title,
      href: `/work/${project.slug}`,
      summary: project.summary ?? "",
    }));

  const noteResults: SearchResult[] = (notesResult.data ?? [])
    .filter((note) => matches([note.title, note.title_bn, note.summary, note.summary_bn]))
    .map((note) => ({
      type: "note" as const,
      title: note.title,
      href: `/notes/${note.slug}`,
      summary: note.summary ?? "",
    }));

  const skillResults: SearchResult[] = (skillsResult.data ?? [])
    .filter((skill) => matches([skill.name, skill.context]))
    .map((skill) => ({
      type: "skill" as const,
      title: skill.name,
      href: "/work",
      summary: skill.context ?? "",
    }));

  return [...projectResults, ...noteResults, ...skillResults];
}

export async function getPublicHomeContent(): Promise<HomeContent> {
  if (!getPublicSupabaseEnv()) {
    return shouldUseDevelopmentSeed() ? portfolioSeed : emptyHomeContent;
  }

  return fetchDatabaseContent();
}

export async function getPublishedProject(slug: string): Promise<ProjectDetail | null> {
  if (!getPublicSupabaseEnv()) {
    return shouldUseDevelopmentSeed()
      ? (portfolioProjectDetails.find((project) => project.slug === slug) ?? null)
      : null;
  }

  const content = await fetchDatabaseContent();
  const project = content.projects.find((item) => item.slug === slug);

  if (!project) {
    return null;
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("public_projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  const [featuresResult, linksResult, projectMediaResult, mediaResult, relationsResult] =
    await Promise.all([
      supabase
        .from("public_project_features")
        .select("*")
        .eq("project_id", project.id)
        .order("sort_order"),
      supabase.from("public_project_links").select("*").eq("project_id", project.id).order("sort_order"),
      supabase.from("public_project_media").select("*").eq("project_id", project.id).order("sort_order"),
      supabase.from("public_media").select("*"),
      supabase.from("public_project_relations").select("*").eq("project_id", project.id).order("sort_order"),
    ]);

  const relatedIds = (relationsResult.data ?? []).map((relation) => relation.related_project_id);
  const { data: relatedRows } = relatedIds.length
    ? await supabase.from("public_projects").select("id, title, slug, summary").in("id", relatedIds)
    : { data: [] };

  const relatedProjects: RelatedProject[] = relatedIds
    .map((relatedId) => (relatedRows ?? []).find((row) => row.id === relatedId))
    .filter((row): row is NonNullable<typeof row> => Boolean(row))
    .map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      summary: row.summary ?? "",
    }));

  const mediaById = new Map((mediaResult.data ?? []).map((media) => [media.id, media] as const));
  const gallery: ProjectGalleryImage[] = [];

  for (const projectMedia of projectMediaResult.data ?? []) {
    const media = mediaById.get(projectMedia.media_id);

    if (!media || !media.mime_type.startsWith("image/")) {
      continue;
    }

    const url = getPublicMediaUrl(media.bucket, media.storage_path);

    if (!url) {
      continue;
    }

    gallery.push({
      id: projectMedia.id,
      url,
      altText: projectMedia.alt_text ?? media.alt_text ?? undefined,
      caption: projectMedia.caption ?? media.caption ?? undefined,
      isCover: projectMedia.is_cover,
    });
  }

  const features: ProjectFeature[] = (featuresResult.data ?? []).map((feature) => ({
    id: feature.id,
    title: feature.title,
    description: feature.description ?? undefined,
  }));

  const links: ProjectLink[] = (linksResult.data ?? [])
    .filter((link) => isSafePublicUrl(String(link.url)))
    .map((link) => ({
      id: link.id,
      label: link.label,
      href: link.url,
      kind: link.kind,
    }));

  return {
    ...project,
    subtitle: data?.subtitle ?? undefined,
    problem: data?.problem ?? undefined,
    solution: data?.solution ?? undefined,
    contribution: data?.contribution ?? undefined,
    technicalDetails: data?.technical_details ?? undefined,
    challenges: data?.challenges ?? undefined,
    learnings: data?.learnings ?? undefined,
    results: data?.results ?? undefined,
    repositoryUrl: data?.repository_url ?? undefined,
    demoUrl: data?.demo_url ?? undefined,
    videoUrl: data?.video_url ?? undefined,
    subtitleBn: data?.subtitle_bn ?? undefined,
    problemBn: data?.problem_bn ?? undefined,
    solutionBn: data?.solution_bn ?? undefined,
    features,
    links,
    gallery,
    relatedProjects,
  };
}
