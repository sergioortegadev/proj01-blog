> **Execution Protocol section file — §16 Skill Reference File Resolution.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

## 16. Skill Reference File Resolution

Universal — applies to every skill that ships a `references/` folder (or any
other bundled file: `evals/`, `templates/`) and tells you, in its own SKILL.md,
to "Read `references/<name>.md` now."

### §16.1 The rule — resolve relative to your own skill directory, never search for it

The path in that instruction is already correct as written. It is relative to
**the directory that contains the SKILL.md you are currently executing** — the
same directory the harness resolved before invoking you. You already know that
directory; do not rediscover it.

- Compose the full path directly: `<this skill's own directory>/references/<name>.md`,
  then `Read` it. **Read it directly — do not `glob`/`ls`/`find` the composed path
  first "to check it exists."** §16.2's gitignore failure hits a narrowly-scoped
  existence check exactly as hard as a broad search: `.coda/skills/` is gitignored,
  so `glob(".coda/skills/<skill>/**/*")` reports zero results even when the
  directory is right there. Observed 2026-09-04: an `opening-pull-request` run
  correctly derived the composed path, citing §16 by number, then ran that exact
  glob "to check" before reading — got the gitignore false-negative — and only
  then fell back to the broader searches this section forbids. The pre-check was
  the mistake, not the fallback that followed it. Only `Read`'s own outcome is
  evidence of whether the file is there; a `Read` failure is when §16.3 applies.
- **Never** run a repository-wide or filesystem-wide `glob` or `find` to *locate*
  a bundled reference file. That file's location is not unknown — it is a fixed
  offset from a directory you are already inside. (`grep` is not listed because
  you do not locate a file by name with it — but the §16.2 scan ban covers an
  unscoped `grep -r /` just the same.)
- This applies even under REPAIR/REBUILD, multi-turn resumption, or delegated
  sub-agent execution: whoever is executing the skill's steps still knows the
  skill's own directory and must not search for what it already has.

### §16.2 Why unscoped search fails here

Two failures compound into a session-hanging defect, observed three times across
`defining-quick-story` and `implementing-quick-change`:

1. **A gitignore-respecting `glob` returns zero hits even though the file
   exists.** `.coda/skills/` is excluded in this repo's `.gitignore`. A `glob`
   tool that honors `.gitignore` will report 0 results for a skill installed
   under that path — that is a search-tool blind spot, not evidence the file is
   missing.
2. **Recovering from the zero-hit result by broadening the search, instead of
   narrowing it, escalates to a filesystem-root scan** (e.g. `find / -iname
   "scope-escalation.md"`). An unscoped `find` over the whole filesystem can run
   for the full step timeout (1800s+ observed) before self-recovering, and it
   fires this even *after* the file was already found via a narrower, correctly
   scoped search — pure wasted wall time on top of the original mistake.

The fix is not a better search — it is no search. §16.1 removes the need to
search at all.

**Scope note — the two bans here have different reach.** "Never search for a
bundled file, `glob` included" is §16-specific: it applies because the file's
location is already known, and because a gitignore-respecting `glob` is blind to
`.coda/skills/`. "Never scan the whole filesystem" is **universal** — it holds
for every search in every step, whatever you are looking for: no `find` without a
path argument, and none rooted at `/`, `~` or `$HOME`. A *scoped* `find` over a
directory you were given is fine and several skills instruct one; `glob`/`grep`
remain the right tools for repo-scoped search outside §16's narrow case.

### §16.3 If a bundled reference truly appears missing

If, after applying §16.1 (composing the path directly, not searching), a `Read`
of that composed path genuinely fails — the skill package itself is corrupted or
incomplete, not merely unreachable via a gitignore-filtered search tool — treat
this as a `data_unavailable` condition per §9 (non-interactive execution): record
it and escalate/stop. Do not retry by broadening a search; a broader search
cannot fix a missing file, and (§16.2) it can hang the session trying.


### §16.4 Cross-skill paths pinned by the caller (`output_spec_source` and friends)

§16.1 covers a reference bundled inside YOUR skill. A capability step may instead pin a path
into a DIFFERENT skill — most often `output_spec_source`, naming the producer's template or
SKILL.md so a review step can derive its criteria from the real output contract.

**The runtime prefix in that pinned path is an alias, not a literal.** Capability YAML is
written once and executed by several runtimes, each of which materialises skills into its own
directory: `.agents/skills/`, `.coda/skills/`, `.kilo/skills/`, `~/.codex/skills/` have all
been observed for the same capability. A path pinned as
`.agents/skills/<producer>/references/<file>.md` therefore resolves, at run time, to

> `<the skills root YOU were loaded from>/<producer>/references/<file>.md`

You already know that root: it is the parent of your own skill directory, the same one §16.1
tells you not to rediscover. Read the composed path directly. Treat the pinned prefix as
naming *which skill and which file*, never *which runtime*.

**A pinned path that "does not exist" is almost always this.** Before recording a missing
producer spec, recompose it against your own skills root and read that. Observed 2026-09-05:
two verification steps in one project reported their caller-pinned `.agents/skills/...` paths
absent and fell back — one to a bundled template, one to scoring the input as failed — while
the file was present the whole time under `.coda/skills/`. One of those runs returned FAILED,
weighted 0, on a producer artifact it never opened.

If the recomposed path also fails to `Read`, §16.3 applies: `data_unavailable`, record and
escalate — and say which roots you composed against, so the capability can be corrected.

---
