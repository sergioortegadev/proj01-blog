# Process Understanding standards (v0.2)

This context pack governs the Process Understanding playlist. It is an internal
working method, not a claim that APQC, Gartner, or SAP published the scoring
rules below. Copy it into each engagement's `context-pack/` before a run.

## Scope and evidence

- Use one approved `engagement-scope.json` across every capability. It names the
  client, process perimeter, countries, industry, reporting language, owner,
  review authority, and source document locations. Keep source documents in
  `artifacts/inputs/`; do not put client data in the registry.
- Each material claim records a source ID, file or URL, page/section when
  available, date, and status: `DOCUMENTED`, `DECLARED`, `INFERRED`,
  `CONTESTED`, or `UNKNOWN`. Never turn a missing or contested fact into a
  confident finding. External frameworks are comparison references, not proof
  of a client's actual practice.
- List missing inputs and blocked claims in `open-questions.md`. A partial
  diagnostic is acceptable when its limitations are visible and approved.
- All draft and final artifacts use the same process IDs. Maintain a
  `process-inventory.json` with stable IDs and `in_assessment_scope` booleans.

## Canonical process taxonomy

- Use the supplied APQC PCF v8.0 **top-level** list in
  `maturity-context-pack.md` for provisional
  L1 classification. The supplied material does not contain an authoritative
  L2/L3 codebook. Assign L2/L3 codes only when the engagement supplies a
  verified applicable APQC source; otherwise use `null` and explain why.
- Distinguish `apqc_level` (taxonomy depth), `maturity_level` (L1-L5), and
  `technology_alignment_level` (1-3). Never use a bare `level` field across
  capability handoffs.
- Do not silently change a process ID or APQC mapping downstream. A reviewer
  must approve corrections and dependent artifacts must be regenerated.

## Maturity method

- Assess six dimensions per in-scope process: Strategy, Governance,
  Methodology/Processes, People, Technology, and Metrics.
- Use the questionnaire and the five descriptive anchors in the maturity
  skill's `maturity-context-pack.md`. For each process and dimension, propose the
  highest anchor supported by the questionnaire response and record which
  answers support it. If the answers do not distinguish adjacent anchors,
  mark the score `PENDING_REVIEW` rather than choosing one. The consultant's
  scoring gate decides the final L1-L5 value.
- Documentary evidence checks confidence, not automatic score reduction.
  Derive confidence from `evidence_status`: `DIRECT` → `HIGH`, `PARTIAL` →
  `MEDIUM`, and `NONE` or `CONTRADICTED` → `LOW`. State what would raise
  confidence; never choose the confidence label by judgement.
- Per-process overall maturity is the modal value of its six approved
  dimension scores; ties select the lowest tied level. There is no arithmetic
  average and no single organization-wide score across multiple processes.
  Report the distribution of processes by level instead.
- L5 is a diagnostic comparison target, not an approved transformation goal.
  `L_current -> L5` describes a maturity distance, not a committed roadmap.

## Stakeholders and technology

- A RACI activity has exactly one Accountable and at least one Responsible.
  Missing owner or activity detail is an open governance gap, never filled by
  assumption. The consultant may approve proceeding with that gap recorded.
- For each application record existence, owner, version when known, supported
  process IDs, active capabilities, integration method, source, and evidence
  status. `INCONCLUSIVE` is valid for unsupported attributes.
- SAP architecture risk is assessed only for evidenced SAP scope. Set SAP
  `NOT_APPLICABLE` only when an authoritative inventory shows no SAP;
  otherwise unknown scope is `NOT_ASSESSED`. Risk is `HIGH`, `MEDIUM`, `LOW`, or `INCONCLUSIVE`; a
  missing fact is not automatically high risk. The technology report does not
  include a target roadmap. For evidenced SAP scope with insufficient
  architecture evidence, the alignment dimension is `NOT_ASSESSED` with an
  explicit `sap_architecture_limitation`.
- Score applicable technology-alignment dimensions on the 1–3 rubric in
  `techstack-context-pack.md`. The per-process overall alignment is the **lowest scored
  applicable dimension**; exclude `NOT_APPLICABLE` SAP checks. State the
  dimension that sets the overall level. This is separate from the maturity
  assessment's modal L1–L5 calculation.

## Benchmarking in Phase 01

- The later AS-IS process baseline is **not** an input produced by this
  playlist. `as_is_baseline_path` is optional. With no baseline, mark
  operational practice and quantitative comparisons `NOT_ASSESSED` or
  `NOT_QUANTIFIABLE`; still compare evidenced maturity, governance, and
  technology practices where a specific approved reference supports it.
- A quantitative delta requires an actual client value, a dated reference
  value with source and usage rights, matching definition/unit/population/
  period, and an approved comparability decision. Otherwise do not calculate
  a delta. The absence of a comparable KPI is a reviewable limitation, not a
  reason to invent one or block the qualitative report.
- The supplied `benchmark-context-pack.md` has a **reference taxonomy**, not a
  repository of KPI thresholds, Gartner criteria, or SAP Scope Item facts.
  Add only sources the engagement may lawfully use and that the reviewer
  approves. Record source availability and applicability explicitly.
- A missing quantitative, Gartner, or regulatory source means the comparison
  is `NOT_ASSESSED`; it does not establish `NOT_APPLICABLE`. Use
  `NOT_APPLICABLE` only when the approved scope or evidenced system landscape
  rules a reference type out, such as SAP checks for a non-SAP landscape.
  Likewise, unknown shared-services status makes a cross-site
  standardization index `NOT_ASSESSED` until its population is established.
- Classify KPI comparability as `COMPARABLE`, `PARTIALLY_COMPARABLE`,
  `NOT_COMPARABLE`, or `NOT_QUANTIFIABLE`. A partial KPI needs an approved
  normalization with method, formula, evidence and reviewer approval before
  calculating a delta. Map every failed raw comparability criterion to an
  evidenced adjustment and confirm all five criteria after normalization;
  all-five-failed raw gates are not partially comparable. A reference with
  `NOT_APPLICABLE` or `NOT_ASSESSED` applicability,
  or a reference type other than `USED`, cannot support a numeric delta.
- Keep S1/S2/S3 feed availability separate from reference applicability.
  Maintain the Standardization Index and any matching open-question decision
  consistently in `benchmark-gaps.json` and `decisions.md`.

## Scope gap and phase completion

`scope_gap.md` compares the **approved assessment perimeter** with what the
evidence actually covers. Use one row per approved process/country/area
combination, with status `COVERED`, `PARTIAL`, or `MISSING`; add separate
`OUT_OF_SCOPE_OBSERVED` and cross-cutting `UNRESOLVED` rows where needed.
Count approved perimeter rows separately from observations and open items.
An excluded activity or an evidenced client practice gap does not make an
assessment row `PARTIAL`: use `PARTIAL` only where the approved assessment
perimeter was incompletely assessed. Cite sources and decisions needed.
Verify summary counts against the rows and numerical facts against canonical
JSON, including RACI assignment counts. Preserve `NOT_ASSESSED` for an
unknown SSC population. Scope Gap is a coverage and boundary report; it
does not propose improvements, prioritize opportunities, or expand the
contracted scope.

The phase bundle contains the four approved diagnostics, `scope_gap.md`, an
evidence index, and open questions. A consultant approves the bundle before
it is presented as client-ready or used by a later playlist. Draft HTML is a
view of the same approved data as Markdown; no unapproved example values or
unresolved template markers may survive final rendering. Explicitly fictional
values in a labeled demo project are valid test evidence.
