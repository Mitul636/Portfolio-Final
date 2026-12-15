export type CmsPublicationState = "draft" | "published" | "archived";

export interface PublishableRecord {
  publication_status?: unknown;
  is_public?: unknown;
  is_published?: unknown;
}

export function getPublicationState(
  publicationField: "publication_status" | "is_public" | "is_published" | undefined,
  record: PublishableRecord,
): CmsPublicationState {
  if (!publicationField) {
    return "draft";
  }

  if (publicationField === "publication_status") {
    const value = record.publication_status;
    return value === "published" || value === "archived" ? value : "draft";
  }

  return record[publicationField] === true ? "published" : "draft";
}

export function isPubliclyVisible(
  publicationField: "publication_status" | "is_public" | "is_published" | undefined,
  record: PublishableRecord,
) {
  return getPublicationState(publicationField, record) === "published";
}

export interface ResumeCandidate {
  id: string;
  is_current: boolean;
  is_public: boolean;
  media_is_public?: boolean;
}

export function selectCurrentPublicResume(resumes: ResumeCandidate[]) {
  return (
    resumes.find(
      (resume) =>
        resume.is_current && resume.is_public && resume.media_is_public !== false,
    ) ?? null
  );
}
