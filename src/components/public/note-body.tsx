interface NoteBodyProps {
  body: string;
}

type NoteBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; lines: string[] };

export function parseNoteBody(body: string): NoteBlock[] {
  const blocks: NoteBlock[] = [];
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      index += 1;

      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }

      index += 1;
      blocks.push({ type: "code", lines: codeLines });
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "heading", level: 3, text: line.slice(4).trim() });
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", level: 2, text: line.slice(3).trim() });
      index += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];

      while (index < lines.length && lines[index].startsWith("- ")) {
        items.push(lines[index].slice(2).trim());
        index += 1;
      }

      blocks.push({ type: "list", items });
      continue;
    }

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    const paragraphLines: string[] = [];

    while (
      index < lines.length &&
      lines[index].trim() !== "" &&
      !lines[index].startsWith("- ") &&
      !lines[index].startsWith("## ") &&
      !lines[index].startsWith("### ") &&
      !lines[index].trim().startsWith("```")
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }

    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
}

export function NoteBody({ body }: NoteBodyProps) {
  const blocks = parseNoteBody(body);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-6">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return block.level === 2 ? (
            <h2 key={index} className="mt-6 font-display text-3xl tracking-[-0.035em]">
              {block.text}
            </h2>
          ) : (
            <h3 key={index} className="mt-4 font-display text-2xl tracking-[-0.03em]">
              {block.text}
            </h3>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={index} className="grid gap-3 pl-1">
              {block.items.map((item) => (
                <li key={item} className="flex gap-3 leading-8 text-muted">
                  <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "code") {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-2xl border border-line bg-surface p-5 font-mono text-xs leading-6 text-foreground"
            >
              <code>{block.lines.join("\n")}</code>
            </pre>
          );
        }

        return (
          <p key={index} className="max-w-3xl text-lg leading-8 text-muted">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
