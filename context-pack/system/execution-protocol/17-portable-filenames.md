> **Execution Protocol section file — §17 Portable Filenames.** Routing lives in [`execution-protocol.md`](../execution-protocol.md); §2, §10.5, and §11 are each in their own file under `execution-protocol/`. § numbering is preserved.

## 17. Portable Filenames

Universal — applies to every filename or directory segment a skill composes itself,
whether derived from a title, an id, a slug, or free text the run observed. An
artifact written on macOS/Linux with a non-portable name cannot be checked out,
cloned, or even written on Windows: a project produced on one OS breaks for a
teammate on another. This section is the **skills/execution-protocol side** of the
fix; the runtime enforcement side (rejecting such a write before it lands) is a
separate, downstream concern and does not change what this section requires of you.

### §17.1 The rule — conservative charset, derived from ids, never from titles

1. **Charset.** Every filename and every directory segment you compose matches
   `[A-Za-z0-9._-]+` — letters, digits, dot, underscore, hyphen only. No space, no
   `< > : " / \ | ? *`, no other punctuation, no control characters (0x00–0x1F), no
   non-ASCII character (accents, smart quotes, em-dashes, CJK, emoji): a byte that
   renders identically on one OS can normalize differently cross-OS (NFC vs NFD) and
   silently break `git`.
2. **No trailing dot or trailing space** on any segment (`name.` and `name ` are both
   rejected on Windows, silently truncated instead of erroring).
3. **No reserved device name**, case-insensitively, with or without an extension:
   `CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9` (so neither `NUL` nor
   `nul.md` is a legal segment).
4. **Case-insensitively unique within a folder.** `Report.md` and `report.md` collide
   on Windows and on a default-sensitivity macOS volume — never emit both in the same
   directory across a run.
5. **Derive every filename from an id, a fixed prefix, or a SESSION_ID — never from a
   free-text title.** The SESSION_ID / id already matches §17.1.1 by construction
   (§1 Session Identity); a title does not. Put the human-readable title **inside**
   the file (a heading, a `title:` field), never in the path. This generalizes the
   narrower rule already enforced for sub-goal titles (`decomposing-sub-goals` AP-005:
   never emit a title containing `/` or `\`, because it flows into `feature_id` and
   every `*_output_folder`) to the full forbidden-character and reserved-name set.

#### §17.1.1 The canonical slugify pattern

When a skill must turn a title, an issue key, or other free text into a path
segment, apply the same transform already used in this repo (`appkit.tracker.slugify`,
`enumerating-issues`' `issue_slug`, `repo-worktree`'s `provision_worktree.py`): replace
every run of characters outside `[A-Za-z0-9._-]` with a single `-`, strip leading/
trailing `-`/`.`, cap the length, and if the result is empty or a reserved device
name, fall back to a fixed literal (e.g. `item`) plus the numeric/hash id that made
it ambiguous. Do not invent a second, slightly different sanitizer per skill —
reuse this shape so every producer's output composes safely with every consumer's
expectations.

### §17.2 Self-check — run it, don't eyeball it

Before the §11 sidecar (or, for skills without §11, before your final response),
run the bundled checker against every path you wrote this run:

```
python3 <this skill's directory or a shared location>/scripts/check_portable_filenames.py <path> [<path> ...]
```

A deterministic checker exists at `.github/scripts/check_portable_filenames.py`
(its core function, `find_non_portable_paths`, is import-safe for reuse from a
skill's own bundled script). It flags, per offending path: the forbidden-character
class matched, a reserved-device-name hit, a trailing dot/space, or a
case-insensitive collision with another path in the same list. **Report the
offending path — do not chase it with shell renames.** A renamed artifact that no
longer matches the filename your own route (§1, §7) or the capability's declared
output template is a second defect on top of the first; treat a flagged path as a
generation defect to fix at the source (re-derive the slug per §17.1.1), the same
"report the path, don't chase it" discipline §2.c already applies to path-length
failures.

### §17.3 Where this most often goes wrong

- Titles routed into `feature_id`, `*_output_folder`, `api_project_name`, or any
  other path-forming parameter (the `decomposing-sub-goals` AP-005 case) — a colon,
  slash, or em-dash in a human-written title becomes a directory boundary or an
  illegal Windows character.
- User-story / epic / ADR files named verbatim from their title instead of their id
  (`US-12: Login flow.md` — the colon is both a title separator and a Windows-
  forbidden character).
- `output_folder` sub-paths built by concatenating a client or project name the
  operator typed freely, instead of a slug derived from it.
- Any file a skill lets the agent name freely without going through §17.1.1 first.

---
