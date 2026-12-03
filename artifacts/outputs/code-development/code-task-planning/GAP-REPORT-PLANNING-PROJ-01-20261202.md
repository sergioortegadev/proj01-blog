# GAP-REPORT — planning-code-tasks (proj-01)

date: 2026-12-02
session: proj-01
capability: code-development
step: planning-code-tasks
mode: BUILD
verdict: BLOCKED — required input (RESEARCH-SPEC) is a SCOPE_REFUSED stub

## Gap

`research_output_path` = `./artifacts/outputs/code-development/research-output`
contains `RESEARCH-SPEC-RESEARCH-PROJ-01-20261202.md`, whose verdict is:

```
verdict: SCOPE_REFUSED — this spec is a stub, not an authored research spec.
The full-SDLC research scope (33 user stories across 9 epics) exceeded the
scope-triage threshold (SCORE 101 > 30).
```

The sibling `RESEARCH-AUDIT-RESEARCH-PROJ-01-20261202.md` (Gap Report from
`researching-code-design`) confirms: score 101 > threshold 30, us_count 33,
recommended decomposition = per-US.

## Why planning cannot proceed

1. The skill's primary input is a valid RESEARCH-SPEC. A `SCOPE_REFUSED` stub
   contains no research content (no task/US analysis, no file targets, no
   sequencing, no testing strategy) — there is nothing to transform into a
   PLAN-SPEC.
2. Zero Invention Policy: a 33-story implementation blueprint synthesized
   directly from epics + architecture, bypassing the refused research phase,
   would be ungrounded invention at exactly the scale the research gate
   refused (score 101 vs threshold 30).
3. Skill validation gate (Step 2A, FULL_SDLC): research content is required to
   derive phases, complexity, and acceptance criteria. Validation fails →
   Gap Report → EXIT (per SKILL.md Step 2A).

## What IS present and healthy upstream (verified on disk)

- `artifacts/outputs/product-delivery/user-stories/` — STORIES-MANIFEST + 9 epic files (33 stories)
- `artifacts/outputs/product-delivery/architecture-compliance/` — COMPLIANCE-SPEC: PASSED, 33/33 approved, 0 blockers
- `artifacts/outputs/software-architecture/` — target-architecture (foundation + 8 service specs + units), ADRs, domain boundaries, DTR
- `backend/` — empty (greenfield; no source to plan against yet)

## To unblock (operator decision — from the research audit's own options)

- (a) Run `researching-feature-impl` once per user story (33 runs, per the
  audit's recommended decomposition), then re-run this planning step against
  the per-US research outputs; OR
- (b) Reduce the planning scope to ≤ 3 user stories AND ≤ 1 bounded context
  (e.g. EPIC-08's three stories: US-08-01-INFRA, US-08-02-BE, US-08-03-BE)
  and re-run research + planning for that slice; OR
- (c) Operator override: set `scope_triage_override: true` in config.yaml AND
  raise the research agent iteration cap to ≥ 250, then re-run research.

Recommended: (a) or (b). Option (c) carries the documented risk that
monolithic specs at this scale hit the iteration cap before completion.
