export interface TerminalContext {
  displayName: string;
  fullName: string;
  headline: string;
  location: string;
  email: string;
  currentFocus: string;
  projectLines: string[];
  skillLines: string[];
  certificateLines: string[];
  resumePath: string;
}

export interface TerminalResult {
  lines: string[];
  clear?: boolean;
}

export const terminalCommandNames = [
  "help",
  "whoami",
  "about",
  "projects",
  "skills",
  "certificates",
  "contact",
  "resume",
  "clear",
] as const;

export function runTerminalCommand(input: string, context: TerminalContext): TerminalResult {
  const command = input.trim().toLowerCase();

  if (!command) {
    return { lines: ["Type a command. Try `help`."] };
  }

  if (command === "clear") {
    return { lines: [], clear: true };
  }

  if (command === "help") {
    return {
      lines: [
        "Available commands:",
        ...terminalCommandNames.map((name) => `  ${name}`),
        "",
        "This terminal is a visual simulation. It never runs shell commands.",
      ],
    };
  }

  if (command === "whoami") {
    return {
      lines: [
        `${context.fullName || context.displayName || "Portfolio owner"}`,
        `${context.headline || "Developer"}`,
        `Based in ${context.location || "an undisclosed location"}.`,
      ],
    };
  }

  if (command === "about") {
    return {
      lines: [
        context.currentFocus
          ? `Currently focused on ${context.currentFocus}.`
          : "Currently focused on learning by building.",
        "Everything here is published from the portfolio CMS.",
      ],
    };
  }

  if (command === "projects") {
    return {
      lines: context.projectLines.length
        ? context.projectLines
        : ["No projects are published yet."],
    };
  }

  if (command === "skills") {
    return {
      lines: context.skillLines.length ? context.skillLines : ["No skills are published yet."],
    };
  }

  if (command === "certificates") {
    return {
      lines: context.certificateLines.length
        ? context.certificateLines
        : ["No certificates are published yet."],
    };
  }

  if (command === "contact") {
    return {
      lines: [
        context.email ? `Email: ${context.email}` : "Email is not published yet.",
        "The contact form is the fastest way to reach me.",
      ],
    };
  }

  if (command === "resume") {
    return { lines: [`Resume download: ${context.resumePath}`] };
  }

  return {
    lines: [`Unknown command: ${command.trim()}`, "Type `help` to see the available commands."],
  };
}
