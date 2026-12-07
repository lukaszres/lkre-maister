# AGENTS.md Documentation Section Template

Add this section to the project's `AGENTS.md` file. Place it near the top, before workflow-specific
guidance. Verify the `INDEX.md` path is correct and the file exists before adding it, reading the
path from the folder the instructions file sits in.

```markdown
## Project Documentation & Standards

Before writing or changing any code — even for quick, direct requests that do not go through a
`/lre-maister/*` workflow — ground yourself in the project's documentation:

1. Read `.maister/docs/INDEX.md` to see what is documented. It is the map to everything the team
   maintains: coding standards by domain, project vision, tech stack and architecture, and other
   project knowledge (business domain, glossaries, decisions).
2. Then open and read the specific files it points to that are relevant to your task — standards
   **and** any project or domain documents. The index alone is not enough.
3. Follow the standards as you work. They represent team decisions; if one conflicts with the task,
   ask the user. Use the project documents as context.
4. Never edit `INDEX.md`: it is maintained by `lre-maister-docs-manager`. Change the source document
   instead, and say which documents you changed.

### Standards Evolution

When the work shows something the next change should know — a convention, a pitfall met, an
important fact about the code — that no standard or project document holds yet, suggest it in one
line: the rule, why it matters, where it applies. Prefer nothing over restating an existing standard
or something true only for this change; a decision or a fact about the system belongs in a project
document under `.maister/docs/project/`. When the user agrees, run
`/lre-maister/standards-update` with it — it asks where to put it, so do not ask again first.

## Maister Workflows

This project uses Maister's workflow components through OpenCode's native mechanisms. There is no
plugin to install: the skills live under `.opencode/skills/`, the agents under
`.opencode/agents/lre-maister/`, and the commands under `.opencode/commands/lre-maister/`.

- A `/lre-maister/<name>` command runs in this session and loads the matching
  `lre-maister-<name>` skill. When a workflow, agent or reference names a skill, load it by that exact
  ID with the `skill` tool; do not recreate its procedure from memory.
- Do not skip a workflow because a task looks straightforward. The user chose the workflow
  intentionally; complexity assessment is the workflow's job.
- A gate is a decision for the user. Ask with the `question` tool at every gate and wait.
```
