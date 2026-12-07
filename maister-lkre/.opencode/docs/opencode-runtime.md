# OpenCode runtime contract

This file is the source of truth for how the migrated Maister components talk to OpenCode. It is
loaded as an instruction file by `opencode.jsonc`, so every session sees it.

## Component root

The component root is `.opencode/` at the project root. All components are discovered directly by
OpenCode; no Maister plugin, manifest, marketplace entry or install step exists.

| Component | Location | ID / invocation |
|---|---|---|
| Skills | `.opencode/skills/lre-maister-<name>/SKILL.md` | `lre-maister-<name>` |
| Agents | `.opencode/agents/lre-maister/<name>.md` | `lre-maister/<name>` |
| Commands | `.opencode/commands/lre-maister/<name>.md` | `/lre-maister/<name>` |
| Shared modules | `.opencode/lib/*.mjs` | relative imports from skill scripts |
| Project data | `.maister/` | docs, runs, workflows, scratch, display |

Run engine scripts from the project root as
`node .opencode/skills/<skill>/scripts/<script>.mjs …`. Relative imports inside `.mjs` files are
unchanged: directory names gained a prefix, not a level.

## Tools

| Capability | OpenCode tool |
|---|---|
| Read / create / edit a file | `read` / `write` / `edit` (`patch` for patch edits) |
| Shell command | the shell tool (permission action `shell`) |
| Find files / search contents | `glob` / `grep` |
| Fetch URL / web search | `webfetch` / `websearch` |
| Load a skill | `skill` with the exact skill ID; no `args` parameter |
| Dispatch an agent | `subagent` with `agent`, `description`, `prompt`, optional `sessionID` |
| Ask the user | `question` |
| Track steps | `todowrite` / `todoread` |
| Read an image | `read` |

A `skill` call takes only `id`. To give a skill a task, load it first and then provide the task as
text in the same session. A `subagent` call takes no model and no effort; every child runs in the
background and reports its result to the parent. Do not sleep or poll for a child result.

## Permission actions

Rules are `{action, resource, effect}`; the last match wins. Built-in actions include `read`, `edit`,
`glob`, `grep`, `shell`, `subagent`, `skill`, `question`, `webfetch`, `websearch`,
`external_directory` and `execute`, plus `<server>_<tool>` for MCP tools.

- `subagent` resources are agent IDs, such as `lre-maister/task-classifier`.
- `skill` resources are skill IDs, such as `lre-maister-development`.
- `shell` resources are command strings; a pattern ending in ` *` also matches the bare command.
- Global rules apply first. Agent rules are appended, and a child uses its own configured rules.

Every Maister agent except `lre-maister/test-suite-runner` denies data-loss commands
(`git stash*` except read-only `list`/`show`, `git reset --hard*`, `git checkout .*`, `git clean*`,
`git push --force*`, `git push -f*`, `rm -rf*`). The test runner alone must execute the project's
own checks exactly as written.

## Delegation depth and models

`opencode.jsonc` sets `experimental.subagent_depth: 3`, matching the longest chain
(executor skill → implementation runner → task-group implementer).

Every agent declares one model in its own frontmatter as `provider/model` with an optional
`#variant`. There are no model tiers, no project model table and no per-call escalation. A failed
agent is retried with a sharper prompt on the same model; after a second failure, ask the user.

## Gates and in-node questions

Every gate and every in-node question is asked in the current session with `question`. The engine's
`--ask` output is passed unchanged:

```jsonc
{
  "questions": [
    {
      "question": "…",
      "header": "≤30 chars",
      "options": [{ "label": "…", "description": "…" }],
      "multiple": false
    }
  ]
}
```

There is no external driver, question-set suspension or coordinator. A cancelled or failed question
is asked again; it is not an answer. More details is printed and then the same question is asked
again, never recorded as a choice. `orchestrator.driver.kind` is absent or `terminal`.

## Browser tools

Playwright MCP is the base and works from subagents. With `codemode: false` the tools are exposed
directly:

| Capability | Tool |
|---|---|
| Navigate | `playwright_browser_navigate` |
| Read the page | `playwright_browser_snapshot` |
| Click | `playwright_browser_click` |
| Type / fill | `playwright_browser_type` |
| Press a key | `playwright_browser_press_key` |
| Run script in page | `playwright_browser_evaluate` |
| Screenshot | `playwright_browser_take_screenshot` (`filename` takes a path) |
| Console messages | `playwright_browser_console_messages` |
| Resize viewport | `playwright_browser_resize` |
| Upload a file | `playwright_browser_file_upload` |

The built-in OpenCode browser (`browser.*`) is a main-session fallback. Agent prose names which
browser source it used. Screenshots default to `PLAYWRIGHT_MCP_OUTPUT_DIR`
(`.maister/scratch/browser`); a screenshot the step must keep goes by absolute path into the step's
folder. A reported path is copied with the shell. No browser at all is a warning, never a failed run.

## Conventions

- `.maister/` is the data root: `config.yml`, `docs/`, `tasks/`, `workflows/`, `scratch/`,
  `standard-candidates/`, `display/`.
- Project instructions are `AGENTS.md`; the docs-manager template is `agents-md-template.md`.
- The engine writes `display/status.json`, `next.json` and `banner.json`; the HTML dashboard is the
  only visual surface.
- There is one edition and one driver. Legacy files are read only for compatibility with older run
  directories; they are not used to start new work.
