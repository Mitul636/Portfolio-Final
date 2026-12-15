import type { Metadata } from "next";
import Link from "next/link";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy",
  description: "How this portfolio handles contact form submissions, analytics, and stored data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Privacy</p>
      <h1 className="mt-7 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
        Privacy notice
      </h1>
      <p className="mt-8 text-lg leading-8 text-muted">
        This site is a personal portfolio. It collects as little information as possible, and nothing is sold or shared.
      </p>

      <div className="mt-14 grid gap-10">
        <section>
          <h2 className="font-display text-3xl tracking-[-0.035em]">Contact form</h2>
          <p className="mt-4 leading-8 text-muted">
            When you use the contact form, your name, email address, optional subject, and message are stored so the
            owner can reply. A hashed abuse key derived from your request address is stored alongside the message for
            spam protection, and the raw address is not retained. Submitted messages are only used to respond to your
            request.
          </p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-[-0.035em]">Analytics</h2>
          <p className="mt-4 leading-8 text-muted">
            The site can optionally load a privacy-conscious, cookie-free analytics script. It is disabled unless an
            analytics source is configured by the owner, and it is used for aggregate page views only. No visitor
            identifiers or contact details are collected.
          </p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-[-0.035em]">Local preferences</h2>
          <p className="mt-4 leading-8 text-muted">
            The theme and language choices you make are stored on your own device: the theme in a first-party cookie and
            in local storage, the language in a first-party cookie. The cookies are sent only to this site with your own
            requests, are never shared with third parties, and are not linked to any account.
          </p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-[-0.035em]">Downloads and hosting</h2>
          <p className="mt-4 leading-8 text-muted">
            Résumé and certificate files are served from object storage so they can be downloaded directly. The hosting
            provider processes the technical request data needed to deliver the file, as any web server does.
          </p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-[-0.035em]">Your choices</h2>
          <p className="mt-4 leading-8 text-muted">
            You can request deletion of a submitted message at any time by contacting the owner through the
            {" "}
            <Link href="/contact" className="text-accent underline underline-offset-4">
              contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
