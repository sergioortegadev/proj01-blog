# Tech Stack Profiler — Context Pack (v4.0)

Single reference file for the Tech Stack Profiler skill. It replaces the former
`input_checklist`, `alignment_matrix`, `output_templates` and
`template_markdown` files. Place it in the project's `context-pack/` folder as
`techstack-context-pack.md`. The branded dashboard `template_html.html` is a
visual asset and stays as a separate, unchanged file (section 8).

**Authority order when sources disagree:** approved `process-inventory.json`,
`maturity-assessment.json`, `stakeholder-map.json` and the engagement scope >
this pack > general knowledge. Never resolve a disagreement silently: record it
as an open question.

**Contents:** 1 Inputs · 2 Evidence labels · 3 Technology alignment · 4 Risk, SAP
and Shadow IT · 5 Output files and JSON contract · 6 Markdown report · 7 Counting
rule · 8 HTML dashboard · 9 Validator · 10 Open items

---

## 1. Inputs

| Class | Items |
|---|---|
| **Mandatory** | Process scope: the approved process inventory (APQC L1 and, only if supplied, L2/L3); the list of systems and tools in use (software, platforms, databases, ERPs); user and role context from the approved stakeholder map (areas and groups that use each system) |
| **Recommended** | Integration architecture (APIs, batch files, manual transfers); licensing and active modules; identified pain points (slowness, manual re-entry, limitations) |

**Input quality sheet.** For each input record a traffic light: `complete`,
`partial`, `missing` or `outdated`. Flag any document **older than 12 months**
for reviewer attention. If a mandatory input is missing, stop and list the
gaps; the reviewer decides to provide it, accept named gaps, or halt.

**Prior capabilities.** Read the approved maturity assessment and stakeholder
map as context only. Technology work never modifies a maturity score or a RACI.

---

## 2. Evidence labels

Every attribute of an application, integration or finding carries one label:

| Label | Meaning |
|---|---|
| `DOCUMENTED` | Stated in an approved source |
| `DECLARED` | Stated by the client in an interview or self-assessment, not backed by a document |
| `INFERRED` | Your analytical inference; shown separately and never treated as fact |
| `INCONCLUSIVE` | No evidence supports it; say what evidence is missing |

Do not invent applications, integrations, functionalities, developments,
modules, APIs, adoption levels, versions or architecture states. A missing
fact is `INCONCLUSIVE`, never a guess and never automatically high risk.
Documented beats declared: declared statements corroborate or flag conflicts,
they never override a documented fact. For SAP, distinguish S/4HANA from ECC
only when a source says which.

---

## 3. Technology alignment

### 3.1 Three scales that must never be mixed
| Scale | Values | Where it comes from | Never write it as |
|---|---|---|---|
| APQC depth | L1, L2, L3 | Process inventory | an alignment or maturity value |
| Process maturity | L1–L5, overall = **mode** (lowest on tie) | Maturity assessment (read only) | an alignment value |
| **Technology alignment** | **1, 2, 3** (and `NOT_ASSESSED`), overall = **lowest** scored dimension | This capability | "Level 1", "L1" or "maturity" |

In prose, tables and dashboard always write **"Alignment 1 / 2 / 3"** with its
label, never "Level 1", "L2" and so on, and call the indicator "technology
alignment", never "technology maturity".

### 3.2 Rubric (provisional)
| Dimension (`dimension_levels` key) | Alignment 1 — Low / Manual | Alignment 2 — Partial / Fragmented | Alignment 3 — Optimal / Integrated |
|---|---|---|---|
| Integration maturity (`integration_maturity`) | Manual re-entry, spreadsheets | Batch file loads (CSV/SFTP) | Real-time REST/OData APIs, webhooks |
| Functionality adoption (`functionality_adoption`) | Less than 30% of the system in use | Basic functions active; advanced modules inactive | Full process-oriented adoption |
| Data governance (`data_governance`) | Multiple duplicated sources with no control | Central ERP with parallel spreadsheets | Single source of truth |
| SAP architecture alignment (`sap_architecture_alignment`) | Custom developments inside the core | Flat-file integration | Clean Core / extensions on SAP BTP |

Labels: 1 = `Low / Manual`, 2 = `Partial / Fragmented`, 3 = `Optimal / Integrated`.

### 3.3 Aggregation per process
1. Score each applicable dimension 1–3 from evidence, or `NOT_ASSESSED` when no
   evidence supports a score.
2. The SAP dimension is `NOT_APPLICABLE` when SAP is not in scope (section 4.2)
   and is excluded from the calculation.
3. **Overall alignment = the lowest scored dimension** (`NOT_APPLICABLE` and
   `NOT_ASSESSED` excluded). Record the dimension(s) that set it in
   `level_set_by`. If no dimension is scored the overall is `NOT_ASSESSED`.
4. State in the report how many applicable dimensions the overall rests on.
5. Alignment is separate from the maturity assessment. It never changes it, and
   no maturity value (`maturity_level`, "mode") appears in the alignment block.

---

## 4. Risk, SAP and Shadow IT

### 4.1 Technology risk
- Values: `HIGH`, `MEDIUM`, `LOW`, `INCONCLUSIVE`. No other labels (no
  "Critical").
- It rates **technology/architecture** exposure observed in the evidence. It is
  not a financial, fraud or compliance rating; the dashboard states this in a
  visible legend.
- Rate with reference to principles such as standardized integration,
  supported interfaces, Clean Core where SAP applies, governance, monitoring
  and technical debt. Cite the evidence. `HIGH`, `MEDIUM` and `LOW` need
  `evidence_ids`.
- Missing evidence yields `INCONCLUSIVE` with `missing_evidence` stating what
  would settle it. Risk is never raised by assumption. Absent license or uptime
  data is `INCONCLUSIVE`, not high risk.
- The qualitative explanation of each rating stays visible beside it.

### 4.2 SAP scope
`sap_scope.status` summarizes the engagement. Each in-scope process also needs
one `sap_scope.per_process[]` row with its own `status`, `basis`, and source
`evidence_ids`. Use the process status when assessing its SAP alignment:
- `APPLICABLE` — evidence shows SAP applications or modules in scope; Clean Core
  checks apply to them only. If architecture evidence is insufficient to score,
  set the SAP architecture dimension to `NOT_ASSESSED` and record the missing
  evidence in `technology_alignment.per_process[].sap_architecture_limitation`.
- `NOT_APPLICABLE` — an authoritative application inventory covers the in-scope
  processes and lists no SAP product. The SAP dimension is `NOT_APPLICABLE`.
- `NOT_ASSESSED` — it is not known whether SAP is in scope (incomplete or no
  inventory). The SAP dimension is `NOT_ASSESSED`; do not assume either way.

The engagement status is `APPLICABLE` if any process is applicable; otherwise
`NOT_ASSESSED` if any process is unknown; otherwise `NOT_APPLICABLE`. A mixed
landscape can therefore contain a scored SAP dimension for one process and
`NOT_APPLICABLE` for another. An applicable or not-applicable process status
needs source evidence. Unknown status must state the missing evidence in `basis`.

External SAP documentation (architecture, Clean Core, BTP, Integration Suite),
when accessible, is a comparison framework and never evidence that a capability
exists at the client. If it is not accessible, record that as a limitation. If
evidence on custom code, Z objects or extensions is missing, show
"Inconclusive" and say what is missing.

### 4.3 Shadow IT
Do not call a tool Shadow IT unless a source proves it is unauthorized. A tool
that appears in the approved IT inventory with a named owner is a
business-owned or peripheral tool. Use `CANDIDATE` for a suspected case and
`CONFIRMED` only with `evidence_ids` that prove it. Describe a missing control
(for example no release control) as a governance exposure, not as Shadow IT.

### 4.4 Out of scope
Profile only processes with `in_assessment_scope: true`. Observed-only
processes get no application profiling; list them under `coverage_summary`.
**No target roadmap, action plan, phases, migration proposals or
recommendations anywhere.** Do not suggest modules to adopt.

---

## 5. Output files and JSON contract

All JSON uses UTF-8, `"schema_version": "0.1"`, stable string IDs, arrays for
lists, and `null` (plus an open question) for unknown values.

| File | Step | Purpose |
|---|---|---|
| `tech-input-review.md` | 1 | Context sheet and input-quality sheet for the first gate |
| `application-review.md` | 2 | Application inventory for the second gate |
| `technology-inventory.json` | 3 | Canonical data (single source of truth) |
| `tech-diagnostic-review.md` | 3 | Diagnostic summary for the third gate |
| `tech_stack.md` / `tech_stack.html` | 4 | Final deliverables (projections of the JSON) |

**IDs.** Applications: `APP-NN`. Integrations: `I-NN`. Both are global, never
process-specific or descriptive (no `APP-CROSS-PROCESS`, no names). Evidence and
source lists contain **only source IDs from the manifest**: an application or
integration ID is never an evidence ID.

**`technology-inventory.json`** required keys: `schema_version`, `applications`,
`coverage`, `integrations`, `sap_scope`, `technology_alignment`,
`technology_exposure`, `shadow_it_classification`, `coverage_summary`,
`limitations`.

| Block | Fields |
|---|---|
| `applications[]` | `application_id`, `name`, `category`, `version` (or `null`), `evidence_status` (section 2), `source_ids`, `supported_process_ids`; recommended `version_status`, `owner`, `owner_status`, `active_capabilities`, `countries`, `integration_method`, `users`, `notes` |
| `coverage[]` | `application_id`, `process_id`, `capability`, `status` (`COVERED`/`PARTIAL`/`MISSING`/`OUT_OF_SCOPE_OBSERVED`/`UNRESOLVED`), `evidence_ids`; optional `countries` |
| `integrations[]` | `integration_id`, `from_application_id`, `to_application_id`, `method`, `status`, `source_ids`, `process_ids`; optional `frequency`, `data`, `owner` |
| `sap_scope` | engagement `status` (`APPLICABLE`/`NOT_APPLICABLE`/`NOT_ASSESSED`), `basis`, `evidence_ids`, and `per_process[]` with exactly one row per in-scope process |
| `sap_scope.per_process[]` | `process_id`, `status`, `basis`, `evidence_ids`; applicable and not-applicable statuses require source evidence |
| `technology_alignment` | `calculation` = `"lowest_scored_applicable_dimension"`; `per_process[]` |
| `technology_alignment.per_process[]` | `process_id`, `technology_alignment_level` (1, 2, 3 or `"NOT_ASSESSED"`), `label`, `dimension_levels` (four keys, each 1–3, `NOT_APPLICABLE` or `NOT_ASSESSED`), `level_set_by` (array of dimension keys), `basis`, `evidence_ids`; when SAP is applicable but architecture evidence cannot support a score, use `NOT_ASSESSED` and state the missing evidence in `sap_architecture_limitation` |
| `technology_exposure` | `findings[]` with `finding_id`, `process_id` (string or array), `finding`, `risk` (section 4.1), `evidence_ids`, and `missing_evidence` when `INCONCLUSIVE` |
| `shadow_it_classification` | `status`, optional `items[]` (`application_id`, `status` `CANDIDATE`/`CONFIRMED`, `evidence_ids`), `note` |
| `coverage_summary` | `in_scope_processes`, `observed_out_of_scope`, `applications_profiled`, `evidenced_integrations`, `coverage_gaps` — the two counts are computed |
| `limitations` | array of text |

Optional: `artifact`, `engagement`, `client_name`, `prepared`,
`reporting_language`, `upstream_basis`, `id_stability_note`, `open_questions_ref`.

```json
{
  "schema_version": "0.1",
  "sap_scope": {"status": "NOT_APPLICABLE", "basis": "Approved IT inventory lists no SAP product", "evidence_ids": ["TECH-01"],
    "per_process": [{"process_id": "P-001", "status": "NOT_APPLICABLE", "basis": "Approved IT inventory covers P-001 and lists no SAP product", "evidence_ids": ["TECH-01"]}]},
  "applications": [
    {"application_id": "APP-01", "name": "Customer Portal", "category": "Customer web portal",
     "version": "3.2", "evidence_status": "DOCUMENTED", "source_ids": ["TECH-01"],
     "supported_process_ids": ["P-001"]}
  ],
  "integrations": [
    {"integration_id": "I-01", "from_application_id": "APP-01", "to_application_id": "APP-02",
     "method": "API on submission", "status": "ACTIVE_DOCUMENTED", "source_ids": ["TECH-01"],
     "process_ids": ["P-001"]}
  ],
  "coverage": [
    {"application_id": "APP-01", "process_id": "P-001", "capability": "Request form",
     "status": "COVERED", "evidence_ids": ["TECH-01"]}
  ],
  "technology_alignment": {
    "calculation": "lowest_scored_applicable_dimension",
    "per_process": [
      {"process_id": "P-001", "technology_alignment_level": 2, "label": "Partial / Fragmented",
       "dimension_levels": {"integration_maturity": 2, "functionality_adoption": 3,
                            "data_governance": 3, "sap_architecture_alignment": "NOT_APPLICABLE"},
       "level_set_by": ["integration_maturity"], "basis": "Batch CSV outbound (I-02)",
       "evidence_ids": ["TECH-01"]}
    ]
  },
  "technology_exposure": {"findings": [
    {"finding_id": "TE-01", "process_id": "P-001", "finding": "Weekly, not real-time, dashboard",
     "risk": "MEDIUM", "evidence_ids": ["TECH-01"]},
    {"finding_id": "TE-02", "process_id": ["P-001", "P-002"], "finding": "License utilization not supplied",
     "risk": "INCONCLUSIVE", "evidence_ids": ["TECH-01"], "missing_evidence": "License utilization and uptime reports"}
  ]},
  "shadow_it_classification": {"status": "NONE_CLASSIFIED", "items": []},
  "coverage_summary": {"in_scope_processes": ["P-001"], "observed_out_of_scope": [],
                       "applications_profiled": 1, "evidenced_integrations": 1, "coverage_gaps": []},
  "limitations": []
}
```
(The example is shortened; a real file covers every in-scope process.) Extra
fields are allowed; keep the keys above. Downstream capabilities read this
file: keep IDs identical.

---

## 6. Markdown report (`tech_stack.md`)

A projection of `technology-inventory.json`; never add a value that is not in
it. Language: the reporting language in `engagement-scope.json` (default
Spanish). Sections, in order:

1. **Executive summary** — overview of the ecosystem, degree of fragmentation and
   core systems; technology alignment per process (Alignment 1/2/3, label, the
   dimension that sets it, how many dimensions it rests on); main exposure and
   technical debt (manual entry, spreadsheets, integration gaps) *as evidenced*.
2. **Technology coverage by process** — table: area, APQC L1, L2, L3 (only
   verified codes, else "Not mapped"), supporting systems, alignment, and
   **risk (HIGH / MEDIUM / LOW / INCONCLUSIVE) with the evidence-based
   explanation**.
3. **Inventory and capability matrix** — application, category, supported
   processes, active capabilities, integration method, evidence status, gap or
   technical debt (or "Inconclusive").
4. **Architecture diagnostic** — integration patterns (APIs vs files vs manual),
   Clean Core/SAP status (`NOT_APPLICABLE`, `NOT_ASSESSED` or findings), single
   source of truth, automation capabilities identified. Facts only; no
   recommendations.
5. **Evidence gaps and review decisions** — inconclusive attributes (application,
   attribute, missing evidence); accepted limitations with reviewer decision and
   date; processes or systems where SAP checks do not apply.
6. **Method and references** — the rubric used, official SAP sources consulted (or
   the limitation that none were accessible), and the statement that the risk
   is technology/architecture only.

Prohibited: target roadmap, action plan, phases, "low-hanging fruit", migration
or module-adoption proposals, "Critical" risk, Shadow IT assertions without
proof.

---

## 7. Counting rule

Every number (applications, integrations, coverage rows, alignment levels) comes
from the validator's `TECH SUMMARY` line and the JSON it checks. Never count by
hand, and never recount in a later capability: consolidation copies these
numbers. The validator also checks every count written in a file you pass to it.

---

## 8. HTML dashboard (`tech_stack.html`)

Use the supplied `template_html.html` as the base: dark mode, Globant palette,
self-contained, no external dependencies, four sections (Summary, Processes,
Systems & Capabilities, Architecture), the footer card that explains the risk
rating, and an ES ↔ EN toggle. It is a **placeholder template**: replace every
bracketed field (`[Client Name]` / `[Nombre del Cliente]`, `[AREA_KEY]`,
`[Proceso]`, `[Sistema]`, `[Dato]`, and so on) with real data, in **both**
languages. Keep the structure, CSS and JS logic; add nothing external.
For each client-specific field with `data-es` and `data-en` (client name,
scope, KPI narratives, Clean Core finding, gap, architecture badges and
reference, footer), replace both attributes with evidence-backed text. The
language toggle reads those attributes so it preserves the findings. Update
the corresponding visible text to the chosen default language. Use the same
client name in both attributes.

**Required content:** KPI cards; executive summary; processes table with
filters by **Area**, **Level** (APQC L1/L2/L3 only where the data exists; never
invent L3; "Not available in the inputs" otherwise) and **Risk**, combinable;
Risk / Coverage column keeping the qualitative explanation; systems inventory;
architecture block (integration, Clean Core/SAP, single source of truth,
automation); a visible legend that the rating is technology/architecture risk
and not financial, fraud or compliance risk; the human-in-the-loop notice.

**Adjustments the template needs (apply when rendering):**
1. Add an `inconclusive` option to the Risk filter and an `INCONCLUSIVE` badge
   style; the template only offers high/medium/low.
2. In the Systems table, the "Nivel" column carries technology alignment, not
   APQC depth. Label it "Alignment" and show "Alignment 1/2/3" or
   "Inconclusive" instead of `L1/L2/L3`.
3. Label the indicator "Technology alignment" (not "Madurez tecnológica" or
   "Interpretación de la madurez"), consistent with section 3.1.
4. The risk legend must read "technology/architecture risk" without implying
   that SAP applies; mention SAP principles only where `sap_scope` is
   `APPLICABLE`.
5. The Integration and Clean Core badges show `Alignment 1/2/3`, `Aligned`,
   `Partial`, `Inconclusive`, `Not applicable` or `Not assessed` as the data
   says.

**Language.** The report and the dashboard default language is the reporting
language of the engagement (Spanish if none is stated); both languages must be
fully populated.

**Leftover scan (run before declaring the render done).** The validator (section 9)
fails the render if the HTML or Markdown still contains any bracketed template
placeholder or any roadmap heading.

---

## 9. Validator (run before the diagnostic gate and after render)

Use the bundled validator at `.agents/skills/profiling-process-tech-stack/assets/validate_techstack.py` and run
`python3 .agents/skills/profiling-process-tech-stack/assets/validate_techstack.py <output-folder> [file.md|file.html ...] [--final]`.
It reads `technology-inventory.json`, `process-inventory.json` and
`engagement-scope.json` from the output folder by default; `--inventory` and `--scope` override the upstream paths. Any `ERROR` blocks submission. Use
`--final` for the diagnostic gate and the render. Passing the generated files
makes it check their counts, placeholders and forbidden content. If no shell is
available, do the same checks by hand and record each result.

**Stepwise path note:** The upstream `process-inventory.json` and `engagement-scope.json` live in the Maturity output folder. Pass `--inventory <path>` and `--scope <path>` when they are not in `<output-folder>`. The options can appear after the generated-file paths.

```python

import json, re, sys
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
T, I, S = J(f"{D}/technology-inventory.json"), J(INVENTORY_PATH), J(SCOPE_PATH)
errs, warns = [], []
E, W = errs.append, warns.append
pids = lambda v: [v] if isinstance(v, str) else list(v or [])
EVS = ("DOCUMENTED", "DECLARED", "INFERRED", "INCONCLUSIVE")
RISK = ("HIGH", "MEDIUM", "LOW", "INCONCLUSIVE")
COV = ("COVERED", "PARTIAL", "MISSING", "OUT_OF_SCOPE_OBSERVED", "UNRESOLVED")
DIMS = ("integration_maturity", "functionality_adoption", "data_governance", "sap_architecture_alignment")
LABEL = {1: "Low / Manual", 2: "Partial / Fragmented", 3: "Optimal / Integrated"}
APP, INT = re.compile(r"^APP-\d{2,}$"), re.compile(r"^I-\d{2,}$")
scope = [p["process_id"] for p in I["processes"] if p.get("in_assessment_scope")]
src = {s["source_id"] for s in S.get("source_manifest", {}).get("sources", [])}

for k in ("applications", "coverage", "integrations", "limitations"):
    if not isinstance(T.get(k), list): E(f"'{k}' must be an array")
for k in ("sap_scope", "technology_alignment", "technology_exposure", "shadow_it_classification", "coverage_summary"):
    if not isinstance(T.get(k), dict): E(f"'{k}' must be an object")
if T.get("schema_version") != "0.1": E("schema_version must be '0.1'")
if errs:
    print(*[f"ERROR {e}" for e in errs], "RESULT FAIL", sep="\n"); sys.exit(1)

def ev_list(where, ids):
    for e in ids or []:
        if APP.match(str(e)) or INT.match(str(e)): E(f"{where}: application/integration ID {e} used in an evidence list (evidence lists hold source IDs only)")
        elif e not in src: E(f"{where}: {e} not in source manifest")

apps, ints = {}, {}
for a in T["applications"]:
    i = a.get("application_id", "")
    if not APP.match(str(i)): E(f"application_id {i!r} must look like APP-01 (global, not descriptive or process-specific)")
    if i in apps: E(f"duplicate application_id {i}")
    apps[i] = a
    if a.get("evidence_status") not in EVS: E(f"{i}: invalid evidence_status {a.get('evidence_status')!r}")
    ev_list(i, a.get("source_ids"))
    for p in a.get("supported_process_ids") or []:
        if p not in scope: E(f"{i}: supported process {p} is not in assessment scope")
for g in T["integrations"]:
    i = g.get("integration_id", "")
    if not INT.match(str(i)): E(f"integration_id {i!r} must look like I-01")
    if i in ints: E(f"duplicate integration_id {i}")
    ints[i] = g
    for k in ("from_application_id", "to_application_id"):
        if g.get(k) not in apps: E(f"{i}: {k} {g.get(k)!r} is not an application")
    ev_list(i, g.get("source_ids"))
    for p in pids(g.get("process_ids")):
        if p not in scope: E(f"{i}: process {p} is not in assessment scope")
for c in T["coverage"]:
    w = f"coverage {c.get('application_id')}/{c.get('process_id')}"
    if c.get("application_id") not in apps: E(f"{w}: unknown application")
    if c.get("process_id") not in scope and c.get("status") != "OUT_OF_SCOPE_OBSERVED": E(f"{w}: process not in assessment scope")
    if c.get("status") not in COV: E(f"{w}: invalid status {c.get('status')!r}")
    ev_list(w, c.get("evidence_ids"))

# SAP scope
sp = T["sap_scope"]
if sp.get("status") not in ("APPLICABLE", "NOT_APPLICABLE", "NOT_ASSESSED"): E(f"sap_scope.status invalid: {sp.get('status')!r}")
if not sp.get("basis"): E("sap_scope.basis is required")
ev_list("sap_scope", sp.get("evidence_ids"))
sap_rows = sp.get("per_process")
if not isinstance(sap_rows, list):
    E("sap_scope.per_process must be an array with one row per in-scope process")
    sap_rows = []
sap_by_process = {}
for row in sap_rows:
    p = row.get("process_id")
    if p not in scope: E(f"sap_scope.per_process: {p!r} is not in assessment scope")
    if p in sap_by_process: E(f"sap_scope.per_process: duplicate process {p}")
    sap_by_process[p] = row
    if row.get("status") not in ("APPLICABLE", "NOT_APPLICABLE", "NOT_ASSESSED"):
        E(f"sap_scope.per_process {p}: invalid status {row.get('status')!r}")
    if not row.get("basis"): E(f"sap_scope.per_process {p}: basis is required")
    ev_list(f"sap_scope.per_process {p}", row.get("evidence_ids"))
    if row.get("status") in ("APPLICABLE", "NOT_APPLICABLE") and not row.get("evidence_ids"):
        E(f"sap_scope.per_process {p}: {row.get('status')} requires evidence_ids")
for p in scope:
    if p not in sap_by_process: E(f"sap_scope.per_process: missing process {p}")
statuses = {row.get("status") for row in sap_rows}
expected_sap_status = "APPLICABLE" if "APPLICABLE" in statuses else "NOT_ASSESSED" if "NOT_ASSESSED" in statuses else "NOT_APPLICABLE"
if sap_rows and sp.get("status") != expected_sap_status:
    E(f"sap_scope.status must be {expected_sap_status} from per_process statuses")

# alignment: lowest scored applicable dimension, never the maturity aggregation
ta = T["technology_alignment"]
if ta.get("calculation") != "lowest_scored_applicable_dimension": E("technology_alignment.calculation must be 'lowest_scored_applicable_dimension'")
rows = {r.get("process_id"): r for r in ta.get("per_process", [])}
for p in scope:
    r = rows.get(p)
    if not r: E(f"{p}: missing technology_alignment record"); continue
    for bad in ("maturity_level", "modal_level", "mode_lowest_tie"):
        if bad in r: E(f"{p}: alignment record contains maturity field '{bad}' (alignment and maturity are never mixed)")
    dl = r.get("dimension_levels") or {}
    if set(dl) != set(DIMS): E(f"{p}: dimension_levels must have exactly {list(DIMS)}")
    for d, v in dl.items():
        if v not in (1, 2, 3, "NOT_APPLICABLE", "NOT_ASSESSED"): E(f"{p}: {d} invalid value {v!r}")
    sd = dl.get("sap_architecture_alignment")
    sap_status = sap_by_process.get(p, {}).get("status")
    if sap_status in ("NOT_APPLICABLE", "NOT_ASSESSED") and sd != sap_status:
        E(f"{p}: sap_architecture_alignment must be {sap_status} (process SAP scope)")
    if sap_status == "APPLICABLE" and sd == "NOT_APPLICABLE":
        E(f"{p}: applicable SAP architecture alignment cannot be NOT_APPLICABLE")
    if sap_status == "APPLICABLE" and sd == "NOT_ASSESSED" and not str(r.get("sap_architecture_limitation") or "").strip():
        E(f"{p}: unscored applicable SAP architecture needs sap_architecture_limitation")
    sc = {d: v for d, v in dl.items() if v in (1, 2, 3)}
    exp = min(sc.values()) if sc else "NOT_ASSESSED"
    if r.get("technology_alignment_level") != exp: E(f"{p}: technology_alignment_level {r.get('technology_alignment_level')!r} != lowest scored applicable dimension ({exp})")
    if sc and sorted(r.get("level_set_by") or []) != sorted(d for d, v in sc.items() if v == exp):
        E(f"{p}: level_set_by {r.get('level_set_by')} != computed {sorted(d for d, v in sc.items() if v == exp)}")
    if sc and r.get("label") != LABEL[exp]: E(f"{p}: label {r.get('label')!r} should be {LABEL[exp]!r}")
    ev_list(f"{p} alignment", (r.get("evidence_ids") or []) + (r.get("basis_sources") or []))
    if len(sc) < (4 if sap_status == "APPLICABLE" else 3):
        W(f"{p}: overall alignment rests on {len(sc)} scored dimension(s); state this in the report")

# exposure
fid = set()
for f in T["technology_exposure"].get("findings", []):
    w = f"finding {f.get('finding_id')}"
    if f.get("finding_id") in fid: E(f"duplicate finding_id {f.get('finding_id')}")
    fid.add(f.get("finding_id"))
    if f.get("risk") not in RISK: E(f"{w}: invalid risk {f.get('risk')!r} (HIGH, MEDIUM, LOW, INCONCLUSIVE)")
    for p in pids(f.get("process_id")):
        if p not in scope: E(f"{w}: process {p} is not in assessment scope")
    ev_list(w, f.get("evidence_ids"))
    if f.get("risk") in ("HIGH", "MEDIUM", "LOW") and not f.get("evidence_ids"): E(f"{w}: {f['risk']} risk needs evidence_ids")
    if f.get("risk") == "INCONCLUSIVE" and not str(f.get("missing_evidence") or "").strip(): E(f"{w}: INCONCLUSIVE requires missing_evidence")

# shadow IT
for it in T["shadow_it_classification"].get("items", []):
    if it.get("application_id") not in apps: E(f"shadow_it item: unknown application {it.get('application_id')}")
    if it.get("status") not in ("CANDIDATE", "CONFIRMED"): E(f"shadow_it {it.get('application_id')}: invalid status {it.get('status')!r}")
    if it.get("status") == "CONFIRMED" and not it.get("evidence_ids"): E(f"shadow_it {it.get('application_id')}: CONFIRMED needs evidence_ids proving it is unauthorized")
    ev_list(f"shadow_it {it.get('application_id')}", it.get("evidence_ids"))

# computed counts
cs = T["coverage_summary"]
if cs.get("applications_profiled") != len(apps): E(f"coverage_summary.applications_profiled {cs.get('applications_profiled')} != {len(apps)}")
if cs.get("evidenced_integrations") != len(ints): E(f"coverage_summary.evidenced_integrations {cs.get('evidenced_integrations')} != {len(ints)}")
ok_app = {len(apps), *[sum(1 for a in apps.values() if p in (a.get("supported_process_ids") or [])) for p in scope]}
ok_int = {len(ints), *[sum(1 for g in ints.values() if p in pids(g.get("process_ids"))) for p in scope]}
PH = re.compile(r"\[(?:Client Name|Nombre del Cliente|AREA_KEY|Area[^\]]*|Área[^\]]*|Proceso|Sistema[^\]]*|Dato|Alto/Medio/Bajo|high/medium/low|_lang|Supported[^\]]*|Gap[^\]]*|Evidencia[^\]]*|Estado[^\]]*|Uso sustentado|Capacidad identificada|archivos[^\]]*|files[^\]]*|Countries[^\]]*|Breakdown[^\]]*|Aligned[^\]]*|Alineado[^\]]*|L1/L2/L3[^\]]*|L3 Codes|Explanation[^\]]*|Core ERP|Code[^\]]*)\]|\{\{")
for f in FILES:
    t = open(f, encoding="utf-8", errors="replace").read()
    for n in map(int, re.findall(r"(\d+)\s+applications", t, re.I)):
        if n not in ok_app: E(f"{f}: states {n} applications; computed {len(apps)} total")
    for n in map(int, re.findall(r"(\d+)\s+integrations", t, re.I)):
        if n not in ok_int: E(f"{f}: states {n} integrations; computed {len(ints)} total")
    if PH.search(t): E(f"{f}: unresolved template placeholder {PH.search(t).group(0)!r}")
    if re.search(r"(?im)^#+\s.*(roadmap|action plan)|<h[1-6][^>]*>[^<]*(roadmap|action plan)|phase\s*[123]\b[^\n]{0,40}month", t): E(f"{f}: contains a roadmap / action plan section (not allowed)")
    if re.search(r"(?i)critical risk", t): E(f"{f}: uses 'Critical Risk' (allowed risk values: HIGH, MEDIUM, LOW, INCONCLUSIVE)")

al = "; ".join(f"{p}: Alignment {rows[p].get('technology_alignment_level')} (set by {', '.join(rows[p].get('level_set_by') or [])})" for p in scope if p in rows)
line = f"{len(apps)} applications, {len(ints)} integrations, {len(T['coverage'])} coverage rows; SAP scope {sp.get('status')}; {al}"
for w in warns: print("WARN ", w)
for e in errs: print("ERROR", e)
print(f"TECH SUMMARY (paste verbatim): {line}")
print("RESULT", "FAIL" if errs else "PASS", f"- {len(errs)} error(s)")
sys.exit(1 if errs else 0)
```

---

## 10. Open items (decide with the reviewer)

1. **Alignment naming.** The original used "Level 1/2/3" for alignment, the same
   words as APQC depth (L1/L2/L3) and maturity (L1–L5), and the dashboard used
   the badge `L1/L2/L3` for all three. Section 3.1 renames alignment to
   "Alignment 1/2/3". Confirm the wording.
2. **Alignment aggregation.** Lowest scored applicable dimension, as the
   engagement standards state; the maturity capability uses the mode. They are
   deliberately different and the validator enforces each.
3. **New fields.** `sap_scope`, `calculation`, `level_set_by` and
   `missing_evidence` on `INCONCLUSIVE` findings are additions to the engagement
   contract. They need to be added to the shared artifact contract.
4. **`NOT_APPLICABLE` vs `NOT_ASSESSED` for SAP.** `NOT_APPLICABLE` is valid only
   when an authoritative inventory shows no SAP; otherwise `NOT_ASSESSED`.
   Confirm the demo's IT inventory is complete enough to justify
   `NOT_APPLICABLE`. This is separate from the Standardization Index `SSC`
   decision, which belongs to the benchmark capability.
5. **Dashboard template.** Section 8 lists five adjustments the supplied
   template needs. They are applied at render time; patching the template file
   itself would be more robust.
6. **Process-level `process_id` type** in findings is a string or an array, kept
   as in the other capabilities to avoid breaking downstream readers.
