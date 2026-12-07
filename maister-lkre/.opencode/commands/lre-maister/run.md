---
description: Starts or resumes a workflow by name from the terminal — a workflow the project defines in `.maister/workflows/`, an eject or an overlay of a built-in, or a built-in itself. Looks the name up, validates the definition, collects the inputs it declares (asking only for required ones that are missing) and hands the run to the workflow engine, which owns the task directory, the freeze, every node and every gate from there. Given a run's task directory instead of a name, it resumes that run; with `--list`, it lists the project's own workflows; with `--check`, it validates the named workflow — overlays and profile included — and prints each problem with its file, node and field, starting nothing. A definition with nodes that hand work to another repository (`dir:`) is not started here; it names those nodes and stops.
agent: build
---

Load the `lre-maister-run` skill with the `skill` tool as your first action and follow it exactly. Do not replace it with your own plan, and do not skip steps because the task looks simple.

Task:

$ARGUMENTS
