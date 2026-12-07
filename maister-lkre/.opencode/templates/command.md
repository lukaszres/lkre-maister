---
description: One line shown in the command list.
# The agent that runs the command. Use `plan` for read-only planning commands,
# `build` otherwise.
agent: build
# Optional: pin a model for this command. Prefer the agent's own model.
# model: provider/model#variant
# Optional: true always runs in a background child session.
# subagent: false
---

Load the `lre-maister-<name>` skill and follow it exactly. Do not replace it with your own plan,
and do not skip steps because the task looks simple.

Task:

$ARGUMENTS

<Any command-specific instruction that is not part of the skill, such as the workflow type to start
or the default when no task is given.>
