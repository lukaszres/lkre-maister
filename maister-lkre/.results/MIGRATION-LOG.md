# MIGRATION-LOG — Maister → OpenCode

Target tree: `C:\Users\lukas\Documents\workspace\OpenCode\maister-oryginal\maister-lkre`
Source tree (read-only): `…\maister-master\plugins\maister`
Edition: OpenCode (per-project), prefix `lre-maister-`, one model per agent, HTML dashboard only,
Playwright MCP + built-in browser, no free/pro.

---

## Stage 2 — structure, shared files, configuration

Completed: 2026-12-03.

### Created directories

| Path | Purpose |
|---|---|
| `.opencode/skills/` | skill root (discovered by OpenCode) |
| `.opencode/agents/lre-maister/` | subagent namespace, ID prefix `lre-maister/` |
| `.opencode/commands/lre-maister/` | command namespace, `/lre-maister/<name>` |
| `.opencode/lib/` | modules shared by two or more skills |
| `.opencode/templates/` | authoring templates, not loaded at runtime |
| `.opencode/docs/` | operator docs, loaded through `instructions` |
| `.maister/{docs,tasks,workflows,scratch,standard-candidates,display}` | run data skeleton |

Empty directories carry `.gitkeep`; no placeholder `.md` sits in `agents/`, `commands/` or `skills/`,
because OpenCode would register it.

### Created files

| File | Kind | Content |
|---|---|---|
| `opencode.jsonc` | OpenCode config | `$schema`, `instructions`, baseline `permissions`, `mcp.servers.playwright` (`codemode: false`), `experimental.subagent_depth: 3`, `experimental.todo: true` |
| `AGENTS.md` | global instructions | component map, skill-first rule, gate rule, delegation and containment, artifact/scratch anchors, one-model rule, destructive-command policy, docs pointer |
| `README.md` | project readme | what this tree is, stage status, deliberate absences |
| `.opencode/README.md` | component-root readme | directory map and placement rules |
| `.opencode/docs/opencode-runtime.md` | instruction file | tool-name map, permission actions, delegation depth, gate shape, browser tool map, model rule |
| `.opencode/docs/component-map.md` | operator doc | placement/naming rules, later-stage scope, retired mechanisms |
| `.opencode/lib/README.md` | operator doc | the eight shared modules and their import rule |
| `.opencode/templates/agent.md` | template | OpenCode V2 agent frontmatter (`mode`, `model`, `permissions`) + body skeleton with the three mandatory paragraphs |
| `.opencode/templates/skill.md` | template | `SKILL.md` frontmatter (`name`, `description`, `metadata.opencode/autoinvoke`) + procedure/references/scripts skeleton |
| `.opencode/templates/command.md` | template | command frontmatter (`description`, `agent`, `model`, `subagent`) + `$ARGUMENTS` body |
| `.opencode/templates/maister-config.yml` | config template | every `.maister/config.yml` key this edition reads, no `subagents:` |
| `.maister/config.yml` | live project config | `html_output`, `mockup_format`, commented `project:` block |
| `.opencode/skills/lre-maister-docs-manager/references/agents-md-template.md` | shared template (early) | adapted `AGENTS.md` section; docs-manager skill itself is not extracted yet |

### Copied shared modules

| Source | Target | Change |
|---|---|---|
| `lib/canonical.mjs` | `.opencode/lib/canonical.mjs` | none |
| `lib/host.mjs` | `.opencode/lib/host.mjs` | `SHIPPED_HOST` → `'opencode'`, comment rewritten |
| `lib/input-file.mjs` | `.opencode/lib/input-file.mjs` | none |
| `lib/open-file.mjs` | `.opencode/lib/open-file.mjs` | none |
| `lib/outbox-files.mjs` | `.opencode/lib/outbox-files.mjs` | none |
| `lib/run-dirs.mjs` | `.opencode/lib/run-dirs.mjs` | none |
| `lib/state-scan.mjs` | `.opencode/lib/state-scan.mjs` | none |
| `lib/stdin.mjs` | `.opencode/lib/stdin.mjs` | none |
| `lib/editions.mjs` | — | **not copied** (decision D6: no free/pro) |

### Renames

| Old name | New name | Status |
|---|---|---|
| `skills/docs-manager/references/claude-md-template.md` | `skills/lre-maister-docs-manager/references/agents-md-template.md` | new file created and adapted; source untouched; all later references must use the new name |
| `CLAUDE.md` (project instructions) | `AGENTS.md` | new global file written; `docs-manager` prose still to be adapted in stage 4 |
| `maister:` namespace | `lre-maister/` (agents, commands) and `lre-maister-` (skills) | convention fixed for stages 3–5 |

### Changed paths and spellings fixed in this stage

| Old | New |
|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | `.opencode` |
| `<plugin root>` | `.opencode` |
| `skills/<name>/…` | `.opencode/skills/lre-maister-<name>/…` |
| `agents/<name>.md` | `.opencode/agents/lre-maister/<name>.md` |
| `commands/<name>.md` | `.opencode/commands/lre-maister/<name>.md` |
| `CLAUDE.md` | `AGENTS.md` |
| `claude-md-template.md` | `agents-md-template.md` |

### Replaced mechanisms

| Claude Code mechanism | OpenCode replacement | Where |
|---|---|---|
| Plugin manifest + marketplace | none — native discovery | — |
| `SessionStart` skill reminder | `AGENTS.md` rules 1–4 + `.opencode/docs/opencode-runtime.md` | root |
| `SessionStart` post-compact reminder | not replaced directly; `AGENTS.md` carries the resume rule (stage 6) | root |
| `PreToolUse` destructive guard | baseline `permissions` allow + per-agent deny block in the agent template | config, template |
| `display.mjs` hooks module | `dashboard.html` + `display/*.json` (stage 4/8) | — |
| `AskUserQuestion` | `question` tool; shape documented in runtime contract | runtime doc |
| `Task` / `subagent_type` | `subagent` / agent ID `lre-maister/<name>` | runtime doc |
| `Skill` tool | `skill` tool with ID `lre-maister-<name>` | runtime doc |
| `TaskCreate` / `TaskUpdate` | `todowrite` (`experimental.todo: true`) | config |
| `EnterPlanMode` / `ExitPlanMode` | `agent: plan` on the command | command template |
| `playwright-cli`, Claude in Chrome, desktop browser pane | Playwright MCP (`playwright_browser_*`) + built-in `browser.*` | config, runtime doc |
| `import_command` for screenshots | shell copy from the reported path | runtime doc |
| `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` | `experimental.subagent_depth: 3` | config |
| free/pro edition detection | removed | — |

### Verification performed

| Check | Result |
|---|---|
| `node --check` on all 8 shared modules | 8/8 OK |
| `opencode.jsonc` parses as JSONC; required keys present | passed |
| Permissions rules: `action`/`resource`/`effect` strings; effects in `allow/deny/ask` | passed |
| `mcp.servers.playwright`: local, command array, `codemode: false`, output dir set | passed |
| `experimental.subagent_depth === 3`, `experimental.todo === true` | passed |
| Every `instructions` path exists | passed (`.opencode/docs/opencode-runtime.md`) |
| Config keys exist in `https://opencode.ai/config.json` (`permissions`, `instructions`, `mcp.servers`, `experimental.subagent_depth`, `experimental.todo`) | passed |
| `.maister/config.yml` and `templates/maister-config.yml`: no tabs, indentation and `key: value` structure | passed |
| No `subagents:` block in either config | passed |
| Template frontmatter structure (`agent.md`, `skill.md`, `command.md`) | passed |
| No `.claude-plugin/`, `hooks.json`, `plugin.json`, `interface.json`, `types/`, `editions.mjs`, `.opencode/plugins/` | passed |
| No Markdown placeholders in `agents/` or `commands/`; no loose `.md` in `skills/` | passed |
| `agents-md-template.md` names `AGENTS.md`, not `CLAUDE.md` | passed |

### Dependencies that later stages must update

| Item | Stage | Note |
|---|---|---|
| `agents-md-template.md` body and every `docs-manager` reference | 4 | rename reflected; `CLAUDE.md` still appears in source prose elsewhere |
| `run-context.mjs` `INSTRUCTIONS` constant and `CLAUDE.md` detection | 6 | must read `AGENTS.md` |
| `hostDepth` source label (`'claude default'`) | 6 | value 3 is already correct for OpenCode; label should read `opencode default` |
| `state.mjs` frozen `host`/`delegation` branches | 6 | `SHIPPED_HOST='opencode'` is treated as Claude-like; verify freeze output |
| `dispatch-model` | 6 | keep as shim that prints the agent's own model |
| `gate-brief` / `checkpoint` / `interface-shapes` projection | 7 | `question` shape documented now, code later |
| `ask-record.mjs` host note | 7 | simplify `person`/`host` |
| `browser-tools.md`, `e2e-test-verifier.md`, `user-docs-generator.md`, `mockup-studio/SKILL.md` | 8 | prefer Playwright MCP; built-in browser as main-session fallback |
| `docs/` in the source repo (`workflows.md`, `commands.md`, `configuration.md`) | 6–8 | still say `CLAUDE.md`, `maister:`, `subagents:`; adapt only if copied |
| `interface.json`, `types/index.d.ts` | never | retired with the plugin layer |

### Unresolved problems

1. **Model values are placeholders.** Every agent template has `model: provider/model`. The actual
   provider/model pair and the per-agent choice are user decisions made in stage 3; no model ID is
   guessed here.
2. **Agent `color` is optional.** Claude Code colour names (`orange`, `blue`) are not valid OpenCode
   hex values; stage 3 drops them or maps them.
3. **No live run yet.** There are no `SKILL.md` files and no agent files, so `/lre-maister/*` does
   not exist and nothing can be smoke-tested end to end until stage 4.
4. **`Playwright MCP` package name.** `@playwright/mcp@latest` is the documented package; if the
   user's environment pins a version, edit the `command` array. `npx` must be on `PATH`.
5. **`experimental` keys.** `subagent_depth` and `todo` are documented experimental settings and may
   change between OpenCode releases; re-check them before stage 9.
6. **`instructions` and `INDEX.md`.** `INDEX.md` is intentionally not listed until
   `lre-maister-init` creates it; listing a missing file would silently load nothing.
7. **Source tree untouched.** No file under `maister-master/` was modified, renamed or deleted.

### Commands used for verification

```sh
node --check .opencode/lib/<module>.mjs        # each shared module
node <temp>/check-stage2.mjs <target-root>    # JSONC, YAML structure, frontmatter, leftovers
```

The check script lives in the session temp directory and is not part of the project.

---

## Stage 3 — extraction and adaptation of all 22 skills

Completed: 2026-12-03.

### Scope and layout

All 22 skills from `maister-master/plugins/maister/skills/<name>/` were extracted into
`maister-lkre/.opencode/skills/lre-maister-<name>/`, preserving the original directory layout
(`references/`, `scripts/`, `assets/`, `workflows/`, `docs/`) — **175 files total across 22 skill
directories** (including 73 `.mjs` scripts). The legacy `claude-md-template.md` copy in
`lre-maister-docs-manager/references/` was removed in favour of `agents-md-template.md`.

### Frontmatter and visibility

Every `SKILL.md` carries native OpenCode frontmatter:
- Skill ID is derived from the directory name (`lre-maister-<name>`); `name:` holds a human-readable
  display title and `description:` holds the concise trigger summary.
- Claude Code's `user-invocable: false` was removed and replaced on the 6 internal skills
  (`lre-maister-codebase-analyzer`, `lre-maister-docs-manager`,
  `lre-maister-implementation-plan-executor`, `lre-maister-implementation-verifier`,
  `lre-maister-orchestrator-framework`, `lre-maister-workflow-engine`) with:
  ```yaml
  metadata:
    opencode/autoinvoke: false
  ```

### Adapted mechanisms across skills

| Mechanism | Original (Claude Code) | Adapted (OpenCode) | Affected skills |
|---|---|---|---|
| Skill / agent / command namespaces | `maister:<name>`, `/maister:<name>` | `lre-maister-<name>` (skills), `lre-maister/<name>` (agents), `/lre-maister/<name>` (commands) | all 22 skills |
| Component root | `<plugin root>`, `${CLAUDE_PLUGIN_ROOT}`, `.claude-plugin/plugin.json` | `.opencode` (component root, parent of `skills/`, `agents/`, `lib/`) | all 22 skills |
| Project instructions | `CLAUDE.md`, `.claude/CLAUDE.md`, `claude-md-template.md` | `AGENTS.md`, `agents-md-template.md` | `docs-manager`, `init`, `standards-discover`, `standards-update`, `workflow-engine` |
| Interactive questions / gates | `AskUserQuestion`, pro-edition `cockpit`/`dispatch` `gate-request` suspension | `question` tool; terminal-only gate rule in all user-facing skills | `development`, `migration`, `performance`, `product-design`, `research`, `init`, `run`, `work`, `quick-*`, `mockup-studio`, `orchestrator-framework`, `workflow-engine` |
| Subagent delegation & model selection | `Task` tool (`subagent_type`, `run_in_background: false`, `model`/`effort` from `dispatch-model`), `subagents:` block in `.maister/config.yml` | `subagent` tool (`agent: lre-maister/<name>` or `explore`), no model argument (agent definition owns its model), no `subagents:` block generated by `init` | `init`, `codebase-analyzer`, `implementation-plan-executor`, `implementation-verifier`, `mockup-studio`, `standards-discover`, `standards-update`, `update-branch`, `workflow-engine/workflows/*.md` |
| Skill loading | `Skill` tool | `skill` tool | `init`, `work`, `run`, `quick-bugfix`, `workflow-engine` |
| Plan mode | `EnterPlanMode` / `ExitPlanMode` | `agent: plan` read-only planning + `question` approval gate | `quick-plan`, `quick-bugfix` |
| Web research tools | `WebSearch`, `WebFetch` | `websearch`, `webfetch` | `research` |
| Browser tooling | `playwright-cli`, Claude in Chrome (`mcp__claude-in-chrome__*`), desktop browser pane (`Claude_Browser__*`), CLI/npx probe in `browser-probe.mjs` | Playwright MCP (`playwright_browser_*`, `codemode: false`) + OpenCode built-in `browser.*` (main session); `shellBrowser()` in `browser-probe.mjs` returns `Promise.resolve(null)` so the look pass uses session tools | `orchestrator-framework/references/browser-tools.md`, `mockup-studio` (`SKILL.md`, `scripts/turn.mjs`, `scripts/lib/browser-probe.mjs`) |
| Engine boundary & path resolution | `lib/editions.mjs` import, hardcoded `skills/workflow-engine` & `../../../orchestrator-framework`, `CLAUDE.md` in `run-context.mjs`, `BUILT_IN_AGENTS = ['Explore','general-purpose','Plan']`, `.claude`/`.github` lookup only | Removed `editions.mjs` import (`editionCollision()` returns `null`); updated internal paths to `lre-maister-workflow-engine` and `lre-maister-orchestrator-framework`; `INSTRUCTIONS = 'AGENTS.md'`; `BUILT_IN_AGENTS` includes `'explore'`, `'general'`, `'plan'`; `candidatesUnder()` searches `.opencode` first (`lre-maister-*` skills and `agents/lre-maister/*.md`); `hostDepth` label `'opencode default'`; `INSTALL_2X.opencode` message | `lre-maister-workflow-engine/scripts/workflow.mjs` and `scripts/lib/{reference,node-brief,state,locate,run-context,graph,resume-check}.mjs` |

### Per-skill migration inventory

| # | Skill ID | Source path | Target path | Files | Status | Verification |
|---|---|---|---|---|---|---|
| 1 | `lre-maister-codebase-analyzer` | `skills/codebase-analyzer` | `.opencode/skills/lre-maister-codebase-analyzer` | 8 (`SKILL.md`, 7 `references/*.md`) | Migrated (internal) | PASS |
| 2 | `lre-maister-development` | `skills/development` | `.opencode/skills/lre-maister-development` | 1 (`SKILL.md`) | Migrated | PASS |
| 3 | `lre-maister-docs-manager` | `skills/docs-manager` | `.opencode/skills/lre-maister-docs-manager` | 48 (`SKILL.md`, 2 `references/*.md`, 2 `scripts/*.mjs`, 43 `docs/**`) | Migrated (internal) | PASS |
| 4 | `lre-maister-implementation-plan-executor` | `skills/implementation-plan-executor` | `.opencode/skills/lre-maister-implementation-plan-executor` | 2 (`SKILL.md`, 1 `references/*.md`) | Migrated (internal) | PASS |
| 5 | `lre-maister-implementation-verifier` | `skills/implementation-verifier` | `.opencode/skills/lre-maister-implementation-verifier` | 3 (`SKILL.md`, 2 `references/*.md`) | Migrated (internal) | PASS |
| 6 | `lre-maister-init` | `skills/init` | `.opencode/skills/lre-maister-init` | 1 (`SKILL.md`) | Migrated | PASS |
| 7 | `lre-maister-migration` | `skills/migration` | `.opencode/skills/lre-maister-migration` | 4 (`SKILL.md`, 3 `references/*.md`) | Migrated | PASS |
| 8 | `lre-maister-mockup-studio` | `skills/mockup-studio` | `.opencode/skills/lre-maister-mockup-studio` | 24 (`SKILL.md`, 5 `references/*.md`, 14 `scripts/**/*.mjs`, 4 `server/*.mjs`) | Migrated | PASS |
| 9 | `lre-maister-orchestrator-framework` | `skills/orchestrator-framework` | `.opencode/skills/lre-maister-orchestrator-framework` | 8 (`SKILL.md`, 1 `assets/dashboard.html`, 5 `references/*.md`, 1 `scripts/check-explainer.mjs`) | Migrated (internal) | PASS |
| 10 | `lre-maister-performance` | `skills/performance` | `.opencode/skills/lre-maister-performance` | 1 (`SKILL.md`) | Migrated | PASS |
| 11 | `lre-maister-product-design` | `skills/product-design` | `.opencode/skills/lre-maister-product-design` | 3 (`SKILL.md`, 2 `references/*.md`) | Migrated | PASS |
| 12 | `lre-maister-quick-bugfix` | `skills/quick-bugfix` | `.opencode/skills/lre-maister-quick-bugfix` | 1 (`SKILL.md`) | Migrated | PASS |
| 13 | `lre-maister-quick-design` | `skills/quick-design` | `.opencode/skills/lre-maister-quick-design` | 1 (`SKILL.md`) | Migrated | PASS |
| 14 | `lre-maister-quick-dev` | `skills/quick-dev` | `.opencode/skills/lre-maister-quick-dev` | 1 (`SKILL.md`) | Migrated | PASS |
| 15 | `lre-maister-quick-plan` | `skills/quick-plan` | `.opencode/skills/lre-maister-quick-plan` | 1 (`SKILL.md`) | Migrated | PASS |
| 16 | `lre-maister-research` | `skills/research` | `.opencode/skills/lre-maister-research` | 3 (`SKILL.md`, 2 `references/*.md`) | Migrated | PASS |
| 17 | `lre-maister-run` | `skills/run` | `.opencode/skills/lre-maister-run` | 1 (`SKILL.md`) | Migrated | PASS |
| 18 | `lre-maister-standards-discover` | `skills/standards-discover` | `.opencode/skills/lre-maister-standards-discover` | 3 (`SKILL.md`, 2 `references/*.md`) | Migrated | PASS |
| 19 | `lre-maister-standards-update` | `skills/standards-update` | `.opencode/skills/lre-maister-standards-update` | 2 (`SKILL.md`, 1 `references/*.md`) | Migrated | PASS |
| 20 | `lre-maister-update-branch` | `skills/update-branch` | `.opencode/skills/lre-maister-update-branch` | 1 (`SKILL.md`) | Migrated | PASS |
| 21 | `lre-maister-workflow-author` | `skills/workflow-author` | `.opencode/skills/lre-maister-workflow-author` | 1 (`SKILL.md`) | Migrated | PASS |
| 22 | `lre-maister-workflow-engine` | `skills/workflow-engine` | `.opencode/skills/lre-maister-workflow-engine` | 57 (`SKILL.md`, 9 `references/*.md`, 37 `scripts/**/*.mjs`, 10 `workflows/*.{yml,md}`) | Migrated (internal; deep engine internals scheduled for Stages 6–7) | PASS |

### Stage 3 verification results

- **22/22 `SKILL.md` files** discovered with valid frontmatter (`name`, `description`, no `user-invocable`, and `metadata.opencode/autoinvoke: false` on the 6 internal skills).
- **73/73 `.mjs` scripts** under `.opencode/skills/` pass `node --check`.
- **0 stale Claude Code references** in user-facing skill prose and workflow companions (`CLAUDE.md`, `claude-md-template.md`, `AskUserQuestion`, `Task tool`, `Skill tool`, `EnterPlanMode`, `ExitPlanMode`, `WebSearch`, `WebFetch`, `playwright-cli`, `Claude in Chrome`, `Claude_Browser`, `mcp__claude`, `${CLAUDE_PLUGIN_ROOT}`, `<plugin root>`, `--host=claude`, `subagent_type`, `run_in_background`, `dispatch-model`, or `U+FFFD` replacement characters).
- **Live CLI smoke tests passed**:
  - `node .opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs reference --at="skills/lre-maister-orchestrator-framework/references/browser-tools.md § Which tool"` → exit 0, prints Playwright MCP table.
  - `node .opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs locate --name=development` → exit 0, resolves `.opencode/skills/lre-maister-workflow-engine/workflows/development.yml`.

### Remaining dependencies for Stages 4–7

- **Stage 4 (Agents)**: extract and adapt all agent definitions into `.opencode/agents/lre-maister/<name>.md` so `locateTarget('agent', ...)` and subagent calls resolve every agent referenced by the 22 skills.
- **Stage 5 (Commands)**: extract and adapt slash commands into `.opencode/commands/lre-maister/<name>.md`.
- **Stages 6–7 (Engine internals)**:
  - `dispatch-model.mjs` and `subagents.mjs`: turn `dispatch-model` into a compatibility shim (or retire internal calls in `node-brief.mjs`) and simplify `HOSTS` / model-tier validation.
  - `node-brief.mjs`, `dashboard.mjs`, `gate-brief.mjs`, `checkpoint.mjs`: adapt `dispatchName()` (`lre-maister/<name>` instead of `maister:<name>`), `EXECUTOR_USES` / `VERIFIER_USES` prefix matching, and `question` projection shape.
  - `driver.mjs`, `gates.md`, `in-node-questions.md`, `sub-runs.md`, `writing-state.md`: clean up remaining internal `cockpit`/`dispatch` driver documentation and branches if not kept as inert schema compatibility.

---

## Stage 4 — extraction and adaptation of all 29 agents

Completed: 2026-12-03. Detailed report: `.results/maister-etap4-raport.md`.

### Extracted inventory

All 29 agent definitions were copied from `maister-master/plugins/maister/agents/<name>.md` to
`.opencode/agents/lre-maister/<name>.md`, preserving the full role procedures and the three mandatory
containment/scratch/search paragraphs. Source files were not changed. No command migration or global
update of other components was started.

| Group | Agents |
|---|---|
| Analysis and research | `project-analyzer`, `codebase-analysis-reporter`, `information-gatherer`, `research-planner`, `research-synthesizer`, `gap-analyzer`, `bottleneck-analyzer` |
| Solution and specification | `solution-brainstormer`, `solution-designer`, `specification-creator`, `spec-auditor` |
| Implementation and execution | `implementation-planner`, `implementation-runner`, `task-group-implementer`, `test-suite-runner` |
| Review and verification | `verification-runner`, `spec-conformance-review`, `code-risk-review`, `simplicity-review`, `e2e-test-verifier` |
| Documentation and presentation | `docs-operator`, `standards-scanner`, `user-docs-generator`, `html-companion-writer`, `explainer-writer` |
| Gates, classification and mockups | `task-classifier`, `question-reader`, `ascii-mockup-generator`, `grounding-pack-builder` |

### Native OpenCode V2 definitions

- Explicit `name: lre-maister/<name>`, `mode: subagent`, original/adapted `description`, one `model:`,
  optional six-digit `color`, and ordered native `permissions`; no V1 `tools`, `skills`, `permission`
  or `prompt` fields.
- Fixed lightweight model `opencode-go/claude-haiku-5-5#high` for `project-analyzer`,
  `task-classifier`, `test-suite-runner`, `html-companion-writer` and `question-reader`; fixed
  `opencode-go/kimi-k3.1-pro` for the other 24 agents. Both models were confirmed available.
- Artifact-only agents write `.maister/**`; `docs-operator` additionally writes `AGENTS.md`;
  `project-analyzer`, `question-reader` and `task-classifier` write no file; only
  `task-group-implementer` and `implementation-runner` can edit project code (the latter for
  user-approved reverts).
- Every shell-capable agent except `test-suite-runner` has the destructive-command deny list and
  read-only `git stash list/show` exceptions. `test-suite-runner` retains the original exemption.
- `question` is denied; all agents have `skill: deny` except `docs-operator`, which may load exactly
  `lre-maister-docs-manager`. Leaves cannot dispatch; the two runners have exact child allowlists.
- `implementation-planner` no longer emits model tiers; `TaskCreate`/`TaskUpdate addBlockedBy` became
  one `todowrite` list with dependencies in `content` and the plan as the authoritative graph.
- `implementation-runner` uses one bounded retry with a sharper prompt, not model escalation or rung
  budgets. `verification-runner` preserves its re-check/fix budgets. Both use background `subagent`
  child sessions, track returned `sessionID`s, and never sleep/poll or pass model/effort.
- Browser agents use `playwright_browser_*`; built-in `browser.*` is only a fallback. `docs-operator`
  explicitly loads `lre-maister-docs-manager` instead of relying on a frontmatter preload.

### Delegation graph

`implementation-runner → {task-group-implementer, test-suite-runner, docs-operator}` and
`verification-runner → {test-suite-runner, spec-conformance-review, code-risk-review,
simplicity-review, task-group-implementer}`. Every child is a leaf; DFS found no cycles and no
unknown child IDs. `experimental.subagent_depth: 3` covers the longest path.

### Verification

- 29/29 YAML frontmatter parsed; V2 fields, models, colors and permission rules valid.
- 29/29 mandatory instruction blocks and all referenced skills/resources present.
- 29/29 `graph.locateTarget('agent', <bare>)` resolve to the intended target file.
- 6/6 built-in workflow definitions pass `workflow.mjs validate`: development, migration,
  performance, product-design, research, mockup-studio.
- No stale `maister:`, `TaskCreate`, `TaskUpdate`, `subagent_type`, `run_in_background`,
  `dispatch-model`, `WebSearch`, `WebFetch`, `PreToolUse`, `<plugin root>`, `CLAUDE.md`, `mcp__`,
  `subagents:` or replacement characters in agent definitions.
- Stage 3 regression checks still pass (22 skills, 73 `.mjs`).
- **Live OpenCode dispatch passed** for `lre-maister/question-reader` after moving the session to the
  actual project root: it returned `verdict: raise` with the expected data-loss rationale and read or
  wrote no file. The other 28 agents have static/engine verification, not individual live runs.

### Remaining limitations

- Model IDs are pinned to the available `opencode-go` provider; change only the agent frontmatter to
  use another provider, never a subagent call.
- `todowrite` has no `addBlockedBy`; dependency text is retained in each todo and the plan graph.
- Permission command globs are less precise than the retired compound-command hook.
- Full implementation/verification loops still require end-to-end testing after Stages 6–7; the old
  `dispatch-model` engine verb remains only as an internal Stage 6 compatibility item and is no
  longer referenced by any migrated agent.

---

## Stage 5 — remaining components and global dependency update

Completed: 2026-12-07. Detailed report: `.results/maister-etap5-raport.md`.

### Components extracted

- **21 commands** in `.opencode/commands/lre-maister/`: five adapted wrappers (`work`, four reviews)
  and sixteen native commands for user-invocable skills. All use V2 frontmatter (`description`,
  `agent`) and prompt bodies; `quick-plan` uses `plan`, the others `build`.
- **80 `.mjs` scripts** (72 under skills, 8 shared under `.opencode/lib`) are syntax-checked.
  `scripts/lib/subagents.mjs` was removed from the target as an unused model-tier resolver;
  `dispatch-model.mjs` is now a read-only shim over agent frontmatter.
- **No hook files, manifest, type contracts or install metadata** were copied. Their native
  replacements are `AGENTS.md`, permissions, `question`, dashboard JSON and direct discovery.
- Runtime docs, templates and configs now describe only the current component set; the exclusion
  table lists what was deliberately not migrated and why.

### Execution-path fixes

- `driver.mjs` is terminal-only; every gate/in-node question uses native `question`.
- `dispatch-model` reads `model:` from each agent's definition and takes no model on a call.
- `node-brief` dispatches `lre-maister/<name>` and accepts `FOLDED_QUESTION = {opencode: true}`.
- `graph.mjs` searches only `.opencode/`, `~/.config/opencode` and the component root; no plugin
  manifests, marketplace indexes or caches.
- `state.mjs` no longer freezes model tables; depth is 3 and no `via`/`suspending` driver branch is
  active. Chain definitions are refused without instructions to use cockpit.
- `dashboard.mjs` and `gate-brief.mjs` accept both bare and prefixed executor/verifier skill IDs.
- `question-set.mjs`, `checkpoint.mjs` and `area-brief.mjs` emit exactly
  `{questions:[{question,header,options,multiple}]}`; optional investigation uses the built-in Other
  free-text route.
- Workflow companions say `asked in session with question` while retaining parser-required
  **With/Without question sets** markers. All renamed reference anchors resolve.

### Global registry and measured updates

The report records all renames for skills, agents, commands, component paths, templates, environment
variables, tools and mechanisms. A source-vs-target scan counts **1350 updated references**;
remaining matches are limited to the `dispatch-model` shim, the engine's own `display.mjs`, model
IDs, legacy parsers and the explicit exclusion table.

### Verification

- 21/21 command definitions pass inventory/frontmatter/delegate checks.
- 22 skills and 29 agents pass all Stage 3/4 regression checks.
- 80/80 `.mjs` scripts pass `node --check`; 6/6 workflow definitions pass `validate`.
- `dispatch-model` returns `opencode-go/claude-haiku-5-5#high` from the agent definition and a
  no-model note.
- Question projection passes shape assertions and all four renamed anchor lookups pass.
- Final scan: no active `cockpit`, `Claude Code`, `TaskCreate`, `TaskUpdate`, `AskUserQuestion`,
  `EnterPlanMode`, `ExitPlanMode`, `WebSearch`, `WebFetch`, `playwright-cli`, `mcp__`,
  `subagent_type`, `run_in_background`, `PreToolUse`, `SessionStart` or `user-invocable` in
  `.opencode/`. No plugin manifests, hook registries, `interface.json`, `types/` or `editions.mjs`.

### Unresolved dependencies

None blocking. Non-blocking limitations: no rich preview/annotation channel in `question`, no
`addBlockedBy` in `todowrite`, provider-specific model IDs, and no full production run in this
stage (a live subagent dispatch was already proven in Stage 4).
