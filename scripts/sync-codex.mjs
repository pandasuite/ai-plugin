import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Codex installs the plugin from codex/ (.agents/plugins/marketplace.json). With no
// plugin.json there, Codex loads it in its native format, which has no budget on MCP
// tools: as an Agent Plugin, tools past a 64 KB budget shared by all plugins are hidden.
// A native manifest cannot point outside its folder, so the files it uses are copied in.
// codex/ is also the package uploaded to OpenAI's plugin directory (scripts/pack-openai.mjs).
// Everything in codex/ is generated: edit the root files, then run `npm run codex:sync`.
export const CODEX_COPIES = ["assets/logo.svg", "skills"];
export const CODEX_MANIFEST = "codex/.codex-plugin/plugin.json";
export const CODEX_MCP = "codex/.mcp.json";

// The native manifest, built from the root Agent Plugins manifest. The spec's closed schema
// bars `interface` from the root's top level, so it rides there under extensions["com.openai"];
// the directory's other settings (review, publication) stay under extensions["com.openai"].
export function codexManifest(root) {
  const { $schema, extensions, ...fields } = root;
  const { interface: listing, mcpServers, ...openai } = extensions?.["com.openai"] ?? {};
  return {
    ...fields,
    skills: "./skills/",
    mcpServers: "./.mcp.json",
    interface: listing,
    ...(Object.keys(openai).length ? { extensions: { "com.openai": openai } } : {}),
  };
}

// The native server config is .mcp.json, which spells the transport "http". OpenAI's directory
// reads its OAuth settings from each server's extensions["com.openai"]. The spec's closed schema
// bars them from mcp.json, so they ride in the root plugin.json under
// extensions["com.openai"].mcpServers, keyed by server name.
export function codexMcp(dotMcp, root) {
  const openaiServers = root.extensions?.["com.openai"]?.mcpServers ?? {};
  const servers = Object.entries(dotMcp.mcpServers).map(([name, server]) => {
    const openai = openaiServers[name];
    return [name, openai ? { ...server, extensions: { "com.openai": openai } } : server];
  });
  return { mcpServers: Object.fromEntries(servers) };
}

export const serializeManifest = (manifest) => `${JSON.stringify(manifest, null, 2)}\n`;

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

export async function syncCodex() {
  for (const source of CODEX_COPIES) {
    await rm(`codex/${source}`, { recursive: true, force: true });
    await cp(source, `codex/${source}`, { recursive: true });
  }
  const root = await readJson("plugin.json");
  await writeFile(CODEX_MCP, serializeManifest(codexMcp(await readJson(".mcp.json"), root)));
  await mkdir("codex/.codex-plugin", { recursive: true });
  await writeFile(CODEX_MANIFEST, serializeManifest(codexManifest(root)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await syncCodex();
  console.log("Synchronized codex/ with the root plugin.json and .mcp.json, logo and skills");
}
