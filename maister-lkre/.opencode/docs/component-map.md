# Component map and placement rules

## Placement

```
.opencode/
├── skills/lre-maister-<name>/SKILL.md     one skill per directory
├── agents/lre-maister/<name>.md           one agent per file; ID = lre-maister/<name>
├── commands/lre-maister/<name>.md         one command per file; /lre-maister/<name>
├── lib/*.mjs                              shared by two or more skills
├── templates/                             authoring templates, never loaded at runtime
└── docs/                                  operator documentation, loaded only via instructions
```

Rules:

1. **Keep the internal layout of a skill.** `references/`, `assets/`, `scripts/`, `server/` and
   `docs/` keep their names and their relative positions. A skill is one directory; OpenCode does not
   search inside it for more skills.
2. **Only `SKILL.md` marks a skill.** A directory under `skills/` without `SKILL.md` is ignored, so
   preparation folders are safe. Never place a loose `*.md` directly in `skills/` — it would become a
   flat skill.
3. **No loose Markdown in `agents/` or `commands/`.** Every `.md` there becomes an agent or command.
   Use `.gitkeep` for empty directories; put explanations here.
4. **Shared code belongs in `lib/`.** If two skills import the same module, it moves to
   `.opencode/lib/` and both import it by relative path. Never copy a module into two skills.
5. **No plugin layer.** There is no manifest, marketplace entry, install step, hook registry,
   generated interface file or hook type contract in this tree.
6. **Data is separate.** `.maister/` holds project state and is never treated as a component.

## Naming

| Kind | Source | Target |
|---|---|---|
| Skill | `skills/<name>/` | `skills/lre-maister-<name>/` |
| Agent | `agents/<name>.md` | `agents/lre-maister/<name>.md` |
| Command | `commands/<name>.md` | `commands/lre-maister/<name>.md` |
| Shared module | `lib/<name>.mjs` | `lib/<name>.mjs` |

The prefix changes directory names only. Depths stay identical, so relative imports keep working.

## Migration status

| Stage | Components | Status |
|---|---|---|
| 1 | inventory and migration decisions | complete |
| 2 | structure, shared modules, configuration, templates and operator docs | complete |
| 3 | 22 skills with `references/`, `assets/`, `scripts/`, `server/`, `docs/` | complete |
| 4 | 29 agents with native models and permissions | complete |
| 5 | 21 commands, remaining dependencies and global compatibility pass | complete |

The runtime uses one driver (`terminal`), one model per agent and one native component set. Gates use
`question`, delegation uses `subagent`, and the browser base is Playwright MCP with the built-in
OpenCode browser as fallback.

## Elements deliberately not migrated

These source elements are not needed by the independent component set. They remain untouched in the
source repository and are documented here rather than copied:

| Source element | Why it is not migrated |
|---|---|
| `.claude-plugin/plugin.json` and marketplace files | Native discovery needs no manifest or install step |
| `hooks/hooks.json` and hook scripts | Their behavior is covered by `AGENTS.md`, agent `permissions`, `question` and native state handling |
| `hooks/display.mjs` and `types/index.d.ts` | The visual surface is `dashboard.html` plus the engine's `display/*.json`, not a host hook module |
| `interface.json` | Agent, skill and command frontmatter is now the public interface |
| `lib/editions.mjs` and `hooks/edition-check.mjs` | There is one edition, so there is no edition collision to detect |
| `scripts/lib/subagents.mjs` | Model tiers are retired; each agent declares its own model and `dispatch-model.mjs` is only a read-only shim |
| `platforms/`, `tools/`, `tests/`, `Makefile` | Source-build and upstream-test infrastructure, not runtime components |
| `README.md`, `LICENSE` | Project-level documentation and licensing metadata, not executable components |

The refusal codes `reference-outside-plugin`, `edition-collision` and `dispatch-model-*` remain only
as compatibility vocabulary in the CLI. `scripts/lib/display.mjs` is an engine presentation module,
not the retired host hook `hooks/display.mjs`.
