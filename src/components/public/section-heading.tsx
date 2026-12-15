interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({ index, eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-3">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">
          {index} / {eyebrow}
        </p>
      </div>
      <div className="lg:col-span-9">
        <h2 className="max-w-4xl font-display text-4xl leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-7xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">{description}</p>
        ) : null}
      </div>
    </div>
  );
}
