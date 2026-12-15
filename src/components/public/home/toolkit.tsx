import { SectionHeading } from "@/components/public/section-heading";

const capabilityGroups = [
  {
    label: "Languages",
    items: ["Bengali", "English"],
  },
  {
    label: "Professional strengths",
    items: [
      "Technical problem-solving",
      "Client communication",
      "Business operations",
      "Independent learning",
    ],
  },
] as const;

export function Toolkit() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <SectionHeading
        index="03"
        eyebrow="Toolkit"
        title="Verified capabilities, without inflated scores."
        description="Confirmed languages and professional strengths are shown as words rather than arbitrary percentage bars."
      />

      <div className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-2">
        {capabilityGroups.map((group) => (
          <article key={group.label} className="rounded-[1.75rem] border border-line bg-surface p-6 sm:p-9">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-accent">{group.label}</p>
            <ul className="mt-8 divide-y divide-line">
              {group.items.map((item) => (
                <li key={item} className="py-4 font-display text-2xl tracking-[-0.025em] first:pt-0 last:pb-0">
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
