import { FocusArea } from "@/domain/content/types";

export function FocusStrip({ focusAreas }: { focusAreas: FocusArea[] }) {
  return (
    <section className="overflow-hidden border-b border-line bg-surface" aria-label="Current focus areas">
      <div className="mx-auto flex max-w-[1440px] items-stretch overflow-hidden px-5 sm:px-8 lg:px-12">
        <div className="hidden shrink-0 items-center border-r border-line pr-8 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted sm:flex">
          Current focus
        </div>
        <div className="flex min-w-max items-center">
          {focusAreas.map((area, index) => (
            <div key={area.id} className="flex items-center">
              {index > 0 ? <span className="mx-6 h-1 w-1 rounded-full bg-accent" aria-hidden="true" /> : null}
              <span className="py-5 font-display text-sm font-medium tracking-tight text-foreground sm:text-base">
                {area.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
