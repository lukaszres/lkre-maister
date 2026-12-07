/**
 * OpenCode's only run driver: `terminal`.
 *
 * Every gate and every in-node question is asked in the current session with the
 * native `question` tool. There is no external driver, dispatch, question-set suspension
 * or external coordinator. These small functions keep the engine's established
 * call sites explicit and make the legacy driven branches unreachable without
 * duplicating the policy in each module.
 *
 * Pure: no imports, no I/O.
 */

/** Retained only so old state documents can be read; never advertised by a run. */
export const QUESTION_SETS = 'question-sets';

/** This edition advertises no driver features. */
export function driverFeatures() {
  return [];
}

/** No run is dispatched to another repository or an external driver. */
export function isDispatchedRun() {
  return false;
}

/** Questions never suspend as a driver question set; they are asked in session. */
export function questionSets() {
  return false;
}

/** A person at the terminal can always be asked through `question`. */
export function canAsk() {
  return true;
}

/** Every run in this edition is terminal-driven. */
export function isTerminalDriver() {
  return true;
}
