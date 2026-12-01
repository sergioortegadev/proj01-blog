# Maturity Diagnostic — Context Pack (v2.0)

Single reference file for the Maturity Diagnostic skill. It replaces the former
`evidence_rules`, `input_checklist`, `process_taxonomy`, `questionnaire_repository`
and `template_markdown` files. Place it in the project's `context-pack/` folder
as `maturity-context-pack.md`.

**Authority order when sources disagree:** approved engagement scope >
this pack > general knowledge. Never resolve a disagreement silently: record it
as an open question.

**Contents:** 1 Inputs · 2 Questionnaire · 3 Scoring rules · 4 Evidence and
confidence · 5 Missing data and RACI · 6 APQC taxonomy · 7 Output files and JSON
contract · 8 Markdown deliverable · 9 HTML dashboard · 10 Validator · 11 Open items

---

## 1. Inputs

**Accepted formats:** `.pdf`, `.jpg`, `.jpeg`, `.png`, `.doc`, `.docx`, `.xls`,
`.xlsx`, `.html`. Flowcharts and screenshots need enough resolution to be read.
Documents must be the most current version available.

| Class | Items |
|---|---|
| **Mandatory** | Process documentation (manuals, procedures, process sheets, work instructions, flowcharts); documentary evidence (screenshots, execution records, templates, real reports); scope identification (industry and country/countries); completed maturity questionnaire |
| **Conditional** | Organizational structure and RACI. Request when available; if absent, say so and let the reviewer provide it or accept continuing without it. Absence never blocks the diagnostic or lowers maturity |
| **Optional** | Internal regulations and policies; previous maturity diagnostics; KPI dashboards or historical metrics |

**Readability.** Assess every file. An unreadable file is named explicitly in
the intake review; the reviewer either supplies a replacement or accepts
continuing without it. Never read around an unreadable file.

---

## 2. Questionnaire (20 questions, 6 dimensions)

| Dimension key | Questions |
|---|---|
| `STRATEGY` | Q1–Q3 |
| `GOVERNANCE` | Q4–Q7 |
| `METHODOLOGY` | Q8–Q10 |
| `PEOPLE` | Q11–Q13 |
| `TECHNOLOGY` | Q14–Q18 |
| `METRICS` | Q19–Q20 |

**Strategy and Planning**
1. *Strategic alignment:* Are the activities of this process formally aligned with the organization's corporate objectives and policies?
2. *Planning and budget:* Is there formal planning (objectives, budget allocation) that is periodically reviewed?
3. *Performance objectives:* Are specific performance objectives and targets defined for this process?

**Governance and Risk**
4. *Policies and rules:* Are the policies governing the process written, communicated, and verified for compliance?
5. *Risk management:* Are the operational risks of the process identified, documented, and actively controlled?
6. *Regulatory compliance (industry / country):* Are applicable regulations, certifications, or standards identified and complied with according to the industry and country of operation?
7. *Document versioning:* Is there a formal mechanism to update and version process documentation?

**Methodology and Processes**
8. *Standardization and process sheets:* Is the process documented, standardized, and accessible to those who execute it?
9. *Process owner authority:* Is there an identified leader/owner with authority over process management?
10. *Continuous improvement:* Is there a formal mechanism for periodic review and optimization of the process?

**People and Organization**
11. *Role clarity:* Are roles and responsibilities clearly defined, communicated, and accepted?
12. *Training and change management:* Does the team receive ongoing training on the process and show openness to change?
13. *User experience:* Do executors perceive the current tools and procedures as easy to use?

**Technology (RPA, AI and Agentic)**
14. *Systems integration:* Are the systems supporting the process integrated with each other?
15. *Robotic automation (RPA):* What level of rules-based/RPA automation does the process have?
16. *Artificial intelligence (AI):* Are AI tools (generative/predictive) used to support execution or decision-making?
17. *Agentic systems:* Are there autonomous AI agents executing workflows with human supervision (human-in-the-loop)?
18. *Technology governance:* Is there enterprise architecture supervision and technological innovation oversight for the process?

**Measurement and Metrics (KPIs)**
19. *Control dashboards (KPIs):* Are quantitative performance indicators defined and monitored in real time?
20. *Cycle times and errors:* Are execution time, transaction volume, and error rate explicitly measured?

---

## 3. Scoring rules

**Scale (internal methodology; not a Gartner or APQC scale):**

| Level | Name | Anchor |
|---|---|---|
| L1 | Initial | Informal, undocumented, dependent on specific individuals |
| L2 | Repeatable | Some order and routine, but no consolidated formal artifacts |
| L3 | Defined | Documented, standardized, formally communicated |
| L4 | Managed | Actively measured with quantitative data and control dashboards |
| L5 | Optimized | Systematic continuous improvement, high automation, AI, agility |

1. Score each in-scope process on each of the six dimensions independently.
2. Propose the **highest anchor supported by the questionnaire answers** and
   list the answers (`question_ids`) that determine it.
3. If the answers do not distinguish adjacent anchors, set
   `maturity_level: "PENDING_REVIEW"` with `confidence: "LOW"`. Do not guess.
   The reviewer decides at the scoring gate.
4. **Overall maturity per process** = the level with the highest frequency among
   its six approved dimension levels; on a tie, the **lowest** tied level.
   Stored as `calculation: "mode_lowest_tie"`. No averages, weights, decimals,
   or organization-wide score across processes; report the distribution of
   processes by level instead. The radar chart never calculates anything.
5. **Diagnostic comparison reference is always L5.** Gap = `L_current → L5`;
   no gap if already L5. This is a diagnostic distance, not a client-approved
   transformation target, roadmap or committed goal.
6. Never reduce a declared level because documents are missing (section 4).

---

## 4. Evidence and confidence

### 4.1 Sources
Methodological references come only from official public sources of **APQC**
(process classification), **Gartner** (internal double-check of questionnaire
answers only) and **CMMI** (when applicable). No blogs, aggregators, opinion
articles or unverified secondary sources. External frameworks never prove
client behavior.

### 4.2 Gartner double-check
Use only when an official public Gartner framework or criterion directly
applies to the context and dimension. Analyze the same questionnaire answers.
Gartner never yields a second score and never reinterprets documents. Outcomes:
consistent → keep the level; not comparable → keep the level; material
inconsistency with explicit criteria → flag for the reviewer with the reason.
Do not force equivalences between scales.
If no applicable official public criterion was supplied or verified, mark the
framework, applicability and conclusion **Not assessed**, keep the approved
level, and state which source is missing. Use **Not applicable** only when an
identified criterion is demonstrably outside the process or dimension scope.

### 4.3 Confidence matrix (derived, never chosen)
For each process × dimension, classify the determining answers against the
documentary sources and record `evidence_status`. Confidence follows:

| `evidence_status` | Meaning | `confidence` |
|---|---|---|
| `DIRECT` | Every determining answer has consistent, direct documentary support | `HIGH` |
| `PARTIAL` | Some determining answers are documented, others are declarations only | `MEDIUM` |
| `NONE` | No determining answer is documented (Unbacked Declaration) | `LOW` |
| `CONTRADICTED` | A document contradicts a determining answer, unresolved | `LOW` |

Also: empty `evidence_ids` → `LOW`; `PENDING_REVIEW` → `LOW`. An answer the
level does not rest on does not lower confidence; note it in `observations`.
Lack of evidence changes confidence only; it is never evidence of low maturity.

### 4.4 Field meanings (never mix)
| Field | Holds | Affects confidence |
|---|---|---|
| `evidence_ids` | Source IDs from the manifest that support the determining answers | Yes |
| `missing_evidence` | Documents that, if supplied, would raise confidence. Empty for `HIGH`; required for `MEDIUM` and `LOW` | Yes |
| `observations` | Client-practice notes (an absent practice, a known variation) | No |

### 4.5 Counting
Confidence counts in any text come from the validator's `CONFIDENCE SUMMARY`
line (section 10), pasted verbatim. Never count by hand.

---

## 5. Missing data and RACI

- Never infer Area, Country, RACI or L2/L3 APQC codes. Use `null` plus an open
  question, or the text "Not identified in the documentation".
- If a process has no RACI: say so once for all affected processes, offer
  *provide it* or *continue without it*. If continuing, mark "RACI not
  available" and state in the report that the analysis ran without it.
- Missing RACI never changes a maturity level. A documented "Not identified" or
  "RACI not available" is not a QA failure.
- Keep multiplicity: a process run in several areas or countries keeps every
  value (arrays), never one collapsed value.
- Separate processes identified in the documents from those inside the approved
  assessment scope (`in_assessment_scope`). Only in-scope processes are scored.

---

## 6. APQC taxonomy (provisional, top level only)

Supplied top-level list (PCF v8.0 naming as used by this engagement). It is not
a complete L2/L3 codebook. Verify the official source and usage rights before
publishing codes beyond these categories.

1.0 Develop Vision and Strategy · 2.0 Develop and Manage Products and Services ·
3.0 Market and Sell Products and Services · 4.0 Manage Supply Chain for Physical
Products · 5.0 Deliver Services · 6.0 Manage Customer Service · 7.0 Develop and
Manage Human Resources · 8.0 Manage Information Technology · 9.0 Manage
Financial Resources · 10.0 Acquire, Construct, and Manage Assets · 11.0 Manage
Enterprise Risk, Compliance, Remediation, and Resiliency · 12.0 Manage External
Relationships · 13.0 Develop and Manage Business Capabilities

Rules: use these names and codes exactly; an unmappable process gets
`apqc_code: null` plus an open question; never derive L2/L3 codes from a
process name; keep `apqc_level` (taxonomy depth) distinct from
`maturity_level` (L1–L5).

---

## 7. Output files and JSON contract

Write all files to the capability output folder. Every JSON uses UTF-8,
`"schema_version": "0.1"`, stable string IDs, arrays instead of prose
packed in one field, and `null` (plus an open question) for unknown values.
Process IDs, source IDs and APQC mappings never change downstream without
reviewer approval.

| File | Step | Purpose |
|---|---|---|
| `intake-review.md` | 1 | Intake summary for the intake gate |
| `engagement-scope.json` | 1 | Client, industry, countries, in-scope process names, `source_manifest` |
| `process-inventory.json` | 2 | Master inventory |
| `maturity-assessment.json` | 3 | Canonical scores (single source of truth) |
| `maturity-scoring-review.md` | 3 | Review text for the scoring gate |
| `maturity_analysis.md` / `.html` | 5 | Final deliverables (projections of the JSON) |

**`engagement-scope.json`** — required: `schema_version`, `client_name`,
`industry`, `countries`, `in_scope_process_names`, `source_manifest`.
`source_manifest.sources[]` records: `source_id`, `path_or_url`, `date`,
`readability`, `role`.

**`process-inventory.json`** — required: `schema_version`, `processes[]`, each
with `process_id`, `name`, `in_assessment_scope` (boolean), `areas[]`,
`countries[]`, `apqc_code`, `apqc_name`, `source_ids[]`. Recommended:
`apqc_level`, `raci_status`, `owner`, `evidence_status`, `notes`.

**`maturity-assessment.json`** — required: `schema_version`, `assessments`,
`process_overall`.

> **ONE flat array.** Every record for every in-scope process lives in the single
> top-level `assessments` array: exactly six records (one per dimension) per
> in-scope process. Never create per-process arrays or fields such as
> `p001_assessments` / `p002_assessments`, and never nest records inside a
> process object. Group by process only when rendering.

Allowed `dimension` values: `STRATEGY`, `GOVERNANCE`, `METHODOLOGY`, `PEOPLE`,
`TECHNOLOGY`, `METRICS`. Allowed `maturity_level`: `L1`–`L5`, or
`PENDING_REVIEW` in drafts only.

```json
{
  "schema_version": "0.1",
  "assessments": [
    {
      "process_id": "P-001",
      "dimension": "STRATEGY",
      "maturity_level": "L3",
      "confidence": "MEDIUM",
      "evidence_status": "PARTIAL",
      "question_ids": ["Q1", "Q3"],
      "evidence_ids": ["POL-01", "SOP-01"],
      "missing_evidence": "Q2 budget is declaration only; no approved budget record supplied.",
      "observations": "No numeric performance target is documented (Q3)."
    }
  ],
  "process_overall": [
    {
      "process_id": "P-001",
      "maturity_level": "L3",
      "calculation": "mode_lowest_tie",
      "dimension_levels": {"STRATEGY": "L3", "GOVERNANCE": "L3", "METHODOLOGY": "L3",
                           "PEOPLE": "L3", "TECHNOLOGY": "L2", "METRICS": "L3"}
    }
  ]
}
```
(The example shows one record; a real file has all six per in-scope process.) Extra fields (gaps, role perception, Gartner contrast,
limitations) are allowed; the keys above must be kept. Downstream capabilities
read this file: keep IDs identical.

---

## 8. Markdown deliverable (`maturity_analysis.md`)

Projection of `maturity-assessment.json`; never add a value that is not in the
JSON. Language: the reporting language in `engagement-scope.json` (default
formal English). Required sections, in order:

1. **Organizational profile and executive summary** — client, industry, countries,
   areas, processes in scope, overall maturity per process, target L5, count of
   findings. State the overall rule (mode; lowest on tie; no average).
2. **Master process inventory** — process, APQC code and name, APQC level, area,
   country, RACI (or "RACI not available"), documentary source. Note which
   identified processes are outside the assessment scope.
3. **Scope mapping vs APQC** — evaluated process → code, name, L1 (L2/L3 `null`).
4. **Maturity by process and dimension** — per process: APQC, area, country, RACI,
   then a table (dimension, current, L5, gap `Lx → L5`, confidence
   High/Medium/Low, evidence/observations). State: no single level is computed
   by formula; overall is the mode.
5. **Evidence and gap matrix** — APQC process, dimension, L_current, L5, gap,
   available evidence, missing evidence, confidence. Then *Confidence
   summary*: paste the validator line verbatim.
6. **Findings and triangulation** — type, APQC process, dimension, description,
   confidence, evidence, and `Unbacked Declaration` where applicable.
7. **Analysis by user/role** — responses by Executor, Approver, Process Owner,
   Consulted; proximity to evidence (deviation only if a documented reference
   level exists, else: "It was not possible to determine proximity to
   documentary evidence"). Never alters a score.
8. **Gartner double-check** — framework or "Not assessed" when no official
   criterion is available ("Not applicable" requires an evidenced scope
   mismatch), applicability, conclusion, initial and final level,
   justification. Never a second result.
9. **QA and traceability** — PASS/FAIL with evidence for the eight checks in
   the skill, plus processes without RACI.
10. **Methodology and sources** — this pack, APQC list used, target L5.

Prohibited: redesign, To-Be, quick wins, prioritization, implementation plans.

---

## 9. HTML dashboard (`maturity_analysis.html`)

Self-contained single page, same data as the Markdown (100% content parity),
no placeholders such as `{{...}}`, no sample values. Required:

- Header: client, industry, countries, overall maturity per process, target L5.
- Cards for: master inventory (with APQC, area, country, RACI); radar chart by
  dimension (current vs L5, visualization only); summary by dimension with
  confidence badge (`confidence-high`, `confidence-medium`, `confidence-low` —
  all three styled); gap matrix by APQC process; role/perception analysis.
- Optional EN/ES toggle using paired `data-en` / `data-es` attributes.
- Chart library only from `cdn.jsdelivr.net` or `cdnjs.cloudflare.com`.
- If the engagement's branded `template_html.html` exists in the project, use it
  as the visual base and add the missing `.confidence-medium` style; otherwise
  build the page to this list.
- Escape every client-derived text and attribute value with HTML entity escaping
  before substitution (`html.escape(value, quote=True)`). Build row markup from
  fixed tags and escaped cell values. `data-dimension-values` must be a JSON
  array of six integers in 1–5. Keep client text out of JavaScript and preserve
  the template's fixed script. The validator checks the script, active HTML
  attributes/elements and chart values before delivery.

---

## 10. Validator (run before scoring, analysis and final preview gates)

Use the bundled validator at `.agents/skills/diagnosing-process-maturity/assets/validate_maturity.py` and run
`python3 .agents/skills/diagnosing-process-maturity/assets/validate_maturity.py <output-folder> [review.md|report.md|dashboard.html ...] [--final]`.
It reads `maturity-assessment.json`, `process-inventory.json` and
`engagement-scope.json` from the output folder by default; `--inventory` and `--scope` override the upstream paths. Any `ERROR` blocks submission. Use
`--final` for the analysis gate and the render. If no shell is available, do the
same checks by hand and record each result in the review.

**Stepwise path note:** The upstream `process-inventory.json` and `engagement-scope.json` live in the Maturity output folder. Pass `--inventory <path>` and `--scope <path>` when they are not in `<output-folder>`. The options can appear after the generated-file paths.

```python

import hashlib, json, re, sys
from collections import Counter
from html.parser import HTMLParser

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
FILES = [a for a in ARGS if a.endswith((".md", ".html"))]
DIMS = ["STRATEGY", "GOVERNANCE", "METHODOLOGY", "PEOPLE", "TECHNOLOGY", "METRICS"]
LV = ["L1", "L2", "L3", "L4", "L5"]
MAP = {"DIRECT": "HIGH", "PARTIAL": "MEDIUM", "NONE": "LOW", "CONTRADICTED": "LOW"}
J = lambda f: json.load(open(f, encoding="utf-8"))
A, I, S = J(f"{D}/maturity-assessment.json"), J(INVENTORY_PATH), J(SCOPE_PATH)
errs = []
E = errs.append
empty = lambda v: v in (None, "", [], {}) or (isinstance(v, str) and v.strip().lower() in ("none", "n/a", "-"))

if A.get("schema_version") != "0.1":
    E("schema_version must be '0.1'")
recs = A.get("assessments")
if not isinstance(recs, list):
    print("ERROR 'assessments' must be an array\nRESULT FAIL"); sys.exit(1)
for k, v in A.items():
    if k == "assessments":
        continue
    split = isinstance(v, list) and v and all(isinstance(x, dict) and "dimension" in x and "maturity_level" in x for x in v)
    if split or re.search(r"(^|_)assessments?$", k):
        E(f"assessment records outside the single 'assessments' array: field '{k}'")

scope = [p["process_id"] for p in I["processes"] if p.get("in_assessment_scope")]
src = {s["source_id"] for s in S.get("source_manifest", {}).get("sources", [])}
if len(recs) != 6 * len(scope):
    E(f"'assessments' has {len(recs)} records; expected {6 * len(scope)} (6 x {len(scope)} in-scope processes)")
by = {}
for r in recs:
    by.setdefault(r.get("process_id"), []).append(r)
for pid in by:
    if pid not in scope:
        E(f"{pid}: not an in-scope process")
for pid in scope:
    d = [r.get("dimension") for r in by.get(pid, [])]
    if sorted(map(str, d)) != sorted(DIMS):
        E(f"{pid}: needs exactly one record per dimension, found {d}")

for r in recs:
    t = f"{r.get('process_id')}/{r.get('dimension')}"
    c, lv, st = r.get("confidence"), r.get("maturity_level"), r.get("evidence_status")
    if lv not in LV + ["PENDING_REVIEW"]:
        E(f"{t}: invalid maturity_level {lv!r}")
    if FINAL and lv == "PENDING_REVIEW":
        E(f"{t}: PENDING_REVIEW not allowed in --final")
    if c not in MAP.values():
        E(f"{t}: invalid confidence {c!r}"); continue
    if st not in MAP:
        E(f"{t}: invalid evidence_status {st!r}")
    elif lv != "PENDING_REVIEW" and MAP[st] != c:
        E(f"{t}: evidence_status {st!r} requires confidence {MAP[st]}, found {c}")
    if empty(r.get("question_ids")):
        E(f"{t}: question_ids empty")
    ev = r.get("evidence_ids") or []
    for e in ev:
        if e not in src:
            E(f"{t}: evidence_id {e} not in source manifest")
    if not ev and c != "LOW":
        E(f"{t}: no evidence_ids, confidence must be LOW")
    if c == "HIGH" and not empty(r.get("missing_evidence")):
        E(f"{t}: HIGH cannot carry missing_evidence (practice notes go in observations)")
    if c != "HIGH" and empty(r.get("missing_evidence")):
        E(f"{t}: {c} requires missing_evidence")
    if lv == "PENDING_REVIEW" and c != "LOW":
        E(f"{t}: PENDING_REVIEW requires LOW confidence")

def mode(l):
    n = Counter(l); m = max(n.values())
    return min((x for x in n if n[x] == m), key=LV.index)

ov = {o.get("process_id"): o for o in A.get("process_overall", [])}
for pid in scope:
    o = ov.get(pid)
    if not o:
        E(f"{pid}: missing process_overall"); continue
    if o.get("calculation") != "mode_lowest_tie":
        E(f"{pid}: calculation must be 'mode_lowest_tie'")
    l = [r.get("maturity_level") for r in by.get(pid, [])]
    if len(l) == 6 and all(x in LV for x in l) and o.get("maturity_level") != mode(l):
        E(f"{pid}: process_overall should be {mode(l)} (mode, lowest on tie)")
    elif FINAL and not (len(l) == 6 and all(x in LV for x in l)):
        E(f"{pid}: process_overall not computable in --final")

n = Counter(r.get("confidence") for r in recs)
line = f"HIGH {n['HIGH']}, MEDIUM {n['MEDIUM']}, LOW {n['LOW']}"
pat = re.compile(r"HIGH\D{0,15}(\d+)\D{0,40}MEDIUM\D{0,15}(\d+)\D{0,40}LOW\D{0,15}(\d+)", re.I)
class DashboardSafetyParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.problems = []
        self.values = None
        self.scripts = []
        self.current_script = None

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag in ("iframe", "object", "embed", "form", "base"):
            self.problems.append(f"unexpected active HTML element <{tag}>")
        for name, value in attrs:
            if name.startswith("on"):
                self.problems.append(f"inline event handler {name} is forbidden")
            if name in ("href", "src") and str(value or "").strip().lower().startswith(("javascript:", "data:")):
                self.problems.append(f"unsafe {name} URL")
        if tag == "canvas" and data.get("id") == "spiderChart":
            try:
                self.values = json.loads(data["data-dimension-values"])
            except (KeyError, TypeError, ValueError):
                self.problems.append("spiderChart needs a JSON array in data-dimension-values")
        if tag == "script":
            if self.current_script is not None:
                self.problems.append("nested script element")
            self.current_script = {"attrs": data, "body": ""}

    def handle_data(self, data):
        if self.current_script is not None:
            self.current_script["body"] += data

    def handle_endtag(self, tag):
        if tag == "script" and self.current_script is not None:
            self.scripts.append(self.current_script)
            self.current_script = None


def check_dashboard_safety(rendered, path):
    parser = DashboardSafetyParser()
    parser.feed(rendered)
    scripts = parser.scripts
    if parser.current_script is not None or len(scripts) != 2 or scripts[0]["attrs"] != {"src": "https://cdn.jsdelivr.net/npm/chart.js"} or scripts[1]["attrs"]:
        E(f"{path}: dashboard must keep only the approved Chart.js and inline scripts")
    elif hashlib.sha256(scripts[1]["body"].encode()).hexdigest() != "32a91123ba26dcb625cbfc7d717bb2161e2d7a332b4ffaa027b2ce69d98c7c00":
        E(f"{path}: dashboard JavaScript differs from the approved template")
    if not isinstance(parser.values, list) or len(parser.values) != 6 or any(type(value) is not int or not 1 <= value <= 5 for value in parser.values):
        E(f"{path}: data-dimension-values must be six integer levels from 1 to 5")
    for problem in parser.problems:
        E(f"{path}: {problem}")


for f in FILES:
    rendered = open(f, encoding="utf-8").read()
    if f.endswith(".html") and ("<html" not in rendered.lower() or "</html>" not in rendered.lower() or "{{" in rendered):
        E(f"{f}: HTML deliverable is incomplete or contains a template placeholder")
    if f.endswith(".html"):
        check_dashboard_safety(rendered, f)
    for h, m, l in pat.findall(rendered):
        if (int(h), int(m), int(l)) != (n["HIGH"], n["MEDIUM"], n["LOW"]):
            E(f"{f}: states HIGH {h}, MEDIUM {m}, LOW {l}; computed {line}")

for e in errs:
    print("ERROR", e)
print(f"CONFIDENCE SUMMARY (paste verbatim): Confidence: {line}")
print("RESULT", "FAIL" if errs else "PASS", f"- {len(errs)} error(s)")
sys.exit(1 if errs else 0)
```

---

## 11. Open items (decide with the reviewer)

1. **APQC list.** Section 6 follows the 13-category list used across this
   playlist. The earlier Maturity-only list used different names and numbering.
   Confirm against the official APQC source before client delivery.
2. **Significant role deviation** (used by the optional role-perception review
   in the gates guide): proposed as two or more levels between any two roles on
   the same dimension, or between a respondent and a documented reference.
3. **Branded HTML template.** Kept outside this pack because it is a visual asset.
