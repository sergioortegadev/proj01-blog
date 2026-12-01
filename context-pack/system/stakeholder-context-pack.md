# Stakeholder Mapping — Context Pack (v4.0)

Single reference file for the Process Stakeholder Mapping skill. It replaces the
former `raci-framework-contract`, `dynamic-question-selection`,
`questionnaire-bank` and `output-templates` files. Place it in the
project's `context-pack/` folder as `stakeholder-context-pack.md`.

The branded dashboard `stakeholder-mapping-template.html` is a visual asset and
stays as a separate, unchanged file (section 8).

**Authority order when sources disagree:** approved `process-inventory.json` and
engagement scope > this pack > general knowledge. Never resolve a disagreement
silently: record it as an open question.

**Contents:** 1 Roles and RACI rules · 2 Evidence rules · 3 Question selection ·
4 Question bank · 5 Output files and JSON contract · 6 Markdown report ·
7 Counting rule · 8 HTML dashboard · 9 Validator · 10 Open items

---

## 1. Roles and RACI rules

### 1.1 RACI definitions
| Letter | Role in an activity | Rule |
|---|---|---|
| **R** Responsible | Materially executes the activity | At least one per activity |
| **A** Accountable | Answers for, authorizes and makes the final decision | **Exactly one** per activity |
| **S** Support | Provides operational support, systems or technical resources | Optional |
| **C** Consulted | Expert whose prior opinion is indispensable | Optional |
| **I** Informed | Notified of results, without veto or decision power | Optional |

Allowed values are only `R`, `A`, `S`, `C`, `I`. A role may hold more than one
letter in an activity (for example R and A) only as separate assignment rows.

### 1.2 Structural roles per process
Every in-scope process must map four structural roles. Role type values:

| `role_type` | Meaning |
|---|---|
| `SPONSOR` | Executive who approves budget, validates the business case, backs governance |
| `PROCESS_OWNER` | Formally responsible for the end-to-end result and performance |
| `SME` | Operational expert who masters the step-by-step |
| `ANALYST_EXECUTOR` | Line staff who process daily transactions |
| `SUPPORT` | Shared or supporting role that appears in the matrix but is not one of the four (for example an IT integration lead) |
| `OTHER` | Any other documented role; use sparingly |

A structural role that cannot be identified is **not invented**: record a
governance risk with the same `role_type` (section 5) so the gap is explicit.

### 1.3 QA violations
- **No Accountable:** an activity without an `A`.
- **Multiple Accountables:** two or more `A` in one activity.
- **No Responsible:** an activity without an `R`.
- **Authority incoherence:** a low-authority role (for example a junior analyst)
  holding `A` in an activity with high financial or regulatory risk. This is a
  judgment check by the consultant; list the activity IDs in
  `raci_qa.authority_incoherence`.

### 1.4 Scope
Map only processes with `in_assessment_scope: true` in the approved inventory.
Observed-only processes get no roles, activities or assignments; state that in
`scope_note`. Preserve process IDs. Do not produce a Mendelow power/interest
matrix, attitude or emotional charts, or BPMN modeling.

---

## 2. Evidence rules

1. **Documented over declared.** A role or assignment documented in an approved
   source (for example an approved role and activity matrix) is the base.
   Interview answers and self-assessments are *declared*: they may corroborate
   or flag a conflict, never override a documented assignment.
2. **No silent inference.** A role or assignment inferred without explicit data
   goes into `inferences` with status `PROPOSED_NOT_CONFIRMED`. It does not
   appear in `assignments` until the reviewer confirms it at the context gate.
   After that gate every inference is `CONFIRMED` or `REJECTED`.
3. **Missing owner.** If a process has no identified Process Owner, record a
   `CRITICAL` governance risk and ask the reviewer to provide the owner or
   authorize continuing without one. Never name an owner on your own.
4. **Blank cells.** A blank cell in a source matrix means "no assignment", never
   an assumed one.
5. **Pending answers.** An answer marked "pending" is recorded as an open gap;
   the reviewer may approve partial coverage when the data truly does not exist.
6. **IDs.** Process, role and activity IDs are stable once approved. Corrections
   require reviewer approval and regeneration of dependent artifacts.

---

## 3. Question selection (only when documents leave gaps)

The questionnaire is a gap-fill instrument. If the documents already give the
RACI and the four structural roles, **do not issue it**.

### 3.1 Cap
A round has **at most 13 content questions**, plus the fixed identification
header. Header: Q1 name (optional), Q2 email (optional), Q3 job title
(**mandatory**), Q4 area, Q6 relationship to the process, Q7 process analyzed.
Never repeat a question that already has an answer. Questions are factual:
approval level, execution, technical consultations. No subjective or emotional
questions.

### 3.2 Profile sets (content questions, after the header)
| Profile | Respondent | Content questions | Count |
|---|---|---|---|
| A | Operational executor / analyst | Q12, Q15, Q16, Q17, Q27–Q30, Q34, Q39, Q44, Q47, Q62 | 13 |
| B | Process owner / approver | Q9, Q21, Q23, Q24, Q25, Q38, Q45, Q52, Q60, Q62 | 10 |
| C | Auditor / control / legal | Q10, Q20, Q23, Q25, Q33, Q38, Q42, Q55, Q56, Q60 | 10 |
| D | Open interview / workshop | Q12, Q16, Q17, Q22, Q27–Q30, Q34, Q39, Q47, Q60, Q62 | 13 |

### 3.3 Routing rules
1. **Skip when documented:** if owner and activities are already identified,
   skip Q12 and Q21.
2. **Support/systems respondents** (Q6 shows a purely support profile): skip
   Q27–Q31 and ask Q39–Q44 instead. The cap still holds.
3. **Gap-driven priority:** if the gap is in approval or systemic validation,
   prioritize Q21–Q26 (accountability) and Q39–Q46 (systems and technology).
4. **Self-declared RASCI (Q50, Q51):** off by default; ask only when the
   consultant needs to contrast perception against the documentary mapping.
5. **Re-evaluation loop:** after answers arrive, re-check coverage. If gaps
   remain for a process, issue a follow-up round with only the remaining
   questions, until coverage is complete or the reviewer authorizes continuing.
6. Respondents describe real day-to-day work (*work-as-done*); "I don't know"
   and "Not applicable" are valid answers.

---

## 4. Question bank (63 questions)

**1. Participant identification** — Q1 Full name · Q2 Corporate email · Q3 Formal job
title · Q4 Area / department · Q5 Tenure in the process · Q6 Relationship with
the process (executes, supervises, decides, approves, defines policies, supports,
provides information, receives results, controls/audits, designs/improves,
administers systems, other; select all that apply).

**2. Process context** — Q7 Process analyzed · Q8 Sub-process / stage · Q9 Process
objective (what result it aims to produce) · Q10 Scope (start, end, main
boundaries) · Q11 Variants (different execution by client, product, channel,
region or operation type?).

**3. Real work and activities** — Q12 Activities performed (table: ID, activity,
do you perform it, frequency, manual/system/mixed) · Q13 Critical activities ·
Q14 Activities needing the most effort, knowledge or coordination · Q15
Activities that generate rework (activity and cause).

**4. Responsibility and decisions** — Q16 What you actually do in each activity
(execute, supervise, decide, approve, provide information, support, receive
results, do not participate) · Q17 Decisions you make directly (decision,
limits, without approval?, who is involved) · Q18 Decisions you recommend but do
not approve · Q19 Decisions that require approval, and by whom · Q20 Veto or
blocking capacity (who, what, under what conditions).

**5. Accountability and ownership** — Q21 Formal owner of the outcome · Q22 Real
owner (who is held responsible when it fails) · Q23 Authority to modify the
process, policies, rules, budget, redesigns or technology · Q24 Difference
between formal and real authority (no / yes / don't know + explanation) · Q25
Accountability duplicity (more than one party claims final authority) · Q26
Accountability gaps (an important outcome with unclear final owner).

**6. Exceptions and real governance** — Q27 Last exception or incident · Q28 Who
decided how to resolve it · Q29 Who executed the solution · Q30 Who had authority
to approve it · Q31 Escalation (to whom and why) · Q32 Most frequent recurring
exceptions · Q33 Undocumented rules or decisions people know.

**7. Inputs, outputs and interfaces** — Q34 Inputs (input, sender, channel,
frequency, validation, common issues) · Q35 Outputs (output, receiver, channel,
frequency, subsequent use) · Q36 Input problems (late, missing, incomplete) and
who resolves them · Q37 Cross-area rework · Q38 Cross-area conflicts.

**8. Technology and data** — Q39 Systems and tools by activity · Q40 Integrations ·
Q41 Official information source · Q42 Source conflicts and which prevails · Q43
Impact if a critical system is unavailable · Q44 Manual work (Excel, email,
copy/paste, duplicated tasks) · Q45 What current technology does not allow ·
Q46 Candidate activities for automation or simplification.

**9. Key person and knowledge dependency** — Q47 Activity depending on one person
or a small group (no / yes / don't know + detail) · Q48 Substitutability (yes
immediately / yes with training / no / don't know) · Q49 Undocumented knowledge
needed to execute.

**10. Self-declared RASCI (optional, for contrast)** — Q50 Perceived R/A/S/C/I per
activity · Q51 Justification where there is doubt or more than one role.

**11. Governance validation and perception** — Q52 Clarity of responsibilities ·
Q53 Decision clarity · Q54 Escalation clarity (each: yes / partially / no) ·
Q55 Responsibility conflicts (two parties believe they own the same decision or
activity) · Q56 Ownerless activities.

**12. Evidence and documentation** — Q57 Existing documentation (procedure,
policy, manual, RACI, BPMN, SLA) · Q58 Evidence that could validate the answers
(tickets, logs, reports, emails, minutes) · Q59 A recent representative case
(reference only, no sensitive information).

**13. Final observations** — Q60 Main governance issue · Q61 Main dependency (person,
area, system, source) · Q62 Main improvement opportunity · Q63 Relevant aspect not
covered.

---

## 5. Output files and JSON contract

All JSON uses UTF-8, `"schema_version": "0.1"`, stable string IDs, arrays for
lists, and `null` plus an open question for unknown values.

| File | Step | Purpose |
|---|---|---|
| `owner-and-gaps.md` | 2 | Owner check and gap-fill questions for the first gate |
| `analytical-context.md` | 3 | Context sheet for the second gate |
| `stakeholder-map.json` | 4 | Canonical roles, activities, assignments, risks (single source of truth) |
| `raci-review.md` | 4 | Matrix review for the third gate |
| `stakeholder-mapping.md` / `.html` | 5 | Final deliverables (projections of the JSON) |

**`stakeholder-map.json`** required keys: `schema_version`, `roles`, `activities`,
`assignments`, `governance_risks`, `raci_summary`, `raci_qa`, `inferences`.
Optional: `artifact`, `engagement`, `client_name`, `framework`, `scope_note`,
`id_stability_note`, `open_questions_ref`.

| Block | Record fields |
|---|---|
| `roles[]` | `role_id`, `process_id`, `title`, `role_type`, `evidence_ids`; optional `authority`, `notes`. `process_id` is a string, or an array listing every process where the role has an assignment, including Consulted or Informed work |
| `activities[]` | `activity_id`, `process_id` (a single string), `name`, `source_ids`; optional `risk_level` (`LOW`/`MEDIUM`/`HIGH`) |
| `assignments[]` | `activity_id`, `role_id`, `raci` (`R`/`A`/`S`/`C`/`I`); optional `note` |
| `governance_risks[]` | `risk_id`, `process_id` (string or array), `risk`, `status` (see below), `source_ids`, `open_question_ref`, `consequence`; optional `severity` (`CRITICAL`/`HIGH`/`MEDIUM`), `role_type` (the structural role the gap refers to), `activity_ids` (required for an accepted RACI gap) |
| risk `status` values | `UNRESOLVED` (open, needs a decision), `ACCEPTED` (reviewer accepted the risk), `RESOLVED`, `DOCUMENTED` (known, stated in a source), `DOCUMENTED_DECLARED_ABSENCE` (a source declares a practice does not exist), `OUT_OF_SCOPE_OBSERVED` (seen on a process outside the assessment scope, not mapped) |
| `inferences[]` | `inference_id`, `inference`, `basis` (source IDs), `status` (`PROPOSED_NOT_CONFIRMED`/`CONFIRMED`/`REJECTED`) |
| `raci_summary` | **Computed, never typed by hand:** `total_assignments`, `total_activities`, `by_letter` (`R`,`A`,`S`,`C`,`I`), `by_process` (`{process_id: {activities, assignments}}`) |
| `raci_qa` | `no_accountable[]`, `multiple_accountable[]`, `no_responsible[]`, `authority_incoherence[]` (activity IDs), `accepted_gaps[]`, `result` (`PASS`/`ACCEPTED_GAPS`/`FAIL`), `authority_notes` |

An activity with no A or R may pass Gate 3 only as an explicit accepted gap. Keep it in the computed violation list and add one `accepted_gaps[]` entry per missing letter with `activity_id`, `violation` (`NO_ACCOUNTABLE` or `NO_RESPONSIBLE`), `risk_id`, `reviewer_id`, `approval_reference`, and `basis`. The referenced governance risk must have `status: ACCEPTED`, the same process, and an `activity_ids` array containing that activity. Use `result: ACCEPTED_GAPS` when all missing A/R entries are accepted. Multiple A and authority incoherence still fail. Gate 3 must check the approval reference and accept the residual risk explicitly; never invent a role assignment to make the matrix appear complete.

```json
{
  "schema_version": "0.1",
  "roles": [
    {"role_id": "R-SP", "process_id": ["P-001", "P-002"], "title": "Operations Sponsor",
     "role_type": "SPONSOR", "evidence_ids": ["ORG-01"]}
  ],
  "activities": [
    {"activity_id": "A-101", "process_id": "P-001", "name": "Create/check service case",
     "source_ids": ["ORG-01", "SOP-01"]}
  ],
  "assignments": [
    {"activity_id": "A-101", "role_id": "R-CS-A", "raci": "R"},
    {"activity_id": "A-101", "role_id": "R-CS-L", "raci": "A"}
  ],
  "governance_risks": [
    {"risk_id": "GR-01", "process_id": ["P-001"], "risk": "No deputy documented for the Process Owner",
     "status": "UNRESOLVED", "severity": "HIGH", "source_ids": ["ORG-01"],
     "open_question_ref": "SM-01", "consequence": "Single point of failure on A-103"}
  ],
  "raci_summary": {"total_assignments": 2, "total_activities": 1,
                   "by_letter": {"R": 1, "A": 1, "S": 0, "C": 0, "I": 0},
                   "by_process": {"P-001": {"activities": 1, "assignments": 2}}},
  "raci_qa": {"no_accountable": [], "multiple_accountable": [], "no_responsible": [],
              "authority_incoherence": [], "accepted_gaps": [], "result": "PASS", "authority_notes": ""},
  "inferences": []
}
```
(The example is shortened; a real file has every in-scope activity and all
structural roles.) Extra fields are allowed; keep the keys above. Downstream
capabilities read this file: keep IDs identical.

---

## 6. Markdown report (`stakeholder-mapping.md`)

A projection of `stakeholder-map.json`; never add a value that is not in the
JSON. Language: the reporting language in `engagement-scope.json` (default
Spanish). Sections, in order:

1. **Governance executive summary** — processes evaluated; process owners
   (name/title); critical governance risks (processes without owner, decision
   overload); the RACI coverage line pasted from the validator (section 7).
2. **Key business role map** — table: process, sponsor, process owner, technical
   SME, analyst/executor (name/title, or "Not identified" with the risk ID).
3. **RACI matrix per process** — one table per process: activities as rows,
   roles as columns, cells hold `R`/`A`/`S`/`C`/`I` or are empty.
4. **Governance risks and alerts** — risk, process, status, consequence, open
   question reference.
5. **Inferences and open questions** — each inference with its confirmed or
   rejected status; pending answers.
6. **QA and traceability** — the `raci_qa` result per violation type, sources
   used, processes observed but not mapped.

Prohibited: influence/interest matrices, attitudes, redesign, To-Be, quick wins,
prioritization or implementation plans.

---

## 7. Counting rule

Every number about RACI (assignments, activities, letters, per process) comes
from the validator's `RACI SUMMARY` line (section 9) and from the
`raci_summary` block it checks. **Never count by hand, and never recount in a
later capability**: the consolidation step copies these numbers. If a
downstream document states a different count, the validator (run with that
file) reports it.

---

## 8. HTML dashboard (`stakeholder-mapping.html`)

Use the supplied `stakeholder-mapping-template.html` as the base. The file is a
**sample dashboard with demo data, not a placeholder template**: it contains
sample client text (Acme, Accounts Payable, Procurement, Treasury, Finance,
and their Spanish equivalents in the `i18n` object) and no `[FIELD]` markers.
Replace every sample value with real analysis data.

**Keep unchanged:** component structure, CSS tokens, and the template's JS
logic. **Replace:** header client, area and country; KPI values; tab titles
(one per real process group); summary rows; key-role rows; one RACI block per
process with its role cards; governance-risk rows; QA counts; the Spanish and
English texts in the `i18n` object (including tab and section titles that name
sample processes). **Remove** the Owner stop-point warning block when no
process lacks an owner. No empty tabs. The file must be self-contained (no
external links) and open in any modern browser.

**Required components:** top bar with the ES ↔ EN toggle (before the brand);
KPI grid; RACI legend; tab navigation; process accordions; role cards;
governance-risk table; QA block. The toggle translates interface labels only;
names of people, titles and client process names stay untranslated. R/A/S/C/I
are universal and never translated. KPI classes: `red` when the value is 0,
`amber` when partial, lime/green when complete.

**Language:** default is the reporting language of the engagement (Spanish if
none is stated); both languages must be fully populated.

### 8.1 Color tokens (Globant Dark Mode; no other colors allowed)
```css
:root {
  --bg: #0A1520;        --card: #0B1D30;     --card2: #041424;
  --border: #0C304D;    --text: #F9FBFD;     --muted: #4FD4BB;
  --accent: #19EAA2;    --accent2: #14C6C2;  --highlight: #C5FF02;
  --blue: #5693E8;      --risk-crit: #ef4444; --risk-alto: #f97316;
  --risk-med: #C5FF02;
}
```

### 8.2 RACI badge palette
| Badge | Background | Text | Border |
|:---:|---|---|---|
| R | `#052d1a` | `#19EAA2` | `1px solid #0e4d2e` |
| A | `#1a1200` | `#C5FF02` | `1px solid #2e2100` |
| S | `#041424` | `#5693E8` | `1px solid #0C304D` |
| C | `#061515` | `#14C6C2` | `1px solid #0e2525` |
| I | `#0B1D30` | `#4FD4BB` | `1px solid #0C304D` |
| ⚠ GAP | `#1a0505` | `#ef4444` | `1px dashed #ef4444` |

### 8.3 Sample-data scan (run before declaring the render done)
```
grep -i -E "acme|accounts payable|cuentas por pagar|procurement|compras|treasury|tesorer" stakeholder-mapping.html
```
Any hit must be justified by real client data; otherwise it is a leftover and
the render fails. Also confirm there are no unresolved `{{...}}` or `[FIELD]`
markers.

---

## 9. Validator (run before the diagnostic gate and after render)

Use the bundled validator at `.agents/skills/mapping-process-stakeholders/assets/validate_stakeholder.py` and run
`python3 .agents/skills/mapping-process-stakeholders/assets/validate_stakeholder.py <output-folder> [file.md|file.html ...] [--final]`.
It reads `stakeholder-map.json`, `process-inventory.json` and
`engagement-scope.json` from the output folder by default; `--inventory` and `--scope` override the upstream paths. Any `ERROR` blocks submission. Use
`--final` for the matrix gate and the render. Passing files (reports, or later a
consolidated bundle) makes it check every RACI count written in them. If no
shell is available, do the same checks by hand and record each result.

**Stepwise path note:** The upstream `process-inventory.json` and `engagement-scope.json` live in the Maturity output folder. Pass `--inventory <path>` and `--scope <path>` when they are not in `<output-folder>`. The options can appear after the generated-file paths.

```python

import json, re, sys
from collections import Counter, defaultdict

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
LET = ["R", "A", "S", "C", "I"]
STRUCT = ["SPONSOR", "PROCESS_OWNER", "SME", "ANALYST_EXECUTOR"]
RT = STRUCT + ["SUPPORT", "OTHER"]
J = lambda f: json.load(open(f, encoding="utf-8"))
M, I, S = J(f"{D}/stakeholder-map.json"), J(INVENTORY_PATH), J(SCOPE_PATH)
errs, warns = [], []
E, W = errs.append, warns.append
pids = lambda v: [v] if isinstance(v, str) else list(v or [])

if M.get("schema_version") != "0.1":
    E("schema_version must be '0.1'")
for k in ("roles", "activities", "assignments", "governance_risks", "inferences"):
    if not isinstance(M.get(k), list):
        E(f"'{k}' must be an array")
for k in ("raci_summary", "raci_qa"):
    if not isinstance(M.get(k), dict):
        E(f"'{k}' must be an object")
if errs:
    print(*[f"ERROR {e}" for e in errs], "RESULT FAIL", sep="\n"); sys.exit(1)

scope = [p["process_id"] for p in I["processes"] if p.get("in_assessment_scope")]
src = {s["source_id"] for s in S.get("source_manifest", {}).get("sources", [])}

# ids, references, enums
roles, acts = {}, {}
for r in M["roles"]:
    if r.get("role_id") in roles: E(f"duplicate role_id {r.get('role_id')}")
    roles[r.get("role_id")] = r
    if r.get("role_type") not in RT: E(f"{r.get('role_id')}: invalid role_type {r.get('role_type')!r}")
    for p in pids(r.get("process_id")):
        if p not in scope: E(f"role {r.get('role_id')}: process {p} is not in assessment scope")
    for e in r.get("evidence_ids") or []:
        if e not in src: E(f"role {r.get('role_id')}: evidence_id {e} not in source manifest")
for a in M["activities"]:
    if a.get("activity_id") in acts: E(f"duplicate activity_id {a.get('activity_id')}")
    acts[a.get("activity_id")] = a
    if not isinstance(a.get("process_id"), str): E(f"activity {a.get('activity_id')}: process_id must be a single string")
    elif a["process_id"] not in scope: E(f"activity {a['activity_id']}: process {a['process_id']} is not in assessment scope")
    for e in a.get("source_ids") or []:
        if e not in src: E(f"activity {a.get('activity_id')}: source_id {e} not in source manifest")

# assignments
by_act = defaultdict(Counter)
seen = set()
for x in M["assignments"]:
    a, r, l = x.get("activity_id"), x.get("role_id"), x.get("raci")
    if a not in acts: E(f"assignment references unknown activity {a}")
    if r not in roles: E(f"assignment references unknown role {r}")
    if a in acts and r in roles and acts[a].get("process_id") not in pids(roles[r].get("process_id")):
        E(f"{a}/{r}: role does not serve activity process {acts[a].get('process_id')}")
    if l not in LET: E(f"{a}/{r}: invalid raci {l!r} (R, A, S, C, I)"); continue
    if (a, r, l) in seen: E(f"{a}/{r}: duplicate {l} assignment")
    seen.add((a, r, l)); by_act[a][l] += 1

# QA violations, computed
no_a = sorted(a for a in acts if by_act[a]["A"] == 0)
multi_a = sorted(a for a in acts if by_act[a]["A"] > 1)
no_r = sorted(a for a in acts if by_act[a]["R"] == 0)
qa = M["raci_qa"]
accepted = {}
for gap in qa.get("accepted_gaps") or []:
    if not isinstance(gap, dict):
        E("raci_qa.accepted_gaps entries must be objects")
        continue
    a, kind, risk_id = gap.get("activity_id"), gap.get("violation"), gap.get("risk_id")
    key = (a, kind)
    if key in accepted:
        E(f"{a}: duplicate accepted gap for {kind}")
    accepted[key] = gap
    expected = {"NO_ACCOUNTABLE": no_a, "NO_RESPONSIBLE": no_r}
    if kind not in expected or a not in expected[kind]:
        E(f"{a}: accepted gap {kind} does not match a missing A/R")
    risk = next((g for g in M["governance_risks"] if g.get("risk_id") == risk_id), None)
    if not risk or risk.get("status") != "ACCEPTED" or a not in (risk.get("activity_ids") or []):
        E(f"{a}: accepted gap needs an ACCEPTED governance risk linked by activity_ids")
    elif a in acts and acts[a].get("process_id") not in pids(risk.get("process_id")):
        E(f"{a}: accepted risk is outside the activity process")
    for field in ("reviewer_id", "approval_reference", "basis"):
        if not str(gap.get(field) or "").strip():
            E(f"{a}: accepted gap {field} is required")
for a in no_a:
    if (a, "NO_ACCOUNTABLE") not in accepted:
        E(f"{a}: no Accountable without an accepted gap")
for a in multi_a:
    E(f"{a}: {by_act[a]['A']} Accountables (exactly one required)")
for a in no_r:
    if (a, "NO_RESPONSIBLE") not in accepted:
        E(f"{a}: no Responsible without an accepted gap")
for key, calc in (
    ("no_accountable", no_a),
    ("multiple_accountable", multi_a),
    ("no_responsible", no_r),
):
    if sorted(qa.get(key) or []) != calc:
        E(f"raci_qa.{key} {qa.get(key)} does not match computed {calc}")
for a in qa.get("authority_incoherence") or []:
    if a not in acts:
        E(f"raci_qa.authority_incoherence lists unknown activity {a}")
    else:
        E(f"{a}: unresolved authority incoherence")
bad = bool(multi_a or qa.get("authority_incoherence") or
           any((a, "NO_ACCOUNTABLE") not in accepted for a in no_a) or
           any((a, "NO_RESPONSIBLE") not in accepted for a in no_r))
result = "FAIL" if bad else "ACCEPTED_GAPS" if accepted else "PASS"
if qa.get("result") != result:
    E(f"raci_qa.result should be {result}")

# coverage per in-scope process
for p in scope:
    if not any(a.get("process_id") == p for a in M["activities"]): E(f"{p}: no activities mapped")
    have = {r.get("role_type") for r in M["roles"] if p in pids(r.get("process_id"))}
    for t in STRUCT:
        if t not in have and not any(p in pids(g.get("process_id")) and g.get("role_type") == t for g in M["governance_risks"]):
            E(f"{p}: no {t} and no governance risk with role_type {t} recording the gap")
for r in roles.values():
    if not any(x.get("role_id") == r.get("role_id") for x in M["assignments"]) and r.get("role_type") in ("SME", "ANALYST_EXECUTOR", "SUPPORT"):
        W(f"role {r.get('role_id')} has no assignments")
for g in M["governance_risks"]:
    if g.get("status") not in ("UNRESOLVED", "ACCEPTED", "RESOLVED", "DOCUMENTED", "DOCUMENTED_DECLARED_ABSENCE", "OUT_OF_SCOPE_OBSERVED"): E(f"risk {g.get('risk_id')}: invalid status {g.get('status')!r}")
for n in M["inferences"]:
    st = n.get("status")
    if st not in ("PROPOSED_NOT_CONFIRMED", "CONFIRMED", "REJECTED"): E(f"{n.get('inference_id')}: invalid status {st!r}")
    elif st == "PROPOSED_NOT_CONFIRMED": (E if FINAL else W)(f"{n.get('inference_id')}: still PROPOSED_NOT_CONFIRMED (must be CONFIRMED or REJECTED by the matrix gate)")

# counts: computed, compared with the stored summary and with every number written in the files
let = Counter(x["raci"] for x in M["assignments"] if x.get("raci") in LET)
byp = {p: {"activities": 0, "assignments": 0} for p in scope}
for a in acts.values():
    if a.get("process_id") in byp: byp[a["process_id"]]["activities"] += 1
for x in M["assignments"]:
    p = acts.get(x.get("activity_id"), {}).get("process_id")
    if p in byp: byp[p]["assignments"] += 1
calc = {"total_assignments": len(M["assignments"]), "total_activities": len(acts),
        "by_letter": {l: let[l] for l in LET}, "by_process": byp}
if M["raci_summary"] != calc: E(f"raci_summary does not match computed counts: stored {M['raci_summary']} vs computed {calc}")
ok_asg = {calc["total_assignments"], *[v["assignments"] for v in byp.values()], *calc["by_letter"].values()}
ok_act = {calc["total_activities"], *[v["activities"] for v in byp.values()]}
for f in FILES:
    t = open(f, encoding="utf-8", errors="replace").read()
    for n in map(int, re.findall(r"(\d+)\s+(?:RACI\s+)?assignments", t, re.I)):
        if n not in ok_asg: E(f"{f}: states {n} assignments; computed {calc['total_assignments']} total, by process {({p: v['assignments'] for p, v in byp.items()})}")
    for n in map(int, re.findall(r"(\d+)\s+(?:RACI\s+)?activities", t, re.I)):
        if n not in ok_act: E(f"{f}: states {n} activities; computed {calc['total_activities']} total, by process {({p: v['activities'] for p, v in byp.items()})}")

line = (f"{calc['total_assignments']} RACI assignments across {calc['total_activities']} activities "
        f"(R {let['R']}, A {let['A']}, S {let['S']}, C {let['C']}, I {let['I']}); "
        + "; ".join(f"{p}: {v['activities']} activities, {v['assignments']} assignments" for p, v in byp.items()))
for w in warns: print("WARN ", w)
for e in errs: print("ERROR", e)
print(f"RACI SUMMARY (paste verbatim): {line}")
print("RESULT", "FAIL" if errs else "PASS", f"- {len(errs)} error(s)")
sys.exit(1 if errs else 0)
```

---

## 10. Open items (decide with the reviewer)

1. **Question cap.** The original bank said "12 to 13 questions" per profile, but
   its matrix counted rows, not questions: the real sets were 15 to 19 including
   the header. Section 3 now fixes the cap at 13 content questions plus a
   six-field header (profiles A and D reach 13, B and C reach 10). Confirm the
   header should not count toward the cap.
2. **Block numbers in the routing rules.** The original engine referred to
   "Blocks 1 and 2" and "Blocks 3 and 4" with meanings that do not match the
   bank. Section 3 uses question IDs instead; confirm the mapping.
3. **`process_id` type.** Roles and risks that span processes carry an array;
   activities carry one string. Kept as is to avoid breaking downstream
   capabilities; normalizing to `process_ids` would be cleaner but needs a
   contract change across capabilities.
4. **Authority incoherence** cannot be computed; it stays a consultant judgment
   recorded in `raci_qa`.
5. **Consolidation.** The RACI miscount seen in the validation run happened in the
   consolidation step, not in this capability. The counting rule (section 7)
   and the validator's file check are built so consolidation can copy and verify
   the numbers; the consolidation skill itself still needs the same rule.
