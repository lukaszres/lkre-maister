---
name: Quick Plan
description: Plan a task with Maister standards enforcement, without editing
---

# Quick Plan — Plan with Standards Enforcement

This plans the task without editing anything, the way OpenCode's built-in `plan` agent does, with one addition: the resulting plan must discover and enforce the project's coding standards from `.maister/docs/`.

## Workflow

1. **Get the task** — Use the argument if provided. If none, take it from the recent conversation (what was just discussed, an error, a request left open). Only when nothing there is inferable, ask in plain text — "What would you like to plan?" — and wait for the answer: with nothing to pick from it is not a question-tool call, which takes at least two options.

2. **Plan only** — Explore the codebase, design the approach and write the plan. The `/lre-maister/quick-plan` command runs with `agent: plan`, which cannot edit files. If this skill was loaded in another agent, keep the same rule: read and report, change nothing until the user approves.

3. **Discover and enforce standards (the addition)** — Before planning, take the Standards Compliance Checklist reference — print it from the project root with `node .opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs reference` and one `--at="skills/lre-maister-orchestrator-framework/references/standards-compliance-checklist.md § <section>"` for each of its sections — *Where the standards come from*, *Writing the checklist*, *When there are no standards* and *Verifying the checklist* — in one call (the plugin root two levels above this skill's base directory, as an absolute path), never with the read tool, since the plugin sits outside the project and a host may stop the run to ask before that read — and follow it while planning: it says where the standards come from and which files must be read, how to fold them into the plan and write its **`## Standards Compliance Checklist`**, and the note the plan carries when the project has no standards. This checklist is verified after implementation.

4. **Ask for approval** — Do not implement before the user approves. Present the plan and ask with the `question` tool: "Approve this plan?" with "Approve and implement (Recommended)" and "Revise it". The plan must reflect the applicable standards and include the Standards Compliance Checklist (or the "no standards found" note).

5. **After approval — implement and verify (mandatory)** — Once the plan is approved and you implement it, go through the `## Standards Compliance Checklist` and verify each item as the reference's *Verifying the checklist* says — mark pass/fail and report it. Address any failure before marking the task complete.

5. **Keep the docs index whole** — While implementing, never edit `.maister/docs/INDEX.md` or anything under `.maister/docs/standards/`, and no plan lists them as files to change; name every document you changed under `.maister/docs/` in your report. A convention worth keeping is suggested in one line for `/lre-maister/standards-update`, never written into a standards file here.
