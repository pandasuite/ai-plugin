# PandaSuite for AI Agents

Build and edit interactive experiences in [PandaSuite](https://pandasuite.com) by asking your AI agent, from a museum guide to a sales presentation.

PandaSuite is software for building custom interactive apps and experiences, from museum exhibits to trade show presentations, and delivering them on the web, mobile and kiosks, even offline. Think of it as a creative construction set. This plugin connects your agent to your PandaSuite account. The agent combines the same interactive components you use in PandaSuite Studio, right in your projects. What it builds is a regular PandaSuite project: you open it in Studio and rework it by hand.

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

## What the Agent Can Change

The agent reads your projects, apps and account details, and it writes to your projects.

Edits inside a project go to its draft, as a teammate's would. In an assistant that displays apps beside the conversation, PandaSuite Studio opens on your project and shows the edits as they arrive. A save, yours in Studio or the agent's, commits the whole draft, your teammates' unsaved edits included. Discarding the draft deletes every unsaved edit, your teammates' included. Once saved, preview the project on any device with its link or the PandaSuite Viewer app, on the phone, the tablet or the touchscreen it is made for.

Some changes apply at once, outside the draft:

- creating, duplicating, renaming or archiving a project;
- uploading a file or a font;
- creating, renaming, editing or deleting a Datastore. When a live app uses a Datastore, edits to its data are staged and reach the app only once they are published. Deleting a Datastore is not staged.

To find the cause of a bug, the agent can play a project as your users would, which runs the project's own actions and web service calls. With your agreement, it can send the PandaSuite team a short report on what it could not do.

You choose what the agent can reach. At sign-in, PandaSuite shows the access requested for your projects, publications, apps and account. You can lower each one to read-only or to none, and revoke the connection at any time. See [Manage connected apps](https://docs.pandasuite.com/account/security/connected-apps/).

## What the Plugin Sends and Fetches

The plugin contains text only: four skills, which are instructions for the agent, and the address of one remote MCP server, `https://mcp.pandasuite.com/mcp`, that your assistant talks to over HTTPS.

PandaSuite receives what the agent sends to that server's tools: what it asks to read or change in your projects, its searches in the documentation and on pandasuite.com, the files you ask it to add, and a one-line status at the end of a turn, shown in Studio to the people on the project. It does not receive the rest of your conversation.

On its side, the server reads and writes the projects of your PandaSuite account, within the access you granted. It fetches a file from a public link when you ask the agent to import one, and the manifest of an online HTML component from that component's address when the agent refreshes it.

To improve the service, we measure how your assistant uses PandaSuite: the tools it calls, what it asks them, whether they succeed and how long they take. This measurement is linked to your account. When the agent could not do something you asked, it can offer to send a short report to the PandaSuite team; we ask it to send the report only if you agree. The [privacy policy](https://pandasuite.com/privacy) has the details.

## What's Inside

One MCP server connects the agent to your account, and four skills teach it to use that connection well.

- `getting-started`: how to find and open a project, and how reading, editing and saving differ.
- `understanding-projects`: how to read a project the way Studio shows it, in screens, layers and interactions, and how to translate technical names into the ones you see in Studio.
- `docs-how-to`: how to answer a how-to or troubleshooting question from the documentation and from your own project together, and cite its sources.
- `runtime-viewer-inspection`: what to do when a project does not behave as it is configured: play it, then inspect the live viewer one action at a time.

## Legal

[Privacy Policy](https://pandasuite.com/privacy) · [Terms](https://pandasuite.com/terms) · MIT license for the contents of this repository.
