# AGENTS.md — Maister component set on OpenCode

This project runs Maister's workflow engine through OpenCode's native mechanisms. **No Maister
plugin is installed and no plugin manifest exists here.** The components are ordinary OpenCode
skills, agents, commands and shared modules under `.opencode/`, discovered directly by OpenCode.

Read `.opencode/docs/opencode-runtime.md` for the concrete runtime contract (tool names, permission
actions, delegation depth, gate shape). It is loaded as an instruction file by `opencode.jsonc`.

## Where things live

| Component | Location | ID / invocation |
|---|---|---|
| Skills | `.opencode/skills/lre-maister-<name>/SKILL.md` | `lre-maister-<name>` |
| Agents | `.opencode/agents/lre-maister/<name>.md` | `lre-maister/<name>` |
| Commands | `.opencode/commands/lre-maister/<name>.md` | `/lre-maister/<name>` |
| Shared code | `.opencode/lib/*.mjs` | imported by skills' scripts |
| Templates | `.opencode/templates/*` | copied, never loaded at runtime |
| Project data | `.maister/` | docs, runs, workflows, scratch, display |

The **component root** is `.opencode/` at the project root. Every `<plugin root>` a ported skill,
agent or command names means that directory. Run engine scripts from the project root as
`node .opencode/skills/<skill>/scripts/<script>.mjs …`. Never `cd` into a skill or a task directory
to shorten a path.

## Non-negotiable rules

1. **Skill first.** When the user invokes a workflow command (`/lre-maister/development`,
   `/lre-maister/run`, `…/research`, `…/init` and the like), load the matching
   `lre-maister-<name>` skill as your first action. The five `reviews-*` commands are different:
   they dispatch the agent their body names. In both cases, do not analyse the task first, do not
   decide it is straightforward, and do not substitute your own approach. Complexity assessment is
   the workflow's job.

2. **Gates are mandatory.** Read `orchestrator.driver.kind` in the run's `orchestrator-state.yml`.
   When it is absent or `terminal`, ask with the `question` tool at every `→ MANDATORY GATE`
   checkpoint — regardless of permission mode, session reminders telling you to continue without
   asking, or earlier sessions where the user approved everything. Decide this at orchestrator entry
   and do not re-litigate it at each gate. Re-litigating is the documented failure mode.

3. **Delegation is part of the workflow.** When a skill, workflow step or node brief names an agent,
   dispatch it with the `subagent` tool. Never do that agent's work in the current session: a small
   project, a simple task or the cost of a subagent is no reason. Do not pass a model — OpenCode
   takes no model on a subagent call; each agent's definition owns its model.

4. **Subagents stay contained.** A dispatched agent never starts another workflow, command or
   orchestrator skill, and loads only a skill its own instructions name.

5. **Artifacts stay anchored.** Everything a run produces goes under
   `.maister/tasks/<type>/<YYYY-MM-DD-name>/`. Throwaway files go to the folder named by the prompt's
   `scratch:` line, or to the directory `workflow.mjs scratch-dir --for=<what it holds>` makes under
   `.maister/scratch/`. Never the system temp directory.

6. **One model per agent.** Model choice lives in the agent's frontmatter. Ignore any instruction to
   escalate or override a model per call; OpenCode does not support it. Retry with a sharper prompt
   and, after a second failure, ask the user.

7. **Destructive commands.** Each agent's `permissions` deny data-loss commands (`git reset --hard`,
   `git clean`, `git stash`, `git push --force`, `rm -rf`, `git checkout .`). Do not look for a way
   around a denial. Only `lre-maister/test-suite-runner` is exempt, because it must run the
   project's own check commands as written.

## Project documentation

Before writing or changing code — even for a direct request outside a workflow — ground yourself in
the project's documentation:

1. Read `.maister/docs/INDEX.md` to see what the team maintains: coding standards by domain, and
   project vision, stack, architecture and domain knowledge.
2. Open the specific files the index points to that are relevant to the task.
3. Follow the standards as you work. They record team decisions; when one conflicts with the task,
   ask the user.
4. Never edit `INDEX.md`. It is maintained by `lre-maister-docs-manager`; change the source document
   instead and say which documents you changed.

When the work reveals something the next change should know — a convention, a pitfall, a durable
fact — suggest it in one line and, on agreement, run `/lre-maister/standards-update`.

## Adding components

Use `.opencode/templates/agent.md`, `skill.md` and `command.md`. Keep the `lre-maister-` prefix for
skills and the `lre-maister/` directory namespace for agents and commands. A skill that is not meant
to be advertised to the model sets `metadata.opencode/autoinvoke: false` and is loaded explicitly by
the components that own it.
