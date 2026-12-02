# EXPORT-INDEX — Project 01 - Blog

**Project:** Project 01 - Blog
**Platform:** csv-file (generic portable CSV, epics + stories)
**Version:** 1.0.0
**Session ID:** proj-01-20261202
**Mode:** BUILD
**Date:** 2026-12-02
**Export Scope:** all

---

## Quick Navigation

| File | Description | Status |
|------|-------------|--------|
| backlog-export-proj-01-20261202.csv | Platform import file (19 columns, epics + stories) | ✅ |
| export-audit-trail.md | Audit Trail | ✅ |

---

## Export Summary

- Platform: csv-file
- Epics Exported: 9
- Stories Exported: 33
- Total CSV Rows (excl. header): 42
- Skipped Items: 0
- Assumptions: 0
- Gaps: 0

---

## Import Instructions

The `csv-file` platform emits a portable generic CSV (UTF-8 with BOM, RFC 4180
quoting, CRLF line endings) with 19 columns:
`Item Type, Item ID, Parent ID, Title, Description, Priority, Story Points,
Domain, Theme, Persona, Labels, Acceptance Criteria, FR IDs, NFR IDs, KPI IDs,
Risk IDs, Assumption IDs, Complexity, Notes`.

- Each Epic is one row with `Item Type = Epic`; its child stories follow with
  `Item Type = Story` and `Parent ID` pointing at the epic's `Item ID`.
- Import into any tool that accepts generic CSV: map the columns above to the
  target tool's fields. `Priority` carries the epic/story priority tier
  (High/Medium/Low); `Story Points` is numeric or blank.
- The file is ready to import as-is; no post-processing is required.
