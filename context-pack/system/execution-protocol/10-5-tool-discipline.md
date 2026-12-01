> **Execution Protocol section file — §10.5 Tool Discipline.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

### 10.5 Tool Discipline (Hard Rules)

These rules exist because each one has been observed as a failure mode. Violations defeat the protocol even when the prose discipline appears to be followed.

- **Skeleton write: use `Write`.** Single tool call, single file creation. Do NOT compose the skeleton via `Bash` heredoc.
- **Section population: use `Edit`.** Targeted find-and-replace, one section per call. The `Edit` tool handles unicode natively and validates the prior content matches what you expect.
- **NEVER use `Bash` + `sed` / `awk` / `python3 <<EOF` / `cat >` to mutate SPEC_FILE.** These are bulk-rewrite paths disguised as targeted operations. They read the whole file into memory, transform it, and write it back — the exact pattern Phase B is designed to prevent. They also bypass `Edit`'s prior-content validation, so a bug in the script silently corrupts the spec.
- **If `Edit` fails on a section, fix the `Edit` call.** Provide more surrounding context to make `old_string` unique. Do NOT switch to `Bash` / `python3` as a workaround — that path has been observed to cascade: agent hits one snag, then rewrites all remaining sections in a single script, violating one-section-per-write.
- **NEVER compose multiple sections in memory before writing.**
- **NEVER emit more than one section per Write/Edit call.**
- **NEVER re-read raw sources during Phase B.** Read `_extractions/*.md` files, or SPEC_FILE for declared cross-section state.
- **RETIRED (2026-09-09):** this bullet previously told agents to swap decorative non-ASCII glyphs (em dashes, smart quotes, `…`, `•`, `×`, NBSP) for ASCII equivalents, purely to stay on the targeted-`Edit` path and avoid the §10.5.1 fallback. That fallback is retired (see §10.5.1) — targeted `Edit` now handles non-ASCII content of any kind, decorative or required, natively. No transliteration is needed for tool-safety reasons. Accented and localized characters in non-English output (`á é í ó ú ñ ü ç ã …`) remain content to preserve exactly, as always.

If a section's content genuinely will not fit a single `Edit` call (extreme size), split that one section into sub-edits — but every sub-edit is still an `Edit` call against SPEC_FILE, never a Bash mutation.

---

#### 10.5.1 Non-ASCII Content Fallback — RESOLVED, retired 2026-09-09

**Status:** RESOLVED. The runtime bug this subsection worked around is fixed. Targeted `Edit` is the path for every section, in every language — there is no fallback to apply. This subsection is kept (not deleted) only so the many existing `§10.5.1` citations across skill files keep resolving to something; do not add new detection logic that routes around targeted `Edit`.

**History (for context, no longer actionable).** Some runtimes' targeted-edit operations were observed (first noted 2026-05-19) to fail with `'ascii' codec can't encode character ...` errors when `new_string` contained non-ASCII codepoints (accented vowels in Spanish / French / Portuguese / German, em dashes, smart quotes, etc.), and the failure was destructive — the tool truncated the file before catching the encode exception, zeroing prior content. The workaround was to detect non-English/non-ASCII content and force full-file replace (`Write`) instead of targeted `Edit` for the whole run, at ~5× the token cost.

**Verification (2026-09-09).** Re-tested directly against the current runtime: targeted `Edit` calls with `new_string` containing Spanish accents/punctuation (á é í ó ú ñ ü ¿ ¡), em dash, smart quotes, CJK, and emoji — single and back-to-back — all succeeded with correct UTF-8 output, no truncation, sibling content untouched. The underlying tool fix described below appears to be in place.

**If this ever regresses:** the two-line runtime fix this subsection used to wait on was (1) UTF-8 encoding in the edit tool's write path, (2) atomic-write semantics so a failed edit leaves the prior file intact. §10.5.2 (Safe-Write Protocol) stays in force regardless as a general defensive backup — it is not specific to this bug and was never retired.

---

#### 10.5.2 Safe-Write Protocol (mandatory defensive backup for SPEC files)

**Why this exists.** Even with the discipline in §10.5, a single bad targeted-edit call has been observed to truncate a SPEC file to 0 bytes mid-run (authored work wiped) — the non-ASCII-specific case is resolved (§10.5.1), but any other cause of a bad `Edit` call is still possible. The Safe-Write Protocol adds a `.bak` snapshot and a destructive-edit refusal gate so a single bad call cannot destroy authored work.

**Applies to:** any skill writing to `RESEARCH-SPEC-*.md`, `PLAN-SPEC-*.md`, `IMPL-STATE-*.md`, `REVIEW-SPEC-*.md`, or any other SPEC-shaped artifact the skill declares.

**Rule 1 — Defensive backup before any large edit:**

Whenever you must edit a SPEC file larger than 20 KB AND the edit changes more than 30% of the file's lines:

1. Compute: `lines_to_change` (new content vs current).
2. If `lines_to_change > 0.30 * total_lines AND file_size_kb > 20`:
   - `cp {target_file} {target_file}.bak.{ISO_TIMESTAMP}` via a single Bash call.
   - Proceed with the edit.
   - On success (post-edit file is non-empty AND > 50% of pre-edit size): delete the `.bak` file.
   - On failure or suspected truncation (post-edit file is < 50% of pre-edit size): restore from `.bak`, then emit a structured event:
     ```json
     {"event":"safe_write_restore","file":"<path>","reason":"post_edit_too_small","pre_size":<N>,"post_size":<M>}
     ```

**Rule 2 — Never `replace_all=true` on SPEC files.** Reinforces §10.5 "Section population: use `Edit`." Use targeted, anchored Edits with non-empty `old_string`. If a full rewrite is genuinely needed, write to a new file first, then `mv` atomically.

**Rule 3 — Refuse destructive `replace` calls (empty / too-short `old_string`):**

Before any `replace` / `Edit` whose `old_string` is empty (`""`) or shorter than 10 characters: REFUSE the operation. Emit:

```json
{"event":"safe_write_refuse","reason":"old_string_too_short_or_empty","file":"<path>","old_string_length":<N>}
```

This is the direct guard for whole-file overwrites caused by under-specified anchors.

**Rule 4 — Stray `.bak` cleanup at FIRST ACTION:**

In each section-shape skill's FIRST ACTION step (the `_progress.json` write described in §2), also glob `{output_path}/*.bak.*` and delete any files older than 1 hour. This bounds disk overhead from crashes that leave a `.bak` on disk.

**Relationship to §10.5 and §10.5.1.**
- §10.5 prevents bulk-rewrite cascades from `Bash` / `sed` / `python3`.
- §10.5.1 documents the (now-resolved) non-ASCII-truncation failure mode; no active mitigation needed from it anymore.
- §10.5.2 (this section) is the last line of defense — even if the agent uses the correct tool with the correct intent, the `.bak` snapshot survives a runtime malfunction.

---

#### 10.5.3 Tool-Output Retention (context-budget hard rule)

**Why this exists.** Running a command is a one-time cost; the expense is that its raw output then sits in the conversation and is **re-sent on every subsequent model round-trip** in the turn (and across turns until compaction). In an observed code excursion, a single tool-heavy turn (build + `npm test` + 14 edits) reached **6.9M input tokens** — not from re-reading across turns, but because verbose build/test logs and re-read source files rode along on every one of ~70 round-trips inside that one turn. The fix is not to run or log less. It is to **always execute fully, then retain only what the next round-trip needs.**

**The rule is about retention, never about execution. Always run the full command.** What you keep resident is decided by the output's *role*:

| Regime | Examples | Keep resident | Rationale |
|--------|----------|---------------|-----------|
| **Success** | build OK, tests green, lint clean, deploy healthy, migration applied | the **verdict only** — counts, exit code, the one summary line | A passing log carries no actionable detail; the body is pure noise. Full output is never needed. |
| **Failure** | failing test, compile error, probe 5xx, healthcheck down | the **failing slice** — the error, the stack, the failing names | The signal is the failure (usually <5% of the log). The passing lines before it are noise. Trim to the failure, not the whole run. |
| **Output *is* the evidence** | stack trace under root-cause, grep map being built, scanner findings, coverage report, diff under review | full fidelity **for this turn only**, then distill → drop | Sampling here can lose correctness, so capture full once, write the conclusion to the note/artifact, then drop the raw bytes — do not let them ride into the next round-trip. |

**The mechanism that satisfies "I sometimes need the full log" without paying to re-send it — redirect to a file, summarize into context, read on demand:**

```
npm test > .runlogs/test.txt 2>&1; tail -40 .runlogs/test.txt      # context gets the tail + counts
grep -A30 "FAIL src/work-orders" .runlogs/test.txt                  # full detail ONLY when a failure needs it
```

You never lose the full log — you stop re-billing it. Prefer the tool's own quiet/summary mode at the source where one exists (`jest` summary reporter, `--silent`, `pytest -q`, `gradle --quiet`, `npm --silent`), and on a run you expect to pass do **not** enable the runner's verbose / per-case-expanding mode (`--verbose`, `-vv`, `--reporter=spec`, etc.) — that prints a line per assertion and is the exact opposite of retention. Reach for verbose only after a failure, scoped to the failing target.

**Hard rules:**

- Never paste a large raw log (build/test/scan/probe) into the transcript when its outcome is success — emit the verdict line instead.
- On failure, emit only the failing portion; redirect the full log to a file and `grep`/`tail` it on demand.
- After any verification run, **distill the result (pass/fail counts, the exit verdict) into the working-set note or the artifact, then drop the raw output from working memory** — the same discipline §10.4.1 / §10.6 apply to re-read source.
- Do not re-read a file you just edited in the same turn to "re-orient" — reason from the edit result. (Observed: one service file read 4× in a single turn.)

**Enumeration guardrail (do NOT trim these away).** When the output is an enumeration-complete deliverable — a security scan's findings, a coverage-gap list, a toolchain inventory — every item matters and must not be sampled. The rule still applies, but "full fidelity" lands in the **artifact/output file**, not the chat transcript: write all findings to the file, keep only the count + the file path resident. Full is retained where it is the deliverable; it is simply not re-sent on every round-trip.

**Applies to:** any skill that runs build/test/lint/deploy/probe/scan commands inside a multi-round-trip turn. Cited by `conducting-excursion`, `implementing-code`, `fixing-bugs`, and the quick-lane `implementing-quick-change` (the quick-fix playlist runs `fixing-bugs`, so both quick lanes are covered); other tool-running skills (`bootstrapping-runtime-environment`, `launching-app`, `launching-subscription`, `tearing-down-services`, `managing-releases`, `researching-bug-fixing`, `reviewing-code`, `api-smoke-probe`, `browser-smoke-probe`, and the security/enumeration skills with the guardrail above) adopt the §10.5.3 citation as they are next touched.

---


---

#### 10.5.4 Values you cannot compute — checksums and digests (mandatory)

**You cannot compute a SHA-256 in your head. Do not write one as if you had.**

Several artifact templates carry a `content_hash` — a sha256 over the artifact's
own content with the `content_hash:` line itself excluded — and a verifier
recomputes it. Stating that contract in prose and leaving the agent to satisfy
it does not produce a hash; it produces a plausible-looking 64-character hex
string that fails every check.

Field evidence (2026-09-06): across 117 hashed artifacts on one machine, two
project trees and three months, **35 verified — roughly one in three**. For
PRD-SPEC specifically it is 22 of 96.

The intermittency is the point, and it is worse than a clean failure. Some runs
get it right, presumably by shelling out; most do not, and nothing in the
artifact says which happened. A gate that fails three times in four for no
stated reason reads as flaky rather than as a contract nobody can satisfy by
hand.

On the run that surfaced it, the mismatch failed the automated gate, burned a
full repair lap re-running the producing step, failed identically, and escalated
to a human — while that repair lap had genuinely fixed two other findings with no
regressions. The value was recomputed on the second lap and was wrong again,
differently: it was never a hash of anything. No canonicalisation matched, and no
prefix of the document matched either.

**The rule.** Any field whose value is defined by a computation — a checksum, a
digest, a byte count, a line count — is produced by RUNNING the computation and
pasting its output. Never by estimating, and never by writing something of the
right shape.

**For `content_hash`, do exactly this, as the LAST write before the §11 sidecar:**

1. Write the artifact with the line `content_hash: ` followed by 64 zeros. The
   placeholder must be 64 hex characters or the verifier's own regex will not
   recognise the line, and it will report the hash as missing rather than wrong.
2. Run this, substituting your artifact's path:

   ```bash
   python3 - "$SPEC_FILE" <<'EOF'
   import hashlib, re, sys
   path = sys.argv[1]
   text = open(path, encoding='utf-8').read()
   m = re.search(r'^content_hash:\s*([0-9a-f]{64})\s*\n?', text, re.M)
   if not m:
       sys.exit('content_hash line missing or not 64 hex characters')
   canonical = text[:m.start()] + text[m.end():]
   digest = hashlib.sha256(canonical.encode('utf-8')).hexdigest()
   open(path, 'w', encoding='utf-8').write(
       text[:m.start()] + f'content_hash: {digest}\n' + text[m.end():]
   )
   print(digest)
   EOF
   ```

3. The digest it prints is the value now in the file. Report that value if your
   sidecar or audit asks for it — do not retype it from memory.

Removing the whole `content_hash:` line yields the same canonical text whatever
value sits on it, which is what makes this converge in one pass: the verifier
strips the line exactly as this does.

**This is the one sanctioned exception to the `python3`-mutation ban above.**
That ban exists to stop bulk section rewrites that bypass `Edit`'s prior-content
validation. This script rewrites a single header line whose correct value cannot
be known before the file is final, it runs once after every section is written,
and it is the only way the field can be right.

---

#### 10.5.5 Tool-Denial Adaptation (mandatory) — a denial is terminal for that exact command

**A tool/command-policy denial (`decision: deny`, an approval-required refusal, or
equivalent) is a terminal signal for the exact call that was denied — never a
transient failure to retry as-is.** The environment is telling you, deterministically,
that this literal command will not be allowed to run; issuing it again produces the
identical denial, not a different outcome.

Field evidence (2026-09-12, FairShare `local-runtime-validation`, `smoke-probing`
step): an HTTP health probe (`curl -s http://localhost:3000/health/ready`) was denied
by the project's command policy, which returned `suggestedAlternatives:
["Bash(pnpm:*)","Bash(bun:*)","Bash(bun run test:*)"]` in the same response. The agent
reissued the byte-identical denied command **266 times** until it hit `max_steps` —
**31.8M tokens** for zero forward progress, and the step ended `exec_failed` with no
outputs at all. The alternatives were returned and never read, let alone acted on.

The identical shape then recurred twice more in the same project, in two different
skills, on two different commands: `bootstrapping-runtime-environment` issued
`bun run prisma:generate` (124+ identical denials) and, separately,
`launching-app` issued `bun run build` (201 identical denials, manually
interrupted) — both denied for the same reason ("approval is required, but no
operator is present"), both returning the same `suggestedAlternatives`, neither
ever read. This is not three unrelated incidents; it is one recurring shape —
**a package.json script invoked via `<manager> run <script>`** — that any skill
shelling out in an npm-ecosystem project can hit, not a defect local to one skill.

**The rule:**

1. On any denial, do not reissue the same command (same binary, same arguments) a
   second time. One denial is information; a second identical one is not — it is
   pure waste, since the policy has not changed between your two calls.
2. Read the denial payload for `suggestedAlternatives` (or an equivalent hint) and
   for the project's command policy generally. If an allowed alternative can perform
   the SAME operation — a different program, a different invocation shape, a
   language runtime already on the allowlist — rewrite the call using it and
   continue the SAME plan; only the transport/mechanism changes, not the goal.
3. If no allowed alternative can perform the operation at all, that is a hard
   blocker, not a retry target: stop after that one adaptation attempt, record the
   blocker explicitly (open_questions / audit / tracker — never a silent
   zero-finding PASS), and signal failure (`stepwise session exec-fail` or the
   skill's equivalent) naming the missing capability. Do not spend the remaining
   step budget on further attempts of the same denied operation.

**The concrete recipe for the recurring `<manager> run <script>` shape** (this is
the single most common case rule 2 will need in practice): `<manager> run
<script-name>` asks the sandbox to resolve and execute an ARBITRARY named script
from `package.json` — an approval policy that pre-authorizes a known binary prefix
(`bun`, `bunx`, `pnpm`, `npx`) cannot pre-authorize an arbitrary script name, and
denies it on sight, every time, identically. Before running any package.json
script, or immediately on its first denial:

1. Read the script's definition from `package.json`'s `scripts` block.
2. If it is a SINGLE binary invocation (e.g. `"build": "tsc -p tsconfig.json"`,
   `"prisma:generate": "prisma generate"`) — call that binary directly through the
   allowlisted runner for the detected package manager: `bunx <binary> <args>` /
   `pnpm exec <binary> <args>` / `npx <binary> <args>` / `yarn dlx <binary> <args>`.
   This is not a guess or a workaround; it produces the identical program run,
   through a form the policy can actually authorize.
3. If it is COMPOUND (`&&`, `;`, `|`, multiple programs) there is no single-binary
   equivalent — do not invent one. This is a hard blocker per rule 3 above: record
   that the project's command policy has no path to run this specific script, and
   name the exact script. (A project can pre-approve a specific compound script,
   e.g. `Bash(bun run test:*)` in the evidence above — that is a policy decision
   for the project to make, not something a skill can route around.)

**Applies to:** every skill that can shell out or call a tool subject to approval or
command-policy gating — this is universal, not specific to one tool or one skill.
`api-smoke-probe`, `bootstrapping-runtime-environment`, and `launching-app` each
carry the incident's own Known Failure Modes entry as concrete instances that
produced or reinforced this rule.

---
