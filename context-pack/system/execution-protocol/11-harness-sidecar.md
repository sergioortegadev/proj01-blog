> **Execution Protocol section file — §11 Harness Output Sidecar (§11.1–§11.5).** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved. §11.6 (Open Questions in the sidecar) is in [`11-6-open-questions-sidecar.md`](11-6-open-questions-sidecar.md). §11.7 (Run notes) is in [`11-7-run-notes.md`](11-7-run-notes.md).

## 11. Harness Output Sidecar

**Purpose.** The Stepwise harness reads each step's declared outputs from a sidecar JSON file written at a path the harness controls. If this file is missing, the orchestrator records `outputs: {}` in `state.json`, the UI's artifact panel renders empty, and downstream steps cannot pick up output values via propagation. **Artifacts on disk are not enough** — the sidecar is the framework contract between the skill and the orchestrator.

**Applicability.** Any skill that may be invoked by Stepwise. Standalone invocations (no orchestrator) do not need the sidecar — see the trigger gate below.

**When this section applies.** The input prompt contains a `## Run metadata` block with an `output_file = '<absolute path>'` line. If that block is absent (e.g. standalone invocation outside Stepwise), skip the sidecar write entirely.

---

### 11.1 Mechanism

```
1. Re-read the prompt's `## Run metadata` block. Copy the path on the
   `output_file = '...'` line VERBATIM. Do NOT reconstruct it from runId,
   session name, project name, or any other source — the path the harness
   wrote there is the path the harness expects to read from.

2. Re-read the prompt's `## Output parameters` table. For EVERY row in that
   table, include a key in the JSON object:
     - key   = the parameter name from the table
     - value = the resolved value the skill produced for that output
               (typically the path to the artifact folder or file)

3. Write that JSON object to the `output_file` path. This is the FINAL file
   write of the run — strict ordering (see Section 11.4):
     - AFTER any skill-defined output verification (e.g. file-existence checks).
     - AFTER Memory Bank session-end writes (Section 4).
     - AFTER `_progress.json` flipped to `status: COMPLETED` (Section 2 LAST ACTION).

4. Do NOT emit any tool call after the sidecar write. The next event in the
   transcript should be the `final_response` summary.
```

---

### 11.1.1 Path Correctness Rule (mandatory)

**First, resolving the path you were given — before any write.** A path parameter can arrive
as a bare fragment (`prd`, `test-cases`, `domain-boundaries`) rather than a rooted path,
because the capability's `value_template` passed the operator's value through without
composing it. A fragment is **relative to this run's output directory**, never to your
working directory:

```
GIVEN a path-typed input parameter P:
  IF P starts with "/" or "./" or "../"  -> use P as-is (already rooted)
  ELSE                                   -> P = <this run's output directory> + "/" + P
```

Your run's output directory is normally the prompt's "All the generated artifacts should be
placed in the output directory: ..." line, or the `output_folder` parameter. `mkdir`-ing a
bare fragment creates a stray folder at the repository root, outside `artifacts/outputs/`,
where no downstream step or gate will look for it.

**If the prompt gives you no rooted anchor, do not guess.** A capability whose instruction
renders that line from the same uncomposed parameter — `output directory: prd` — and which
omits `output_folder` from its parameter table has left you nothing to resolve against.
Silently falling back to the working directory is what produces the stray folder. Treat it as
a capability defect: proceed with the value you were given, and raise it as a blocking open
question naming the parameter and what you assumed, so the wiring gets fixed rather than the
symptom recurring every run.

**Symptom.** Your outputs land next to the project's top-level folders instead of under
`artifacts/outputs/<capability>/`. Observed 2026-09-06 (`pli-20260906-qxlefw`): a playlist set
`prd_output_path: "prd"` — consistent with every other capability in that playlist, which
compose fragments in their `value_template` — the producing capability passed it through
unchanged, and the step created `<project>/prd/` while the prompt's stated output directory
was `<project>/artifacts/outputs/product-definition`. The verification gate then failed
against the folder nobody wrote to.

Report the composed path per the rule below; the parameter you were handed is the input, not
the answer.

---

The value reported for any output **path** parameter MUST be the **actual on-disk path the skill wrote
to** — never a re-derived input parameter, never a fresh `value_template` substitution, and never a
scope-/sibling-adjusted path that was NOT the one actually used for the write.

```
BEFORE writing the sidecar, for every path-typed output parameter:
  1. Confirm the artifact exists at the path you are about to report
     (e.g. `ls <PATH>/<EXPECTED-FILE>*` or a stat/existence check).
  2. If the path the skill actually wrote to differs from the input parameter
     for ANY reason — sibling-folder rule, scope adjustment, feature_id stripping,
     SESSION_ID derivation — report the ACTUAL written path, NOT the parameter.
  3. Reporting a parameter you did not write to is the documented cause of the
     duplicate-artifact-on-REPAIR defect: a later REPAIR run is handed the wrong
     folder, finds no prior artifact, and silently rebuilds a duplicate. (See §7.)
```

**Worked example (sibling rule).** A planning step receives `planning_output_path =
/base/code-development/code-task-planning` but, because `feature_id` was empty and the upstream research
was scoped, Step 1 actually wrote to `/base/code-development/TICKET-001/code-task-planning/`. The sidecar
MUST report the latter (the path that holds the files), never the flat input parameter.

> **Note for skill authors:** "report the parameter VERBATIM" guidance (used by some skills to avoid
> pre-resolution double-prefixing) means *do not re-prepend project/scope segments yourself* — it does
> NOT license reporting a path you did not write to. When your own logic diverges from the parameter,
> the actual written path always wins.

---

### 11.1.2 Verdict Fidelity Rule (mandatory)

§11.1.1 governs path-typed outputs. This rule governs **closed-set outputs** — any output parameter
that declares an enumerated `values:` array, which in practice means every gate / verdict-gated-transition
(VGT) verdict the orchestrator routes on.

The value reported for such a parameter MUST be **one of the declared tokens, copied character-for-character**.

```
BEFORE writing the sidecar, for every output parameter with a declared `values:` set:
  1. Re-read the allowed tokens from the prompt's `## Output parameters` table
     (or, when the table omits them, from this skill's own verdict definition).
  2. Emit one of those tokens EXACTLY: same spelling, same case, same underscores.
     No synonym, no title-casing, no pluralisation, no added qualifier, no
     translation, no "PASSED (with notes)".
  3. Confirm the emitted token is a member of the declared set — a literal string
     comparison, not "close enough". If your computed verdict does not map onto a
     declared token, that is a bug in your mapping: pick the correct declared token,
     do not invent one.
  4. Confirm the token AGREES with the artifact you just wrote. When the report /
     spec carries the verdict in its own front-matter or summary, the two MUST be
     identical. A report that says PASSED and a sidecar that says something else is
     a self-contradiction, and the sidecar is what the orchestrator acts on.
```

**Why this is not cosmetic.** The orchestrator matches the reported token against the step's
`gate_policy` accept/reject lists. A token in neither list is **unroutable**, so the engine
**fails closed and treats it as a reject** — the only safe default, since silently passing an
unrecognised verdict through a correctness gate would be worse. The consequence is a spurious
retry loop: the upstream producer step is re-run, every step between it and the gate is reset and
re-run with it, and the retry budget is consumed. When the budget is exhausted the run escalates
to a human gate carrying a rejection that never happened.

**Worked example (observed).** A plan-verification gate declared
`values: [PASSED, PASSED_WITH_FINDINGS, FAILED]`. The skill wrote a report whose front-matter read
`verification_verdict: PASSED`, `weighted_total: 100`, `failed_blocker_count: 0` — a clean pass — but
emitted `"verification_verdict": "APPROVED"` in the sidecar. `APPROVED` is not in the set, so the gate
failed closed, rejected, and re-ran planning plus the two steps between. A perfect-scoring plan was
re-planned because the sidecar used a synonym.

**Robustness note.** This write is the last action of a run, often after a long generation, and may be
performed under a degraded executor — a fallback model, a smaller tier after a quota or rate-limit
failure, or a resumed session. Those are exactly the conditions under which a token gets paraphrased.
Treat the closed-set comparison in step 3 as a real check to perform at write time, not a stylistic
preference — it is cheap, and it is the only thing standing between a correct verdict and a wasted lap.

---

### 11.2 Example

For a skill that declares a single output parameter named `foo_output_path`:

```json
{ "foo_output_path": "/abs/path/to/artifacts/outputs/<capability>/<step>" }
```

For a skill with multiple output parameters, include every row from the `## Output parameters` table — one key per row. The skill-specific parameter names live in each SKILL.md (Section 11.5); this section does not enumerate them.

---

### 11.3 Violation

Ending a Stepwise run with a `final_response` summary that lists the generated artifacts but no sidecar write breaks output propagation. The harness MAY have a `value_template` fallback for specific outputs, but that fallback is not guaranteed for every skill / every output. Treat the sidecar write as **non-optional** whenever the `## Run metadata` block is present in the prompt — do not rely on the fallback.

Skills whose outputs lack a `value_template` fallback fail **silently** when the sidecar is missing: downstream steps see `outputs: {}` and propagate empty values; no error surfaces in the run. This is the failure mode this section prevents.

---

### 11.4 Composition with Section 2 LAST ACTION

The sidecar write extends Section 2's LAST ACTION; it does NOT replace it. Strict ordering for any Stepwise-invoked skill:

1. All skill-specific outputs written and verified.
2. Memory Bank writes (Section 4 — `active-context.md`, `progress.md`).
3. `_progress.json` flipped to `status: COMPLETED` (Section 2 LAST ACTION).
4. **Sidecar write** (this section) — final file write of the run.
5. `final_response` summary — no further tool calls.

If the skill is invoked standalone (no `## Run metadata` block), step 4 is skipped. Steps 1–3 and 5 still apply.

---

### 11.5 Skill-Level Enforcement

Section 11 cannot enumerate output parameter names — those are declared per-skill in the capability YAML's `outputs` block and surface in each prompt's `## Output parameters` table. Each SKILL.md MUST include a short inline callout naming its output parameters, so the agent knows which keys to put in the sidecar JSON without parsing the YAML.

Recommended SKILL.md callout shape:

> **Step N: Emit harness outputs sidecar — apply execution-protocol.md Section 11.**
>
> **Output parameters this skill produces** (one key per row of the prompt's `## Output parameters` table):
>
> - `<param_name_1>`: <one-line description of the resolved value, e.g. "the resolved output folder path written in earlier steps">
> - `<param_name_2>`: ...
>
> Example sidecar contents (illustrative):
>
> ```json
> { "<param_name_1>": "/abs/path/...", "<param_name_2>": "..." }
> ```
>
> **The sidecar ALSO carries the reserved `_open_questions` key — see §11.6.** It is not one
> of this skill's declared outputs — Stepwise itself renders it as a required row of the
> `## Output parameters` table — so it is not listed above; that is why the example shows
> only declared keys. Write it in every sidecar: every open question THIS run raised, `[]`
> when it raised nothing. Name the registries this skill writes (e.g. "the standard
> `pending_inputs` / `traceability_gaps` / `assumptions_to_validate` tables") and stop
> there — §11.6 owns the field set and the mapping.

The callout is intentionally short. Trigger gate, mechanism, ordering, and violation rule all live in Section 11 — the SKILL.md only names the keys.

**A worked example outranks a rule the reader has to recall.** A callout whose example shows
only declared parameters is read as the complete sidecar contract for that skill, and it will
beat §11.6 at the moment of writing — observed 2026-09-05, where a skill with a
fourteen-row open-questions registry emitted a one-key sidecar and the orchestrator had to
scrape the artifact instead. That is why the paragraph above belongs in the callout rather
than being left implicit.

---

---

> **§11.6 Open Questions in the sidecar** is in a separate file to keep this file within read budget: [`11-6-open-questions-sidecar.md`](11-6-open-questions-sidecar.md). Read it when your skill raises, mirrors or tracks open questions (the `_open_questions` key). The key itself is written in EVERY sidecar (`[]` when nothing was raised), as stated above.

> **§11.7 Run notes (`_run_notes`)** is in [`11-7-run-notes.md`](11-7-run-notes.md). Read it only when `_run_notes` is a row of your prompt's `## Output parameters` table.
