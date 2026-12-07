# Shared modules

Zero-dependency Node ESM, `node:` builtins only, Node ≥ 20. Skill scripts import these by relative
path; nothing here is duplicated inside a skill.

| Module | Purpose | Notes |
|---|---|---|
| `canonical.mjs` | JSON flow emitter and atomic file write | also provides `Refusal` |
| `host.mjs` | `SHIPPED_HOST` for this edition | set to `opencode` |
| `input-file.mjs` | Read one JSON input file, validate, delete on success | used for large payloads that must not go through the shell |
| `open-file.mjs` | Open a file in the user's default application | honours `MAISTER_NO_OPEN=1` |
| `outbox-files.mjs` | Pick up files handed between skills | imports `Refusal` from `canonical.mjs` |
| `run-dirs.mjs` | Locate a run directory and its parts | no host assumptions |
| `state-scan.mjs` | Read the frozen one-line state summary | read-only |
| `stdin.mjs` | Safe stdin read for exec-form scripts | zero dependencies |

`editions.mjs` is deliberately absent: this edition has no free/pro distinction and no second
install line.

Import from a skill module at `skills/lre-maister-<name>/scripts/lib/…` with four levels up:

```js
import { SHIPPED_HOST } from '../../../../lib/host.mjs';
```
