# .opencode — Maister component root

This directory is the component root for Maister's workflow engine running on OpenCode. It is not a
plugin: OpenCode discovers the Markdown files directly, and the engine's Node modules are plain ESM
imported by the skills that need them.

```
.opencode/
├── skills/lre-maister-<name>/SKILL.md     skills (discovered by OpenCode)
├── agents/lre-maister/<name>.md           subagents (ID: lre-maister/<name>)
├── commands/lre-maister/<name>.md         commands (/lre-maister/<name>)
├── lib/*.mjs                              modules shared by two or more skills
├── templates/                             authoring templates (not loaded at runtime)
└── docs/                                  operator docs (loaded via `instructions`)
```

- `docs/opencode-runtime.md` — tool names, permission actions, delegation depth, gate shape, browser
  tool map. Loaded on every session by `opencode.jsonc`.
- `docs/component-map.md` — placement rules and the naming translation.
- `templates/agent.md`, `templates/skill.md`, `templates/command.md` — start every new component
  from these.
- `templates/maister-config.yml` — every key `.maister/config.yml` accepts in this edition.

Rules that matter:

- Never put a loose `.md` directly in `skills/`, `agents/` or `commands/`: OpenCode would register it
  as a skill, agent or command.
- A directory under `skills/` is only a skill when it contains `SKILL.md`.
- Shared code goes in `lib/`, never copied into a skill.
- There is no manifest, hook registration, generated interface file or install step. Do not add one.
