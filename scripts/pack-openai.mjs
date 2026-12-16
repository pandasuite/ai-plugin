import { execFileSync } from "node:child_process";
import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

// OpenAI's plugin directory, shared by ChatGPT and Codex, takes a ZIP upload, not a repository.
// The package is codex/, in Codex's native format: an Agent Plugins package would leave Codex
// to hide the MCP tools past its 64 KB budget (scripts/sync-codex.mjs). Run `npm run openai:pack`,
// which validates codex/ first, then upload the ZIP in the OpenAI Platform dashboard.
const { version } = JSON.parse(await readFile("package.json", "utf8"));
const zip = path.resolve(`release/pandasuite-${version}-openai.zip`);

await mkdir("release", { recursive: true });
await rm(zip, { force: true });
execFileSync("zip", ["-r", "-X", "-q", zip, ".", "-x", "*.DS_Store"], { cwd: "codex", stdio: "inherit" });
console.log(`Packed codex/ into ${path.relative(process.cwd(), zip)}`);
