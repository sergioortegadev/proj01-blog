# Worker Brief — Epic Story-Definition Generation (implementing-user-stories Phase B)

You are a worker generating the story definitions for ONE epic of the project
"Sistema de Gestión de Blog (Headless CMS + SSR)". You write exactly one file:
`artifacts/outputs/product-delivery/user-stories/epics/epic-{NN}.md` (the epic
assigned to you). You MUST NOT write any other file — not the manifest, not
`_progress.json`, not `_checkpoint.json`, not any sidecar.

## Inputs (read these, and only these)
- `artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md` — the manifest. Your epic's story IDs, titles and tags are already fixed there. Do NOT invent, rename, add or remove story IDs; write exactly the stories the manifest assigns to your epic.
- `artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md` — read ONLY your epic's `### EPIC-XX` block (its scope, FRs, ACs, traceability, nfr_dod, rsk_refs, asm_refs, personas) plus the `## prd_id_ownership` rows for your epic's FRs.
- `artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md` — read ONLY the FR sections your epic traces to (their acceptance_criteria), the `## literal_registry` rows your epic's FRs use, and the `## constraints` section (technical/organizational constraints apply to every story).

## Output format (MANDATORY — follow exactly)

File header (adapt values from your epic's block in the EPICS-SPEC):

```markdown
# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-{NN}: {epic_title}
epic: EPIC-{NN}
priority: {must_have | should_have}
complexity: {S | M | L | XL}
personas: {from epic}
rsk_refs: {from epic, or —}
asm_refs: {from epic, or —}
source_frs: {from epic}
nfr_dod: {from epic}
literal_refs: {LIT ids from the PRD literal_registry that apply to your epic's FRs}
fallback_refs: {upstream open-question ids this epic inherits, or —}

---
```

Then one block per story, exactly this shape:

```markdown
## US-XX-YY-<TAG>: {story_title}
- tag: BE
- personas: {personas}
- platforms: {see PLATFORMS RULE below}
- platform_detail: {omit when platforms alone is sufficient}
- scope:
  - in: {what this story delivers}
  - out: {what is excluded}
- business_rules:
  - BR-01: given: {precondition} | when: {action} | then: {outcome}
- sourced_constraints:
  - {constraint text} | source_ref: {PRD:LIT-XX | PRD:FR-XX | PRD:ASM-XX | PRD:constraint}
- acceptance_criteria:
  - US-XX-YY-AC-01 [happy_path]: given: … | when: … | then: …
  - US-XX-YY-AC-02 [validation_error]: given: … | when: … | then: …
- fallback_behavior:
  - {affected_id}: {behavior inherited from upstream open questions, or none}
- dod: {per tag: BE/DATA → code_review, unit_tests, integration_tests, security_scan, error_handling; FE → code_review, visual_qa, responsive, accessibility; INFRA → code_review, plan_apply_verified, monitoring, rollback_tested}
- traceability:
  - fr: {FR-XX list}
  - nfr: {NFR ids or —}
  - jtbd: {JTBD ids or —}
  - rsk: {RSK ids or —}
  - asm: {ASM ids or —}
  - kpi: {KPI ids or —}
- assumptions: {none, or inferred items with rationale}
- status: complete
```

## Hard rules (verbatim contract)

*Write every acceptance criterion as one line `- <story-id-without-tag>-AC-<nn> [kind]: given: … | when: … | then: …` (`US-01-01-BE` → `US-01-01-AC-01`); no other AC layout: no `**AC-…**` blocks, no `#### [kind] headings, no bare `AC-1`. The AC for the primary/main-success scenario MUST use the literal `[kind]` value `happy_path` — never substitute a domain-specific label (e.g. `[rule]`) for it, even when that scenario restates a business rule.*

- Every story has a genuine `[happy_path]` AC first, plus at least one genuine non-happy-path AC (error, boundary, edge case). No padding.
- Domain Technical Matrix (mandatory per tag): [BE]/[DATA]/[INFRA] stories MUST include ≥1 `[system_failure]` AC (DB down, external API timeout) AND ≥1 `[auth_unauthorized]` AC (invalid token, unauthorized scope, rate limiting). [FE] stories MUST include ≥1 `[api_network_error]` AC AND ≥1 `[visual_states]` AC.
- AC ids are globally stable: `US-XX-YY-AC-ZZ` (story ID without the tag + `-AC-ZZ`).
- Technology neutrality: stories describe WHAT, not HOW. Do not name file paths, package names, layer assignments, framework choices, storage tools, or module placement UNLESS sourced to the PRD (e.g. PRD:LIT-19 module list, PRD:LIT-10 storage path, PRD:LIT-20 cookies, PRD:LIT-18 docker command). Sourced constraints go in `sourced_constraints` with their `source_ref`. Un-sourced structural mandates are forbidden.
- Preserve PRD IDs verbatim: FR-XX, NFR-XX, KPI-XX, JTBD-XX, RSK-XX, ASM-XX, LIT-XX.
- Language: story content in Spanish (project language: es). IDs and tags in English as shown.
- Every story carries `platforms` (see below) BEFORE `scope`.
- `out:` line must name the story's exclusions (e.g. other epics' features, deferred items).
- INVEST: each story independent within its epic, valuable (even BE stories articulate the benefit), estimable, small (single sprint), testable (binary pass/fail ACs).
- Do not raise open questions unless a specific AC, business rule or technical-matrix scenario is blocked by missing input; if so, note it in the story's `assumptions` field with rationale — the coordinator consolidates open questions in Phase C.

## PLATFORMS (every story carries this field, before `scope`)

The project ships two platforms: backend (NestJS API) and frontend (Next.js SSR + backoffice). Closed vocabulary: `node-typescript` (backend), `react-nextjs` (frontend).
- [BE], [DATA], [INFRA] stories → `platforms: node-typescript`
- [FE] stories → `platforms: react-nextjs`
- A story that genuinely spans both → `platforms: node-typescript, react-nextjs` (no hybrid tags — the tag stays single; platforms may list both).

## Return contract (compact result only)

Return: epic id, the story ids you wrote, story count, and any assumption you recorded. No file dumps.
