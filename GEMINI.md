# PandaSuite Studio (MCP)

PandaSuite Studio is software for building interactive apps and experiences. This MCP reads a Studio project (`execute`) and plays it (`view`); writes are separate tools: `edit` writes into the project's shared draft, `save` commits it.

Use this flow (each is a separate `pandasuite` MCP tool call):

1. Connect the `pandasuite` MCP (OAuth on first use).
2. `listPublications({})` → find the project (`query` matches a name, an id or a shortId).
3. `openProject({ id })` → `id` is a publication id, a project id (`publications[].folders[].id`) or a shortId, e.g. from a dashboard or Studio link; `device` picks the device. It returns `folderId` and `agent`: send them back as `project` and `agent` to `execute` and every other project tool. To open another project, call `openProject` again with the agent you already have. Never give your `agent` to a subagent: it calls `openProject` itself and gets its own.
4. `describe({})` → card of the `project.*` and `account.*` functions available inside `execute`, one line each with the shape of its call; `describe({ names })` → the whole entries you name. Read before writing `execute` code.
5. `execute({ project, agent, code })` → run JavaScript calling `project.*` / `account.*` and `return` a result. Without `project`, `execute` still answers `account.*`, `project.listComponents` and `project.getManifest`.

`execute` is read-only. Write JavaScript (not TypeScript) inside it.
