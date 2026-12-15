import { cp, readFile, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// The Claude plugin directory takes a folder that holds the plugin's own files only: a
// package.json, a lockfile or a script beside the plugin keeps it out. claude/ is that folder,
// the one submitted to the directory. Claude Code still installs the plugin from the root.
// Everything in claude/ is generated: edit the root files, then run `npm run claude:sync`.
export const CLAUDE_COPIES = [".claude-plugin/plugin.json", ".mcp.json", "assets/logo.svg", "skills", "LICENSE"];

// The directory also refuses a plugin whose text holds install steps, commands or package
// manager names, the README's included: claude/README.md keeps the root README's sections
// that hold none.
export const CLAUDE_README_SECTIONS = [
  "What You Can Ask",
  "What the Agent Can Change",
  "What the Plugin Sends and Fetches",
  "What's Inside",
  "Legal",
];

export function claudeReadme(readme) {
  const [intro, ...sections] = readme.split(/^(?=## )/m);
  const kept = sections.filter((section) =>
    CLAUDE_README_SECTIONS.includes(section.slice(3, section.indexOf("\n")).trim()),
  );
  // A renamed section would drop silently from the listing's description.
  if (kept.length !== CLAUDE_README_SECTIONS.length) {
    throw new Error(`README.md lacks a section of CLAUDE_README_SECTIONS: ${CLAUDE_README_SECTIONS.join(", ")}`);
  }
  return `${[intro, ...kept].join("").trimEnd()}\n`;
}

export async function syncClaude() {
  await rm("claude", { recursive: true, force: true });
  for (const source of CLAUDE_COPIES) {
    await cp(source, `claude/${source}`, { recursive: true });
  }
  await writeFile("claude/README.md", claudeReadme(await readFile("README.md", "utf8")));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await syncClaude();
  console.log("Synchronized claude/ with the root Claude manifest, .mcp.json, logo, skills, LICENSE and README sections");
}
