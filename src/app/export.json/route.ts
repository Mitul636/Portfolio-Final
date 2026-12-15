import { buildPortfolioExport } from "@/domain/export/portfolio-export";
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

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
