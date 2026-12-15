export type PublicationStatus = "draft" | "published" | "archived";

export type ProjectStage =
  | "concept"
  | "in_progress"
  | "prototype"
  | "completed";

export interface ProjectSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  status: ProjectStage;
  category: string;
  startDateLabel?: string;
  coverImageUrl?: string;
  technologies: string[];
  isFeatured: boolean;
  publicationStatus: PublicationStatus;
  titleBn?: string;
  summaryBn?: string;
}

export interface ProjectFeature {
  id: string;
  title: string;
  description?: string;
}

export interface ProjectLink {
  id: string;
  label: string;
  href: string;
  kind: string;
}

export interface ProjectGalleryImage {
  id: string;
  url: string;
  altText?: string;
  caption?: string;
  isCover: boolean;
}

export interface RelatedProject {
  id: string;
  title: string;
  slug: string;
  summary: string;
}

export interface ProjectDetail extends ProjectSummary {
  subtitle?: string;
  problem?: string;
  solution?: string;
  contribution?: string;
  technicalDetails?: string;
  challenges?: string;
  learnings?: string;
  results?: string;
  repositoryUrl?: string;
  demoUrl?: string;
  videoUrl?: string;
  features: ProjectFeature[];
  links: ProjectLink[];
  gallery: ProjectGalleryImage[];
  relatedProjects: RelatedProject[];
  subtitleBn?: string;
  problemBn?: string;
  solutionBn?: string;
}

export interface NowEntry {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: "current" | "upcoming" | "archived";
  dateLabel?: string;
}

export interface NoteSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  tags: string[];
  readingTimeMinutes?: number;
  publishedAt?: string;
  titleBn?: string;
  summaryBn?: string;
}

export interface NoteDetail extends NoteSummary {
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  bodyBn?: string;
}

export interface FocusArea {
  id: string;
  index: string;
  title: string;
  description: string;
  details: string[];
}

export interface ExperienceSummary {
  id: string;
  organization: string;
  role: string;
  kind: "work" | "affiliation";
  dateLabel?: string;
  description?: string;
}

export interface CertificationSummary {
  id: string;
  title: string;
  issuer: string;
  issuedLabel: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface EducationSummary {
  id: string;
  institution: string;
  level: string;
  field: string;
  location: string;
  dateLabel?: string;
  isCurrent: boolean;
}

export interface PublicProfile {
  displayName: string;
  fullName: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  currentFocus: string;
  links: PublicLink[];
  avatarUrl?: string;
  headlineBn?: string;
  summaryBn?: string;
  currentFocusBn?: string;
}

export interface PublicLink {
  id: string;
  label: string;
  href: string;
  kind: "github" | "instagram" | "discord" | "email" | "website";
  isPublic: boolean;
}

export interface PublicResume {
  id: string;
  versionLabel: string;
  bucket: string;
  storagePath: string;
  fileName: string;
  variant?: string;
  variantLabel?: string;
}

export interface ChangelogEntry {
  id: string;
  projectId: string;
  title: string;
  body: string;
  kind: "update" | "learning";
  occurredOn?: string;
  sortOrder: number;
}

export interface TimelineEntry extends ChangelogEntry {
  projectTitle: string;
  projectSlug: string;
}

export interface SearchResult {
  type: "project" | "note" | "skill";
  title: string;
  href: string;
  summary: string;
  meta?: string;
}

export interface SkillSummary {
  id: string;
  name: string;
  category?: string;
  context?: string;
}

export interface HomeContent {
  profile: PublicProfile;
  projects: ProjectSummary[];
  featuredProjects: ProjectSummary[];
  focusAreas: FocusArea[];
  experience: ExperienceSummary[];
  certifications: CertificationSummary[];
  education: EducationSummary[];
  skills: SkillSummary[];
  hasPublicResume: boolean;
  publicResume?: PublicResume;
  resumeVariants: PublicResume[];
}
