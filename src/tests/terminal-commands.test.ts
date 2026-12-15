import { describe, expect, it } from "vitest";

import { runTerminalCommand, type TerminalContext } from "@/domain/terminal/commands";

const context: TerminalContext = {
  displayName: "Mitul",
  fullName: "Md. Musaddique Alam Khandaker",
  headline: "Student developer",
  location: "Dhaka, Bangladesh",
  email: "mitul@example.com",
  currentFocus: "AI applications and Linux infrastructure",
  projectLines: ["VM Panel — in progress"],
  skillLines: ["Linux"],
  certificateLines: ["Introduction to Cyber Security"],
  resumePath: "/resume",
};

describe("simulated terminal commands", () => {
  it("lists the allowed commands", () => {
    const result = runTerminalCommand("help", context);

    expect(result.lines.join("\n")).toContain("projects");
    expect(result.lines.join("\n")).toContain("This terminal is a visual simulation");
  });

  it("answers whoami from public profile data", () => {
    const result = runTerminalCommand("whoami", context);

    expect(result.lines[0]).toContain("Musaddique");
  });

  it("lists published projects", () => {
    const result = runTerminalCommand("projects", context);

    expect(result.lines).toEqual(["VM Panel — in progress"]);
  });

  it("returns a safe help message for unknown commands", () => {
    const result = runTerminalCommand("rm -rf /", context);

    expect(result.lines[0]).toContain("Unknown command");
    expect(result.lines[1]).toContain("help");
  });

  it("clears the terminal", () => {
    const result = runTerminalCommand("clear", context);

    expect(result.clear).toBe(true);
    expect(result.lines).toEqual([]);
  });
});
