> **Execution Protocol section file — §11.6 Open Questions in the sidecar.** This is the subsection §11.6 of §11 (Harness Output Sidecar). §11.1–§11.5 live in [`11-harness-sidecar.md`](11-harness-sidecar.md). Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

### 11.6 Open Questions in the sidecar (universal)

**Trigger.** The prompt has a `## Run metadata` block (§11 trigger gate). That is the only condition: the key is written on EVERY sidecar, whether or not this run raised a question.

**Rule.** Write the reserved `_open_questions` key in the same sidecar JSON as your declared outputs — ALWAYS. If this run wrote an `## Open Questions` / `## open_questions` section (any heading level, any spelling) into an artifact, mirror that section into it; if this run raised nothing, write `[]`. This is not extra analysis: you already decided what the open questions are and wrote them down. This emits the same list in a form the orchestrator can act on, and the empty array is how you tell it, unambiguously, that there was nothing to track.

**Only what THIS run raised — never what the prompt handed you, and never what the project has already settled.** If a question appears in your prompt's `## OPEN QUESTIONS`, `## DECISIONS` or `## PROJECT DECISIONS` block, it is already tracked. The same holds for a decision you meet anywhere else you read — a value tagged `[OQ-xxxxxxxx]` in an upstream artifact, a row of `context-pack/decisions.md`, or the count in the `## PROJECT DECISIONS` pointer sentence ("N further settled decisions are not repeated here"): the block carries only what nothing else in your inputs holds yet, so most settled decisions reach you through the documents, not the block. A settled decision is not a question. Do not put it in your artifact's open-questions section, and do not declare it in `_open_questions` — not under your own numbering, not re-worded in your own voice, not "for completeness", and not as an assumption that reads "…, per settled decision OQ-xxxxxxxx" (observed 2026-09-09, `backlog-story-generation`: four such rows, each re-asking a decision it had already applied, each answered with the very value it cited). Where your work depends on one, cite its id in the sentence that proceeds on it:

```
- EPIC-01 asume el claim `smart.legajo` como fuente de identidad del analista (OQ-bd39279d).
```

`OQ-xxxxxxxx` (eight hex characters) is Stepwise's ledger id, and citing it is how an
artifact shows which decision or open question a sentence rests on. It is a cross-reference,
not one of the artifact's own ids: a verifier that checks "every id uses an allowed prefix"
must treat `OQ-[0-9a-f]{8}` as always allowed, or it fails the exact behaviour this
section requires (observed 2026-09-08: CHK-008 on a PRD flagged `OQ-3551076d` as a
disallowed id and rejected a correctly cited document).

**Why this is a hard rule and not a preference.** Identity is a hash of the question text, so a re-worded copy does not match the original — it opens a SECOND row that no automatic merge can close, and the operator has to recognise and fold it by hand. Measured on a live run: a step was handed 33 inherited questions and 17 decisions in its prompt, re-listed them in its own artifact under its own numbering, mirrored all of it into `_open_questions`, and turned 74 questions into 124. Thirty-seven were the same question asked twice.

This applies to the SIDECAR as much as to the artifact section. The earlier form of this rule addressed only the prose, on the assumption that the sidecar mirrors the prose — so a skill that writes the inherited questions into its section complies with the mirror rule and breaks the ledger anyway. Both halves are the same rule: **the open-questions registry of an artifact, and its sidecar, describe what this step discovered.**

`_open_questions` is a RESERVED row. Stepwise itself renders it into the `## Output parameters` table of every step prompt, marked required; it is never one of the skill's declared outputs, and Stepwise strips it before output resolution, so writing it never breaks propagation. An absent key is a contract violation that costs one repair turn — write `[]` rather than leaving it out. Stepwise validates entries at the boundary: a `question` without `assumption_if_unanswered` is accepted but flagged "needs a basis" and can never be bulk-accepted; an `answer_shape: enum` without `options` is downgraded to free text.

```json
{
  "prd_output_path": "/abs/path/to/artifacts/outputs/product-definition/prd",
  "_open_questions": [
    {
      "id": "PI-10",
      "question": "Which inventory slice does the pilot run on?",
      "subject": "scope",
      "why_it_matters": "Every downstream sizing estimate assumes one slice",
      "blocking": true,
      "assumption_if_unanswered": "one DTC channel with real sell-out visibility",
      "kind": "question",
      "answer_shape": "enum",
      "options": [
        { "id": "dtc", "label": "One DTC channel with real sell-out visibility" },
        { "id": "wholesale", "label": "The wholesale slice" },
        { "id": "all", "label": "Every channel" }
      ],
      "audience": "client",
      "artifact_ref": "artifacts/outputs/product-definition/PRD-SPEC-....md#open-questions",
      "traces_to": ["EPIC-02", "FR-14"]
    }
  ]
}
```

When this run raised nothing:

```json
{ "prd_output_path": "/abs/path/to/artifacts/outputs/product-definition/prd", "_open_questions": [] }
```

**Fields.** `question`, `audience`, `artifact_ref`, `subject` and — on a `question` — `assumption_if_unanswered` are required. Emit every other field you actually have; omit what you do not. Never invent one — Zero-Invention applies here exactly as it does to the artifact.

`artifact_ref` is required because the trigger already told you the answer: you are mirroring a section you just wrote INTO an artifact, so you know which artifact it is. There is nothing to look up and nothing to invent.

- `id` — your own local id (`PI-10`, `OQ-03`) if the section has one.
- `kind` — `question` (default) or `assumption`. See the note below; getting this right decides which verbs the operator is offered. **Every row of an `assumptions_to_validate` table is an `assumption` entry**, whether or not it carries a fallback and whether or not it is blocking: an assumption with a fallback is still a choice the work made on the operator's behalf, and one that stays only in the artifact is a decision nobody was offered. Observed 2026-09-08 (`researching-code-design`): the backend runtime was chosen in an `ASM-01` row, the sidecar said `[]`, and nothing reached the ledger — implementation would have proceeded on Node.js because one table was read as "not questions".
- `subject` — **REQUIRED.** What the question is ABOUT (`scope`, `compliance`, `personas`, `observability`). It turns a 60-row inbox into a dozen themes — and it is also how a settled decision finds its way into the context pack: Stepwise routes a decision to the topic file whose `when_to_read` its subject overlaps. A decision with no subject can never be routed, so it is re-offered on every reconcile forever and never folded into the pack. Measured on one project: 30 of 126 decisions carried no subject and were permanently unharvestable, from four steps that emitted everything else correctly. Use the noun the registry row is already about; do not invent a taxonomy.
- `why_it_matters` — the consequence of leaving it open.
- `blocking` — `true` ONLY if downstream work genuinely cannot proceed. See the warning below.
- `assumption_if_unanswered` — **REQUIRED on a `question`.** What you actually proceeded on. See **Say what you proceeded on** below. (Omit it on an `assumption`: the claim IS what the work proceeded on.)
- `audience` — **REQUIRED.** Who OWNS the answer: `client`, `architect`, `product_owner`, `internal`. See **Every question names an owner** below.
- `answer_shape` — `free_text` (default), `enum`, `path`, `number`, `boolean`. Prefer `enum` with 2–5 `options` whenever the answer is a choice: it gives the operator one-click buttons instead of a text box.
- `options` — required when `answer_shape` is `enum`: an array of `{ "id", "label" }` objects (or plain strings). Stepwise downgrades an `enum` without options to free text, so an enum with no options buys nothing.

  **Options carry the trade-off, not just the choice.** A label naming only the option ("Standard" / "High-Performance") makes the operator go read the artifact to find out what either one costs; a label naming the concrete consequence lets them decide from the button alone. Compare "Standard" against "Standard (< 2s response, lower infra cost)" — same choice, only one is answerable without leaving the inbox. Two further rules apply to every `enum` row: options MUST be mutually exclusive (an operator who could reasonably pick two is being offered one question disguised as two) and MUST cover the reasonable range of answers a downstream artifact would actually be built differently against — not padded with an option nobody would choose to reach the 2–5 count.
- `artifact_ref` — **REQUIRED. Project-relative** path (optionally `#anchor`) of the artifact that raised it, with `/` separators — `artifacts/outputs/product-definition/PRD-SPEC-20260812.md#open-questions`. NOT an absolute path: the ledger is committed to the project repo and opened on other people's machines, and an absolute path from yours is unusable on theirs. This field is what the operator's "Edit the artifact" button resolves, and on one measured project 997 references named a machine nobody else had (Stepwise issue #1047). Same rule the harness applies to every path it persists.

  **Omitting it is not a smaller sidecar, it is an unrepairable question.** The orchestrator computes which documents an answer invalidated from these refs; a question with none contributes no document, so when the operator answers it there is nothing to point a repair at and no "Edit the artifact" to offer. Measured on one run: `prd-creation` emitted 75 refs and every one of its questions was repairable, while `backlog-epic-generation` (58) and `discovering-bounded-contexts` (13) emitted none at all — 71 questions that could be asked and answered but never applied. Emit it on every row.
- `traces_to` — ids the question affects (`EPIC-02`, `FR-14`, `BC-09`).

**Enumerate the registries from YOUR artifact, never from a remembered list.** Agent-native
spec skills put several tables under `open_questions`, and the set differs per skill:
`pending_inputs`, `coverage_gaps`, `alignment_gaps`, `traceability_gaps`, `missing_inputs`,
`assumptions_to_validate`. Before
building the sidecar, **read the `###` headings under your own `open_questions` section and
mirror every row of every one of them** (except `summary`, which is counts, not questions).
A registry you did not mirror is a partial list, and §11.6's completeness rule treats a
partial list as "the rest were resolved".

Observed 2026-09-06 (`backlog-epic-generation`, `pli-20260905-1jcnazb`): a skill was told its
registries were `pending_inputs` / `traceability_gaps` / `assumptions_to_validate`, mirrored
exactly those, and silently dropped `AG-01` from the `alignment_gaps` table it also had. The
orchestrator recovered it by scraping the markdown, where it landed as a row that cannot hold
a step. Naming a list is a hint; the artifact on disk is the authority.

**Carried-forward registries are retired** (`prd_gaps_carried_forward`,
`upstream_gaps_carried_forward` and any `*_gaps_carried_forward` table). The prompt's
`## OPEN QUESTIONS` / `## PROJECT DECISIONS` blocks ARE the carry-forward: Stepwise delivers
every inherited question and every settled decision there, with its id. Never rebuild one in
the artifact and never mirror one into the sidecar; where your work relies on an inherited
item, cite its id in the body instead.

The columns below are the shape used by `pending_inputs` and its close relatives. **Do not
assume any other registry has them** — gap tables frequently do not, and
a missing column is never a licence to emit `null`. Map what your table actually has:

| sidecar field | registry column |
|---|---|
| `id` | `id` (`PI-XX`, `TG-XX`, `ASM-XX`) |
| `question` | `question` on PI/TG rows; the `assumption` statement on ASM rows |
| `kind` | `question` for `pending_inputs` and `traceability_gaps`; `assumption` for `assumptions_to_validate` |
| `subject` | `section` on PI rows; `traceability` for TG rows; for ASM rows the section the assumption belongs to |
| `why_it_matters` | the CONSEQUENCE, in a sentence — what breaks or degrades, named against the `field` / `item_id` it holds up; `impact_if_wrong` on ASM rows. **The bare impact level is not an answer:** `HIGH` is a rejected value, `HIGH — FR-05 cannot be enabled in production until the window is fixed` is the field. Restate the row; do not invent a new consequence |
| `blocking` | **re-decided, never copied** — see below. The registry column and this field mean different things |
| `assumption_if_unanswered` | `fallback_behavior`, subject to the BLOCKED rule below. Omit on `kind: assumption` |
| `traces_to` | `affected_ids` |
| `artifact_ref` | the artifact's project-relative path + `#open-questions` |
| `audience` | not a column — decide it per row, see **Every question names an owner** |
| `inherited_from` | on a repair/iterate lap, the ids from the prompt's `## OPEN QUESTIONS` / `## DECISIONS` / `## PROJECT DECISIONS` blocks this row restates |

**The `BLOCKED` collision.** These templates conventionally set
`fallback_behavior: BLOCKED` on every `blocking: yes` row, and the rule below forbids refusal
tokens in `assumption_if_unanswered`. So where `fallback_behavior` is `BLOCKED`, do NOT copy
it — and do NOT reach for a generic stand-in either. Name the narrowest thing THIS artifact
actually did about THIS item, in terms of its own ids:

> `FR-01 is emitted with status: pending and no acceptance criterion for legajo extraction`
> `the existing endpoint contract is preserved unchanged; no new field was added`
> `NFR-04 keeps the source's 19:00-06:00 value and the 23:00 variant is not modelled`

Then set `blocking: true` with the reason in `why_it_matters`. A run that shipped an artifact
proceeded on something; name it specifically.

**One sentence per row — reused text is a defect.** If two rows in the same sidecar share an
`assumption_if_unanswered` string, at least one of them is wrong: two different unknowns
cannot have been proceeded on in the same way. Before emitting, check that the values are
distinct and that each names its own ids. A row is finished when a reader who has not seen
the artifact could tell, from that field alone, what the document says about that item today.

Observed 2026-09-05 (`product-discovery__pli-20260905-1jcnazb__pd-001`): ten of eleven
blocking rows carried the identical sentence "the field is left pending and no value was
assumed" — an earlier revision of this section offered it as an example and it was copied
verbatim. That is not a cosmetic problem. When the operator bulk-accepts a row, the ledger
records `assumption_if_unanswered` AS THE ANSWER (`answered_by: operator`,
`note: "Bulk-accepted by the operator"`). Ten questions were therefore settled with an
answer of record that says nothing, and no future answer can be compared against them.

**Registries without those columns — derive, do not blank.** Gap tables
(`coverage_gaps`, `alignment_gaps` and similar) typically carry only something like `id | type | ref_id | description |
affected_section` or `id | origin | description | impact_on_boundaries`. Every sidecar field
is still derivable, and every one is still required:

| sidecar field | where it comes from when the standard column is absent |
|---|---|
| `id` | the table's OWN id column — `GAP-01`, `AG-01`, `ASM-01`. Never drop it: an entry with no id cannot be referenced, folded, or answered against |
| `question` | the `description` / `assumption` text. A statement of absence ("hosting platform is not identified") is a valid question — keep the wording, do not invent a new one |
| `kind` | `assumption` for any assumptions table, `question` for everything else |
| `subject` | `affected_section`, `section`, or the registry's own name |
| `why_it_matters` | `impact_on_boundaries`, `impact_if_wrong`, `rationale`, or the consequence implied by `type` (e.g. `deferred_by_v3.0_scope` → what is therefore unplanned) |
| `traces_to` | `ref_id`, `affected_ids`, or the ids named in the description |
| `blocking` | decided per the rule below; these rows are usually `false` |
| `assumption_if_unanswered` | **SYNTHESIZE it.** These tables have no `fallback_behavior` column, and the field is still required on every `question`. State what the artifact did in its absence — "no hosting provider is assigned to any service", "the dependency is recorded with owner unassigned". Omitting it is the one thing you may not do |
| `artifact_ref` | your own artifact's project-relative path + `#open-questions` |

**An assumption already confirmed is a decision, not an open question.** If an
`assumptions_to_validate` row carries `confidence: confirmed`, `validation_needed: none`, or
a rationale saying the point is settled, it does not belong in `_open_questions` — it will
sit in the operator's inbox asking them to decide something the artifact says is already
decided. Emit only assumptions that genuinely still need validating.

Observed 2026-09-05 (`discovering-bounded-contexts`, `pli-20260905-1jcnazb`): all five
registries were correctly mirrored, and the five rows from the four non-`pending_inputs`
tables arrived with `id`, `kind`, `subject`, `why_it_matters`, `traces_to` and `artifact_ref`
all null — `GAP-01`, `AG-01`, `UG-01`, `UG-02` lost their ids entirely, two rows carried no
`assumption_if_unanswered` at all, two more shared one string, and a `confidence: confirmed`
assumption was raised as an open question. Mirroring the table is half the job; mapping its
columns is the other half.

**A mostly-blocking sidecar means you copied the column.** In the registry table
`blocking: yes` means "this document is not complete"; in the sidecar it means "downstream
steps must not run," which stops a playlist and needs an operator to confirm. Those diverge
in practice: most rows whose `fallback_behavior` names a real behavior the artifact proceeded
on are `blocking: false` here, however the table marks them. So treat a high blocking rate as
a self-check, not a result — if most of your rows come out `true`, re-read the column
semantics rather than shipping it. Observed 2026-09-05: eleven of fourteen rows arrived
`blocking: true`, `blocking_asserted_by: sidecar`, and every one was waived by the operator
in a single bulk action.

**`audience` is decided per row, not defaulted per artifact.** The test is who is ENTITLED to
decide, and for a technical artifact that is frequently NOT the client. A tooling choice
("Flyway or Liquibase for the versioned DDL?"), a policy the delivery team owns ("does
architecture accept the absence of backend authorization?"), a contract shape your own
downstream architecture step will settle — those are `architect`. Scope, priority and
what "done" means are `product_owner`. `client` is for facts about their business, their
data, their policy or their commercial choice; it is the only value that sends a question out
of the building, and over-using it stalls questions your own next step could answer. A useful
check: if the question is one your own architecture or delivery capability will have to
answer anyway, it was never `client`.

A skill whose registries differ from this shape names its own mapping in its §11.5 callout.
A skill whose registries match it needs no instruction beyond naming them.
- `inherited_from` — the ids of questions this one restates, copied verbatim from the `## OPEN QUESTIONS` / `## DECISIONS` / `## PROJECT DECISIONS` blocks (`[OQ-1d0efb0c]` → `"OQ-1d0efb0c"`). This is what folds a restatement onto the row already tracking it instead of opening a second one. See **Your `## Open Questions` section lists what THIS run raised** below.

**`kind` separates a gap from a claim.** A `question` names something UNKNOWN — the operator resolves it by supplying the value, or by accepting the assumption you proceeded on. An `assumption` names something you ASSERTED and could not verify ("Theobald is compatible with the SAP S/4HANA landscape", "Fabric is licensable in Germany West Central") — the operator resolves it by confirming it, which changes nothing because the artifact already says it, or by correcting it, which invalidates everything built on it. Emit `assumption` for anything you would have written into an `assumptions_to_validate` table. A question phrased as a statement of absence ("No client-approved RPO exists") is still a `question`: it needs a value supplied, not a claim confirmed. For an `assumption` you may omit `assumption_if_unanswered` — the claim IS what the work proceeded on.

**`blocking` means the SCHEDULE, not the document.** Registry tables use `blocking: yes` to mean "this document cannot be considered complete." Here it means "downstream steps must not run until this is answered," and an operator has to confirm before it stops anything. If work can proceed on a stated assumption, it is `false` with an `assumption_if_unanswered` — that is the normal case.

**Completeness.** The sidecar is complete by contract: list EVERY open question this run is raising, or write `[]`. Do not emit a partial list — the orchestrator reads an unlisted question as one you resolved and stops tracking it — and do not omit the key: an absent key is not "nothing raised", it is a missing required output.

**Say what you proceeded on.** `assumption_if_unanswered` is required on every
`question`, and it is the field that decides what answering COSTS.

With it, an answer that agrees with what you assumed settles the question and
touches nothing. Without it, there is no basis to compare an answer against, so
EVERY answer must be treated as invalidating — and each one puts every artifact
built on the gap into the operator's repair queue, including the answers that
merely confirm what the document already said.

Field evidence (2026-08-27): eleven open rows on one ledger, none with an
assumption. Five of them re-asked something an earlier lap had already raised
WITH an assumption and the operator had already settled. One — a tie-break rule
for identical values — existed five times, had been answered twice by the
client, and came back a fifth time with the assumption dropped, so the
established answer could not be matched against it.

If you genuinely could not proceed, that is not a reason to omit the field. Say
what you did instead — "the row is emitted with the field absent and flagged" —
because that IS what you proceeded on. Do not write a refusal token (`BLOCKED`,
`TBD`, `N/A`, `unknown`) into it: that says you stopped, not what you assumed,
and it renders downstream as "proceed on: BLOCKED", which is worse than leaving
the question open. If work truly cannot continue, set `blocking: true` and put
the reason in `why_it_matters`.

**Deferring to a later phase still names an interim baseline.** Registering a
gap against a future phase ("Ideation", "Discovery", "Foundation") instead of
answering it now is a legitimate outcome when the information genuinely is not
available yet — but the deferral itself is not what you proceeded on; the
phase name alone tells a downstream agent nothing to build against today. The
preferred pattern is `Deferred to <phase>; interim baseline: <the concrete
state a downstream agent can build against right now>` — e.g. "Deferred to
Discovery; interim baseline: scope excluded from Phase 0" or "Deferred to
Foundation; interim baseline: proceed with the industry-standard 99.9% SLA
target." This is the same rule as above, phrased for the deferral case: the
prohibited value is not `BLOCKED` alone, it is any deferral with no baseline —
"Deferred to Discovery" and nothing else is a refusal token wearing a phase
name.

**Every question names an owner.** `audience` is required, and it is a decision
rather than a formality: it separates a technical call the delivery team makes
from a domain question only the client can settle. Standard delivery asks the
client early and waits — an engagement cannot do that if nobody said which
questions were theirs.

Choose by who is ENTITLED to decide, not who is likely to reply:

- `client` — a fact about their business, their data, their policy, their
  commercial choice. The only value that sends a question out of the building.
- `product_owner` — scope, priority, what "done" means for this engagement.
- `architect` — a technical decision with real trade-offs, ours to make.
- `internal` — anything the delivery team settles among itself.

**Never use `internal` as a default.** It is what a record gets when the field is
absent, so an omitted `audience` is indistinguishable from a considered "we will
handle this" — and it means "do not send it out". Field evidence (2026-08-27):
across two live ledgers, 318 of 353 rows and 85 of 85 were `internal`, and
almost every one was a skill that simply never declared it. On the second
project the operator's client-questions list was empty while the client owned a
dozen of them, so the questions that most needed asking were the ones nobody
could see.

When you genuinely cannot tell, `product_owner` is the right hedge: it puts the
row in front of a human who can route it instead of burying it.

**A template field is not a question.** An open question is a DECISION the project
needs that the inputs did not supply. It is not the absence of a value in a template
column. Agent-native templates carry descriptive fields on every item — `usage_frequency`
on a persona, `measurement_method` on a KPI, `owner` on a dependency, `likelihood` and
`impact` on a risk, `complexity` on an epic — and a brief rarely speaks to any of them.
Registering each empty one as a pending input fills the operator's inbox with rows nobody
will answer and buries the handful of real unknowns among them.

Field evidence (2026-09-08, `fs-training` / `product-definition`): 59 rows from one PRD,
51 of them shaped `<section>/<item>: what is the value of \`<field>\`? (missing)`;
seventeen shared five identical assumptions ("No usage frequency assumed" on six personas,
"No owner assumed" on seven dependencies, …); 33 were tagged `client`, asking the customer
for the value of a template column. The genuine unknowns — thresholds, award amounts, a
points formula — were eight rows out of fifty-nine, and the prompt budget dropped 41 rows
before the next step saw them.

The rules, in order:

1. **The decision test.** Raise a question only when a downstream artifact would be BUILT
   DIFFERENTLY depending on the answer AND the inputs do not contain it — acceptance
   criteria of an MVP requirement, a threshold an NFR commits to, an amount, a formula, a
   provider. A descriptive field the inputs never mention is written as `not stated in
   inputs` in the artifact and the item keeps its status; it is not a pending input, and
   it is not an assumption either.
2. **One question per decision, never one per field.** Several items missing the SAME
   descriptive field is at most ONE question ("Do the personas need a usage frequency, and
   who supplies it?") — and usually none. Two rows with the same `assumption_if_unanswered`
   are already a defect (above); a table where a dozen rows share one is this rule being
   broken.
3. **Phrase it for the owner.** "What is the value of `tier_thresholds`?" is a template
   speaking. "Which Relationship Value boundaries define the three tiers?" is a question a
   product owner can answer. If you cannot rephrase a row away from the column name, it
   was not a question.
4. **A missing template field is never `client`.** The client owns facts about their
   business; whether a template column is filled is a delivery-team matter — `product_owner`
   at most, and only when rule 1 passes.
5. **Self-check before writing the registry.** If more than a third of your items would get
   a pending-input row, or the rows would exceed ~15, you are registering template
   completeness, not project unknowns: re-apply rule 1 and collapse under rule 2. The
   artifact's `status` may still read `draft`; the inbox is not where completeness is
   tracked.

**A question that does not name its own consequence is not a question yet.**
Passing the decision test (rule 1) is necessary but not sufficient — a row can
be about a genuine decision and still fail to earn its place in the registry
if the wording does not show WHY it is decision-bearing. Before writing a row,
apply this screen:
- **Names the downstream artifact it changes.** `why_it_matters` states, in
  terms of the artifact's own ids, which FR/NFR/epic/story would be worded or
  valued differently on each answer — not the bare impact level ("HIGH" is not
  an answer; "HIGH — FR-05 cannot be enabled in production until the window is
  fixed" is). A row whose consequence you cannot state this specifically has
  not passed rule 1, it has only been asserted to.
- **Does not presuppose an answer.** A question phrased so that only one
  answer reads as correct is not gathering information, it is asking for
  confirmation of a decision already made — if you already know the answer,
  it is a `decisions_confirmed` entry or an `assumption`, not a `question`.
- **Does not bundle independent decisions into one row.** "What is the SLA
  target and who owns the escalation path?" is two decisions wearing one
  question mark; a reader can answer one half and leave the other silently
  unanswered. Split it, or — if only one half is actually decision-bearing —
  drop the other half per rule 1.
- **Is answerable by its named `audience` without reading the artifact.** If
  answering the question requires the recipient to first go read the section
  it came from to understand what is being asked, phrase it in the recipient's
  terms instead of the artifact's internal vocabulary (see rule 3 above).

Traceability gaps and assumptions-to-validate are unaffected: an orphan requirement and
an unverified claim are real, and each is one row.

**A status line is not a question.** `_open_questions` carries questions, not a
report about them. "None newly raised", "no new gaps identified", a count of
what the section holds, or a note that inherited questions are carried forward
unchanged — none of these is something an operator can answer, and each one
lands in the inbox as work. Say it in the artifact's prose if it is worth
saying; emit `[]` here if this run raised nothing.
Field evidence: "None newly raised. PLAN-SPEC's existing open questions are
inherited unchanged" reached a live inbox from a `code-review` sidecar.

**This includes reporting that you followed the rule above.** Having correctly
declined to republish the questions you inherited, do NOT then write a line in
the section — or a `note:`-prefixed entry in the sidecar — saying that you
declined. An empty section, or no section at all, already says it. Field
evidence (2026-09-05, the day the no-republishing rule shipped): a verification
step emitted `note: No new questions were raised by this verification run;
inherited product questions were not republished.` It had done exactly the right
thing and then filed a status line about it, which the operator had to read and
discard. The correct sidecar for that run was `"_open_questions": []`. If a reader genuinely needs to know the run examined the inherited
questions and found no new gap, that belongs in the report's prose, not in a
register of things somebody has to answer.

**A harness failure is not an open question.** A pinned path that does not
resolve, an `output_spec_source` absent on disk, a caller-supplied path that
arrives malformed, an alias that did not resolve against the skills root
(§16.4), a directory you could not write to — these are run bookkeeping, the
raising-side mirror of "Process metadata is never Blocking" in the reviewer's
verdict duty. They are not claims about the artifact's subject, and no operator
can answer them: "What is the valid absolute path to the ADR collection?" has no
answer in the project's domain, only in the wiring that produced the wrong path.

Emitting one anyway does lasting damage, because the ledger cannot tell it apart
from a real question. It gets answered — necessarily with a non-answer — and
that non-answer is promoted into `decisions.json`, where every downstream
capability inherits it as settled fact about the project. When it is also marked
blocking, it burns the verification loop's budget and escalates to a human gate
that cannot fix it either, because the retried producer reproduces the same
failure every lap.

Instead: fail the step, put the diagnosis in the report's prose with the paths
you actually tried, and route the defect the same way the reviewer does — a
`#calibration:` tag, or a `report_issue` draft naming WHERE it lives (a
`SKILL.md`, a numbered `execution-protocol.md` section, a capability YAML, or
the Stepwise component) and WHAT the change is. Fix the class at the shared
layer, not this one run.

Field evidence (2026-09-06): a capability whose `domain_boundaries` / `adrs`
parameters arrived as absolute paths — composed against `output_folder` into a
doubled path — produced four such rows across two verification steps and one
conformance step. All four reached `decisions.json`. One of them recorded "No
platform conformance claim is made; findings remain empty until the ADR
collection is provided" as a project decision; the ADR collection existed, at
the path the harness had mangled. Three were blocking, cost two escalations to
human gates, and none was answerable by the humans they escalated to.

**Your `## Open Questions` section lists what THIS run raised — nothing else.**

Your prompt carries these blocks above this one: `## PROJECT DECISIONS` (every
human decision on the project, `[OQ-xxxxxxxx] question → value`), `## DECISIONS`
(settled — apply them) and `## OPEN QUESTIONS` (still undecided in this run).
None of them is yours to re-publish.

1. **Do not copy the inherited questions into your artifact.** They are already
   tracked, with their own ids, their own provenance and their own place in the
   operator's queue. A copy in your document is read back out on completion as a
   fresh raise, in a new piece of work — which is how one question becomes five.
   Measured on 22 live projects: 304 of 776 multi-raise records had grown this
   way, and operators watched their counters climb (42 → 48 → 52) while nobody
   had asked anything new.

   Where your work depends on an inherited question, proceed on the assumption
   stated in the block, and say so in ONE sentence in the body citing the
   bracketed id (`… assuming the seven-year retention in [OQ-1d0efb0c] …`). That
   is a reference, not a register.

2. **If the subject is under `## DECISIONS` or `## PROJECT DECISIONS`, it is
   settled.** Apply it, cite the id, and move on. Re-raising it puts a decision the operator already made back in front of
   them.

   The prompt block is not the whole list. When the block says "N further
   settled decisions are not repeated here", the one you need may be among them.
   Before writing any question or assumption row, search context-pack/decisions.md
   for the row's subject, using the subjects in its when_to_read frontmatter as the
   index. If a decision covers it, cite its id and do not raise it. Record that you
   searched (one line in the audit file, where your skill writes an audit file) so a
   reviewer can tell a missed lookup from a genuine gap.

3. **If a genuine residual gap remains, raise the GAP — not the question again.**
   An answer of "one desktop and one mobile viewport; 768px provisional" leaves a
   real question about tablet, and *that* is what to emit. Re-emitting "viewport
   breakpoints not stated" reads as though the answer never arrived.

4. **If you genuinely must restate one, carry its id.** Copy the bracketed id
   verbatim into `inherited_from` (and into `id` if your section has no local id
   of its own). Identity is derived from the question TEXT, so a restatement in
   different words becomes a second row unless the id says otherwise. Do not
   rebuild a carried-forward table for this — those registries are retired; the
   prompt blocks are the carry-forward.

Field evidence (2026-08-26): a step received eleven answered questions in its
`## DECISIONS` block — including a concrete "768px provisional
breakpoint; evergreen browsers; automated accessibility checks" — and raised
"viewport breakpoints/device matrix for responsive rendering not stated" an hour
later, citing nothing. On that project the same underlying question ended up as
SEVEN rows across three capabilities, and a human answered it repeatedly, each
time saying the previous answer had been fine. Every one of the fifteen
still-open rows had been raised after its answer already existed.

**Wording.** Copy `question` verbatim from the section you wrote. Identity is derived from the question text, so a reworded sidecar entry becomes a SECOND record instead of enriching the one already tracked.

**Ordering.** No change to §11.4 — `_open_questions` is one more key in the same JSON, written at the same point.

**Standalone runs.** No `## Run metadata` block means no sidecar at all (§11 trigger gate), and therefore no `_open_questions` either — this is the one case where the key is legitimately absent. The artifact still carries the section; nothing is lost.

---
