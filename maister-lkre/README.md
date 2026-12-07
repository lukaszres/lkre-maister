# Maister component set — OpenCode edition

This project hosts Maister's structured workflow engine as **native OpenCode components**. No
Maister plugin is installed and no plugin package is being built: skills, agents, commands and
shared Node modules are ordinary files under `.opencode/`, and OpenCode discovers them.

```
opencode.jsonc        OpenCode config: permissions, Playwright MCP, subagent depth, todo
AGENTS.md             global instructions for every session
.opencode/            component root (skills, agents, commands, lib, templates, docs)
.maister/             project data: config, docs, task runs, workflows, scratch, display
```

## Status

| Stage | Content | State |
|---|---|---|
| 1 | Inventory and analysis report | done — `.results/maister-etap1-raport.md` |
| 2 | Structure, shared modules, templates, config | this tree |
| 3 | 22 skills with references/scripts/assets | done |
| 4 | 29 agents with native models and permissions | done |
| 5 | 21 commands and global dependency adaptation | done |
| 6 | Optional end-to-end validation in a consumer project | not required for this migration stage |

## Use

Open this directory in OpenCode. The config is picked up automatically; `AGENTS.md` and
`.opencode/docs/opencode-runtime.md` are loaded as instructions. All 21 `/lre-maister/*` commands,
22 skills and 29 agents are present in this tree.

## Deliberate absences

No `.claude-plugin/`, no marketplace manifest, no `hooks/`, no `interface.json`, no `types/`, no
`platforms/`, no `Makefile`, no `package.json`. They belong to the source repository's distribution
and dev tooling, not to a consumer project.
