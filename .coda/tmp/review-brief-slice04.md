# Review brief — slice-04-articulos-destacados (per-file adversarial review)

You are a per-file review worker for session proj-01-slice-04-articulos-destacados (PLAN mode).
Baseline: PLAN-SPEC at ./artifacts/outputs/code-development/slice-04-articulos-destacados/code-task-planning/PLAN-SPEC-proj-01-slice-04-articulos-destacados.md (read the phase section assigned to you).

## Your contract
- Review ONLY the files assigned below, against the PLAN-SPEC phase's files_to_create/files_to_modify, interface_contracts, constraints, edge_cases and acceptance_criteria.
- Adversarial: assume non-compliance; verify content, not existence. Every finding needs file:line evidence (verify before reporting — Zero-Invention).
- Severity: BLOCKING (missing functionality, failing tests, security critical, undocumented plan deviation, AC not met), HIGH (partial impl, missing edge case, test-quality gap, security medium), MEDIUM (quality/docs), LOW (style).
- Check specifically: @Roles on EVERY handler (fail-closed SEC-04); @Roles('Author') article writes, @Roles('Editor') on PUT /featured; sanitize-html called in create AND update BEFORE persist (KPI-01); slug 409 CV-05 'El slug ya existe'; 403 CV-07 'No tiene permisos para modificar este artículo' for foreign article; soft delete isActive=false + featuredPosition=null (CV-17); featured assign validates exactly 3 pairs, positions 1/2/3 unique, articles Published+active, atomic replacement (no partial state); errors in Spanish, no stack; no payloads logged; JSDoc header in Spanish citing CV/ADR/US; partial unique index {slug:1} partialFilterExpression {isActive:true}; pagination CV-18 (limit max 100).
- Test quality: assertions meaningful (not trivial), happy path + edge cases + failure modes covered, XSS vectors (<script>, onerror, javascript:, iframe) asserted on the PERSISTED document, sanitization-failure test asserts model.create/findOneAndUpdate NOT called.
- Do NOT write any file. Do NOT run tests. Return a compact report.

## Return format (compact, one line per finding)
PASS lines: `PASS <file> <check> <evidence file:line>`
FAIL lines: `[SEVERITY] [file:line] [category] description | expected: ... | actual: ...`
End with: `FILES_REVIEWED: <n>` and any file:line you could not verify.
