---
name: <Human readable name>
description: What this skill does and the situations that should trigger it. The model sees only this line, so name the task, not the implementation.
# Set only for skills the model must not advertise. They stay loadable by ID.
# metadata:
#   opencode/autoinvoke: false
---

# <Skill name>

<One paragraph: the outcome this skill produces and the boundary it keeps.>

## When to use

- <Trigger 1>
- <Trigger 2>

Do not use it for <out of scope>.

## Inputs

| Input | Required | Meaning |
|---|---|---|
| `<input>` | yes | <what it is> |

## Procedure

1. **<Step>** — <what to read or run>.
2. **<Step>** — <…>.

All paths written here are relative to the directory containing this `SKILL.md` unless they start
with `.opencode/` or `.maister/`, which are relative to the project root.

## References

Read only the files the current step needs:

- `references/<file>.md` — <what it settles>.
- `assets/<file>` — <template or static asset>.

## Scripts

Run from the project root, never by `cd`-ing into the skill:

```sh
node .opencode/skills/lre-maister-<name>/scripts/<script>.mjs <verb> [flags]
```

<Node version and the zero-dependency rule: `node:` builtins only.>

## Output

<Artifacts written, their paths, and the reply shape the caller parses.>

## Failure handling

<Refusals to expect, what to correct, and when to stop and ask the user.>
