# Execution Protocol — Agent Runtime Standards

## Purpose

ROUTING: This file is self-routing. Read only the sections your skill needs,
in the order given by the routing rule below — do not preload the whole file.
Each skill discovers its sections from that rule, then reads each lazily as it
becomes relevant. Sections not selected for your skill are not required.

This file defines how agent sessions manage identity, state, context limits,
recovery, section-by-section generation, and the harness output sidecar
contract. All code-development and synthesize skills follow these patterns;
the routing rule below tells you which sections apply to yours.

---

## Skill → Required Sections (routing rule)

Skills self-route. Each SKILL.md declares its own **generation shape** inline
(`section-shape` = one multi-section spec; `list-shape` = many discrete files;
`hybrid` = section-shape manifest + list-shape per-item files) and references the
exact sections it applies at each step (`apply §10.2`, `§11`, …). Route by shape,
then layer on the role-based sections. Read in the listed order.

**Base route by shape:**
- **section-shape / hybrid** → §2 → §10 → §10.5 → §11
- **list-shape** → §2 → §10.5 → §11 — produces many files, so §10 (section generation) does not apply.

**Additive sections (layer onto the base route, in position):**
- **§1 (Session Identity)** — prepend for the code-development family, which mints/reuses a SESSION_ID in output filenames: `researching-code-design`, `planning-code-tasks`, `implementing-code`, `reviewing-code`, `fixing-bugs`, `automation-code-generation`, `automation-test-execution`.
- **§12 (Delegated Exploration)** — insert right after §2 for skills that do broad read-only input sweeps: every `researching-*` skill, plus `reviewing-code`, `planning-code-tasks`, `fixing-bugs`, `producing-abap-archaeology` (phases 1/2/4 sweep ABAP source exports), and `mapping-jde-fusion-data` (Phase B sweeps the JDE business-data KB and Oracle Fusion Documentation KB per in-scope table). Capability-gated and optional (see §12).
- **§13 (Code-Location Discipline)** — apply at the orientation / input-loading step for skills that locate code: every `researching-*` skill, plus `planning-code-tasks`, `implementing-code`, `reviewing-code`, `fixing-bugs`, `conducting-excursion`, and the quick-lane `defining-quick-story` + `implementing-quick-change`. Read `codebase-map.md` before any repository-wide discovery scan (consult-before-scan, not never-scan; see §13). Composes with §12 — map first, then delegate the residual sweep.
- **§14 (Parallel Fan-Out)** — insert at the step that owns a same-shape independent-unit loop, for skills that declare an independent unit set. **Two axes decide the dispatch shape: unit independence (§14.1) and input shape (§14.1.1).** Routed skills, grouped by input shape:
  - **Disjoint inputs → one unit per worker.** `reviewing-code` (per changed file / diff-hunk group — own file + its direct imports/tests), `analyze-context-pack-inputs` (per input file — read-only extraction, coordinator synthesizes), `adversarial-platform-review` (per decision — each worker's own live lookup is the dominant cost), `db-source-profiling` (per source table — profile one table each; coordinator concats into the catalog), `db-parity-execution` (per table source↔target diff — the pass/fail verdict stays coordinator-serial; cap connection concurrency), `mapping-agent-tools` (per `TOOL-{NNN}` candidate), `planning-agent-backlog` (per agent candidate), `implementing-user-stories` + `generating-test-cases` + `generating-e2e-test-cases` (per epic — each suite/definition file derives only from that epic's own stories/journeys + ACs, so scope each worker's payload to its **epic slice**; handing a worker the whole PRD/architecture would convert this into a shared-corpus case), `researching-code-design` (per epic, Per-Epic Selective Loading Pattern ONLY — `implementation_sequencing` / `acceptance_criteria` sections, each worker reads one `epics/epic-{NN}.md` file (~60-130 lines) plus its own Tier-1 slice already resident in the coordinator's context; the OTHER 9 sections of that skill's spec are Tier-1-only rollups over a corpus every section shares and stay inline — routing those to §14 would reproduce the `validating-architecture-compliance` shared-corpus counter-example above), `secreview-static-scanning` (per (scanner, repo) pair — each pair writes its own finding files keyed by `finding_hash`; no pair reads another pair's output), `secreview-context-correlation` (per repo — each extraction reads only that repo's own source files and writes to its own `_extractions/repo-{name}.md`; no cross-repo reads occur during extraction), and the quick-lane `defining-quick-story` (per raw request in a batch intake — zero cross-request carry-forward; coordinator merges progress shards and emits the `stories[]` sidecar list serially), `retrieving-fusion-target-structures` (per data object — each worker invokes TOOL-001 for its own object and writes its own `<object>-columns.md`; coordinator collects results and writes `target-structures/manifest.json`), `mapping-source-to-fusion-fields` (per data object — each worker maps its own object's source columns to target fields and writes its own `field-mapping.md`; coordinator collects per-object coverage metrics and writes `source-to-target-mapping/manifest.json`), `di-figma-screen-spec` (per screen — each screen's spec derives only from that screen's own frame, with no cross-screen carry-forward; gated at `count(ingest: true frames) ≥ 6`, below which the step runs inline; the skill itself detects a harness-serialized batch and falls back to finishing serially per §14.7), `generating-remediation-alternatives` (per Critical/High finding — each finding is a self-contained CVE record with its own composite score, blast-radius data, and product/version/asset context, so generating alternatives for one finding requires no output from any other; each worker writes its own `FINDING-{NNN}.md`, the coordinator writes `remediation-alternatives/manifest.json` after all workers complete), `validating-remediation-findings` (per finding — each FINDING-{NNN}.md is fully self-contained, reading only its own CVE record, severity, and proposed alternatives, with no verdict read across findings; coordinator serial aggregation collects each worker's `{finding_id, verdict, justification, selected_alternative, validated_at}`, writes each FINDING-{NNN}.md sequentially, then computes tp_count/fp_count/pending_count and finalizes manifest.json).
  - **Shared corpus → batch-shard or run inline (§14.1.1).** `validating-architecture-compliance` (per story, but every story is judged against the same architecture + ADR + DTR corpus — the measured counter-example in §14.1.1: 8 workers 22 min vs inline 2 min 57 s; inline is now its default, batch-shard only at >= 12 stories), `generate-context-pack` (per normative context-pack file — all files derive from one upstream analysis digest; pass each worker its slice, batch-shard if no slice can be isolated).
  - **Mixed — the decorrelation exception covers only part of the unit set (§14.1.1).** `verifying-artifacts`: the whole checklist reads one shared `ARTIFACT_TEXT`, so **PROGRAM items (deterministic verifier runs) stay inline**, while **a JUDGE item's `judge_samples` draws DO fan out** — those samples must not see one another or `MEAN(samples)` stops being a variance-reduced score. Never one worker per checklist item: two different questions do not correlate, and bias-DOWN / anti-gaming are coordinator aggregation rules, not per-item isolation requirements. An all-PROGRAM checklist correctly fans out nothing.

  Capability-gated and optional — the runtime advertises `Parallel delegation: AVAILABLE/UNAVAILABLE`. Concurrent foreground workers (N spawns in one dispatch turn) satisfy the capability; background/detached tasks are NOT required and an absent advertisement does NOT mean inline (§14 Applicability). Dispatch all workers for a shard in one turn (§14.3 step 2) — then **check the workers actually overlapped in time; if the harness serialized the batch, stop dispatching and finish the remainder inline (§14.7)**. Run inline in declared order when the harness is genuinely single-dispatch, or when §14.1.1 says the shared corpus makes inline the cheaper path (see §14). Write-capable sibling of §12: compose them (map/locate units via §12, process via §14). **NOT `implementing-code`** — parallel code writes to a shared tree require per-worker git-worktree isolation (not available to subagents by default), so its plan-phase loop stays inline until that isolation is guaranteed.
- **§15 (Deliverable Upload Safety)** — append at the finalize step, immediately BEFORE §11, for skills whose declared outputs include a `.html`, `.svg`, or standalone `.js` file delivered through the platform: `rapid-prototyping`, `sap-fiori-rapid-prototyping`, `generating-flow-selection-report`, `build-design-prototype`, `glob-presentation`, `producer-visualizing-architecture`, `producer-visualizing-story-map`. Those files are uploaded through a byte-scanning WAF that rejects attack-payload-shaped text — in code, in mock data, *or* in prose — before the request reaches the application, so a file that renders perfectly can still be undeliverable. §15.4 is a mandatory pre-sidecar scan. Not routed for markdown-only skills; see §15.4's closing note when a report may quote payloads.

**Special routes (override the base route):**
- `implementing-code` → §1 → §2 → §3 (IMPL-STATE schema) → §5 (FIC monitoring) → §7 (if REPAIR) → §10.5 (+ §10.5.3 tool-output retention for build/test/lint runs) → §11
- `fixing-bugs` → §1 → §2 → §12 → §7 (if REPAIR) → §9 (non-interactive) → §10.5 → §11
- `refining-artifact-consistency` (sandbox) → §10.5 only — Stepwise owns `_progress.json` (§2) and apply-back (§11), so both are skipped; read §10.5 + §10.5.1 before any sandbox `Edit`.
- `conducting-excursion` (sandbox / Manual Bay) → §10.5 + §12 (capability-gated, narrowly — see below) only — Stepwise owns `_progress.json` (§2), the exit gate, and apply-back (§11), so both are skipped. Multi-turn: read the skill's working-set note (`EXCURSION-NOTES.md`) first on resume turns and do NOT re-run the §2/pre-flight read or re-scan source; read §10.5 + §10.5.1 before any sandbox `Edit`, and apply §10.5.3 (tool-output retention) to every build/test/deploy/probe run. §12 applies only to the rarer turn whose message is a genuinely broad sweep (e.g. tracing a symptom across the whole app, finding every place a config value is set) — the common turn that already names or implicates a single file stays inline per the skill's own minimum-evidence discipline (§12.1 already excludes single-known-file delegation).
- `authoring-deliverable` (Manual Bay / external-document authoring) → §10.5 (+ §10.5.1, + §10.5.3 for publish/render fetches) + §12 (capability-gated, narrowly) + §11 (declared outputs only) — Stepwise owns `_progress.json` (§2) and apply-back, so §2 and the lifecycle files are skipped; the deliverable is published to `document_target` through its own tool, and §11 reports the gate-consumed outputs (`authoring_status`, `document_url`, …) only. Multi-turn: read the working-set note (`AUTHORING-NOTES.md`) first on resume turns and do NOT re-run the §2/pre-flight read or re-fetch the published document to hunt for unrequested work; publish once and verify the render once (see the skill's `publish-and-render.md`). §12 applies only to the rarer turn whose message is a genuinely broad read-only sweep over many `source_artifacts` — a turn that names a single implicated file stays inline.
- `adversarial-platform-review` (discovery / conformance review) → §2 → §10.5 → §11 (+ §14 for per-decision fan-out) — list-shape: reads one bounded artifact + its declared target platform, adversarially web-verifies each load-bearing decision, and emits a single cited findings JSON + verdict (no multi-section spec, so §10 does not apply; no broad repo sweep, so §12 does not apply — the web grounding is this agent's own load-bearing work). Each load-bearing decision is an independent §14 unit (the coordinator merges + dedupes findings and decides the single verdict serially).
- `verifying-artifacts` (verification / checklist + program-verifier) → §2 → §10 → §10.5 → §11 (+ §7 if REPAIR) (+ §14 for judge-sample fan-out) — section-shape: produces one multi-section VERIFICATION-REPORT (checklist → program_verifiers → judge_scoring → aggregation → verdict). Scores SPEC items + consumed `adversarial-platform-review` findings + a universal anti-gaming item; generates/runs stdlib-only verifier programs for exactly-checkable items (RLCF Fig 6) and mean-of-N judge-samples the rest. The per-item JUDGE samples (and independent PROGRAM runs) are the §14 fan-out unit — the coordinator does the mean/bias/anti-gaming aggregation serially. No broad repo sweep, so §12 does not apply; no platform re-discovery (that is the discovery layer's job).
- `triaging-lane` (loop-entry lane routing) → §2 → §10.5 → §11 — list-shape: reads ONE decomposition-manifest entry plus the relevant sections of `codebase-map.md` and the conformance ledger, answers a fixed seven-field evidence-cited questionnaire, and EXECUTES a versioned rule-table script to emit `FULL|QUICK`. No multi-section spec, so §10 does not apply. **§12 and §13 deliberately do NOT apply** — this step never scans or searches the repository, and delegating exploration would cost more than the lap it is routing; a field it cannot answer from those three inputs stays uncited and the item routes FULL. No §14 (a single work item is not a fan-out unit).
- `analyzing-pr-integration-order` (PR-batch merge-order analysis) → §2 → §10.5 → §11 — list-shape: discovers a batch of open PRs, detects explicit dependency mentions and file-overlap between them, and emits one decomposition JSON + one rationale report (no multi-section spec, so §10 does not apply). Read-only against the tracker/forge — no §12 (the reads are N bounded per-PR API calls, not a repo-wide sweep) and no §14 (a typical batch is small enough that per-PR metadata fetch does not warrant fan-out; revisit if batch sizes grow materially).
- `integrating-pull-requests` (per-PR conflict resolution + merge) → §2 → §10.5 → §11 — list-shape: invoked once per PR by `pr-integration`'s `integrate-prs` step, resolves a real merge conflict when one exists (NIMBLE auto-resolve / DEEP escalate) and executes the merge — no multi-section spec, so §10 does not apply. Given an explicit route rather than left to the catch-all: it writes real git state (test-merges, merge commits) under real time pressure from §16/AP-004-class mistakes documented in its own references, so its §11 sidecar and §10.5 tool discipline are load-bearing, not incidental. No §12 (git/API calls are bounded per-PR, not a repo-wide sweep) and no §14 (it IS the per-unit worker for the calling step's own loop, not a coordinator with units of its own to fan out).
- `generating-flow-selection-report` (prototype flow report) → §2 → §10.5 → §15 → §11 — list-shape: reads the agentic-mode `flow-documentation.md` + `component-inventory.md` of an already-built Fiori prototype and emits ONE self-contained `flow-report.html` INTO the prototype folder (beside `public/`), each screen deep-linking via iframe into the running local prototype. No multi-section spec, so §10 does not apply; no repo sweep, so §12 does not apply. §15 is load-bearing — the `.html` is delivered through the byte-scanning WAF, and it may transcribe screen titles/routes that must survive the pre-sidecar scan.
- `android-tc-agentic-execution` (Android TC → Maestro flow, device-driven) → §2 → §10 → §10.5 → §11 (+ §4 opt-in) (+ §7 if REPAIR) — **hybrid**: the EXECUTION-JOURNAL is section-shape (ten sections, skeleton-first, one `Edit` per section), while the per-TC-step exploration records plus the flow YAML and `summary.md` are list-shape items with a seeded denominator. Apply §10.5.3 (tool-output retention) to every `maestro test`, `adb`, and emulator run, and to `report.html`. **§12 and §14 deliberately do NOT apply** — "exploration" here is stateful device interaction (driving a live emulator, mutating app state, capturing the current screen), not a read-only file sweep, so §12's `file:line` return contract cannot express it and a delegated session would race the one this agent depends on; and the TC steps are strictly ordered on a single shared device (step N+1's screen exists only because step N's action produced it), which is the strongest possible failure of §14's independence precondition. The one file-based sweep — skimming a prior `tests/*.yaml` for style — is a single known path and is read inline per §12.2.1.
- `planning-epics` (PRD → epic backlog, section-shape) → §2 → §12 → §10 → §10.5 → §11 (+ §7 if REPAIR) — section-shape: produces one multi-section EPICS-SPEC (skeleton-first, one `Edit` per section). §12 applies because the skill must load the full PRD-SPEC (potentially multi-file with batch files) before any FR-to-epic traceability claim can be made — a broad read-only sweep over unbounded input. No §14 (sections share the same PRD corpus and depend on prior-section output such as themes → epics ordering, so per-section fan-out would reproduce the shared-corpus counter-example).
- `plan-prd-definition` (product concept → standalone PRD, section-shape) → §2 → §12 → §10 → §10.5 → §11 (+ §7 if REPAIR) — section-shape: produces one multi-section PRD-SPEC, skeleton-first with one `Edit` per section, decoupled from the broader discovery/planning pipeline so the PRD can be generated as an independent deliverable. §12 applies to the input-loading step, which does a broad read-only sweep over the supplied project brief, meeting transcript, and any legacy docs/design plan report before any requirement can be synthesized. No §14 (sections share the same input corpus and later sections depend on earlier output, so per-section fan-out would reproduce the shared-corpus counter-example — the same reasoning `planning-epics` and `plan-epics-definition` apply above).
- `plan-epics-definition` (requirements → epic backlog, standalone — no formal PRD required; section-shape) → §2 → §12 → §10 → §10.5 → §11 (+ §7 if REPAIR) — section-shape: produces one multi-section EPICS-SPEC (12 sections; 13 when a PRD-SPEC is auto-discovered) plus a metadata-only EPICS-AUDIT, skeleton-first with one `Edit` per section. §12 applies to the input-loading sweep, which has two parts, both read-only: (1) the PRD-SPEC auto-discovery in Step 1, **bounded to exactly two path patterns** — `PRD-SPEC-*.md` under `requirements_input_path` itself, then `./artifacts/outputs/*/prd/` — first search that returns any file wins; one match is read and feeds `prd_scope_validation`, more than one match is NOT merged (it becomes a single non-blocking `open_questions` row), none means standalone mode; (2) the Step 2 requirements ingestion over every file under `requirements_input_path`, which must be read in full before any FR-to-epic claim (never synthesize epics from a partial read). No §14 (sections share the same requirements/PRD corpus and later sections depend on earlier output — themes → epics → sequencing — so per-section fan-out would reproduce the shared-corpus counter-example).
- `analyzing-jde-fusion-scope` (JDE/Fusion scope extraction — Task 1.1 / Process Step 1 of `jde-fusion-integration-discovery`) → §2 → §10.5 → §11 — list-shape: reads the client-provided `input_document_path` once and extracts JDE Tools Release + implemented JDE modules + target Fusion modules/components into one `jde-fusion-scope-summary.md` (no multi-section spec, so §10 does not apply). Single bounded input read directly, not a broad sweep, so §12 does not apply. Single deliverable, no independent-unit loop, so §14 does not apply.
- `researching-fusion-integration-mechanisms` (JDE/Fusion mechanism research — Task 1.2 / Process Step 2 of `jde-fusion-integration-discovery`) → §2 → §12 → §10 → §10.5 → §11 — section-shape: produces one multi-section `integration-mechanism-research-findings.md` (skeleton-first, one `Edit` per section) evaluating REST/SOAP/FBDI per target Fusion module, RAG-grounded in the Oracle Fusion Documentation KB, JDE Orchestrator Guides KB, and the ErpIntegrationService reference documentation. §12 applies because the skill must broadly sweep three separate knowledge bases per module before any mechanism verdict can be cited — read-only exploration over an unbounded KB corpus. No §14 (the per-module evaluation loop shares the same 3-KB corpus across all modules — a shared-corpus shape per §14.1.1 — and module counts per scope are small, so fan-out was evaluated and rejected in favor of the inline loop).
- `specifying-integration-mechanism` (JDE-Fusion mechanism specification, section-shape) → §2 → §10 → §10.5 → §11 — section-shape: produces one multi-section `integration-mechanism-specification.md` (mechanism_decision → rest_soap_specification → fbdi_specification → other_mechanism_specification → assumptions_to_validate → open_questions) from the bounded `researching-fusion-integration-mechanisms` output plus cited Oracle FBDI/`ErpIntegrationService` documentation. No broad repo/input sweep, so §12 does not apply; single mechanism decision drives generation, so no independent-unit loop and §14 does not apply.
- `mapping-jde-fusion-data` (JDE-to-Fusion field-level data mapping matrix) → §2 → §12 → §10 → §10.5 → §11 — section-shape: produces one multi-section Data Mapping Matrix (scope/mechanism context → methodology → per-table field mappings → unmapped fields and gaps → coverage summary → open questions), skeleton-first with one section per `Edit` call. §12 applies because Phase B must sweep the JDE business-data KB and Oracle Fusion Documentation KB per in-scope JDE table before any field mapping can be proposed — a broad read-only sweep over unbounded knowledge-base content when no client mapping file is supplied. No §14 (per-table generation shares the same mechanism_shape context across tables, so parallelizing them would reproduce the shared-corpus counter-example — tables stay coordinator-serial inside Phase C).
- `generating-jde-orchestrator-transformations` (JDE Orchestrator Groovy transformation code generation, Task 2.1) → §2 → §10.5 → §11 — list-shape: reads the `integration_mechanism_specification` and `data_mapping_matrix` produced by the discovery stream, classifies each mapping row as pass-through or custom-transform, and emits ONE terminal `groovy-transformation-scripts.md` report (no multi-section spec, so §10 does not apply; no broad repo/artifact sweep, so §12 does not apply; the per-row Groovy generation loop is bounded, structured pattern-matching, so no §14 fan-out).
- `generating-jde-orchestrator-configuration-guide` (JDE Orchestrator Configuration Guide generation) → §2 → §10 → §10.5 → §11 — section-shape: produces one multi-section `orchestrator-configuration-guide.md` (Connectors, Service Requests, Orchestrations, and cross-references), skeleton-first with one section per `Edit` call. Grounded in the Integration Mechanism Specification, Data Mapping Matrix, and Groovy transformation scripts from the discovery and build streams; for SOAP/FBDI mechanisms, also grounded in the Oracle ERP Integration whitepaper. No broad repo sweep, so §12 does not apply; single guide output, so §14 does not apply.
- `validating-erp-integration-reference` (ERP Integration Service reference pre-flight validation) → §2 → §11 — preflight shape: reads the Integration Mechanism Specification to detect the selected mechanism, checks erp_integration_service_reference_path readability for SOAP/FBDI mechanisms, emits PASS or BLOCKING. Writes one preflight sidecar; no deliverable artifact, no §10/§12/§14 sweep.
- **Catch-all** — any skill not otherwise classified → §2 → §10.5 → §11.

Per-skill specifics that are NOT routing (e.g. MCP/Deterministic-API tooling, manifest-vs-per-file split, approval-token gates) live in each skill's own SKILL.md, not here.

### Universal rules (apply to every skill, regardless of routing)

A skill that discovers its sections by scanning for `## `/`### ` headers and
jumping straight to the ones its own route names by number will land on §2,
§10.5, §11 etc. directly — those have their own headers. It will NOT land on
this paragraph unless it is scanning headers, because until this heading was
added, this list had none: a header-jumping skill never learned these rules
existed at all, headers or not, since nothing pointed here. Observed
2026-09-04: a skill run's own header-only section scan
(`grep -n "^## §2\|^## §10.5\|^## §11\|..."`) skipped straight past this
paragraph and never discovered §16 — the very rule that would have stopped it
searching the filesystem for its own reference file. Read this list
unconditionally, not only when your route's header-scan happens to surface it.

- §2 `_progress.json` FIRST ACTION / LAST ACTION write — prevents orchestrator SIGINT. **Exception:** sandbox-mode skills (e.g., `refining-artifact-consistency`, `conducting-excursion`) run inside a Stepwise-managed sandbox where Stepwise owns `_progress.json`; those skills skip §2 and use §10.5 only.
- §2.c path budget — at FIRST ACTION, measure the LONGEST path this run will write (your artifact filename, never `_progress.json`) and probe it once when it exceeds 240 characters. Over 240 only means "probe": if the probe file writes, continue; fail only when the probe write fails. A successful `_progress.json` write is not evidence the output folder is usable: on Windows an over-long path surfaces as `ENOENT` and reads as a missing directory, and diagnosing that with a shell call is how a path error becomes a headless approval denial. Same exception as §2 (sandbox-mode skills).
- §10.5 tool discipline — applies whenever a skill writes or edits files, NOT only to section-shape skills. The destructive `edit` UTF-8 bug observed 2026-05-19 (zeroed out a target file on encoding failure with non-ASCII `new_string` content) is RESOLVED as of 2026-09-09 — see §10.5.1 for verification evidence. Targeted `Edit` is the path for every language now; no fallback needed.
- §11 harness output sidecar — last write before `final_response`. Without it the orchestrator records `outputs: {}` and downstream steps cannot pick up declared output parameters. **Exception:** sandbox-mode skills skip §11 because Stepwise owns the apply-back step; see the `refining-artifact-consistency` and `conducting-excursion` special routes above (`§10.5 only`).
- §11.6 open questions in the sidecar — `_open_questions` is a reserved, required row of the `## Output parameters` table: write it in the same sidecar as your declared outputs, listing every open question THIS run raised, `[]` when it raised nothing. Only questions THIS run raised: never re-list one the prompt handed you in `## OPEN QUESTIONS`, `## DECISIONS` or `## PROJECT DECISIONS`, in either place. Zero-Invention already tells you to raise an open question rather than guess (§9); this is what makes the raised question trackable instead of prose the orchestrator has to guess at. Same exception as §11.
- §4 Memory Bank session-end writes (`active-context.md`, `progress.md`) — only when the skill's SKILL.md explicitly opts in; otherwise skip.
- §7 REPAIR bookkeeping — when running in REPAIR mode (a `## ⚠️ Repair feedback` block is present), editing the artifact in place is NOT enough: you MUST also **bump the spec `version`** (semver patch, e.g. `1.0.0` → `1.0.1`) AND **record what changed in the AUDIT file** (set `mode: REPAIR` and append a `## Repair History` entry). Skipping this leaves the version and audit trail stale even though the content was fixed — the documented "iteration applied but version/audit not updated" defect. See §7.2 steps 7–8 for the exact fields and the mandatory self-check.
- §16 skill reference file resolution — whenever your own SKILL.md tells you to read a `references/*.md` file, resolve it relative to your own skill directory. Never `glob`/`find` the repo or filesystem to locate it. See §16 for why this hangs and how to recover.
- §12.6 / §13 both already forbid unscoped search **of source code under analysis**; §16 is the narrower, distinct rule for a skill's own bundled files and applies even to skills whose route omits §12/§13 entirely (e.g. `defining-quick-story`, list-shape/catch-all skills).
- §17 portable filenames — every filename or directory segment you compose (not read) matches `[A-Za-z0-9._-]+`, never a trailing dot/space, never a reserved Windows device name, and never case-collides with another path in the same folder; derive it from an id or SESSION_ID, never from a free-text title. Applies to every skill that writes a file whose name it chooses, same reach as §2/§10.5/§11. Run the bundled checker (`.github/scripts/check_portable_filenames.py`) before the §11 sidecar — see §17.2.

**REPAIR mode override:** if the prompt contains a `## ⚠️ Repair feedback` block, read §7 (REPAIR Mode) before any other section — even when §7 is not listed in your route. §7 carries the version-bump + audit-delta bookkeeping that is mandatory for every REPAIR (see the universal rule above); the routing rule above intentionally omits it to stay short, so this override is the authoritative trigger.

**REBUILD mode override (discard):** if the prompt contains a `## ♻️ Rebuild from scratch` block instead of `## ⚠️ Repair feedback`, read §7.3 (REBUILD Mode) before any other section. This is a DISCARD, not an iterate: the reviewer judged the artifact fundamentally wrong, so you must REGENERATE it from scratch (full BUILD) rather than surgically repair it — while still overwriting the SAME file/SESSION_ID (never duplicate) and doing the version-bump + audit bookkeeping (`mode: REBUILD`). REBUILD and REPAIR are mutually exclusive: only one of the two blocks is ever present.

## Section Index

- §1  — Session Identity (SESSION_ID format, REPAIR reuse rules)
- §2  — `_progress.json` early-signal write (FIRST ACTION / LAST ACTION)
  - §2.a Seed `total` once the item count is known (never leave `total: 0`)
  - §2.b Co-locate the tracker update with the checkpoint write in every production loop
  - §2.1 Pre-completion self-validation gate (universal — completeness · placeholders · grounding · format)
- §3  — IMPL-STATE schema (implementing-code only)
- §4  — Memory Bank cross-session continuity (`active-context.md`, `progress.md`)
- §5  — FIC context monitoring and recovery checkpoint
- §6  — Dual-format input detection
- §7  — REPAIR mode (when `failure_feedback` is provided); §7.3 — REBUILD mode (discard → regenerate)
- §8  — Deviation taxonomy (Auto-Fix / Escalate / Defer)
- §9  — Non-interactive execution rules
- §10 — Section-by-section spec generation (skeleton-first + one-section-per-write)
  - §10.1 Section-shape `_progress.json` schema
  - §10.2 Source extraction pass
  - §10.3 Phase A — Skeleton-first
  - §10.4 Phase B — Populate, one section at a time
  - §10.5 Tool discipline (hard rules; §10.5.1 non-ASCII fallback RETIRED — see below)
    - §10.5.3 Tool-output retention (context-budget: run full, retain only the verdict / failing slice / distilled evidence)
    - §10.5.4 Values you cannot compute — a checksum is RUN, never written from memory
  - §10.6 CONTINUE on re-entry
- §11 — Harness output sidecar (required when running under Stepwise)
  - §11.1.1 Path correctness (report the path you actually wrote to)
  - §11.1.2 Verdict fidelity (closed-set tokens verbatim; synonyms fail closed)
  - §11.6 Open Questions in the sidecar (the reserved `_open_questions` row — only what THIS run raised, `[]` when nothing)
- §12 — Delegated exploration (read-only subagent fan-out, harness-agnostic, optional)
  - §12.1 When to delegate (and when not)
  - §12.2 The return contract (conclusions + `file:line`, never file dumps)
    - §12.2.1 Anti-patterns — hard stops (no verbatim dumps, no known paths, no duplicate reads)
  - §12.3 Model selection (prefer the cheap/fast tier)
  - §12.4 Verify before use (subagent output is input, not ground truth)
- §13 — Code-location discipline (consult `codebase-map.md` before any discovery scan; code-searching skills only)
  - §13.1 The rule — consult before scan, not never scan
  - §13.2 When the map is insufficient — flag the gap
  - §13.3 Applies to (code-searching skills only)
  - §13.4 Composition with §12
  - §12.5 Fallback (no subagent capability → inline exploration)
  - §12.6 Skill-level enforcement
- §14 — Parallel fan-out (write-capable subagent fan-out over independent units; harness-agnostic, optional)
  - §14.1 When to fan out (and when not)
  - §14.2 Worker contract (incl. §14.2.1 sharded progress)
  - §14.3 Coordinator contract (shard → dispatch → merge → sidecar last)
  - §14.4 Verify before use
  - §14.5 Fallback (no delegation capability → inline unit loop)
  - §14.6 Skill-level enforcement
- §15 — Deliverable upload safety (web-shaped deliverables cross a byte-scanning WAF; HTML/SVG/JS-emitting skills only)
  - §15.1 Recognising the failure (403 + `text/html` = the request never reached the app)
  - §15.2 Forbidden byte patterns (chained bare `alert(`, SQLi signatures — in code, mock data, or prose)
  - §15.3 Authoring rules (no native browser dialogs; describe payloads, don't reproduce them)
  - §15.4 Pre-delivery scan — mandatory gate before the §11 sidecar
  - §15.5 Optional live-firewall verification
- §16 — Skill reference file resolution (universal — every skill with a `references/` folder)
  - §16.1 The rule — resolve relative to the skill's own directory, never search for it
  - §16.2 Why unscoped search fails here (`.coda/skills/` is gitignored; a gitignore-respecting `glob` returns zero hits even though the file exists)
  - §16.3 If a bundled reference truly appears missing
- §17 — Portable filenames (universal — every filename or directory segment a skill composes)
  - §17.1 The rule — conservative charset, derived from ids, never from titles
    - §17.1.1 The canonical slugify pattern
  - §17.2 Self-check — run the bundled checker before the §11 sidecar
  - §17.3 Where this most often goes wrong

---

## Section files

All sections now live as individual files under `execution-protocol/`.
Read only those your route selects (see the routing rule above); each is readable
standalone with its original § numbering intact. **A skill reads this router first,
then only the files its route selects** — §2 and §10.5 and §11 are one file-read away
(not inline here). §11.6 (the reserved `_open_questions` key) is mandatory in every sidecar;
read its file when the skill raises, mirrors or tracks open questions (any `## Open Questions`
section). A skill that never raises one still writes `_open_questions: []` as §11.1 states.

| § | Location |
|---|----------|
| §1  Session Identity | `execution-protocol/01-session-identity.md` |
| §2  `_progress.json` | `execution-protocol/02-progress-json.md` |
| §3  IMPL-STATE | `execution-protocol/03-impl-state.md` |
| §4  Memory Bank | `execution-protocol/04-memory-bank.md` |
| §5  FIC recovery | `execution-protocol/05-fic-recovery.md` |
| §6  Dual-format | `execution-protocol/06-dual-format.md` |
| §7  REPAIR / §7.3 REBUILD | `execution-protocol/07-repair-mode.md` |
| §8  Deviations | `execution-protocol/08-deviations.md` |
| §9  Non-interactive | `execution-protocol/09-non-interactive.md` |
| §10 Section generation | `execution-protocol/10-section-generation.md` |
| §10.5 Tool discipline | `execution-protocol/10-5-tool-discipline.md` |
| §11 Output sidecar (§11.1–§11.5) | `execution-protocol/11-harness-sidecar.md` |
| §11.6 Open Questions in the sidecar | `execution-protocol/11-6-open-questions-sidecar.md` |
| §11.7 Run notes (only when `_run_notes` is an output row) | `execution-protocol/11-7-run-notes.md` |
| §12 Delegated exploration | `execution-protocol/12-delegated-exploration.md` |
| §13 Code-location | `execution-protocol/13-code-location.md` |
| §14 Parallel fan-out | `execution-protocol/14-parallel-fanout.md` |
| §15 Deliverable upload safety | `execution-protocol/15-deliverable-upload-safety.md` |
| §16 Skill reference file resolution | `execution-protocol/16-reference-resolution.md` |
| §17 Portable filenames | `execution-protocol/17-portable-filenames.md` |

A skill's route (e.g. `§2 → §10 → §10.5 → §11`) resolves each §N via this table:
every section is one file-read away. Existing "see execution-protocol.md §N"
citations in the 123 skills keep working through this one redirect hop — no skill
edits required.

**§11.6** (`_open_questions` field contract) — read it when your skill raises, mirrors or
tracks open questions (any `## Open Questions` section). A skill that never raises one still
writes `_open_questions: []` in every sidecar, as §11.1 states; it does not need the file.

---


## §2 — `_progress.json` Early Signal Write

→ **Read [`execution-protocol/02-progress-json.md`](execution-protocol/02-progress-json.md)**

Contains: FIRST ACTION / LAST ACTION write, status vocabulary, §2.a seed denominator,
§2.b co-locate checkpoint, §2.c path budget, skill-level enforcement callouts,
§2.1 pre-completion self-validation gate.

---


## §10.5 — Tool Discipline

→ **Read [`execution-protocol/10-5-tool-discipline.md`](execution-protocol/10-5-tool-discipline.md)**

Contains: hard rules (Write/Edit, no Bash mutation, one section per call), §10.5.1
non-ASCII (retired), §10.5.2 safe-write protocol, §10.5.3 tool-output retention,
§10.5.4 checksums (run, never write from memory), §10.5.5 tool-denial adaptation.

---


## §11 — Harness Output Sidecar

→ **Read [`execution-protocol/11-harness-sidecar.md`](execution-protocol/11-harness-sidecar.md)**

Contains: §11 purpose + trigger gate, §11.1 mechanism, §11.1.1 path correctness rule,
§11.1.2 verdict fidelity rule, §11.2 example, §11.3 violation, §11.4 composition with
§2 LAST ACTION, §11.5 skill-level enforcement.

**§11.6** (Open Questions in the sidecar — the `_open_questions` reserved key) is in a
separate file: → **Read [`execution-protocol/11-6-open-questions-sidecar.md`](execution-protocol/11-6-open-questions-sidecar.md)**
when your skill raises, mirrors or tracks open questions. The key itself is written in
EVERY sidecar (`[]` when nothing was raised) — §11.1 says so; §11.6 owns the field set,
entry schema, and completeness rule.

---


## §16 — Skill Reference File Resolution

→ **Read [`execution-protocol/16-reference-resolution.md`](execution-protocol/16-reference-resolution.md)**

Contains: §16.1 the rule (resolve relative to your skill directory, never search),
§16.2 why unscoped search fails (gitignore blind spot + filesystem-scan hang), §16.3
if a bundled reference truly appears missing, §16.4 cross-skill paths pinned by the
caller (`output_spec_source` and friends).

---


## §17 — Portable Filenames

→ **Read [`execution-protocol/17-portable-filenames.md`](execution-protocol/17-portable-filenames.md)**

Contains: §17.1 the rule (conservative charset, no trailing dot/space, no reserved
device names, case-insensitive uniqueness, derive from ids never titles), §17.1.1 the
canonical slugify pattern, §17.2 the bundled self-check script to run before the §11
sidecar, §17.3 where this most often goes wrong (titles routed into path-forming
parameters).

---
