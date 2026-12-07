/**
 * The host this copy of the component set ships for.
 *
 * This copy is the OpenCode edition: the engine reads the value where it
 * distinguishes hosts. Subagents nest and every gate is asked in-session;
 * no edition or external-driver branch applies.
 *
 * OpenCode's subagent nesting is capped by `experimental.subagent_depth` in
 * `opencode.jsonc`; it is set to 3, which is also the depth `state.mjs`
 * records through `hostDepth`.
 */
export const SHIPPED_HOST = 'opencode';
