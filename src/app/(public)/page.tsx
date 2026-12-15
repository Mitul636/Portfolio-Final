import type { Metadata } from "next";

import { ContactCallout } from "@/components/public/home/contact-callout";
import { CredentialsPreview } from "@/components/public/home/credentials-preview";
import { ExperiencePreview } from "@/components/public/home/experience-preview";
import { FeaturedProjects } from "@/components/public/home/featured-projects";
import { FocusAreas } from "@/components/public/home/focus-areas";
import { FocusStrip } from "@/components/public/home/focus-strip";
import { Hero } from "@/components/public/home/hero";
import { Toolkit } from "@/components/public/home/toolkit";
import { Reveal } from "@/components/ui/reveal";
import { buildPersonSchema } from "@/domain/seo/structured-data";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicHomeContent();

  return buildPageMetadata({
    title: `${profile.displayName || "Portfolio"} — Student Developer`,
    description:
      profile.summary || "A personal developer portfolio featuring projects, experience, and credentials.",
    path: "/",
    type: "profile",
  });
}

export default async function HomePage() {
  const content = await getPublicHomeContent();
  const structuredData = buildPersonSchema(content.profile, getSiteUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Hero profile={content.profile} />
      <Reveal>
        <FocusStrip focusAreas={content.focusAreas} />
      </Reveal>
      <Reveal>
        <FeaturedProjects projects={content.featuredProjects} />
      </Reveal>
      <Reveal>
        <FocusAreas focusAreas={content.focusAreas} />
      </Reveal>
      <Reveal>
        <Toolkit />
      </Reveal>
      <Reveal>
        <ExperiencePreview experience={content.experience} />
      </Reveal>
      <Reveal>
        <CredentialsPreview certifications={content.certifications} />
      </Reveal>
      <Reveal>
        <ContactCallout profile={content.profile} />
      </Reveal>
    </>
  );
}
