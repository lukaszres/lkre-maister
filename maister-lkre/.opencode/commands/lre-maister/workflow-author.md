---
description: Helps a project author its own workflow definitions in `.maister/workflows/` — a new workflow, or an overlay of a built-in — and check them before anything runs. `new <name>` interviews the author and writes the definition with its prose companion; `overlay <builtin>` shows the built-in's attachable surface, then writes the overlay; `check` validates a workflow the way `/lre-maister/run --check` does and adds the checks the engine does not make on executors, prose sections and artifact paths; `nodes <builtin>` lists what an overlay can attach to or disable; `preview <name>` draws the resolved graph as ASCII with every guard in words. Says plainly when a change needs an eject rather than an overlay, and what an eject costs. Writes only under `.maister/workflows/`, never freezes, writes state or runs a node — running stays with `/lre-maister/run`.
agent: build
---

Load the `lre-maister-workflow-author` skill with the `skill` tool as your first action and follow it exactly. Do not replace it with your own plan, and do not skip steps because the task looks simple.

Task:

$ARGUMENTS
