import { getPublicNotes } from "@/server/repositories/public-content";

export const dynamic = "force-dynamic";

const xmlEntities = {
  amp: "\u0026amp;",
  lt: "\u0026lt;",
  gt: "\u0026gt;",
  quot: "\u0026quot;",
  apos: "\u0026apos;",
};

function escapeXml(value: string) {
  return value
    .replace(/&/g, xmlEntities.amp)
    .replace(/</g, xmlEntities.lt)
    .replace(/>/g, xmlEntities.gt)
    .replace(/"/g, xmlEntities.quot)
    .replace(/'/g, xmlEntities.apos);
}


export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const notes = await getPublicNotes();

  const items = notes
    .map((note) => {
      const link = `${siteUrl}/notes/${note.slug}`;
      const publishedAt = note.publishedAt ? new Date(note.publishedAt).toUTCString() : new Date().toUTCString();

      return [
        "    <item>",
        `      <title>${escapeXml(note.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${publishedAt}</pubDate>`,
        `      <description>${escapeXml(note.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Portfolio notes</title>",
    `    <link>${escapeXml(`${siteUrl}/notes`)}</link>`,
    "    <description>Technical notes and write-ups.</description>",
    '    <language>en</language>',
    `    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
