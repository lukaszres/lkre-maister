# Gates

The workflow engine's rules for asking a gate. `gate-brief` names *Before every gate — the gate
brief*, and `gate-revise` names *Revising at a gate*.

A gate node is a question with a closed set of options, at least one of which continues the
run. A gate with several continues tells them apart by the gate values each one sets, which a
later guard reads, and may offer no stop when one of them is the way to the end (grammar § 6). Every gate in this edition is asked in the current session with OpenCode's native `question` tool and answered in the same turn. `orchestrator.driver.kind` is absent or `terminal`; there is no external driver or suspended request mode.

A continue option may declare `grants`A continue option may declare `grants` — what answering it authorises beyond the run, such as
pushing the branch and opening the pull request (grammar § 6). Every picker label and the
checkpoint's `grants` show it, and the node after the gate acts on it without asking again; the
engine itself grants nothing and pushes nothing.

A continue option may declare `sets` — the gate values its answer records, such as whether an
optional audit runs next (grammar § 6). This is how a gate decides an optional step in the same
question that approves the work before it, so the step itself asks nothing. The writer records
the chosen option's values on the gate from its recorded answer, on every write once the gate is
completed — the re-validation write that re-publishes a driven answer included — and a guard downstream
reads them like any node's. A gate's values are the writer's alone: never send `values` for a gate.

**Who answered, and how much a person had to see, is recorded with the answer — by the writer.
Send the answer only**: never compose provenance stamps, triage, settlement or approval items.
- **Provenance.** An answer may carry `actor`, `on_behalf_of`, `policy`, `evidence` and
  `override_of`; the writer copies each one supplied onto the answer's decision item, and a
  driven answer's from the request file's answer block. An answer given at the terminal gains
  `actor: {kind: person, id: <answered_by>}`. The five keys are record-only: `prior-context`
  never prints them.
- **The actor's role.** `actor` is `{kind, id}`. A terminal answer records `{kind: person, id: <answered_by>}`; the writer keeps that role and never invents a coordinator or an autopilot answer. A skipped, cancelled or failed question has no person's answer and is asked again rather than recorded as a choice.
- **On whose behalf.**- **On whose behalf.** A hub may relay a person's answer to this machine. The answer then
  carries `on_behalf_of`: the name of the person the relaying side says gave it.
  - `by` stays `operator`, and `answered_by` stays the machine's operator, who still writes the
    answer.
  - The name is recorded exactly as sent and is never verified.
  - It must be one line of text.
  - It is accepted only on a person's answer. A decision recorded `by: run`, `audit` or
    `default` that carries it is refused with `state-on-behalf-of-not-operator`.
  - The dashboard shows such an answer as "<on_behalf_of> (via <answered_by>)".
  - An answer without `on_behalf_of` is recorded as it always was.
- **Triage**, under a policy that classifies the gate (`references/writing-state.md` § *What
  the freeze write adds*) and whose hash is the run's recorded `policy_hash`: the writer adds
  `triage` to the answer item, and right after it one settlement item per value the chosen
  continue `sets`; the gate's answer is still its last decision with an `option`.
- **Approvals.** A continue at a gate — or at `held-approval` — while choices are held for
  approval (`references/in-node-questions.md` § *When the policy classes a question*) approves
  every one of them: the writer records one approval item per held choice. A held question with
  no choice taken (`no_choice: true`) is never approved by a continue: it stays held until a
  revise of its step supplies the choice in its note. A revise or a stop approves nothing.
  Approvals are history: no later write and no revise removes them.

## Before every gate — the gate brief

What a gate asks is built by the engine, never written by hand. The engine reads it from the summaries the closing nodes wrote, so what those summaries say is what the user decides on.

- **Every node a gate needs writes a non-empty `summary`** in its closing `node_summaries`
  entry, in the same patch that marks it `completed`. The fields beside it — `headline`,
  `decisions` and their `by`, `fixes_applied`, `risks` and their tags — mean what the summary
  contract says (`references/node-summaries.md`), and
  every one is written for the user, by engine § *Speaking to the user*. What the gate adds:
  - **`headline`**, at most 220 characters, opens the checkpoint as *Done*; without it, *Done*
    is the summary's first sentence.
  - **`stories`**, a list of one-line strings, is what the node drafted for the person to
    confirm by going on. Every surface lists them under "Stories to confirm", ahead of the
    risks, whichever closed node wrote them. A node with none leaves it out.
  - **Nothing earlier is restated.** Before writing `decisions` and `risks`, read what
    `prior-context` prints and leave out each decision or risk an earlier node already holds,
    including an artifact's own Key Decisions that carry an earlier choice forward. A node that
    builds on an earlier answer says so in `summary`; a node that settles an earlier risk
    retags it `resolved` on the node that raised it.
  - **Only `open` and `stop` risks become a revise's suggested notes**, so give each its
    `change`: `{risk: "list(null) now throws", tag: open, change: "keep list(null) returning
    every note"}`.
  - **`artifacts`** name each `path` and `html` relative to the task directory, the way the
    dashboard beside them links it: `outputs/research-report.md`. The `writes:` line prints a declared
    path repository-relative, for the delegate; drop the task path before listing it. Each may
    carry a `role`: `primary`, `review`, `evidence` or `log`. Evidence and
    logs are never offered for review. A node may add `metrics`, a list of
    `{label, value, unit?, of?}`.
  - **`recommends`** — the option this node recommends at the gate that closes it, and why:
    `{option: <option id>, reason: "<one line>"}`. On a gate with several continues it names
    the continue to take. It names the gate's **revise** when the node finds its own work short
    of what was agreed — a point dropped, an agreed exclusion unstated — so the gate never
    recommends going on past the gap; the reason names what is missing, and each missing point
    is an `open` risk with its `change`, which the revise offers as a suggested note. It keeps
    every stated criterion, as an in-node recommendation does (`references/in-node-questions.md`
    § *In-node questions*). `{option: null, reason}` recommends **no** option: work the node
    could not confirm — a done-when line of the task nothing showed met — is the person's to
    judge, and the reason says what. Without it the continue that turns the most steps on is
    recommended; a `stop` risk still recommends stopping on a gate that offers a stop, and a
    gate whose revises are spent falls back to the continue. **A stretch whose verification did
    not run the test suite recommends no continue either**, whatever the summary names: when it
    holds a node that ran the verification loop and `verification_context.suite_run` is
    `not_run`, or is not recorded for that node's current attempt, the brief marks no option, and
    each continue's consequence says why. The checkpoint then carries `recommended: {option:
    null, reason}`, the driven line reads `Recommended: none`, and no picker marks an option.
  - **What a verification loop hands its gate**: an issue still needing a decision is an `open`
    risk with the fix as its `change`; an item left for later a `followup` risk; an accepted one a
    `tradeoff` risk; a spent budget with a critical issue still open a `stop` risk, which makes
    Stop the gate's recommended answer. Each done-when line of the task — its acceptance criteria
    or "done when" lines — that the verification could not confirm with evidence (a passing test,
    a review's finding that it is built) is an `open` risk naming the line ("Not confirmed: <the
    line>"), and the node's `recommends` is `{option: null, reason}` naming how many.

  Items written as strings are still read (`open:`, `tradeoff:`, `followup:`, `left for later:`,
  `recommend stop:` prefixes; untagged reads as `open`); write new items typed. The writer
  refuses an unknown `by`, tag or role, a fix naming neither its finding nor its change, or a
  `recommends` that is not a continue or a revise of a gate waiting on this node, or null, or lacks a one-line reason,
  with `state-summary-item-invalid`. The engine's `feeds a checkpoint` convention names what
  belongs in each field, and the node's *Summary* part adds what is its own.
- **Every answer the user gives inside a node is recorded** on that node's summary, one
  decision per answered question:
  `{decision, by: operator, question_id, question, answer, recommended, as_recommended}`.
  `recommended` is the text of the recommended answer, and `as_recommended` says whether the
  user took it. `question_id` names the question, never its page or tab group. Never write
  `answered_by` or `via`: the writer stamps both, and fills an absent `as_recommended` from
  whether `answer` and `recommended` read the same, ignoring case and a trailing
  "(Recommended)" on either. A driver's answers are folded into the same
  shape by the writer; a question nobody could ask is recorded `by: default`
  (`references/in-node-questions.md` § *When nobody can be asked*). Choosing More details, or
  typing "details", is never recorded.
- **Run `gate-brief --state=<state> --node=<gate>` in its own call** — `gate-request
  --node=<gate>` in its place when a driver suspends on it, and when the gate is asked in session
with `--ask`
— and only after the closing write (the patch carrying the node's summary and its `completed` status)
  has returned successfully. Never issue the two in parallel: a brief that reads the state
  before the write lands is refused for a summary that is about to exist. Its output is what the
  user is asked. Never write a gate question by hand.
A due gate asked in session needs no call of its own: the brief the closing write's `--next`
  or `node-brief` prints already ends with its question, below `question:`, `ask again:` and
  `details:` lines (*Terminal mode*). Only a gate not yet due, a driven gate, a gate under
  drift or a question that could not be built keeps an `ask it:` line, whose call is run as
  printed.
- **`gate-brief-no-summary` or `gate-brief-value-missing`**: send the patch the message names
  through `write-state`, then run the verb again. The value-missing patch carries the node's
  whole `values` map, because a node's values are replaced whole on patch. A missing gate value
  names no patch: record that gate's answer again — the gate `completed`, the chosen option
  under its `decisions` — and the writer records the values the option sets.
- **`gate-guard-false`**: the gate's guard reads false and nothing asks it anyway — neither the
  skip-guard rule (`references/grammar.md` § 7) nor a held choice, which asks only a gate whose
  guard reads a step's value. Nothing is written; `gate-request` refuses the same gate and keeps
  the request file. Send the patch the message names through `write-state` — the gate, and each
  pending node of its stretch whose guard reads false, recorded `skipped` — and go on with the
  ready set. Never ask the gate in session instead.
- **`delivery-scope-invalid`**: a delivery scope this gate would approve breaks its shape — the
  file was rewritten after its step closed, or the step closed before the closing write checked
  it. The closing write's exemptions hold here too: a sanctioned absence, a `workflow:` step. One
  line per problem names the key and what to write instead. Nothing is written and nothing is asked. Rewrite the file as the lines say, then run the verb again; never ask the gate meanwhile.
- **`gate-brief-unknown-node` or `gate-brief-not-a-gate`**: the `--node` argument is wrong;
  correct it. Nothing is written. A question a node asks inside itself is not a gate: it is
  briefed from its question set (`references/in-node-questions.md` § *In-node questions*).
- **`gate-brief-reask-not-revise`**: `--reask` names an option that is not one of the gate's
  revise options it still offers; the message lists them. Nothing is written. Correct it to the
  revise option the answer named; when that option is gone because the gate reached its ceiling
  of ten, ask the gate again without `--reask`, with its continue and stop options.
- **`gate-brief-note-not-revise`**: `--ask --note` names an option that is not one of the gate's
  revise options; the message lists them. Nothing is written. Correct it to the revise option the
  answer named.
- **`gate-brief-questions-unsupported`**: the driven request form was requested for a question set. Nothing is written. Ask the set in session with `gate-brief --ask` and the native `question` tool instead.
- **`gate-brief-rounds-spent`**: the node has had three question sets answered in this attempt —
  its first request and two follow-up rounds (`references/in-node-questions.md` § *When a
  question suspends*). Nothing is written and nothing is asked. Do not suspend: take the default
  each question's *Without question sets* line names, record it `by: default`, and carry on.
- **`gate-brief-not-askable`**: the question set names a gate, which is asked from its own
  brief, or a node that is not `running`, which has nothing to ask. Nothing is written. Name the
  node that is asking, or brief the gate without `--patch-file`. For `--node=held-approval` it
  means another node is still owed — the message names it — or a question set was sent with it:
  finish the owed nodes first and ask the closing checkpoint from the closing node, before its
  close-out, without `--patch-file`. For a gate while a held question has no choice yet, it means
  the gate offers no revise that re-runs any such question's step: answer the checkpoint the message
  names first — another reached gate whose revise does, else `--node=held-approval` — and revise
  the step there with the choice in your note.
- **`gate-brief-questions-invalid`**: the set itself is wrong — empty, an id missing or used
  twice, a question with fewer than two options, an option without a label, an option with the
  id `other` (reserved for an answer in the operator's own words), two recommended in a single choice, a `default` naming no option, or a key the set does not have. The message
  names the question and the field. Nothing is written. Correct the question set in the patch
  file and run the verb again. It also refuses a set lacking an id the classing write left to
  ask: send the same set the writer classed.
- **`gate-brief-nothing-to-ask`**: the writer settled every question in the set (`references/in-node-questions.md` § *When the policy
  classes a question*). Nothing was written and nothing is asked. Carry on with the node: the
  settled answers are on its summary.
- **`gate-brief-nothing-held`**: `--node=held-approval`, and nothing is held for approval. Nothing
  was written. Write the closing patch and run
  `run-complete`.
- **`gate-brief-no-graph`**: nothing says what the gate closes and no node before it carries a
  summary. Either its needs name no step — a checkpoint asked before any step it closes — or the
  definition cannot be read and the freeze recorded no needs; the message names which. No write
  fixes the brief. Ask the gate with its `ask:` alone and its own
  options — in session the question is the `ask:` word for word; driven, the request's `question` is
  the `ask:` and it carries no `context` — and say nothing about the refusal: its code, its message
  and the missing summary never appear in anything the person reads. The run keeps it instead:
  before asking, and driven before `gate-request`, send the patch the message names through
  `write-state` — one `followup` risk on the gate's own summary, in the operator's words. This is
  the one gate a driven session composes its request for, from those two fields alone.
- **A `gate-brief-graph-drift` warning** means the definition changed since the freeze. Relay
  the warning as it is. The brief still renders, *Next* says the next node is unknown, and the
  gate is still asked. A `gate-brief-needs-unknown` warning beside it says the summary is the
  nearest recorded one, because what the gate closes is unknown; relay it too. The run keeps
  the graph it froze; the ways on are in `writing-state.md` § *When a write is refused*,
  *A changed definition never re-freezes an open run*.

**The checkpoint covers the whole stretch the gate closes**: every node the gate needs and every
other node back to the previous gate that recorded a summary, an overlay's included, their
decisions and risks pooled and tagged with the node that recorded them. A `stop` risk from any
of them makes the stop option the recommended one. One exception: when a node the gate needs
asked the decision areas of a node behind it, that node's `open` risks are left out. They were
written before any answer, and the asking node's own risks, written after the answers, say what
is still open. A summary further back never stands in for
the closing node's own, and neither does a skipped node: without one, the brief is refused
`gate-brief-no-summary` — unless a held choice is why the gate is asked (`references/in-node-questions.md` § *When the policy classes a question*), when
its *Done* reads `Skipped.` and the held choices lead.

**What the checkpoint shows is the verb's to compose.** The one-line ask (`<what finished> Ready
to go on?`, about the work approved, never where the run goes), the glance each continue
previews — *Done*, *Found* (the closed step's `summary`, left out when *Done* was drawn from
it), *Next*, *Review*, stories to confirm, open risks, fixes, decisions and the user's own choices, every item whole
and those that do not fit counted toward More details —
the revise and stop previews, More details, and the held choices, which lead every surface
whenever one waits, are all selected, ordered and trimmed by `gate-brief`. Relay them as they
stand; never re-select, re-order or re-word them.

## The `gate-brief` forms

`gate-brief --state=<state> --node=<gate>` takes at most one form flag; with `--node` naming a
running node and `--patch-file`, it briefs that node's question set instead.

Every form reads the run and writes no state: its one write is the run's `display/next.json`,
the panel an editor extension draws above the question. With no form, the brief as text, within
1,600 characters — the trailing `rules:` line the verb adds sits outside that budget.

`--checkpoint` prints the **checkpoint**, the one structured object every other form projects
from, as JSON: `{version, kind, node, header, ask, headline, progress, next, subject?, review,
closed, fixes, held?, decisions, risks, recommended, evidence?, options, grants, approves, run,
truncated}` — `subject` present only when the gate approves a known output, `held` only when a
choice waits for approval, `closed` the steps the gate closes (`{node, title, headline,
summary}`, with `skipped: true` on one a guard skipped, which never titles the panel),
`decisions` grouped by who settled them,
`risks` by tag, and each option carrying its `consequence` (a continue that sets gate values
also its `sets` and `next`, a revise its `reruns`, `revision` and `suggestions`, a stop its
`keeps` and `not_run`).

`subject` is `{path, kind}`: the one output the gate asks to approve, read off the declared
output keys of the nodes it closes, never off a file name. The kinds are a closed list, in
precedence order — `delivery-scope` (key `delivery_scope`), `brief` (`brief`),
`specification` (`spec`), `plan` (`plan`), `mockups` (`mockups`) — and the first a closing
node declares with a literal path on disk is the subject. `path` is run-relative, in the form
`review` uses, a folder ending in `/`. A reader leads with it, and meets an unknown kind with a
link to the path. Absent, no subject is named. The request carries it inside
`context.checkpoint` only.

`--json` returns the in-session picker projected from it: `{ok, picker, question, header,
options[{id, label, description, recommended, preview}], details, more_details, errors,
warnings}`. The recommended option comes first, its label already marked `(Recommended)`. The
`rich` and `plain` profiles are internal picker renderings; `form`, beside `picker`, is the
OpenCode `question` call `{questions: [{question, header, options, multiple}]}`. Each option is
`{label, description}`. A revise option adds its note data and `note_question`. More details is
never an answer: it is a request for the full brief, and `more_details` is that text.

`--ask` prints only the OpenCode `question` arguments, as JSON and with no other stdout. Pass the
whole object unchanged to `question`: no `message`, `requestedSchema`, `preview`, `annotations`
or `multiSelect`. With `--note=<revise option>` it prints the note question in the same shape;
with `--details` it prints the full brief as plain text and records no call. With `--patch-file`
and a running node it projects every question of the set and deletes the patch file only after
success. No driver is needed: the set is asked in session.

`--request` and `--oneline` are retained for compatibility with older request files. A terminal
run does not use them to ask a gate: it uses `--ask`.

With a question set, `--checkpoint` prints a `kind: question` checkpoint and `--request` a
`kind: question` request whose question and options repeat the first question's, with every
question under `questions` and any checked `evidence` and `cites`; the patch file is read and kept.

`--node=held-approval` briefs the run's closing checkpoint, in every form
(`references/in-node-questions.md` § *When the policy classes a question*). When the asking node recorded `asking` (`references/in-node-questions.md` § *When the
policy classes a question*), a question set's `--checkpoint` and `--request` carry only those
questions.

## Terminal mode — asked and answered in one turn

1. **Build the call with the engine, never by hand.** For a gate run `gate-brief --ask`; for a running node's question set run it with `--patch-file`. The output is exactly OpenCode's argument object `{questions: [...]}`. A due gate's `node-brief` names the `question:`, `ask again:` and `details:` calls to use. Do not substitute the rich picker, compose options, add previews, or turn labels into bare ids.
2. **Call `question` with that object unchanged.** Write at most one lead-in line first. Each option keeps its label and description; the recommended label already says `(Recommended)`. OpenCode adds a free-text "Type your own answer" choice when free text is needed. Self-check: the object has only `questions`, each item has `question`, `header`, `options` and `multiple`, and no `message`, `requestedSchema`, `preview`, `annotations` or `multiSelect` was added.
3. **More details is a read, then the same question again.** Print the `details:` output as given, then run `ask again:` and pass its output unchanged. Do not record a details request as an answer.
4. **Record the chosen option id**, as one item of the gate's `decisions`, `{option: <the chosen id>}`, and mark the node `completed`, in one write. The writer adds the label, `by: operator`, the person's name and `via: terminal`, plus any gate values the chosen continue sets. A revise is recorded by `gate-revise` after its note is asked. An id the gate does not offer is refused with `state-gate-option-unknown`.
5. **Write no pending request.** There is no request file and no `GATE-PENDING` line; `gate_pending` is only the literal `null`, since nothing is awaited across turns. An old pending gate in another run is still reported for the operator to resolve, never answered or deleted on their behalf.

## A gate the project's config continues

A project lists gates under `workflows.<name>.auto_continue` in `.maister/config.yml`; the
freeze keeps only gates with one plain continue that sets nothing and grants nothing, and
records them in `orchestrator.options.workflow_config`. At such a gate, once it is due,
`node-brief` records that continue itself, `by: config` with the line as the gate's headline,
and prints `decided:`, a `say:` line and the next node in place of `ask it:`. Show the `say:`
line and brief the next node; write nothing for the gate. It does so under every driver, and
no gate request is written.

The gate is asked as usual, a `say:` line naming why above its question (`ask it:` where the question is not printed), when its brief
recommends a revise or a stop, a step it closes recorded a stop risk, or a choice is held for
approval: config never stands for a person. A gate its guard skips keeps the usual skip.
Only the engine records `by: config`; the writer refuses it anywhere else
(`state-config-decision-invalid`).
Once the gate is continued, `gate-brief` and `gate-request` refuse it in every form,
`gate-brief-already-answered`, with the line and the node due next — as they refuse any gate
already answered — and the writer refuses a decision or a status change over the config's
(`state-gate-config-continued`): show the line and go on.

## Legacy request files — compatibility only

Older runs may contain `gates/<node>.request.yml`, a gate index and an `orchestrator.gate_pending` marker. Those are historical state, not a way to run this edition. They are read only to explain or resume an older directory; no new terminal gate writes or suspends on them. Do not re-run an old answer mechanically: read the frozen state, present the question with `question`, and let the person decide before any new write lands.

The legacy `gate-request` verb and its refusal vocabulary remain in the CLI for inspecting and validating those files. They are not part of a terminal gate's path and must not replace `question`.

## Choosing a stop option

A stop option ends the run, and ends it completely:

- `task.status` becomes `stopped`;
- **every unexecuted node is recorded `stopped`**, the final node included;
- no further node executes, and no completion or summary node gets a courtesy run.

A stopped run is a legitimate outcome, not a failure. Do not print `RUN-FAILED` for one, and
never re-ask a gate the operator has already answered — a gate a revise reset is the one gate
asked again, because the operator asked for exactly that, and a driven revise that came without
its note is asked again for it (*Revising at a gate*).

## The closing checkpoint `held-approval`

When no checkpoint follows a held choice, the run raises one of its own before it closes, under
the held rule (`references/in-node-questions.md` § *When the policy classes a question*). `held-approval` is a reserved id, never a node of the
frozen graph, so no definition and no `graph_hash` changes. In a run that records
`classes_questions`, the closing node runs `gate-brief --node=held-approval` before its closing
patch (*Ending a run*):
- `gate-brief-nothing-held` — nothing waits: close the run as usual;
- otherwise it is asked like a gate, in session with `question` — the writer accepts its `status` writes for exactly this. The brief
  composes its options: continue ("Approve and finish"), one `revise-<node>` per node holding a
  choice, and stop — and while a held question has no choice yet, no continue, the revise of its
  step recommended;
- its answer is one `{option}` item under `node_summaries.held-approval`. A continue records the
  approvals, then the closing patch follows; the writer refuses it
  `state-held-approval-not-askable` while the checkpoint is not askable, or under a driver unless
  this round's pending request answered continue. A revise goes through `gate-revise`
  (*Revising at a gate*); a stop ends the run — the closing patch records the closing node and
  `task.status` `stopped` — with the held choices unapproved.

It is askable once nothing is owed but the running closing node; earlier it is refused
`gate-brief-not-askable`, naming what is still owed. **One exception, the no-choice rule:** while
a held question has no choice yet, a reached checkpoint is asked only when one of its revises
re-runs a step holding one, recommending the revise that re-runs the most of them; another
reached checkpoint refuses `gate-brief-not-askable`, naming the one to ask. When no reached
checkpoint has such a revise — a sub-run ready to start after the step counts as one with none,
and the writer refuses to start it (`state-subrun-held-open`) — `held-approval` is asked at that
point instead, and its revise, with the choice in the note, re-runs the step and everything
after it.

## Ending a run

**No close-out while a choice is held.** In a run that records `classes_questions`, the closing node runs `gate-brief --node=held-approval` before its closing patch and acts on the result:
- `gate-brief-nothing-held`: close as usual;
- a continue: record the approvals, then close as usual;
- a stop: close with the stop outcome;
- nobody can answer: publish the close-out graded `failed`, naming each held choice as awaiting approval, then write the closing patch recording `task.status: completed`, never `failed`, and run `run-complete`, which ends the run `RUN-FAILED: run-held-unapproved`. Only a completed run is judged for held choices; a failed one would hide them behind a failed-node marker.

A top-level run has no outbox or external result channel. Its report, state and dashboard are the close-out. A parent-linked sub-run closes through its parent's walk.

## Revising at a gate

A revise option sends the run back: the stretch from the option's `reruns` node to the gate runs again with the operator's note, and the gate is asked again once it has.

1. **Ask for the note immediately.** When the operator picks an option whose `note` is `true`, run `gate-brief --ask --note=<the revise option>` and pass its whole output to `question` unchanged. Read none of the stretch's artifacts, compose no suggestions and print nothing in between. The note question has the same native `{questions: [...]}` shape as the gate call.
2. **Fold the note.** Selected suggestions' notes are joined by `; `, followed by any free text entered through "Type your own answer". With nothing chosen and nothing typed there is no note: ask the gate again from its brief. A send-back with no person's answer is refused with `state-answer-needs-person`.
3. **Apply it in one call.** Write `{"note": "<the note>"}` to the patch file and run `gate-revise --state=<state> --node=<gate> --option=<id> --patch-file=<the patch file>`. That one call records the answer, the note, the reset and the dashboard. The `reruns` node is next, and its prompt carries the note through `prior-context`.
4. **Ask the reset gate again** from its brief with `--ask`. A node's question set re-run by the revise is asked again with `--patch-file`; earlier attempts' answers stay as history.
