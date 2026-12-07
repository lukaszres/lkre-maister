/**
 * `dispatch-model`: a read-only compatibility report for older callers.
 *
 * OpenCode takes no model or effort on a `subagent` call. Each Maister agent's
 * own Markdown frontmatter is authoritative, so this verb reads that one field
 * and prints it beside the native agent ID. It never reads `.maister/config.yml`,
 * a `subagents:` block, a planner tier or a model budget, and it never changes
 * what a call may run on. `--state`, `--node`, `--tier` and `--host` are accepted
 * only so an older invocation remains well-formed; they do not alter the answer.
 *
 * The text, one line per agent, in the order asked:
 *
 *     <agent>: model <model|omit>, effort omit — source: <agent definition|session default>
 *
 * A closing `note:` tells the caller not to pass either field. With `--state`
 * the file must still be a frozen run, and `--node` must name one of its nodes;
 * the three existing refusal codes are preserved for that validation.
 *
 * Reads only. Zero dependencies, `node:` builtins only, Node >= 20.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse, isPlainObject } from './state-read.mjs';

const AGENTS = fileURLToPath(new URL('../../../../agents/lre-maister/', import.meta.url));
const BUILT_INS = new Map([
  ['explore', 'explore'],
  ['Explore', 'explore'],
  ['general', 'general'],
  ['general-purpose', 'general'],
  ['plan', 'plan'],
  ['Plan', 'plan'],
]);

/**
 * Resolve each of `agents` from its own definition. Returns `{ok, text, errors,
 * warnings}`; `text` ends with a newline.
 */
export function dispatchModel({ state = null, agents, node = null, tier = null, host = null }) {
  if (state !== null) {
    let doc;
    try {
      doc = parse(fs.readFileSync(state, 'utf8'));
    } catch (err) {
      return refuse('dispatch-model-state-unreadable',
        `${state} cannot be read as a state document (${err.message}). Point --state at the run's orchestrator-state.yml; nothing was read further.`);
    }
    if (!isPlainObject(doc) || !isPlainObject(doc.workflow)) {
      return refuse('dispatch-model-not-a-run',
        `${state} carries no workflow block, so the engine never froze it. Run the verb on a frozen run's state, or without --state outside a run.`);
    }
    const nodes = isPlainObject(doc.workflow.nodes) ? doc.workflow.nodes : {};
    if (node !== null && !Object.hasOwn(nodes, node)) {
      return refuse('dispatch-model-unknown-node',
        `${node} is not a node of this run. Name the node that dispatches, exactly as workflow.nodes spells it; no state write fixes this.`);
    }
  }

  const lines = [];
  for (const asked of agents) {
    if (BUILT_INS.has(asked)) {
      lines.push(`${BUILT_INS.get(asked)}: model omit, effort omit — source: built-in agent, session default`);
      continue;
    }
    const bare = asked.startsWith('lre-maister/')
      ? asked.slice('lre-maister/'.length)
      : asked.startsWith('maister:')
        ? asked.slice('maister:'.length)
        : asked;
    const id = `lre-maister/${bare}`;
    const file = path.join(AGENTS, `${bare}.md`);
    let model = null;
    try {
      model = fs.readFileSync(file, 'utf8').match(/^model:\s*(\S+)\s*$/m)?.[1] ?? null;
    } catch {
      // An unknown or custom agent inherits the session model; say so below.
    }
    lines.push(`${id}: model ${model ?? 'omit'}, effort omit — source: ${model ? `${file} (agent definition)` : 'session default'}`);
  }

  const notes = ['note: model is fixed by the agent definition; do not pass a model or effort on a subagent call'];
  if (state !== null || node !== null) notes.push('note: --state and --node do not change an agent definition');
  if (tier !== null) notes.push(`note: --tier=${tier} is ignored: this edition has no planner model tiers`);
  if (host !== null && host !== 'opencode') notes.push(`note: --host=${host} is ignored: the shipped host is opencode`);
  const text = [...lines, '', ...notes].map(line => `${line}\n`).join('');
  return { ok: true, text, errors: [], warnings: [] };
}

function refuse(code, message) {
  return { ok: false, text: '', errors: [{ code, message: `${code}: ${message}` }], warnings: [] };
}
