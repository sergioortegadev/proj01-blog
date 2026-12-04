# ENGINEERING AUDIT - refining-artifact-consistency - 2026-05-18

## Summary

Built a reusable governance skill for Stepwise interactive artifact refinement.
The skill captures AI Pods framework patterns that matter during refinement:
source fidelity, zero invention, downstream contract preservation, surgical
edits, read-only canonical evidence, explicit unresolved items, and concise
rationale.

## Source Evidence

- Existing AI Pods skills use agent-native contracts, source fidelity gates, and
  structured output discipline.
- Representative skills reviewed: `researching-prd`, `planning-epics`,
  `implementing-user-stories`, `researching-code-design`, `planning-code-tasks`,
  `implementing-code`, `reviewing-code`, `human-quality-gate`, and
  `refining-iteratively`.
- Stepwise refinement sessions already provide sandbox targets and read-only
  context paths; this skill is designed to govern that existing runtime model.

## Architecture Decisions

| Decision | Outcome | Rationale |
|----------|---------|-----------|
| Skill name | `refining-artifact-consistency` | Describes artifact-focused refinement governance without tying it to one SDLC phase. |
| Runtime mode | Embedded Stepwise refinement first | Stepwise owns session lifecycle, diffing, approval, and apply-back. |
| Output pattern | No generated artifact by default | Refinement edits are applied directly to sandbox target artifacts. |
| Reference files | 3 files | Separates source/scope rules, edit protocol, and quick-action behavior. |
| Progress tracking | Explicit embedded-mode exception | The Stepwise runtime tracks refinement sessions; requiring `_progress.json` during a refinement turn would create unwanted sandbox noise. |

## Pattern Compliance

| Pattern | Status | Notes |
|---------|--------|-------|
| Source fidelity | present | Requires target and relevant read-only source loading before factual changes. |
| Zero invention | present | Missing evidence remains pending/open instead of fabricated. |
| Surgical repair | present | Smallest coherent edit is required. |
| Carry-forward contract | adapted | Stable artifact contracts, IDs, schema, and traceability serve as the carry-forward contract. |
| Write scope control | present | Canonical project files are read-only; sandbox targets are writable. |
| Status protocol | present | Unsupported items remain pending, assumptions, or open questions. |
| Progress tracker | intentionally omitted in embedded mode | Lifecycle belongs to Stepwise refinement state and transcript. |

## Files Written

- `SKILL.md`
- `references/source-and-scope.md`
- `references/edit-protocol.md`
- `references/quick-action-guidance.md`
- `evals/evals.json`
- `ENGINEERING-AUDIT-REFINING-ARTIFACT-CONSISTENCY-20260518.md`

## Open Questions

- None.

## Revision — 2026-08-25 (v1.2.0 → v1.3.0)

**Trigger:** Reported bug (see the Slack thread and triage notes referenced
in the originating change request for this fix): resolving an open question
in `summary.md` during a
Stepwise refine turn left `proposal.md`, `plan.md`, and `task.md` referencing
the same now-resolved question, because the skill had no mandate to look
beyond the single writable target it was handed. Confirmed interim
workaround was a full restore-mode regeneration, which the report flagged as
correct but blunt relative to the size of the actual delta.

**Change:** Added Core Contract #6 and a `references/cross-artifact-propagation.md`
reference file. A `pending-resolution` edit now (a) checks other artifacts in
the same change unit for the same open-question marker, (b) propagates the
same surgical resolution to any sibling that is already a writable sandbox
target, and (c) if a sibling is not writable, asks once at Step 1 whether the
sandbox should be widened, or otherwise names the sibling explicitly in the
Step 6 response so the drift is visible before human approval. The skill does
not edit non-target files itself — writable scope is still Stepwise's
decision, not this skill's — so this closes the "silently stale" failure mode
without introducing a "silently overreaches its sandbox" one. Restore-mode
regeneration remains documented (via this skill's existing scope) as the
fallback for a change unit that has drifted too far for per-file propagation
to be efficient.

**Files touched:** `SKILL.md` (Core Contract, Steps 1/3/4/5/6, Reference
Files table, Anti-Patterns table, Completion Criteria), new
`references/cross-artifact-propagation.md`, `evals/evals.json` (added cases
4–5 covering the writable-sibling-propagation and non-writable-sibling-flag
paths).

**Open questions carried from the report (not resolved by this revision):**
Confirming the exact client repo/capability run and pulling its
before/after diffs would help validate the marker-matching heuristic against
a real drift case; that is observational follow-up, not something this
skill-instruction change can settle on its own.

```
repair_delta:
  directives_applied:
    - "Add Core Contract #6 (resolve pendings across the change unit)"
    - "Add references/cross-artifact-propagation.md"
    - "Add evals 4-5 (propagate-to-writable-sibling, flag-non-writable-sibling-drift)"
  items_changed: 3   # SKILL.md sections, new reference file, evals.json
  items_preserved: "Core Contracts 1-5, Steps 1-3 prior wording, evals 1-3"
  fixed: "Silent stale-sibling drift on pending-resolution edits (see Trigger above)"
  still_failing: "N/A"
  regressions: "None observed — see PR eval run comparing v1.2.0 vs v1.3.0 on the resolve-supported-pending case"
```

**REPAIR mode — intentionally omitted.** This skill has no `failure_feedback`
parameter or `REPAIR_DIRECTIVES` parse, unlike SDLC pipeline skills that
generate a standalone artifact and get re-invoked with corrective feedback
against it. That pattern doesn't fit here: Stepwise, not this skill, owns
the refinement session's lifecycle, and a human correction arrives as a new
sandbox turn with its own `human_request`, not as a directive this skill
parses itself. This mirrors the same reasoning already recorded above for
omitting `_progress.json` in embedded mode (Architecture Decisions,
"Progress tracking" row) — the two are the same exception for the same
underlying reason, just at different points in the workflow. If this skill
ever grows a standalone batch-refinement mode that operates outside a live
Stepwise session, revisit whether that mode needs its own REPAIR loop.

**Version propagation:** bumped `refining-artifact-consistency`'s version
to 1.3.0 in `skills_index.json` and `CATALOG.md` to match `SKILL.md`'s
frontmatter (both registries had drifted from earlier revisions and were not
specific to this change).
