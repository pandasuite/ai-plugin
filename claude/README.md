# PandaSuite for AI Agents

Build and edit interactive experiences in [PandaSuite](https://pandasuite.com) by asking your AI agent, from a museum guide to a sales presentation.

PandaSuite is software for building custom interactive apps and experiences, from museum exhibits to trade show presentations, and delivering them on the web, mobile and kiosks, even offline. Think of it as a creative construction set. This plugin connects your agent to your PandaSuite account. The agent combines the same interactive components you use in PandaSuite Studio, right in your projects. What it builds is a regular PandaSuite project: you open it in Studio and rework it by hand.

It works in Claude, Claude Code, Codex, Cursor, Antigravity, Gemini CLI, and any assistant that accepts a remote MCP server.

## What You Can Ask

### Start a Project From Nothing

Describe what you need. The agent creates the project, blank or from a [PandaSuite template](https://pandasuite.com/templates/), sized for a phone, a tablet or a desktop screen, then builds it with you screen by screen.

- "Create a visitor guide for our museum, for phones: a home screen, one screen per room, and a map that opens each room."
- "Start from a template and make a touchscreen for our trade show stand: a video that loops until someone taps, then a screen for each of our three machines."
- "Build a product catalog for our sales team on a tablet: a list of products, and a detail screen for each."

### Work on a Project You Already Have

Name the project or paste its Studio or dashboard link.

- "Explain how the home screen of my kiosk works, button by button."
- "Add Spanish to my visitor guide and translate the texts."
- "Add a countdown to the classroom game: when time is up, go to the score screen."
- "Add these ten products to the catalog, with their photos."
- "The audio on the garden screen does not play. Find out why."
- "How do I make a parallax? Do it on my home screen."

### What the Agent Works With

The agent creates screens, texts, shapes, images, video and audio, and the components of the PandaSuite catalog, including those with no visual form such as a timer, a condition or a data source. It sets what happens on a tap, creates the states of a button or a gallery, and binds a list to a Datastore, an Airtable base or an API. It adds languages and fonts, and imports media from a file you attach or a public link.

These are examples. The agent reads the catalog of components from PandaSuite itself, so what it can use follows the catalog as it grows.

When you ask how to do something, the agent searches the [PandaSuite documentation](https://docs.pandasuite.com), cites the page it used, and applies the answer in your project. When a screen does not behave as you expected, it plays the screen the way your users see it to look for the cause.

## You Stay in Control

You choose what the agent can reach. At sign-in, PandaSuite shows the access requested for your projects, publications, apps and account. You can lower each one to read-only or to none, and revoke the connection at any time. See [Manage connected apps](https://docs.pandasuite.com/account/security/connected-apps/).

Reading a project changes nothing. Changes go to the project's unsaved draft, as a teammate's would. They stay in the draft until they are saved: ask the agent to save, or discard the draft to return to the last saved state. A save covers the whole draft of the project, your teammates' unsaved edits included.

In an assistant that displays apps beside the conversation, PandaSuite Studio opens on your project. You watch the changes arrive as the agent makes them, then save them or discard them from Studio. Opening it changes nothing in the project.

Once saved, preview the project on any device with its link or the PandaSuite Viewer app, on the phone, the tablet or the touchscreen it is made for. A published app keeps its version until it is published again.

## Install

You need a PandaSuite account. Sign-in happens in the browser the first time the agent uses PandaSuite: there is no API key to paste.

### Claude

On a paid plan, open Customize, then Plugins, choose Add marketplace and enter `pandasuite/ai-plugin`. On any plan, you can instead add `https://mcp.pandasuite.com/mcp` as a custom connector in Settings, Connectors.

### Claude Code

`/plugin marketplace add pandasuite/ai-plugin`, then `/plugin install pandasuite@pandasuite`.

### Codex

`codex plugin marketplace add pandasuite/ai-plugin`, then `codex plugin add pandasuite@pandasuite`, or run `codex` and use `/plugins`. Sign in with `codex mcp login pandasuite`, and check the connection with `codex mcp get pandasuite`.

### Antigravity

From the CLI, `agy plugin install https://github.com/pandasuite/ai-plugin` installs the skills and the MCP server together. In the IDE, add the plugin from the Customizations page. To sign in, open `/plugin`, expand pandasuite under Installed, and choose Sign in.

### Gemini CLI

`gemini extensions install https://github.com/pandasuite/ai-plugin`

### Cursor

Install from this repository in Cursor's plugin settings.

### Any Agent Plugins Client

This repository is an [Agent Plugins 1.0.0](https://agent-plugins.org) package, with `plugin.json` and `mcp.json` at the root and the skills under `skills/`. A client that implements the standard installs it from the Git URL `https://github.com/pandasuite/ai-plugin`.

### Any Other Assistant

Add `https://mcp.pandasuite.com/mcp` as a remote MCP server, or custom connector, and sign in when the assistant asks.

## What the Plugin Runs, Sends and Fetches

The plugin holds four skills and the address of one MCP server. The skills are Markdown instructions for the agent: no script, no hook, nothing that runs on your computer.

The MCP server is remote, at `https://mcp.pandasuite.com/mcp`, and your assistant talks to it over HTTPS. One exception: Gemini CLI reaches it through `mcp-remote`, a small bridge that the extension downloads from npm and runs locally with `npx`.

PandaSuite receives what the agent sends to its tools: what it asks to read or change in your projects, its searches in the documentation and on pandasuite.com, and the files you ask it to add. It does not receive the rest of your conversation.

On its side, the server reads and writes the projects of your PandaSuite account, within the access you granted. It fetches a file from a public link when you ask the agent to import one.

To improve the service, we measure how your assistant uses PandaSuite: the tools it calls, what it asks them, whether they succeed and how long they take. This measurement is linked to your account. When the agent could not do something you asked, it can offer to send a short report to the PandaSuite team; we ask it to send the report only if you agree. The [privacy policy](https://pandasuite.com/privacy) has the details.

## Troubleshooting

**The agent answers that PandaSuite is open by invitation only.** Access to the MCP server opens account by account. [Sign in and apply](https://pandasuite.com/dashboard/survey/mcp-beta) from your PandaSuite account; once your account is invited, the same connection works.

**The sign-in page says "This authorization request is no longer valid."** Start the connection again from your assistant.

**The agent reads a project but is refused when it edits.** The connection has read-only access to projects, or your account may not edit that project. To grant more, connect the assistant again and choose the access on the sign-in page, then revoke the previous connection under Account, Security, Connected Apps.

**The agent does not find your project.** Paste the project's link from the dashboard or from Studio, or give its exact name.

**The agent answers that the action needs another plan.** Some actions follow your PandaSuite plan, as they do in Studio: duplicating a project or adding a font, for example.

**The changes do not show in PandaSuite Studio.** They are in the draft until a save. After a save, reopen the project in Studio.

**The agent is not signed in.** In Codex, run `codex mcp login pandasuite`. In Antigravity, open `/plugin` and choose Sign in under pandasuite. Elsewhere, remove the connection and add it again.

For anything else, write to the PandaSuite team through [Product Support](https://pandasuite.com/dashboard/product-support). A person answers, in English or in French. [Support and bug report](https://docs.pandasuite.com/account/support/support-and-bug-report/) explains how to describe a problem so that we can reproduce it.

## What's Inside

One MCP server connects the agent to your account, and four skills teach it to use that connection well.

- `getting-started`: how to find and open a project, and how reading, editing and saving differ.
- `understanding-projects`: how to read a project the way Studio shows it, in screens, layers and interactions, and how to translate technical names into the ones you see in Studio.
- `docs-how-to`: how to answer a how-to or troubleshooting question from the documentation and from your own project together, and cite its sources.
- `runtime-viewer-inspection`: what to do when a project does not behave as it is configured: play it, then inspect the live viewer one action at a time.

## Use the Skills in Your Own Agent

The skills also ship as a data package, for an agent built with an AI SDK that does not install plugins.

```sh
npm install @pandasuite/skills
```

```js
import { skills } from "@pandasuite/skills";

// skills: { name, description, body, files? }[]
const gettingStarted = skills.find((s) => s.name === "getting-started");
console.log(gettingStarted?.body); // the SKILL.md markdown, ready to inject
```

Each entry comes from a `SKILL.md`: its `name`, its `description`, the Markdown `body`, and any companion `files` (relative path to contents). Tool names in the bodies carry no client prefix, so they work as they are in an AI SDK runtime.

## Contributing

Edit the files at the root. `codex/` is a copy of the plugin in Codex's format, generated by `npm run codex:sync`; `claude/` is the copy submitted to Claude's plugin directory, generated by `npm run claude:sync`. `npm test` validates the manifests. To try a local copy in Claude Code, run `claude --plugin-dir /path/to/ai-plugin`.

## Legal

[Privacy Policy](https://pandasuite.com/privacy) · [Terms](https://pandasuite.com/terms) · MIT license for the contents of this repository.
