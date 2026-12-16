import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { CODEX_COPIES, CODEX_MANIFEST, CODEX_MCP, codexManifest, codexMcp, serializeManifest } from "./sync-codex.mjs";
import { CLAUDE_COPIES, claudeReadme } from "./sync-claude.mjs";

const ROOT = process.cwd();
const EXPECTED_FILES = [
  ".mcp.json",
  "mcp.json",
  "mcp_config.json",
  "plugin.json",
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
  "codex/.codex-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
  ".antigravity-plugin/plugin.json",
  "gemini-extension.json",
  "GEMINI.md",
  ".agents/plugins/marketplace.json",
  "skills/getting-started/SKILL.md",
  "assets/logo.svg",
  "LICENSE",
  "README.md",
  ".release-it.json",
  "package.json",
  "package-lock.json",
  "scripts/sync-version.mjs",
];

const IGNORED_DIRS = new Set([".git", ".omx", "node_modules"]);

// Agent Plugins 1.0.0 (https://agent-plugins.org) — the portable manifest at the
// repo root. Its schema is closed: any field outside this list is a spec violation.
const SPEC_SCHEMA = "https://agent-plugins.org/schemas/1.0.0";
const SPEC_PLUGIN_FIELDS = new Set([
  "$schema",
  "name",
  "version",
  "description",
  "author",
  "homepage",
  "repository",
  "license",
  "keywords",
  "extensions",
]);
// mcp.json is closed too, down to each server: a host that checks it drops the server.
const SPEC_MCP_FIELDS = new Set(["$schema", "mcpServers"]);
const SPEC_MCP_SERVER_FIELDS = {
  stdio: new Set(["type", "command", "args", "env", "cwd"]),
  "streamable-http": new Set(["type", "url", "headers"]),
  sse: new Set(["type", "url", "headers"]),
};

// Words Claude's plugin directory refuses in a plugin's text: package managers, shell downloads,
// variables, settings and agent files, and the install commands of the agents.
const DIRECTORY_REFUSED_TEXT =
  /\b(npm|npx|pip|brew|curl|wget)\b|\$\{|\$[A-Z_]{3,}|\.mcp\.json|settings\.json|CLAUDE\.md|AGENTS\.md|SessionStart|--allowedTools|`\/plugin |`(codex|gemini|agy|claude) /;

const failures = [];

function fail(message) {
  failures.push(message);
}

async function pathExists(relativePath) {
  try {
    await stat(path.join(ROOT, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function readText(relativePath) {
  return readFile(path.join(ROOT, relativePath), "utf8");
}

async function readJson(relativePath) {
  try {
    return JSON.parse(await readText(relativePath));
  } catch (error) {
    fail(`${relativePath}: invalid JSON (${error.message})`);
    return null;
  }
}

async function* walkFiles(directory = ".") {
  for (const entry of await readdir(path.join(ROOT, directory), { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;

    const relativePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* walkFiles(relativePath);
    } else if (entry.isFile()) {
      yield relativePath;
    }
  }
}

async function validateJsonFiles() {
  for await (const file of walkFiles()) {
    if (file.endsWith(".json")) {
      await readJson(file);
    }
  }
}

async function validateExpectedFiles() {
  for (const file of EXPECTED_FILES) {
    if (!(await pathExists(file))) {
      fail(`${file}: missing expected file`);
    }
  }
}

async function validateLogo() {
  const logo = await readText("assets/logo.svg");
  if (logo.includes("<!DOCTYPE")) {
    fail("assets/logo.svg: must not contain an external DOCTYPE");
  }
  if (logo.trimStart().startsWith("<?xml")) {
    fail("assets/logo.svg: omit the XML declaration for plugin compatibility");
  }
}

async function validateSkillFrontmatter() {
  for await (const file of walkFiles("skills")) {
    if (!file.endsWith("SKILL.md")) continue;

    const text = await readText(file);
    const match = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!match) {
      fail(`${file}: missing or unterminated frontmatter`);
      continue;
    }

    const values = Object.fromEntries(
      [...match[1].matchAll(/^([A-Za-z0-9_-]+):[ \t]*(.+?)[ \t]*$/gm)].map((entry) => [
        entry[1],
        entry[2],
      ]),
    );

    for (const key of ["name", "description"]) {
      if (!values[key]) {
        fail(`${file}: frontmatter missing ${key}`);
      }
    }
    // Unquoted, YAML takes ": " for a key inside the value and cuts the description there.
    if (values.description?.includes(": ")) {
      fail(`${file}: description holds ": ", which YAML readers cut the value at — reword it`);
    }
  }
}

async function validateNoClientPrefixedTools() {
  for await (const file of walkFiles("skills")) {
    if (!file.endsWith("SKILL.md")) continue;
    const text = await readText(file);
    if (text.includes("mcp__")) {
      fail(
        `${file}: contains a client-prefixed tool name (mcp__…). Use the bare tool name — the AI SDK runtime exposes MCP tools without a prefix.`,
      );
    }
  }
}

async function validateManifests() {
  const plugin = await readJson("plugin.json");
  const codex = await readJson("codex/.codex-plugin/plugin.json");
  const claude = await readJson(".claude-plugin/plugin.json");
  const cursor = await readJson(".cursor-plugin/plugin.json");
  const antigravity = await readJson(".antigravity-plugin/plugin.json");
  const gemini = await readJson("gemini-extension.json");
  const pkg = await readJson("package.json");
  const packageLock = await readJson("package-lock.json");
  const agentsMarketplace = await readJson(".agents/plugins/marketplace.json");
  const claudeMarketplace = await readJson(".claude-plugin/marketplace.json");
  const mcp = await readJson("mcp.json");
  const dotMcp = await readJson(".mcp.json");
  const antigravityMcp = await readJson("mcp_config.json");
  const packageVersion = pkg?.version;

  if (!/^\d+\.\d+\.\d+$/.test(packageVersion ?? "")) {
    fail("package.json: version must be semver-like (x.y.z)");
  }
  if (packageLock?.version !== packageVersion || packageLock?.packages?.[""]?.version !== packageVersion) {
    fail("package-lock.json: version must match package.json");
  }

  for (const [file, manifest] of [
    ["plugin.json", plugin],
    ["codex/.codex-plugin/plugin.json", codex],
    [".claude-plugin/plugin.json", claude],
    [".cursor-plugin/plugin.json", cursor],
    [".antigravity-plugin/plugin.json", antigravity],
    ["gemini-extension.json", gemini],
  ]) {
    if (!manifest) continue;
    if (manifest.name !== "pandasuite") fail(`${file}: name must be pandasuite`);
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) {
      fail(`${file}: version must be semver-like (x.y.z)`);
    }
    if (packageVersion && manifest.version !== packageVersion) {
      fail(`${file}: version must match package.json (${packageVersion})`);
    }
  }

  if (plugin) {
    if (plugin.$schema !== `${SPEC_SCHEMA}/plugin.schema.json`) {
      fail(`plugin.json: $schema must be ${SPEC_SCHEMA}/plugin.schema.json`);
    }
    for (const key of Object.keys(plugin)) {
      if (!SPEC_PLUGIN_FIELDS.has(key)) {
        fail(`plugin.json: "${key}" is not allowed by the Agent Plugins 1.0.0 closed schema`);
      }
    }
  }

  // mcp.json is the Agent Plugins manifest (spec transport name); .mcp.json is the
  // client-native one Claude Code and Codex read, which still spells it "http".
  if (mcp && mcp.$schema !== `${SPEC_SCHEMA}/mcp.schema.json`) {
    fail(`mcp.json: $schema must be ${SPEC_SCHEMA}/mcp.schema.json`);
  }
  for (const key of Object.keys(mcp ?? {})) {
    if (!SPEC_MCP_FIELDS.has(key)) fail(`mcp.json: "${key}" is not allowed by the Agent Plugins 1.0.0 closed schema`);
  }
  for (const [name, server] of Object.entries(mcp?.mcpServers ?? {})) {
    const fields = SPEC_MCP_SERVER_FIELDS[server?.type];
    if (!fields) {
      fail(`mcp.json: server "${name}" has a type the Agent Plugins 1.0.0 schema does not define`);
      continue;
    }
    for (const key of Object.keys(server)) {
      if (!fields.has(key)) {
        fail(`mcp.json: "mcpServers.${name}.${key}" is not allowed by the Agent Plugins 1.0.0 closed schema`);
      }
    }
  }

  for (const [file, config, transport] of [
    ["mcp.json", mcp, "streamable-http"],
    [".mcp.json", dotMcp, "http"],
  ]) {
    const server = config?.mcpServers?.pandasuite;
    if (server?.type !== transport || server?.url !== "https://mcp.pandasuite.com/mcp") {
      fail(`${file}: unexpected PandaSuite MCP server config`);
    }
  }

  // Antigravity ignores mcp.json and .mcp.json: it loads a plugin's MCP servers
  // from mcp_config.json, which names the remote endpoint serverUrl.
  if (antigravityMcp?.mcpServers?.pandasuite?.serverUrl !== "https://mcp.pandasuite.com/mcp") {
    fail("mcp_config.json: unexpected PandaSuite MCP server config");
  }

  const agentsPlugin = agentsMarketplace?.plugins?.[0];
  if (agentsMarketplace?.name !== "pandasuite" || agentsPlugin?.name !== "pandasuite") {
    fail(".agents/plugins/marketplace.json: marketplace and plugin names must be pandasuite");
  }
  if (agentsPlugin?.source?.source !== "local" || agentsPlugin?.source?.path !== "./codex") {
    fail('.agents/plugins/marketplace.json: plugin source must be the local path "./codex"');
  }

  const claudePlugin = claudeMarketplace?.plugins?.[0];
  if (claudeMarketplace?.name !== "pandasuite" || claudePlugin?.name !== "pandasuite") {
    fail(".claude-plugin/marketplace.json: marketplace and plugin names must be pandasuite");
  }
  if (claudePlugin?.source !== "./") {
    fail('.claude-plugin/marketplace.json: plugin source must be "./"');
  }
}

async function filesUnder(relativePath) {
  if (!(await pathExists(relativePath))) return [];
  if (!(await stat(path.join(ROOT, relativePath))).isDirectory()) return [relativePath];
  const files = [];
  for await (const file of walkFiles(relativePath)) files.push(file);
  return files.sort();
}

// Each source of `copies` must sit unchanged under `dir`.
async function validateCopies(dir, copies, syncScript) {
  for (const source of copies) {
    const expected = await filesUnder(source);
    const copied = (await filesUnder(`${dir}/${source}`)).map((file) => file.slice(dir.length + 1));
    const drifted =
      expected.join("\n") !== copied.join("\n") ||
      (await Promise.all(
        expected.map(async (file) => (await readText(file)) !== (await readText(`${dir}/${file}`))),
      )).some(Boolean);
    if (drifted) fail(`${dir}/${source}: differs from ${source} — run npm run ${syncScript}`);
  }
}

// The directory submission is claude/ (scripts/sync-claude.mjs): any other file there would ship with it.
async function validateClaudePackage() {
  await validateCopies("claude", CLAUDE_COPIES, "claude:sync");
  if ((await readText("claude/README.md")) !== claudeReadme(await readText("README.md"))) {
    fail("claude/README.md: differs from what README.md generates — run npm run claude:sync");
  }
  const allowed = new Set([...(await Promise.all(CLAUDE_COPIES.map(filesUnder))).flat(), "README.md"]);
  for (const file of await filesUnder("claude")) {
    if (!allowed.has(file.slice("claude/".length))) fail(`${file}: not a copy of a root file — run npm run claude:sync`);
  }
  // The directory refuses a version whose text names a package manager, a command or a settings
  // file, and stops a later update that does.
  for (const file of await filesUnder("claude")) {
    if (!/\.(md|json)$/.test(file)) continue;
    const found = (await readText(file)).match(DIRECTORY_REFUSED_TEXT);
    if (found) fail(`${file}: holds "${found[0]}", which Claude's plugin directory refuses`);
  }
}

// Codex installs codex/ in its native format (scripts/sync-codex.mjs).
async function validateCodexPackage() {
  if (await pathExists("codex/plugin.json")) {
    fail(
      "codex/plugin.json: must not exist — Codex would load codex/ as an Agent Plugin, whose MCP tools are hidden past a 64 KB budget",
    );
  }
  await validateCopies("codex", CODEX_COPIES, "codex:sync");
  const plugin = await readJson("plugin.json");
  if (
    plugin &&
    (!(await pathExists(CODEX_MANIFEST)) ||
      (await readText(CODEX_MANIFEST)) !== serializeManifest(codexManifest(plugin)))
  ) {
    fail(`${CODEX_MANIFEST}: differs from what plugin.json generates — run npm run codex:sync`);
  }
  const dotMcp = await readJson(".mcp.json");
  if (
    dotMcp &&
    plugin &&
    (!(await pathExists(CODEX_MCP)) || (await readText(CODEX_MCP)) !== serializeManifest(codexMcp(dotMcp, plugin)))
  ) {
    fail(`${CODEX_MCP}: differs from what .mcp.json and plugin.json generate — run npm run codex:sync`);
  }
}

await validateExpectedFiles();
await validateJsonFiles();
await validateLogo();
await validateSkillFrontmatter();
await validateNoClientPrefixedTools();
await validateManifests();
await validateCodexPackage();
await validateClaudePackage();

if (failures.length) {
  console.error("Validation failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("Plugin validation passed");
