"use client";

import { useState } from "react";

import { runTerminalCommand, type TerminalContext } from "@/domain/terminal/commands";

interface TerminalEntry {
  id: number;
  command?: string;
  lines: string[];
}

export function TerminalConsole({ context }: { context: TerminalContext }) {
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      lines: [
        "Portfolio terminal (simulation only).",
        "Type `help` for the command list. Nothing here executes on a server.",
      ],
    },
  ]);
  const [value, setValue] = useState("");

  const submit = () => {
    const result = runTerminalCommand(value, context);
    const command = value.trim();

    setEntries((current) => {
      const next = result.clear
        ? []
        : [
            ...current,
            { id: current.length, command, lines: result.lines },
          ];

      return next;
    });
    setValue("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-muted/60" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-muted/30" />
            <p className="ml-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              portfolio — simulated shell
            </p>
          </div>

          <div
            className="h-[26rem] overflow-y-auto px-4 py-4 font-mono text-xs leading-6"
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
          >
            {entries.map((entry) => (
              <div key={entry.id} className="mb-3">
                {entry.command ? (
                  <p className="text-accent">
                    <span className="text-muted">$ </span>
                    {entry.command}
                  </p>
                ) : null}
                {entry.lines.map((line, index) => (
                  <p key={index} className="whitespace-pre-wrap text-muted">
                    {line || " "}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <form
            className="flex items-center gap-2 border-t border-line px-4 py-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <label htmlFor="terminal-input" className="font-mono text-xs text-accent">
              $
            </label>
            <input
              id="terminal-input"
              name="command"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder="help"
              className="min-h-10 flex-1 bg-transparent font-mono text-xs text-foreground outline-none placeholder:text-muted/60"
            />
            <button
              type="submit"
              className="min-h-10 rounded-lg border border-line px-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent hover:text-accent"
            >
              Run
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-4">
        <div className="rounded-2xl border border-line p-6">
          <h2 className="font-display text-2xl tracking-[-0.03em]">Plain-text alternative</h2>
          <p className="mt-3 leading-7 text-muted">
            The terminal is a visual easter egg. Every command it accepts is listed below with the same information it
            shows.
          </p>
          <dl className="mt-6 grid gap-4">
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">whoami</dt>
              <dd className="mt-1 text-sm text-muted">{context.fullName || context.displayName}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">about</dt>
              <dd className="mt-1 text-sm text-muted">{context.currentFocus || context.headline}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">projects</dt>
              <dd className="mt-1 text-sm text-muted">
                {context.projectLines.length ? context.projectLines.join(" · ") : "No projects published yet."}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">skills</dt>
              <dd className="mt-1 text-sm text-muted">
                {context.skillLines.length ? context.skillLines.join(" · ") : "No skills published yet."}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">certificates</dt>
              <dd className="mt-1 text-sm text-muted">
                {context.certificateLines.length
                  ? context.certificateLines.join(" · ")
                  : "No certificates published yet."}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">contact</dt>
              <dd className="mt-1 text-sm text-muted">{context.email || "Email is not published yet."}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">resume</dt>
              <dd className="mt-1 text-sm text-muted">
                <a href={context.resumePath} className="text-accent underline underline-offset-4">
                  Download the latest résumé
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
