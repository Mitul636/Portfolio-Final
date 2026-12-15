import type { CmsModuleConfig } from "@/domain/cms/types";
import type { CmsRecord } from "@/server/repositories/cms";

export function GenericContentPreview({
  module,
  record,
}: {
  module: CmsModuleConfig;
  record: CmsRecord;
}) {
  return (
    <div className="rounded-2xl border border-accent/30 bg-background p-5 sm:p-8 lg:p-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3">
        <p className="text-sm text-amber-100">Authenticated draft preview. This state is not public.</p>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-amber-200">
          {String(record[module.publicationField ?? "publication_status"] ?? "draft")}
        </span>
      </div>

      <article>
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">{module.label}</p>
        <h1 className="mt-5 font-display text-5xl leading-[0.95] tracking-[-0.05em] sm:text-7xl">
          {String(record[module.titleField] ?? "Untitled")}
        </h1>

        <dl className="mt-12 divide-y divide-line border-y border-line">
          {module.fields.map((field) => {
            const value = record[field.name];

            if (value === null || value === undefined || value === "") {
              return null;
            }

            const displayValue =
              typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);

            return (
              <div key={field.name} className="grid gap-4 py-7 md:grid-cols-[14rem_1fr] md:gap-7">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">
                  {field.label}
                </dt>
                <dd className="whitespace-pre-wrap text-lg leading-8 text-muted">{displayValue}</dd>
              </div>
            );
          })}
        </dl>
      </article>
    </div>
  );
}
