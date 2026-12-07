# Browser tools

OpenCode gives a session browser tools; it ships no browser of its own to call from a script. Two
sources exist in this project: the **Playwright MCP server** configured in `opencode.jsonc`, which
every session and every dispatched agent can reach, and OpenCode's **built-in browser**, which is a
convenience for the main session. A step that needs a browser uses whichever the session offers; a
session with neither is told so and carries on without it. This file is the one place that says
how; the browser checks, the user guide and the mockup gallery point here.

## What a step needs

These capabilities, named by what they do rather than by any tool's command:

- **navigate** — load an address;
- **click** and **type** — act on an element, fill a field, press a key;
- **read the page** — an accessibility snapshot or the page text, to find elements and check state;
- **run a script** in the page — read the DOM, or replace the document;
- **take a screenshot** — saved as a file, the viewport or the full page.

Console messages and resizing the viewport help where the tool has them; a step never depends on them.

## Which tool

Look at the tools the session lists before the first browser action. Do not assume a tool the
current agent cannot see: a dispatched agent receives the MCP server's tools, not the built-in
browser of the main session.

| Tool | Present when | Notes |
|---|---|---|
| Playwright MCP server | `opencode.jsonc` lists it under `mcp.servers` and the tools `playwright_browser_*` are in the session's list | `playwright_browser_navigate`, `playwright_browser_snapshot`, `playwright_browser_click`, `playwright_browser_type`, `playwright_browser_press_key`, `playwright_browser_evaluate`, `playwright_browser_take_screenshot`, `playwright_browser_console_messages`, `playwright_browser_resize`, `playwright_browser_file_upload`. A screenshot's `filename` may be an absolute path; its result names where the file landed |
| OpenCode's built-in browser | the session lists `browser.*` tools | Main-session convenience: open a tab, read the page, click, type, take a screenshot. A dispatched agent does not receive it. Its result is the page state, not a command line |

**Preference order** when more than one is present: the Playwright MCP server, then the built-in
browser. A dispatched agent has only the first. Use one tool for a whole step, and say in the
step's report which one it was.

Browser steps that run one after another in a run share the tool and its browser: never drive
it from two steps at once.

**A browser step leaves nothing git sees but the files it was asked for.** Every command of the
step, the browser tool's and a probe's alike, runs from the project root and never `cd`s
elsewhere, the system temp directory least of all: a host may stop the run to ask for access to
that folder. The Playwright server is configured with
`PLAYWRIGHT_MCP_OUTPUT_DIR=.maister/scratch/browser`, so a screenshot asked for without a filename
and its page snapshots land there, inside the project and ignored by git. For another tool, make
one directory at the step's start with
`node .opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs scratch-dir --for=browser`,
adding `--state=<the run's orchestrator-state.yml>` in a run, and keep the tool's own output there.
A screenshot taken only to look at goes there too and is read back without a permission prompt;
never the system temp directory. A screenshot the step was asked for still goes by absolute path
into the step's folder. Leave the directory where it is.

## Screenshots

Each step names its own screenshot folder in the run (the browser checks use
`verification/screenshots/`, the user guide `documentation/screenshots/`). A screenshot goes
there one of two ways:

- **The tool takes a path** (the Playwright MCP server's `filename`): save it straight into the
  folder, by absolute path.
- **The tool reports a path** (the built-in browser): bring that one file in with the caller's
  `import_command`, one `--from=<reported path>` per file (and `--as=<name>` to rename it);
  without an `import_command`, copy it. A file the import lists under `skipped` is a missing
  screenshot.

Never look for screenshots by searching a folder or by a broad glob: only the path the tool
reported, or the one the step chose, is the file.

## When there is none

A session with no browser tool is not a failure of the run. Where a browser step would be
offered — the browser checks, a user guide with screenshots, the HTML mockup gallery — say so
plainly before the choice, in this shape:

> No browser tool in this session, so <the step> cannot drive a browser. Any one of these adds
> it: the Playwright MCP server this project configures (`@playwright/mcp`), or OpenCode's
> built-in browser in the main session. Without one, <the browser-less path>.

The browser-less path, per step:

| Step | Without a browser tool |
|---|---|
| Browser checks | Recommend continuing without them. Chosen anyway, the step reports that it could not run, as a follow-up rather than a defect of the change |
| User guide | Recommend leaving it off. On, the guide is written without screenshots and says so |
| Mockup gallery | HTML mockups still render: the turn opens the gallery in the user's default browser when they are at the terminal, and names its path either way. ASCII mockups in the terminal are the alternative |

A question that carries the warning offers real choices: each one changes what the run does next.
