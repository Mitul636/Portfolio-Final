import { ImageResponse } from "next/og";

import { getPublicHomeContent } from "@/server/repositories/public-content";

export const alt = "Mitul — student developer portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function OpenGraphImage() {
  const { profile } = await getPublicHomeContent();
  const name = profile.displayName || "Portfolio";
  const headline =
    profile.headline || "Student developer building across software, AI and infrastructure.";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px",
          background: "#0d1112",
          color: "#f1f2ec",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "56px",
              height: "56px",
              borderRadius: "999px",
              border: "2px solid #b7f36b",
              color: "#b7f36b",
              fontSize: "24px",
            }}
          >
            {`${name.charAt(0)}/`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              letterSpacing: "2px",
              textTransform: "uppercase",
            }}
          >
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{ display: "flex", fontSize: "86px", lineHeight: 1, letterSpacing: "-3px" }}>
            {`${name}.`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "32px",
              lineHeight: 1.35,
              color: "#a3aaa5",
              maxWidth: "900px",
            }}
          >
            {headline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(241, 242, 236, 0.18)",
            paddingTop: "28px",
            fontSize: "24px",
            color: "#a3aaa5",
          }}
        >
          <div style={{ display: "flex" }}>{profile.location}</div>
          <div style={{ display: "flex", color: "#b7f36b" }}>Projects · Notes · Experience</div>
        </div>
      </div>
    ),
    size,
  );
}
