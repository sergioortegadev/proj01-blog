> **Execution Protocol section file — §11.7 Run notes.** Routing lives in [`execution-protocol.md`](../execution-protocol.md).

### 11.7 Run notes (`_run_notes`)

Applies only when `_run_notes` is a row of your prompt's `## Output parameters` table. Absent → never write it.

Required key of the same sidecar; an empty `entries` list is a good answer. Left out, the same session is asked for it once
more. It carries what later steps of this run cannot read anywhere else:

```json
{
  "_run_notes": {
    "summary": "up to 60 words: what this step made, changed or found, where, and the names later work will use",
    "entries": [
      { "kind": "environment", "scope": "run", "text": "Host has Node 20; the project needs 22.", "evidence": "node --version" }
    ]
  }
}
```

- **Rule: an entry holds only what is in no file you wrote.** If a file says it, the summary's path and names are
  enough. An empty `entries` list is a good answer. At most 6 entries of 50 words.
- **The summary says what later work will find, not that you finished.** Status, verdicts and counts are already in
  your files.
  - You made or changed something (code, a document, a design, tests, data, configuration): name its main parts,
    where each lives, and the names later work will use or change (in code its objects, functions, settings and
    tests; in a document its sections and ids; in a design its screens and components). "Feature X implemented in
    file Y" says nothing a later step can use.
  - You judged work someone else made (a review, a check, a test run): say what you found that later work must
    know, or that you found nothing to fix, and what you covered. Do not restate the verdict alone.
- `scope` follows who needs it, not who wrote it: `run` when every later capability needs it, `capability` when the
  next steps of this capability and its next laps do, `lap` when only the later steps of this same pass need it (in a
  loop, this lap; most handoffs to the step right after you are this), `step` when only a repair of this same step would use it. A
  criterion you deferred or could not prove, and a fact about the machine (a missing tool, a renderer, a service that is
  down), are `run`: the next lap meets them too. A deviation from this skill's own budgets or format (a word count over
  its advisory limit, a template section left empty) is `step`: it is for whoever tunes the skill, not for the next step.
- `kind`: `environment` and `convention` (both need `evidence`: a path, command or id), `problem`, `deviation`,
  `inconsistency`, `correction` (an instruction a person gave you that later steps must respect too, never a finding of an automatic
  gate), `why` (only when no file records
  it), `handoff`.
- `evidence` names what the fact is about: the file the fact comes from, or for how a tool behaves, the tool's own
  script or the command and its output. Never a file you made to work around it (a scratch or `tmp` file): that file
  does not change when the tool does, so the note is never seen to go out of date.
- Written from what you already know, in the same final sidecar write. No extra reading.
- Say what is true now. No predictions ("expect a warning") and no advice to later steps, except a `handoff`, which
  states the fact the next step must act on.
- Never the result of your own checking (verified, fixed, all resolve): a later reviewer judges that. Say something is
  missing only when you needed it and it failed.
- In a repair, the notes you left before stay: your prompt lists them by id. Add only what is new, and name in
  `_run_notes.retract` the ids that are no longer true. Read that list against the findings you just repaired: a note a
  finding refuted, or one your repair replaced with a different value, is retracted in this write. An old value left
  beside its correction reaches the next step as two equal facts.
- Never what a checker or gate requires (its rules, its formats, why it failed you): its own finding says that, and a
  note about it outlives the finding. A wrong one is repeated to every later step.
- Never a decision or an open question (§11.6), a secret, personal data, or a line of the notes you received.
