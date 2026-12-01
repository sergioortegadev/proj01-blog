> **Execution Protocol section file — §2 `_progress.json` Early Signal Write.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

## 2. _progress.json — Early Signal Write

**Purpose:** Prevents the orchestrator coordinator from sending SIGINT to a running skill.

Write this as the **FIRST file action** in any skill execution (before creating any other outputs):

```json
{
  "skill": "{skill-name}",
  "session_id": "{SESSION_ID}",
  "status": "RUNNING",
  "started_at": "{ISO-8601 UTC, e.g. 2026-08-15T13:21:37Z}",
  "completed_at": null,
  "total": 0,
  "completed": 0,
  "items": []
}
```

Write to: `{output_folder}/_progress.json`

**Before that write, check the path budget — §2.c.** A successful `_progress.json`
write is not evidence the output folder can hold your actual artifact.

**Update cadence:**
- On FIC trigger (Section 5): `"status": "COMPACTION_NEEDED"`
- On completion: `"status": "COMPLETED"`, `"completed_at": "{ISO-8601 UTC}"`
- On failure: `"status": "FAILED"`, `"completed_at": "{ISO-8601 UTC}"`

**UTC, not local time with a `Z` on it.** Read the real clock and convert. A local timestamp
labelled `Z` reads as a lie about when the work ran — Stepwise stamps its own state in true UTC,
so the two disagree by your offset and every reviewer sees fabricated evidence where there was
only a wrong clock. If you cannot get UTC, omit the field rather than guess.

**Status vocabulary — closed set.** Every value carries distinct semantics; the set is
closed so a monitor can classify any tracker without knowing which skill wrote it.

| status | meaning | live? |
|---|---|---|
| `RUNNING` | step is executing | yes |
| `PARTIAL` | chunked step finished its chunk with work remaining; a later invocation resumes | yes |
| `COMPACTION_NEEDED` | FIC trigger (§5); awaiting compaction | yes |
| `COMPLETED` | all declared work done | no — terminal |
| `FAILED` | step could not complete | no — terminal |
| `SCOPE_REFUSED` | input exceeded the skill's scope envelope; step declined and recommended decomposition rather than producing a degraded artifact | no — terminal |

**Never invent a synonym for a value already in the table** — `IN_PROGRESS`, `STARTED`,
`OK`, `DONE` and similar are prohibited precisely because they mean `RUNNING` or
`COMPLETED` while reading as unrecognized to a monitor keying on the set above.

Adding a genuinely new state (distinct semantics, not a synonym) means adding a row to
this table in the same change. Do not introduce one ad hoc in a single skill: an
undocumented status is indistinguishable from a typo at read time.

Item-level statuses inside `items[]` / `sections{}` are a **separate** vocabulary and are
not governed by this table — `"status": "complete"` on an entry is fine.

### 2.a Seed the denominator (list shape — MANDATORY)

The skeleton in the template above ships `"total": 0` because the count is not yet known
at FIRST ACTION. It is a placeholder, **not** the value you leave behind.

**As soon as the item count is known — and before the first item is produced — write
`total` with the real number.** For most skills this is the end of the planning/discovery
step, once the catalog of services / contexts / ADRs / units / diagrams exists:

```
total = len(ITEMS_TO_PRODUCE)      # + any fixed tail artifacts (manifest, audit)
UPDATE _progress.json → { "total": total }
```

A tracker still reporting `total: 0` after production has begun is a defect, not a
cosmetic gap: `0/0` is indistinguishable from "hung before doing anything", which is
exactly the ambiguity this file exists to remove. Observed 2026-08-09
(`establishing-architecture-foundation`): a 27-minute run showed `0/0` end to end while
12 service files and a 36 KB manifest were being written.

### 2.b Co-locate the tracker update with the checkpoint write (MANDATORY)

Skills with a Write-Flush-Forget production loop (§5) typically maintain **two** state
files: `_checkpoint.json` (rich resume state, internal) and `_progress.json` (thin
liveness signal, read by the orchestrator and by humans). The observed failure is that
per-item bookkeeping lands in the checkpoint and never in the tracker — the loop is
invisible from outside for its entire duration.

**Rule: the `_progress.json` update is part of the same loop step as the checkpoint
write. Never one without the other.** Both go in the same numbered sub-step so a skipped
write is visible when reading the skill:

```
## WRITE CHECKPOINT + UPDATE PROGRESS (single step — never split)
   1. Serialize INDEX to CHECKPOINT_FILE (_checkpoint.json)
   2. UPDATE _progress.json → completed += 1, items += [{id, status: "complete", file}]
```

This applies to every discrete unit the loop emits: per-service, per-context, per-ADR,
per-unit, per-diagram, per-tab.

**Timestamps come from a real clock read.** `started_at` and `completed_at` MUST be
actual timestamps at the moment of writing — never round numbers back-filled at the end
to describe what the run "would have" done. A `completed_at` that postdates the file's
own mtime is a fabricated tracker and fails §2.1 check 5.

**Schema variants.** A skill picks ONE of the three shapes below based on its work model
and uses it consistently for the whole run. The common envelope (`skill`, `session_id`,
`status`, `started_at`, `completed_at`) is identical across variants.

- **List shape (default — shown above)** — uses `total`, `completed`, `items[]`. Suits
  skills that produce many discrete artifacts (e.g. `implementing-code` writing source
  files; `planning-code-tasks` tracking task entries).
- **Section shape** — uses `skeleton_written` (bool) + `sections{}` map. Suits skills
  that produce a single multi-section spec file from large unstructured inputs. See
  **Section 10** for the full protocol (skeleton-first + one-section-per-write +
  source extraction + CONTINUE re-entry).
- **Hybrid shape** — carries BOTH: `skeleton_written` + `sections{}` for the manifest,
  AND `total` / `completed` / `items[]` for the per-item files produced alongside it.
  Suits skills that emit a sectioned manifest *and* a fan-out of per-entry artifacts
  (e.g. `secreview-static-scanning`: `sections{}` tracks the SCAN-MANIFEST while
  `items[]` grows one entry per finding). See §10.1.

**A hybrid tracker MUST say so.** State the variant in the FIRST ACTION callout —
"write `_progress.json` using the **hybrid** variant (per §10.1)" — so a reader can tell
a deliberate hybrid from a skill that drifted between two shapes. Carrying both field
groups *without* that declaration is the drift failure §2.1 check 5 catches:
`establishing-architecture-foundation` (fixed 2026-08-09) incremented list-shape counters
in one phase and wrote `sections{}` in the next, leaving no coherent denominator.

Both halves of a hybrid follow their own rules: §2.a seeds `total` for the `items[]` half,
§10 governs the `sections{}` half. `secreview-memory-synthesis` and the `pentest-*` family
are the reference implementations.

### Skill-Level Enforcement (FIRST ACTION / LAST ACTION)

Every skill MUST include these two inline callouts — agents do not reliably follow
protocol-only references for session bookend writes:

**At session start** (after folder creation, before any other file write):

> **FIRST ACTION — MANDATORY:** Write `_progress.json` to the output folder before any other file write.
> This prevents the orchestrator from sending SIGINT.

Include the minimal JSON schema inline in the skill so the agent can write immediately
without reading this file first. Use `"session_id": "initializing"` as placeholder.

**At session end** (after all spec files written, after Memory Bank writes):

> **LAST ACTION — MANDATORY:** Update `_progress.json` status to `COMPLETED` with `completed_at` timestamp.
> If the session failed, set status to `FAILED` instead.

These callouts are NOT infrastructure duplication — they are the minimum viable bridge
between protocol and agent behavior. The full lifecycle lives here; the callouts trigger it.

**For `implementing-code` only** — also include `output_contract` (survives compaction):

```json
{
  "skill": "implementing-code",
  "session_id": "{SESSION_ID}",
  "status": "RUNNING",
  "output_contract": {
    "progress_folder_path": "{progress_folder_path}",
    "impl_state_file": "IMPL-STATE-{session_id}.md",
    "source_path": "{source_path}",
    "expected_outputs": ["source_path", "impl_state_path"]
  }
}
```

Pin the same values in the IMPL-STATE header under `output_contract`. After context
compaction, read IMPL-STATE header (not filesystem) to recover the output path and format.

### 2.c Path budget — measure the LONGEST path, not the first one (MANDATORY)

`_progress.json` is the shortest filename a run ever writes. Writing it successfully
proves nothing about the artifact that follows it, and on Windows the gap between the
two is the entire failure.

**At FIRST ACTION, alongside the `_progress.json` write, compute the budget from the
longest path THIS run will produce:**

```
BUDGET = len(abspath(output_folder)) + 1 + len(longest filename this run emits)
         # your own artifact name — IMPL-STATE-{SESSION_ID}.md,
         # PLAN-REVIEW-{SESSION_ID}.json, <section>-{SESSION_ID}.md —
         # NEVER _progress.json, which is 14 characters
BUDGET <= 240  ->  nothing to do
BUDGET >  240  ->  write one probe file at exactly that length, then delete it
                   probe written  ->  CONTINUE the run normally (the path works here)
                   probe failed   ->  path budget failure (below)
```

**A budget over 240 is NOT a failure. Only a failed probe is.** The 240 threshold
decides whether to probe, nothing else: macOS and Linux accept paths far longer than
240 characters, and Windows with long paths enabled does too, so on most nodes the
probe succeeds and the run carries on. Never `exec-fail` on the measured length alone.
Observed 2026-10-22 (`code-development-autoloop`, plan-verification, macOS): the step
measured 332, skipped the probe and failed the run — a path that would have written
fine.

240, not 260: `.runlogs/<name>-<attempt>.txt`, sidecars and per-item files live under
the same root and outrun the artifact that set the budget.

**A probe failure is a PATH BUDGET failure, not a missing directory.** The signature is
counter-intuitive, and misreading it is the reason this rule exists:

| symptom | what it actually means |
|---|---|
| `ENAMETOOLONG` on write | over the limit — unambiguous |
| `ENOENT` on a path whose parent directory you just wrote into | over the limit. Windows returns `ERROR_PATH_NOT_FOUND` for an over-long path on some APIs and `ERROR_FILENAME_EXCED_RANGE` on others; the first surfaces as `ENOENT` and reads as "the folder is missing" |

**On a probe failure, do NOT investigate with shell calls.** The folder is fine, `mkdir`
reports success, and a compound diagnostic command is exactly what a headless
authorization policy fails closed on — converting a legible path error into an
illegible approval denial. Instead, in this order:

1. `_progress.json` → `status: FAILED` with a real `completed_at`. It is writable; it is
   short. It is the only artifact that survives this.
2. `stepwise session exec-fail --message "path budget exceeded: <N> chars at <path>;
   shorten the project root or the output slug"`.
3. Never end the turn in prose. A prose explanation exits 0 and the orchestrator records
   the step as successful (§2.1).

You cannot repair this from inside the run: the path is composed upstream, from the
project root and the parameters handed to you. Reporting it precisely IS the fix.

Two contributors routinely blow the budget and neither is capped by §1. The directory
segment comes from `feature_id` and §1 governs only the SESSION_ID *inside* a filename,
not the folder path around it. And §1's own `≤ 32 chars` cap applies to a MINTED
SESSION_ID — the fallback branch, "the runtime's `session = '...'` name verbatim", has
no cap at all. Name both in the `exec-fail` message so the operator fixes the right one.

Observed 2026-09-23 (`code-development-lean`, `pli-20260923-9as14x` iter-2): an
80-character sub-goal slug plus a 57-character SESSION_ID in the filename put
`IMPL-STATE-*.md` at 267 characters. `_progress.json` wrote fine at 210. The step read
the resulting `ENOENT` as a missing output folder, issued a compound PowerShell
diagnostic to inspect it, had that denied by headless authorization, and ended in prose
with no IMPL-STATE, no sidecar, a tracker still reading `RUNNING`, and a harness that
recorded the step as a success. The plan-review step had hit the identical 267-character
limit nine minutes earlier.

---

### 2.1 Pre-Completion Self-Validation Gate (universal — generative skills)

**Purpose:** Prevent predictable, repeatable gaps from reaching the human quality gate.
A generative step MUST self-validate against the checklist below **immediately before**
the LAST ACTION completion write (`_progress.json.status: COMPLETED`). This runs on the
agent's own output, before any human sees it.

Run all five checks. Each is tech-agnostic — no framework, language, or project name.

1. **Input-contract completeness.** Every required input, section, and output-contract
   item declared by the skill/step is addressed in the artifact. No declared section is
   empty, stubbed, or silently omitted.
2. **No unresolved placeholders.** The artifact contains no lingering `[TBD]`,
   `[to be identified]`, `[PLACEHOLDER]`, `TODO`, or unanswered `OQ-###` / open-question
   left as if resolved. Each is either resolved from available evidence OR surfaced
   explicitly as a pending item / assumption / blocker — never left silent. An
   `OQ-########` id that appears in the prompt's `## DECISIONS` / `## PROJECT DECISIONS`
   block is settled — the artifact must apply the decision and cite the id, never
   list it as open.
3. **Context-pack / source grounding.** Every non-trivial claim, path, identifier,
   technology, decision, estimate, and status traces to context-pack, upstream artifacts,
   or the source under analysis. Nothing is invented. If evidence is missing, mark the
   uncertainty visible rather than fabricating a resolution.
4. **Format-contract conformance.** Output matches the skill's declared structure:
   headings, stable IDs, tables, schemas, traceability links, filename, and status
   conventions.
5. **Tracker integrity.** `_progress.json` is a truthful record of the run, not a summary
   written at the end. Check the half/halves your declared §2 variant actually uses:
   - **list half** (list or hybrid): `total > 0` — a `COMPLETED` step still showing
     `total: 0` never seeded its denominator per §2.a — and `completed == total`.
   - **section half** (section or hybrid): `skeleton_written == true` and every declared
     section has a terminal status.
   - **all variants**: the tracker matches the variant the skill declared at FIRST ACTION
     and did not drift into another mid-run; `status` is from the §2 closed set; and
     `started_at` / `completed_at` are real clock reads, with `completed_at` not
     postdating the write itself.

   Carrying both field groups is NOT a failure when the skill declared the hybrid variant
   — that is the sanctioned third shape. It IS a failure when the skill declared list or
   section and grew the other half mid-run.

**On failure of any check:**
- If self-repairable from available evidence → repair, then re-run the checklist.
- If it requires information the agent does not have → do **not** mark `COMPLETED`.
  Record the gap as a visible pending item / open question / assumption in the artifact
  and (when a blocker) escalate per §8 Deviation taxonomy. Marking a step COMPLETED with
  a known, silent gap is a protocol violation.

**If you cannot finish the work at all — the run out of room / out of budget path.**
This is distinct from a gap in the inputs: the plan is sound, some items are done, and you
have concluded you cannot produce the rest in this execution. Ending your turn with a prose
sentence saying so is NOT a failure signal. The process exits 0, the orchestrator reads a
clean exit as success, the step is marked `completed`, and the next step runs against
whatever half-built output exists. Three things are mandatory instead:

1. **Leave the tracker truthful.** Do not set `COMPLETED`. `completed` and `total` must
   describe what is actually on disk, and every finished item must be listed. A later
   REPAIR/CONTINUE run resumes from exactly this, so an accurate tracker is what makes the
   work recoverable rather than repeated.
2. **Persist the durable checkpoint** — whatever your skill uses to resume (`_checkpoint.json`,
   the carry-forward index). Write it before you stop, not after you decide to stop.
3. **Signal failure explicitly.** Call `stepwise session exec-fail --message "<what is done,
   what remains, where to resume>"`. That message is what a human reads and what a retry
   acts on. Never let an unfinished run return normally.

Observed 2026-09-06 (`generating-adrs`, `pli-20260906-1vz9ubr`): the run produced 2 of 6
ADRs and none of the manifest, left `_progress.json` at `status: RUNNING, completed: 2,
total: 7`, said "I'm unable to complete the remaining ADR generation within this execution
window" and returned. `EXECUTION_SUCCESS, exitCode=0`. The step was marked completed, the
downstream review step reviewed the two ADRs that existed and passed them, and the
verification step then failed on a manifest that was never written — three steps and a
wasted lap to surface a failure the producing step already knew about.

**Budget awareness.** Check before starting each item, not after: if finishing the next
item would exhaust your room, stop at the item boundary and take the three steps above.
Stopping cleanly between items with an accurate tracker is a good outcome. Stopping
mid-item, or stopping silently, is not.

**Skill-Level Enforcement.** Generative skills SHOULD include a one-line inline callout
at their finalization step so the agent triggers this without reading the protocol first:

> **PRE-COMPLETION CHECK — MANDATORY:** Before the LAST ACTION completion write, self-validate
> the artifact against §2.1 (input-contract completeness · no unresolved placeholders ·
> context-pack grounding · format conformance · tracker integrity). Repair or surface gaps;
> never complete silently. A `COMPLETED` tracker still showing `total: 0` fails check 5.

This gate is the counterpart to the FIRST/LAST ACTION callouts in §2: FIRST ACTION opens
the step, §2.1 qualifies the output, LAST ACTION closes it.

---
