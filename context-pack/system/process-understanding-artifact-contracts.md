# Process Understanding artifact contracts (v0.2)

All JSON handoffs use UTF-8, `schema_version: "0.1"`, stable string IDs, and
arrays rather than prose embedded in a single field. Every source ID resolves
to the source manifest. Unknown values are `null` with an open question;
do not encode uncertainty as an empty confident string.

The four reviewed capability packs (`maturity-context-pack.md`,
`stakeholder-context-pack.md`, `techstack-context-pack.md`, and
`benchmark-context-pack.md`) give the detailed field contracts and validators.
Where this summary omits a field, the applicable capability pack governs.

| Artifact | Required top-level fields | Record minimum |
|---|---|---|
| `engagement-scope.json` | `schema_version`, `client_name`, `industry`, `countries`, `in_scope_process_names`, `source_manifest` | Source has `source_id`, `path_or_url`, `date`, `readability`, `role` |
| `process-inventory.json` | `schema_version`, `processes` | `process_id`, `name`, `in_assessment_scope`, `areas`, `countries`, `apqc_code`, `apqc_name`, `source_ids` |
| `maturity-assessment.json` | `schema_version`, `assessments`, `process_overall` | Assessment has `process_id`, `dimension`, `maturity_level`, `confidence`, `evidence_status`, `question_ids`, `evidence_ids`, `missing_evidence`, `observations`; overall has `process_id`, `maturity_level`, `calculation: "mode_lowest_tie"` |
| `stakeholder-map.json` | `schema_version`, `roles`, `activities`, `assignments`, `governance_risks`, `raci_summary`, `raci_qa`, `inferences` | Role has `role_id`, `process_id`, `title`, `role_type`, `evidence_ids`; activity has `activity_id`, `process_id`, `name`, `source_ids`; assignment has `activity_id`, `role_id`, `raci`; any missing A/R needs a reviewer-approved `raci_qa.accepted_gaps[]` entry linked to an ACCEPTED risk and an `ACCEPTED_GAPS` result |
| `technology-inventory.json` | `schema_version`, `applications`, `coverage`, `integrations`, `sap_scope`, `technology_alignment`, `technology_exposure`, `shadow_it_classification`, `coverage_summary`, `limitations` | Application has `application_id`, `name`, `category`, `version`, `evidence_status`, `source_ids`, `supported_process_ids`; coverage has `application_id`, `process_id`, `capability`, `status`, `evidence_ids`; an applicable SAP process with unscored architecture uses `NOT_ASSESSED` and an explicit `sap_architecture_limitation` |
| `benchmark-gaps.json` | `schema_version`, `feeds`, `references`, `reference_type_status`, `kpis`, `gaps`, `conformances`, `quantitative_summary`, `operational_practice_comparison`, `derived_indicators`, `limitations` | Reference has `reference_id`, `publisher`, `title`, `date`, `applicability`, `source`, `usage_rights`; a comparable KPI needs an applicable reference type marked `USED`, and a partial KPI also needs approved `normalization` with method, formula, basis, normalized side, source evidence, reviewer, approval reference, `criterion_adjustments` for every failed raw gate criterion, and an all-true `normalized_gate`; gap has `gap_id`, `process_id`, `status`, `reference_id`, `client_evidence_ids`, `evidence_basis`, `confidence`, `comparability` |

Allowed maturity dimensions are `STRATEGY`, `GOVERNANCE`, `METHODOLOGY`,
`PEOPLE`, `TECHNOLOGY`, and `METRICS`. Approved maturity levels are `L1` to
`L5`; draft unresolved levels may be `PENDING_REVIEW`. Confidence is `HIGH`,
`MEDIUM`, or `LOW`. RACI values are `R`, `A`, `S`, `C`, or `I`.

`maturity-assessment.json` must place every in-scope process/dimension record
in the single top-level `assessments` array: exactly six records per in-scope
process. Do not split records into process-specific arrays such as
`p002_assessments`. Each `process_overall` entry must be calculable from those
six records.

In `technology-inventory.json`, each integration uses `process_ids` as an
array of stable process IDs, including cross-process interfaces. Do not put
descriptive text such as `P-001/P-002 boundary` in a process-ID field.
`evidence_ids` and `source_ids` contain only IDs from the source manifest;
references to integrations belong in `integration_ids`.

Each capability may add fields, but it must retain these keys and use the
same IDs downstream. The Markdown and HTML deliverables are projections of
the canonical JSON and approved analysis, never alternate sources of truth.
Validator summary counts are computed once in each producing capability and
copied downstream. In particular, consolidation must not recount RACI rows,
application totals, or benchmark gaps from prose.
