import { describe, expect, it } from "vitest";

import { parseNoteBody } from "@/components/public/note-body";

describe("note body parsing", () => {
  it("parses headings, paragraphs, lists, and code blocks", () => {
    const blocks = parseNoteBody(
      ["## Setup", "", "Run the server first.", "", "- Install", "- Configure", "", "```", "npm run dev", "```"].join(
        "\n",
      ),
    );

    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "paragraph",
      "list",
      "code",
    ]);
  });

  it("joins wrapped paragraph lines", () => {
    const blocks = parseNoteBody("First line\nsecond line");

    expect(blocks).toEqual([{ type: "paragraph", text: "First line second line" }]);
  });

  it("returns no blocks for an empty body", () => {
    expect(parseNoteBody("   ")).toEqual([]);
  });
});
