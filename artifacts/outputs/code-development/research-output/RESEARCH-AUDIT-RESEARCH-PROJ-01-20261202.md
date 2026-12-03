# RESEARCH-AUDIT (Gap Report)

verdict: SCOPE_REFUSED
score: 101   (threshold: 30)
us_count: 33
bc_count: 0
adr_count: 0
open_q_hint: 0
epic_heavy: 0
arch_breadth_hint: 1
envelope_source: "default (no sub-goal decomposition audit found)"
hard_rule: US_COUNT (33) > max_user_stories_per_chunk (3) AND BC_COUNT (0) <= max_bounded_contexts_per_chunk (1) — hard rule NOT triggered (requires both); refusal is by SCORE only.

## Recommended decomposition
Run `researching-feature-impl` once per user story under this scope:
- EPIC-08: US-08-01-INFRA, US-08-02-BE, US-08-03-BE
- EPIC-01: US-01-01-BE, US-01-02-BE, US-01-03-BE, US-01-04-FE, US-01-05-BE, US-01-06-FE
- EPIC-07: US-07-01-BE
- EPIC-03: US-03-01-BE, US-03-02-BE, US-03-03-FE, US-03-04-FE
- EPIC-02: US-02-01-BE, US-02-02-FE
- EPIC-04: US-04-01-BE, US-04-02-FE, US-04-03-BE, US-04-04-BE
- EPIC-05: US-05-01-BE, US-05-02-BE, US-05-02-FE, US-05-03-BE, US-05-04-BE, US-05-04-FE
- EPIC-06: US-06-01-FE, US-06-02-FE, US-06-03-FE, US-06-04-FE, US-06-05-FE, US-06-06-FE
- EPIC-09: US-09-01-FE

## Why the gate triggered
Epic-level research at this complexity cannot reliably finish within the
agent's iteration budget. Prior calibration evidence confirms monolithic specs
at this scale hit the cap before completion.

## To proceed
Either:
(a) Split this scope into per-US `researching-feature-impl` runs, OR
(b) Reduce the scope to <= 3 user stories AND <= 1 bounded context, OR
(c) If you understand the risk, override by setting `scope_triage_override: true`
    in config.yaml AND raise the agent iteration cap to >= 250.
