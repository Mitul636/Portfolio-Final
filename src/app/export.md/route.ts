import { buildPortfolioExport, renderPortfolioMarkdown } from "@/domain/export/portfolio-export";
import {
  getPublicHomeContent,
  getPublicNotes,
  getPublicNowEntries,
} from "@/server/repositories/public-content";

export const dynamic = "force-dynamic";

export async function GET() {
  const [content, notes, nowEntries] = await Promise.all([
    getPublicHomeContent(),
    getPublicNotes(),
    getPublicNowEntries(),
  ]);

  const payload = buildPortfolioExport(content, notes, nowEntries, new Date().toISOString());

  return new Response(renderPortfolioMarkdown(payload), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
