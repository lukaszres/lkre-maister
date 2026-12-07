/**
 * Browser tooling in OpenCode is not a shell command: the Playwright MCP server
 * and the built-in browser are exposed to a session as tools, and a Node script
 * cannot see either. `shellBrowser()` keeps the contract `turn.mjs` reads and
 * always answers null, so the look pass uses the browser tools the session
 * itself lists. `skills/lre-maister-orchestrator-framework/references/browser-tools.md`
 * is the guide to those tools.
 *
 * Zero dependencies, `node:` builtins only, Node >= 20. No stdio.
 */

/**
 * The shell browser tool, if this edition had one. It does not: OpenCode offers
 * browser tools through the session, never through a CLI a child process can
 * probe. Kept so `turn.mjs`'s `shell_browser` field stays stable.
 */
export function shellBrowser() {
  return Promise.resolve(null);
}
