# Cross-Artifact Propagation

A `pending-resolution` edit resolves a fact about the change, not about one
file. In an OpenSpec-style change unit (`summary.md`, `proposal.md`,
`plan.md`, `tasks.md`, or a project's local equivalents), the same open
question, TBD, or placeholder is often referenced from more than one of these
artifacts — a scope question in the summary can shape the proposal's approach
and the plan's task breakdown. Resolving it in only the artifact that
happened to be under review leaves the rest of the change unit stale.

This reference covers how to recognize that a resolution is shared, and what
to do about the sibling artifacts depending on whether they are writable.

## Recognizing a shared marker

Sibling artifacts share an open question when they reference the same:

- Open-question or pending ID (e.g. `OQ-3`, `PENDING-2`) in an
  `open_questions`, `pending`, or `assumptions` section.
- TBD or placeholder text tied to the same subject (a scope boundary, an
  approach decision, a dependency, a task breakdown driver).
- Cross-reference back to the artifact being resolved (a proposal section
  that says "pending summary clarification on X").

Match on the underlying question, not on exact wording — a plan's task
breakdown may phrase the same open point differently than the summary's
open-questions list.

## If the sibling is a writable sandbox target

Apply the equivalent surgical resolution there in the same turn:

- Use the same evidence that resolved the marker in the active artifact; do
  not re-derive or reinterpret it per file.
- Preserve that sibling's own IDs, structure, and section conventions — the
  edit protocol's structure-preservation rules apply per file, not just to
  the artifact that started the turn.
- Keep the edit to the smallest coherent block in each file. Propagating a
  resolution is still a surgical edit, not a license to touch unrelated
  content in the sibling.
- Report the sibling as a changed file in the Step 6 response, with the same
  rationale/evidence line used for the active artifact.

## If the sibling is not a writable sandbox target

The skill does not decide its own writable scope — Stepwise does, via
`sandbox_target_artifacts`. Do not edit a non-target file to force
consistency; that is the same violation as editing a canonical source.

Instead:

- At Step 1, if the change unit's siblings are visible in the read-only
  artifact tree and the request is clearly a `pending-resolution` edit, ask
  once whether the sandbox should be widened to include them before
  resolving. This keeps propagation surgical instead of retroactive.
- If the turn proceeds with only the original artifact writable (the human
  declines, or the ask already happened and this is a follow-up), resolve
  the active artifact and then name every sibling that still carries the
  marker in the Step 6 response — file path and the specific marker or
  section. This is a flag, not a fix: it makes drift visible to the human
  before approval instead of letting it surface later in implementation,
  review, or apply-back.
- Do not treat a flagged sibling as resolved. If a later turn hands over that
  sibling as a writable target, treat the still-open marker as unresolved
  evidence to check, the same as any other pending item.

## Fallback

If a change unit has drifted badly enough that per-file propagation would
touch most of the artifact set, say so in the response and point back to a
full regeneration (restore mode, if the runtime offers it) as the more
efficient path — but only as an explicit recommendation to the human, never
as a substitute for the surgical propagation or flagging above during a
normal refine turn.
