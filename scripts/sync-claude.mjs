import { cp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// The Claude plugin directory takes a folder that holds the plugin's own files only: a
// package.json, a lockfile or a script beside the plugin keeps it out. claude/ is that folder,
// the one submitted to the directory. Claude Code still installs the plugin from the root.
// Everything in claude/ is generated: edit the root files, then run `npm run claude:sync`.
export const CLAUDE_COPIES = [
  ".claude-plugin/plugin.json",
  ".mcp.json",
  "assets/logo.svg",
  "skills",
  "README.md",
  "LICENSE",
];

export async function syncClaude() {
  await rm("claude", { recursive: true, force: true });
  for (const source of CLAUDE_COPIES) {
    await cp(source, `claude/${source}`, { recursive: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await syncClaude();
  console.log("Synchronized claude/ with the root Claude manifest, .mcp.json, logo, skills, README and LICENSE");
}
