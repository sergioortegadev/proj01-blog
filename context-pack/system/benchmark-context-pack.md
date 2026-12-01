# Process Benchmark — Context Pack (v4.0)

Single reference file for the Process Benchmark & Gap Analysis skill. It
replaces the former `evidence_rules`, `benchmark_baselines`, `input_checklist`
and `template_markdown` files. Place it in the project's `context-pack/`
folder as `benchmark-context-pack.md`. The branded dashboard `template_html.html`
is a visual asset and stays as a separate file (section 9).

**Authority order when sources disagree:** approved engagement scope, process
inventory, maturity assessment, stakeholder map and technology inventory > this
pack > general knowledge. Never resolve a disagreement silently: record it as
an open question.

**Contents:** 1 Inputs and feeds · 2 Status vocabulary · 3 References and
applicability · 4 Comparability and quantitative rules · 5 Gaps, conformances
and indicators · 6 Output files and JSON contract · 7 Markdown report ·
8 Counting and consistency rules · 9 HTML dashboard · 10 Validator · 11 Open items

---

## 1. Inputs and feeds

**Required:** approved engagement scope, process inventory, maturity assessment
(S2), stakeholder map (S2), technology inventory (S3), industry and geography
context, and a reviewer-approved reference list.

**Optional in this phase:** the AS-IS process flow and client KPI set (S1). They
may arrive from a later playlist.

| Feed | Source | Phase 01 status |
|---|---|---|
| S1 — Process AS-IS (flow, cycle times, costs, rework) | Later playlist | `NOT_AVAILABLE` unless supplied |
| S2 — Maturity and stakeholders/RASCI | Approved maturity assessment and stakeholder map | `AVAILABLE` |
| S3 — Tech stack | Approved technology inventory | `AVAILABLE` |

**Context to validate:** country or multi-country model; whether a Shared
Services Center (SSC) is present; industry and sub-industry **of the client's
real business, not the holding or economic group**.

**Rules**
- Without S1, **do not assert operational practice gaps**: mark them
  `NOT_ASSESSED`. This never blocks evidenced governance and technology
  comparisons.
- Read maturity (L1–L5) and technology alignment (1–3) as context only; copy
  their values, never recompute or modify them.
- Documented beats declared; declared answers corroborate, never override.

---

## 2. Status vocabulary (never interchange)

| Status | Use it when | Needs |
|---|---|---|
| `NOT_APPLICABLE` | **Evidence shows** the item does not apply to this client or context (for example no SAP product exists, or a single entity with no SSC) | `evidence_ids` (non-empty) |
| `NOT_ASSESSED` | The item may apply but was not evaluated, or the facts needed are unknown (source missing, SSC population unknown, S1 absent) | `basis` |
| `NOT_AVAILABLE` | The input belongs to a later phase or playlist and is by design not supplied | `basis` |
| `NOT_QUANTIFIABLE` | A numeric comparison cannot be computed: client value, reference value or comparability is missing | `basis` |

**The decisive test:** unknown is `NOT_ASSESSED`, never `NOT_APPLICABLE`. Use
`NOT_APPLICABLE` only with evidence that proves non-applicability. A missing
reference source and an unknown SSC population are therefore `NOT_ASSESSED`.

---

## 3. References and applicability

### 3.1 Reference types
| `reference_type` | Meaning |
|---|---|
| `PROCESS_FRAMEWORK` | Taxonomy (APQC PCF) |
| `QUANTITATIVE_BENCHMARK` | Measurable standards (top performers, median, bottom) |
| `QUALITATIVE_BEST_PRACTICE` | Proven patterns (Gartner research, exception-based processing) |
| `SAP_BEST_PRACTICE` | Standard executable flows (scope items) and native automation |
| `CLIENT_TARGET` | The client's own policy or objective |
| `REGULATORY_EXTERNAL_REQUIREMENT` | Mandatory compliance thresholds |

Use only official, published sources of APQC, Gartner and SAP, plus the
client's own approved documents. No blogs or unverified secondary sources.
External references are a comparison framework and never prove client
behavior. Propose only references actually available; do not list a source
that was not supplied as if it were used.

### 3.2 Reference record
Each proposed reference carries: `reference_id`, `publisher`, `title`, a
**dated** `source`, `date`, `usage_rights`, `applicability` (text), and the
machine fields `reference_type` and `applicability_level`.

### 3.3 Applicability level
- `HIGH` — direct process, sub-industry, enterprise size and regional match.
- `MEDIUM` — partial match needing normalization (for example a regional proxy).
- `LOW` — proxy benchmark or cross-industry analogy.
- `NOT_APPLICABLE` — incompatible context, with `evidence_ids`.
- `NOT_ASSESSED` — applicability cannot be judged with the available facts.

### 3.4 APQC PCF v8.0 top-level categories
1.0 Develop Vision and Strategy · 2.0 Develop and Manage Products and Services ·
3.0 Market and Sell Products and Services · 4.0 Manage Supply Chain for Physical
Products · 5.0 Deliver Services · 6.0 Manage Customer Service · 7.0 Develop and
Manage Human Resources · 8.0 Manage Information Technology (IT) · 9.0 Manage
Financial Resources · 10.0 Acquire, Construct, and Manage Assets · 11.0 Manage
Enterprise Risk, Compliance, Remediation, and Resiliency · 12.0 Manage External
Relationships · 13.0 Develop and Manage Business Capabilities

This is the supplied top-level list, not an L2/L3 codebook. Mappings stay
provisional and carry no performance claims.

---

## 4. Comparability and quantitative rules

### 4.1 Non-Blocking Rule
If client KPIs or reference values are missing or incomplete: **do not halt**.
Continue with the qualitative and capability analysis, set the quantitative
status to `NOT_QUANTIFIABLE`, and disclose the limitation in the report.
**There is no minimum number of comparable KPIs.** Zero comparable KPIs is a
limitation, never a failure.

### 4.2 Comparability gate
Before any delta, check five criteria per KPI (`gate` booleans): definition and
formula match; unit; time horizon and periodicity; included/excluded
populations; process scope and transaction types. Classify `comparability`:

| Value | Meaning |
|---|---|
| `COMPARABLE` | All five criteria pass |
| `PARTIALLY_COMPARABLE` | Normalization documented and approved before calculation |
| `NOT_COMPARABLE` | Both values exist but the definitions are incompatible |
| `NOT_QUANTIFIABLE` | A value is missing on either side |

(The earlier value `UNAVAILABLE` is retired and merged into
`NOT_QUANTIFIABLE`.)

### 4.3 Delta rule
A `delta` exists **only** for `COMPARABLE` or `PARTIALLY_COMPARABLE` KPIs, and
equals `client_value − reference_value` with a stated `directionality`
(`HIGHER_IS_BETTER` or `LOWER_IS_BETTER`). Every other KPI has `delta: null`.
Never invent, estimate or back-solve a delta.
When a delta is present it must be numeric; a string or boolean is invalid.

Before calculating any delta, the reference must have assessed applicability
(`HIGH`, `MEDIUM` or `LOW`) and its reference type must have status `USED`.
For a partial KPI, `client_value` and `reference_value` are the values after
normalization. Record `normalization` with `status: APPROVED`, `method`,
`formula`, `basis`, `normalized_side` (`CLIENT`, `REFERENCE` or `BOTH`),
`evidence_ids`, `approved_by` and `approval_reference`. The formula and basis
must make the conversion reproducible. Without approved normalization, use
`NOT_COMPARABLE` or `NOT_QUANTIFIABLE` and leave `delta` null.
For `PARTIALLY_COMPARABLE`, record all five raw `gate` booleans. One to four may
be false; if none or all five fail, reclassify the KPI. `normalization` must
include `criterion_adjustments` keyed by exactly the failed raw criteria, each
with `method`, `basis`, and source-manifest `evidence_ids`. Record
`normalized_gate` with all five criteria true after conversion. The reviewer
must inspect each adjustment, the normalized values, and the approval reference.

### 4.4 Local operational features
A variation caused by local market dynamics or country practice (without
entering legal compliance) is a `LOCAL_OPERATIONAL_FEATURE`, not an
inefficiency. Record it in `local_operational_features` with its `external_cause`,
`evidence_ids` and an explicit `justification`, and exclude it from the gaps.
Do not hide a real inefficiency under this label.

---

## 5. Gaps, conformances and indicators

### 5.1 Gap
A gap compares an evidenced client practice with an explicit requirement of an
approved reference. Fields: `gap_id` (`BG-NN`), `process_id`, `dimension`
(`PROCESS`, `ORGANIZATION`, `GOVERNANCE`, `DATA`, `TECHNOLOGY`), `gap_type`,
`status`, `reference_id`, `reference_requirement`, `client_evidence_ids`,
`finding`, `evidence_basis`, `confidence`, `comparability`.

Source feeds by dimension: Process — S1/S2; Organization — S2 (RASCI);
Governance — S2 (maturity); Data and Technology — S3. A dimension without
evidence is reported `NOT_ASSESSED`, not left blank.

`status`: `GAP`, `MET_IN_PART`, `MET`, `NOT_ASSESSED`. A gap of type
`OPERATIONAL_PRACTICE` requires S1 for an asserted finding. With S1 unavailable,
retain the gap row as `NOT_ASSESSED` and explain the missing baseline.
An asserted gap (`GAP`, `MET_IN_PART`, or `MET`) and every conformance must cite
an assessed applicable reference (`HIGH`, `MEDIUM`, or `LOW`) whose reference
type has status `USED`. A `NOT_ASSESSED` gap may retain a known reference while
its applicability or type is still unassessed; it must not assert a finding.

### 5.2 Confidence (derived, never chosen)
Record `evidence_basis`; confidence follows:

| `evidence_basis` | Meaning | `confidence` |
|---|---|---|
| `DIRECT` | Documented client evidence shows the practice against an explicit reference requirement | `HIGH` |
| `PARTIAL` | Evidence is derived, partly declared, or the reference needs normalization | `MEDIUM` |
| `PROXY_OR_DECLARED` | Declared only, incomplete data, or a proxy reference | `LOW` |

### 5.3 Derived indicators
- **Process Standardization Index:** `HIGH`, `MEDIUM`, `LOW`, `NOT_ASSESSED` or
  `NOT_APPLICABLE`. It measures alignment across affiliates or countries. If SSC
  status or the affiliate population is unknown, it is `NOT_ASSESSED`.
  `NOT_APPLICABLE` needs `evidence_ids`. A single procedure observed across
  countries is an observation, not an index value.
- **Stakeholder vs. technology friction:** points where a capability exists in S3
  but governance or RASCI in S2 prevents reliable execution. Each cites evidence.

### 5.4 Scope of the analysis
The skill ends at gap analysis. **No remediation, initiative, roadmap,
prioritization, quick win or solution proposal.**

---

## 6. Output files and JSON contract

All JSON uses UTF-8, `"schema_version": "0.1"`, stable string IDs, arrays for
lists, and `null` (plus an open question) for unknown values.

| File | Step | Purpose |
|---|---|---|
| `benchmark-context-review.md` | 1 | Context and reference selection for the first gate |
| `comparability-review.md` | 2 | KPI and local-feature classification for the second gate |
| `benchmark-gaps.json` | 3 | Canonical data (single source of truth) |
| `benchmark-review.md` | 3 | Gap analysis for the final gate |
| `benchmark_report.md` / `dashboard.html` | 4 | Final deliverables (projections of the JSON) |

**`benchmark-gaps.json`** required keys: `schema_version`, `feeds`, `references`,
`reference_type_status`, `kpis`, `gaps`, `conformances`, `quantitative_summary`,
`operational_practice_comparison`, `derived_indicators`, `limitations`.
Optional: `local_operational_features`, `artifact`, `engagement`, `client_name`,
`prepared`, `reporting_language`, `method_note`, `upstream_basis`,
`id_stability_note`, `open_questions_ref`.

| Block | Fields |
|---|---|
| `feeds` | `S1`, `S2`, `S3`, each `AVAILABLE` or `NOT_AVAILABLE` |
| `references[]` | section 3.2 |
| `reference_type_status[]` | `reference_type`, `status` (`USED`, `NOT_ASSESSED`, `NOT_APPLICABLE`, `NOT_AVAILABLE`), `basis`, `evidence_ids` (required for `NOT_APPLICABLE`) |
| `kpis[]` | `kpi_id`, `name`, `process_ids`, `client_value`, `reference_value`, `reference_id`, `directionality`, `gate` (five booleans: `definition`, `unit`, `time_horizon`, `populations`, `scope`), `comparability`, `delta`, `evidence_ids`; a `PARTIALLY_COMPARABLE` KPI also needs the approved `normalization` object described in section 4.3 |
| `gaps[]` | section 5.1 |
| `conformances[]` | `process_id`, `reference_id`, `requirement`, `finding`, `status` (`MET`, `MET_IN_PART`, `NOT_MET`) |
| `quantitative_summary` | `status` (`NOT_QUANTIFIABLE`, `PARTIAL`, `QUANTIFIED`), `basis`, `kpi_count`, `deltas_calculated` — counts are computed |
| `operational_practice_comparison` | `status` (`NOT_ASSESSED` or `ASSESSED`), `basis` |
| `derived_indicators` | `process_standardization_index` {`value`, `basis`, `evidence_ids`}; `stakeholder_vs_technology_friction[]` {`process_id`, `observation`, `evidence_ids`} |
| `local_operational_features[]` | `feature_id`, `process_id`, `description`, `external_cause`, `evidence_ids`, `justification` |

Evidence lists hold **source IDs from the manifest only**: never a gap, KPI,
application, integration or reference ID.

```json
{
  "schema_version": "0.1",
  "feeds": {"S1": "NOT_AVAILABLE", "S2": "AVAILABLE", "S3": "AVAILABLE"},
  "references": [
    {"reference_id": "REF-01", "publisher": "Client", "title": "Service control policy",
     "date": "2026-09-01", "source": "POL-01 v1.0", "usage_rights": "Internal, qualitative comparison only",
     "applicability": "Direct process and country match", "reference_type": "CLIENT_TARGET",
     "applicability_level": "HIGH"}
  ],
  "reference_type_status": [
    {"reference_type": "SAP_BEST_PRACTICE", "status": "NOT_APPLICABLE",
     "basis": "No SAP product in the approved IT inventory", "evidence_ids": ["TECH-01"]},
    {"reference_type": "QUANTITATIVE_BENCHMARK", "status": "NOT_ASSESSED",
     "basis": "No usable numeric benchmark supplied"}
  ],
  "kpis": [
    {"kpi_id": "KPI-01", "name": "Weekly new case count", "process_ids": ["P-001"],
     "client_value": "118/121/116", "reference_value": null, "reference_id": null, "directionality": null,
     "gate": {"definition": false, "unit": false, "time_horizon": false, "populations": false, "scope": false},
     "comparability": "NOT_QUANTIFIABLE", "delta": null, "evidence_ids": ["EV-01"]}
  ],
  "gaps": [
    {"gap_id": "BG-01", "process_id": "P-002", "dimension": "GOVERNANCE", "gap_type": "GOVERNANCE_PRACTICE",
     "status": "GAP", "reference_id": "REF-01", "reference_requirement": "Monthly owner review with a retained note",
     "client_evidence_ids": ["INT-01", "EV-02"], "finding": "No recurring review is documented",
     "evidence_basis": "DIRECT", "confidence": "HIGH", "comparability": "NOT_QUANTIFIABLE"}
  ],
  "conformances": [],
  "quantitative_summary": {"status": "NOT_QUANTIFIABLE", "basis": "No comparable KPI", "kpi_count": 1, "deltas_calculated": 0},
  "operational_practice_comparison": {"status": "NOT_ASSESSED", "basis": "S1 not available"},
  "derived_indicators": {
    "process_standardization_index": {"value": "NOT_ASSESSED", "basis": "SSC population unknown", "evidence_ids": []},
    "stakeholder_vs_technology_friction": []},
  "limitations": []
}
```
(The example is shortened; a real file covers every in-scope process and KPI.)
Extra fields are allowed; keep the keys above. Downstream capabilities read this
file: keep IDs identical.

---

## 7. Markdown report (`benchmark_report.md`)

A projection of `benchmark-gaps.json`; never add a value that is not in it.
Language: the reporting language in `engagement-scope.json`. Sections, in order:

1. **Executive summary and context** — processes in scope with their provisional
   APQC L1; industry and sub-industry; geographic context and SSC status (as
   validated); the baselines actually used; maturity and technology alignment
   copied from the approved artifacts.
2. **Ingested diagnostic feeds and carry-over** — S1, S2, S3 status (`AVAILABLE` /
   `NOT_AVAILABLE`) with what each contributed; inherited assumptions.
3. **Reference selection and applicability** — one row per reference with type,
   applicability level, region/industry match, rationale, dated source and
   usage rights; then the status of each reference type (section 2 vocabulary).
4. **Benchmark gap analysis** — 4.1 quantitative gaps (KPI table with
   comparability, gap status and delta only if computed); 4.2 qualitative
   practice gaps and conformances; 4.3 capability gaps across the five
   dimensions, `NOT_ASSESSED` where no evidence exists.
5. **Standardization and operational friction** — the index value with its basis;
   friction points with evidence.
6. **Limitations, assumptions and QA** — local operational features; data
   limitations; QA table with `QA_Input_Integrity`, `QA_Country_Context_Check`,
   `QA_KPI_Comparability_Gate`, `QA_Status_Vocabulary` and
   `QA_Deliverables_Parity`, each PASS/FAIL with rationale.

The consultant approval request and open questions belong in the review files,
not in the client deliverable. Prohibited: remediation, initiatives, roadmap,
priorities, quick wins, invented deltas.

---

## 8. Counting and consistency rules

- **Counts** (references, KPIs, deltas, gaps by status, conformances) come from the
  validator's `BENCHMARK SUMMARY` line. Never count by hand; consolidation copies
  them. The validator checks every count written in a file you pass to it.
- **Decision register.** `context-pack/decisions.md` is regenerated from the open
  questions ledger. When a gate correction changes a status that also appears
  in a decision (for example the Standardization Index, `NOT_APPLICABLE` →
  `NOT_ASSESSED`), update that decision on the Open Questions page in the same
  gate, and run the validator with `decisions.md` to prove they agree.

---

## 9. HTML dashboard (`dashboard.html`)

Use the supplied `template_html.html`: dark mode with the Globant AI Pods
palette (`#0b1d30`, `#19EAA2`, `#C5FF02`, `#5790ED`), Plus Jakarta Sans / Heebo
with a sans-serif fallback, summary cards, and tables 4.1, 4.2 and 4.3. The
tables arrive empty (a comment says they are populated dynamically, but the
template has no script): **write the rows statically**. Add no external script.

**Hard-coded values the template ships, which you must override.** They are not
bracket placeholders and survive a careless render:

| Element | Template value | Replace with |
|---|---|---|
| `#val-std-index` | `MEDIUM` | the index value from the JSON |
| `#st-s1`, `#st-s2`, `#st-s3` | `AVAILABLE` (green) | `feeds` values; use a non-success color for `NOT_AVAILABLE` |
| "Reference Standards" card | APQC PCF v8.0, Gartner Research, SAP Best Practices | only the references actually used, with their reference-type status; use a neutral heading regardless of reference count |
| `#ctx-process`, `#ctx-industry`, `#ctx-region` | bracketed text | real values |
| Table headers "Target (APQC/Gartner)", "SAP / Gartner Standard Practice" | fixed | name the real reference |

Fill the three tables with real rows; each cell uses the section 2 vocabulary
where a value is unknown. Write the dashboard in the reporting language (the
template has no ES/EN toggle; add one only if the engagement asks for it).
Include no recommendation or roadmap block.

---

## 10. Validator (run before the final analysis gate and after render)

Use the bundled validator at `.agents/skills/benchmarking-process-practices/assets/validate_benchmark.py` and run
`python3 .agents/skills/benchmarking-process-practices/assets/validate_benchmark.py <output-folder> [file ...] [--final]`. It
reads `benchmark-gaps.json`, `process-inventory.json` and `engagement-scope.json`
from the output folder by default; `--inventory` and `--scope` override the upstream paths. Any `ERROR` blocks submission. Use `--final` for the final gate
and the render. Pass the generated Markdown and HTML, and `decisions.md`, to
check counts, hard-coded dashboard values, placeholders and decision
consistency. If no shell is available, do the same checks by hand.

**Stepwise path note:** The upstream `process-inventory.json` and `engagement-scope.json` live in the Maturity output folder. Pass `--inventory <path>` and `--scope <path>` when they are not in `<output-folder>`. The options can appear after the generated-file paths.

```python

import json, os, re, sys
from collections import Counter

D = sys.argv[1].rstrip("/")
ARGS = sys.argv[2:]
def option(name, default):
    if name not in ARGS:
        return default
    i = ARGS.index(name)
    if i + 1 >= len(ARGS):
        raise SystemExit(f"{name} requires a path")
    value = ARGS[i + 1]
    del ARGS[i:i + 2]
    return value
INVENTORY_PATH = option("--inventory", f"{D}/process-inventory.json")
SCOPE_PATH = option("--scope", f"{D}/engagement-scope.json")
FINAL = "--final" in sys.argv
FILES = [a for a in ARGS if not a.startswith("--")]
J = lambda f: json.load(open(f, encoding="utf-8"))
B, I, S = J(f"{D}/benchmark-gaps.json"), J(INVENTORY_PATH), J(SCOPE_PATH)
errs, warns = [], []
E, W = errs.append, warns.append
scope = [p["process_id"] for p in I["processes"] if p.get("in_assessment_scope")]
src = {s["source_id"] for s in S.get("source_manifest", {}).get("sources", [])}
RT = ("PROCESS_FRAMEWORK", "QUANTITATIVE_BENCHMARK", "QUALITATIVE_BEST_PRACTICE", "SAP_BEST_PRACTICE", "CLIENT_TARGET", "REGULATORY_EXTERNAL_REQUIREMENT")
APPL = ("HIGH", "MEDIUM", "LOW", "NOT_APPLICABLE", "NOT_ASSESSED")
CMP = ("COMPARABLE", "PARTIALLY_COMPARABLE", "NOT_COMPARABLE", "NOT_QUANTIFIABLE")
CONF = {"DIRECT": "HIGH", "PARTIAL": "MEDIUM", "PROXY_OR_DECLARED": "LOW"}
DIM = ("PROCESS", "ORGANIZATION", "GOVERNANCE", "DATA", "TECHNOLOGY")
GSTAT = ("GAP", "MET_IN_PART", "MET", "NOT_ASSESSED")
SSC = ("HIGH", "MEDIUM", "LOW", "NOT_ASSESSED", "NOT_APPLICABLE")

if B.get("schema_version") != "0.1": E("schema_version must be '0.1'")
for k in ("references", "reference_type_status", "kpis", "gaps", "conformances", "limitations"):
    if not isinstance(B.get(k), list): E(f"'{k}' must be an array")
for k in ("feeds", "quantitative_summary", "operational_practice_comparison", "derived_indicators"):
    if not isinstance(B.get(k), dict): E(f"'{k}' must be an object")
if errs:
    print(*[f"ERROR {e}" for e in errs], "RESULT FAIL", sep="\n"); sys.exit(1)

def ev_list(where, ids):
    for e in ids or []:
        if re.match(r"^(BG|KPI|REF|APP|I|GR|TE)-", str(e)) and e not in src: E(f"{where}: {e} is not a source ID (evidence lists hold manifest source IDs only)")
        elif e not in src: E(f"{where}: {e} not in source manifest")
def need_ev_if_na(where, status, ids):
    if status == "NOT_APPLICABLE" and not ids: E(f"{where}: NOT_APPLICABLE requires evidence_ids proving it does not apply (unknown is NOT_ASSESSED)")

feeds = B["feeds"]
for k in ("S1", "S2", "S3"):
    if feeds.get(k) not in ("AVAILABLE", "NOT_AVAILABLE"): E(f"feeds.{k} must be AVAILABLE or NOT_AVAILABLE")

refs = {}
for r in B["references"]:
    i = r.get("reference_id")
    if i in refs: E(f"duplicate reference_id {i}")
    refs[i] = r
    for k in ("publisher", "title", "date", "source", "usage_rights", "applicability"):
        if not str(r.get(k) or "").strip(): E(f"{i}: {k} is required")
    if r.get("reference_type") not in RT: E(f"{i}: invalid reference_type {r.get('reference_type')!r}")
    if r.get("applicability_level") not in APPL: E(f"{i}: invalid applicability_level {r.get('applicability_level')!r}")
    need_ev_if_na(i, r.get("applicability_level"), r.get("evidence_ids"))
    ev_list(i, r.get("evidence_ids"))
type_status = {}
for t in B["reference_type_status"]:
    w = f"reference_type_status {t.get('reference_type')}"
    if t.get("reference_type") in type_status: E(f"{w}: duplicate reference type status")
    type_status[t.get("reference_type")] = t.get("status")
    if t.get("status") not in ("USED", "NOT_ASSESSED", "NOT_APPLICABLE", "NOT_AVAILABLE"): E(f"{w}: invalid status {t.get('status')!r}")
    if not str(t.get("basis") or "").strip(): E(f"{w}: basis is required")
    need_ev_if_na(w, t.get("status"), t.get("evidence_ids")); ev_list(w, t.get("evidence_ids"))

def eligible_reference(where, reference_id):
    ref = refs.get(reference_id)
    if ref is None:
        E(f"{where}: unknown reference_id {reference_id!r}")
        return
    if ref.get("applicability_level") not in ("HIGH", "MEDIUM", "LOW"):
        E(f"{where}: reference {reference_id} is not assessed as applicable")
    if type_status.get(ref.get("reference_type")) != "USED":
        E(f"{where}: reference type {ref.get('reference_type')} must have status USED")

# KPIs and the delta rule
kp = {}
nd = 0
for k in B["kpis"]:
    i = k.get("kpi_id")
    if i in kp: E(f"duplicate kpi_id {i}")
    kp[i] = k
    c, g, d = k.get("comparability"), k.get("gate") or {}, k.get("delta")
    if c not in CMP: E(f"{i}: invalid comparability {c!r} (COMPARABLE, PARTIALLY_COMPARABLE, NOT_COMPARABLE, NOT_QUANTIFIABLE)")
    if c == "COMPARABLE" and not all(g.get(x) is True for x in ("definition", "unit", "time_horizon", "populations", "scope")): E(f"{i}: COMPARABLE requires all five gate criteria true")
    if c in ("COMPARABLE", "PARTIALLY_COMPARABLE"):
        eligible_reference(i, k.get("reference_id"))
        if c == "PARTIALLY_COMPARABLE":
            n = k.get("normalization")
            criteria = ("definition", "unit", "time_horizon", "populations", "scope")
            failed = {field for field in criteria if g.get(field) is False}
            if not failed or len(failed) == len(criteria) or any(g.get(field) not in (True, False) for field in criteria):
                E(f"{i}: partial KPI requires one to four explicitly failed raw gate criteria")
            if not isinstance(n, dict):
                E(f"{i}: PARTIALLY_COMPARABLE requires approved normalization")
            else:
                for field in ("method", "formula", "basis", "approved_by", "approval_reference"):
                    if not str(n.get(field) or "").strip():
                        E(f"{i}: normalization.{field} is required")
                if n.get("status") != "APPROVED":
                    E(f"{i}: normalization.status must be APPROVED")
                if n.get("normalized_side") not in ("CLIENT", "REFERENCE", "BOTH"):
                    E(f"{i}: normalization.normalized_side must be CLIENT, REFERENCE or BOTH")
                if not n.get("evidence_ids"):
                    E(f"{i}: normalization.evidence_ids is required")
                ev_list(f"{i} normalization", n.get("evidence_ids"))
                after = n.get("normalized_gate") or {}
                if not all(after.get(field) is True for field in criteria):
                    E(f"{i}: normalization.normalized_gate requires all five criteria true")
                adjustments = n.get("criterion_adjustments") or {}
                if not isinstance(adjustments, dict):
                    E(f"{i}: normalization.criterion_adjustments must be an object")
                    adjustments = {}
                if set(adjustments) != failed:
                    E(f"{i}: normalization.criterion_adjustments must cover exactly the failed raw criteria {sorted(failed)}")
                for field in failed & set(adjustments):
                    adjustment = adjustments[field]
                    if not isinstance(adjustment, dict) or not str(adjustment.get("method") or "").strip() or not str(adjustment.get("basis") or "").strip() or not adjustment.get("evidence_ids"):
                        E(f"{i}: normalization.criterion_adjustments.{field} needs method, basis and evidence_ids")
                    else:
                        ev_list(f"{i} normalization {field}", adjustment["evidence_ids"])
        if any(not isinstance(k.get(field), (int, float)) or isinstance(k.get(field), bool) for field in ("client_value", "reference_value")):
            E(f"{i}: missing or nonnumeric KPI values require NOT_QUANTIFIABLE")
        if d is None:
            E(f"{i}: comparable KPI requires a numeric delta")
        if d is not None and (not isinstance(d, (int, float)) or isinstance(d, bool)):
            E(f"{i}: delta must be numeric or null, found {d!r}")
        if isinstance(d, (int, float)) and not isinstance(d, bool):
            cv, rv = k.get("client_value"), k.get("reference_value")
            if any(not isinstance(value, (int, float)) or isinstance(value, bool) for value in (cv, rv)):
                E(f"{i}: numeric delta requires numeric client_value and reference_value")
            else:
                nd += 1
                if abs(d - (cv - rv)) > 1e-9: E(f"{i}: delta {d} != client_value - reference_value ({cv - rv})")
            if k.get("directionality") not in ("HIGHER_IS_BETTER", "LOWER_IS_BETTER"): E(f"{i}: delta needs directionality")
    elif d is not None: E(f"{i}: delta must be null when comparability is {c} (no invented deltas)")
    for p in k.get("process_ids") or []:
        if p not in scope: E(f"{i}: process {p} is not in assessment scope")
    ev_list(i, k.get("evidence_ids"))
qs = B["quantitative_summary"]
if qs.get("kpi_count") != len(kp): E(f"quantitative_summary.kpi_count {qs.get('kpi_count')} != {len(kp)}")
if qs.get("deltas_calculated") != nd: E(f"quantitative_summary.deltas_calculated {qs.get('deltas_calculated')} != {nd}")
exp = "NOT_QUANTIFIABLE" if nd == 0 else ("QUANTIFIED" if nd == len(kp) else "PARTIAL")
if qs.get("status") != exp: E(f"quantitative_summary.status should be {exp}")

# gaps
gid = set()
for g in B["gaps"]:
    i = g.get("gap_id")
    if not re.match(r"^BG-\d{2,}$", str(i)): E(f"gap_id {i!r} must look like BG-01")
    if i in gid: E(f"duplicate gap_id {i}")
    gid.add(i)
    if g.get("process_id") not in scope: E(f"{i}: process {g.get('process_id')} is not in assessment scope")
    if g.get("dimension") not in DIM: E(f"{i}: invalid dimension {g.get('dimension')!r}")
    if g.get("status") not in GSTAT: E(f"{i}: invalid status {g.get('status')!r}")
    if g.get("status") == "NOT_ASSESSED":
        if g.get("reference_id") not in refs: E(f"{i}: unknown reference_id {g.get('reference_id')!r}")
    else: eligible_reference(i, g.get("reference_id"))
    if g.get("comparability") not in CMP: E(f"{i}: invalid comparability {g.get('comparability')!r}")
    if g.get("evidence_basis") not in CONF: E(f"{i}: invalid or missing evidence_basis {g.get('evidence_basis')!r}")
    elif CONF[g["evidence_basis"]] != g.get("confidence"): E(f"{i}: evidence_basis {g.get('evidence_basis')!r} requires confidence {CONF[g['evidence_basis']]}, found {g.get('confidence')!r}")
    if not g.get("client_evidence_ids"): E(f"{i}: client_evidence_ids is empty")
    ev_list(i, g.get("client_evidence_ids"))
    if g.get("gap_type") == "OPERATIONAL_PRACTICE" and g.get("status") != "NOT_ASSESSED" and feeds.get("S1") != "AVAILABLE": E(f"{i}: operational practice gap asserted while S1 is NOT_AVAILABLE")
for c in B["conformances"]:
    w = f"conformance {c.get('process_id')}/{c.get('reference_id')}"
    if c.get("process_id") not in scope: E(f"{w}: process not in assessment scope")
    eligible_reference(w, c.get("reference_id"))
    if c.get("status") not in ("MET", "MET_IN_PART", "NOT_MET"): E(f"{w}: invalid status {c.get('status')!r}")
for f in B.get("local_operational_features", []):
    for k in ("external_cause", "justification"):
        if not str(f.get(k) or "").strip(): E(f"local feature {f.get('feature_id')}: {k} is required")
    if not f.get("evidence_ids"): E(f"local feature {f.get('feature_id')}: evidence_ids is required")
    ev_list(f"local feature {f.get('feature_id')}", f.get("evidence_ids"))

# operational comparison and indicators
op = B["operational_practice_comparison"]
if feeds.get("S1") != "AVAILABLE" and op.get("status") != "NOT_ASSESSED": E("operational_practice_comparison.status must be NOT_ASSESSED while S1 is NOT_AVAILABLE")
ix = B["derived_indicators"].get("process_standardization_index") or {}
if ix.get("value") not in SSC: E(f"process_standardization_index.value invalid: {ix.get('value')!r}")
need_ev_if_na("process_standardization_index", ix.get("value"), ix.get("evidence_ids")); ev_list("process_standardization_index", ix.get("evidence_ids"))
for x in B["derived_indicators"].get("stakeholder_vs_technology_friction", []):
    if x.get("process_id") not in scope: E(f"friction {x.get('process_id')}: process not in assessment scope")
    ev_list("friction", x.get("evidence_ids"))
for p in scope:
    if not any(g["process_id"] == p for g in B["gaps"]) and not any(c["process_id"] == p for c in B["conformances"]): W(f"{p}: no gap or conformance recorded (state why in limitations)")

# counts and files
gs = Counter(g.get("status") for g in B["gaps"])
ok_n = {"references": {len(refs)}, "KPIs": {len(kp)}, "gaps": {len(B["gaps"]), *gs.values()}, "deltas": {nd}, "conformances": {len(B["conformances"])}}
PH = re.compile(r"\[(?:Process Name / APQC|Industry / Sub-Industry|Country / Multi-Country|Process Name[^\]]*|Industry[^\]]*|HIGH / MEDIUM / LOW|Process In Scope[^\]]*|Status[^\]]*)\]|\{\{")
for f in FILES:
    t = open(f, encoding="utf-8", errors="replace").read()
    base = os.path.basename(f)
    if base == "decisions.md":
        for line in t.splitlines():
            if re.search(r"Standardi[sz]ation Index", line) and re.search(r"NOT_APPLICABLE|NOT_ASSESSED|HIGH|MEDIUM|LOW", line):
                toks = set(re.findall(r"NOT_APPLICABLE|NOT_ASSESSED|HIGH|MEDIUM|LOW", line))
                if ix.get("value") not in toks: E(f"decisions.md says the Standardization Index is {sorted(toks)} but benchmark-gaps.json says {ix.get('value')}; update the decision on the Open Questions page")
        continue
    for label, rx in (("references", r"(\d+)\s+references"), ("KPIs", r"(\d+)\s+KPIs?"), ("gaps", r"(\d+)\s+(?:evidenced\s+)?gaps"), ("deltas", r"(\d+)\s+(?:quantitative\s+)?deltas"), ("conformances", r"(\d+)\s+conformances")):
        for n in map(int, re.findall(rx, t, re.I)):
            if n not in ok_n[label]: E(f"{f}: states {n} {label}; computed {sorted(ok_n[label])}")
    if PH.search(t): E(f"{f}: unresolved template placeholder {PH.search(t).group(0)!r}")
    if re.search(r"(?im)^#+\s.*(roadmap|action plan|initiative|recommendation|prioriti[sz]ation|quick win)|<h[1-6][^>]*>[^<]*(roadmap|action plan|initiative|recommendation|prioriti[sz]ation)", t): E(f"{f}: contains a remediation / roadmap / prioritization section (not allowed)")
    if base.endswith(".html"):
        for eid, exp_v in (("val-std-index", ix.get("value")), ("st-s1", feeds.get("S1")), ("st-s2", feeds.get("S2")), ("st-s3", feeds.get("S3"))):
            m = re.search(rf'id="{eid}"[^>]*>([^<]*)<', t)
            if m and m.group(1).strip() != exp_v: E(f"{f}: #{eid} shows {m.group(1).strip()!r} but the JSON says {exp_v!r} (template default left in place?)")
            elif not m: W(f"{f}: element #{eid} not found (template structure not used)")
        m = re.search(r"Standardi[sz]ation Index(?:(?!NOT_APPLICABLE|NOT_ASSESSED|HIGH|MEDIUM|LOW).){0,400}?(NOT_APPLICABLE|NOT_ASSESSED|HIGH|MEDIUM|LOW)", t, re.S)
        if m and m.group(1) != ix.get("value"): E(f"{f}: the Standardization Index is shown as {m.group(1)} but the JSON says {ix.get('value')}")

line = (f"{len(refs)} references, {len(kp)} KPIs, {nd} deltas, {len(B['gaps'])} gaps ("
        + ", ".join(f"{k} {v}" for k, v in sorted(gs.items())) + f"), {len(B['conformances'])} conformances; "
        f"quantitative {qs.get('status')}; S1 {feeds.get('S1')}; Standardization Index {ix.get('value')}")
for w in warns: print("WARN ", w)
for e in errs: print("ERROR", e)
print(f"BENCHMARK SUMMARY (paste verbatim): {line}")
print("RESULT", "FAIL" if errs else "PASS", f"- {len(errs)} error(s)")
sys.exit(1 if errs else 0)
```

---

## 11. Open items (decide with the reviewer)

1. **`UNAVAILABLE` retired.** The original comparability list used `UNAVAILABLE`;
   the runtime and gate guide already used `NOT_QUANTIFIABLE`. Section 4.2
   merges them. Confirm.
2. **New fields.** `feeds`, `kpis[]`, `reference_type`, `applicability_level`,
   `dimension`, `evidence_basis`, `evidence_ids` on `NOT_APPLICABLE` entries and
   `local_operational_features` are additions to the shared contract. The earlier
   run does not have them and needs migration.
3. **Dimension mapping.** The run's four gaps (`GOVERNANCE_PRACTICE`,
   `TECHNOLOGY_DATA_GOVERNANCE`, `METRICS_PRACTICE`, `INTERFACE_CONTROL`) have no
   five-dimension label; the reviewer must assign them.
4. **Contradiction removed from the gate guide.** The original STOP 3-B required
   at least one `COMPARABLE` KPI, which the Non-Blocking Rule contradicts and
   which the validation run (zero comparable KPIs) could not satisfy.
5. **Template changes.** Section 9 lists the hard-coded values and static tables
   the dashboard template needs overridden; patching the file would be more robust.
   The template loads Google Fonts from the network; all other skills' dashboards
   are fully self-contained. Decide whether to inline the fonts.
6. **Decision register.** `decisions.md` still holds `NOT_APPLICABLE` for the
   Standardization Index. It is fixed by editing the decision on the Open
   Questions page, not by editing the file.
