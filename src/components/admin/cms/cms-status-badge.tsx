interface CmsStatusBadgeProps {
  status: "draft" | "published" | "archived" | "private";
}

const labels = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
  private: "Private",
} as const;

export function CmsStatusBadge({ status }: CmsStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] ${
        status === "published"
          ? "border-accent/40 text-accent"
          : status === "archived"
            ? "border-amber-300/30 text-amber-200"
            : "border-line text-muted"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "published" ? "bg-accent" : status === "archived" ? "bg-amber-300" : "bg-muted"
        }`}
        aria-hidden="true"
      />
      {labels[status]}
    </span>
  );
}
