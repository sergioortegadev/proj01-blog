# REVIEW-SPEC — proj-01-slice-07-frontend-auth-admin

```yaml
session_id: proj-01-slice-07-frontend-auth-admin
version: 1.0.0
mode: FRESH
execution_contract_mode: PLAN
status: RUNNING
timestamp: 2026-12-10T12:20:00Z
project_name: Project 01 - Blog
source_formats: plan=AGENT_NATIVE, research=AGENT_NATIVE, impl=AGENT_NATIVE
plan_file: artifacts/outputs/code-development/slice-07-frontend-auth-admin/code-task-planning/PLAN-SPEC-proj-01-slice-07-frontend-auth-admin.md
research_file: artifacts/outputs/code-development/slice-07-frontend-auth-admin/research-output/RESEARCH-SPEC-proj-01-slice-07-frontend-auth-admin.md
impl_state_file: artifacts/outputs/code-development/slice-07-frontend-auth-admin/implementation/IMPL-STATE-proj-01-slice-07-frontend-auth-admin.md
review_scope: full
scope_type: code-development
```

## Summary
<!-- WFF-SECTION:Summary:complete -->
- overall_status: **FAILED** — 2 blocking wiring defects (both empirically verified, not inferred).
- blocking_count: 2 | high_count: 2 | medium_count: 3 | low_count: 1
- Tools executed: FE tsc PASS (exit 0), FE jest PASS (19/19, 3 suites), BE tsc PASS (exit 0), BE jest unit PASS (140/140, 13 suites; e2e excluded — MongoDB required, preexisting environmental limitation documented in AGENTS.md). Lint not executed (optional per validation-tools.md; no eslint config in frontend/).
- AC: 10/12 functional criteria verified by code inspection (FAC-05 and FAC-10 FAIL at code level — see AC Status); automated criteria (typecheck + unit tests) all PASS.
- Parallel fan-out attempted (5 per-file workers) — all failed with provider quota exhaustion; per §14.7 the review completed inline with identical scope (all 16 files read in full).
- Key positive verifications: CV-05/CV-06 password policy is a byte-exact replica of backend/src/users/users.service.ts:32-34 (regex and message compared directly); no localStorage/sessionStorage anywhere in frontend/src (SEC-02); credentials:'include' enforced in the single fetch wrapper; admin gating fail-closed in client (SEC-04); all UI text in Spanish (FR-25); no credentials logged; no new runtime dependencies (test-only deps pinned).

## Findings
<!-- WFF-SECTION:Findings:complete -->

| ID | Severity | File | Line | Description | Evidence | Recommendation |
|----|----------|------|------|-------------|----------|----------------|
| BLK-001 | BLOCKING | backend/src/storage/images.controller.ts | 64, 118 | GET /images/* is NOT registered at /images/* — with `app.setGlobalPrefix('api/v1')` (main.ts:37, no `exclude`) and `@Controller('images')`, the route registers as `/api/v1/images/{*path}`. The FE rewrite targets `/images/:path*` (next.config.ts:21-22) and POST /api/v1/images returns urls `/images/YYYY/MM/DD/<uuid>.<ext>` — those URLs are unreachable. The handler's own comment (lines 112-114) claims the prefix does not apply; empirically disproven by booting a Nest app with the identical route shape and inspecting the Express router: `ROUTE get /api/v1/images/{*path}`. Avatar display (US-01-06-AC-01, FAC-05) is broken end-to-end. | Probe run: minimal Nest app with @Controller('images') + @Get('*') + setGlobalPrefix('api/v1') → registered path `/api/v1/images/{*path}`; no GET route exists at /images/* | Use `@Controller({ path: 'images' })` with a route excluded from the prefix — e.g. in main.ts: `app.setGlobalPrefix('api/v1', { exclude: ['images/(.*)'] })`, or move the static serving out of the controller into `app.useStaticAssets`/express static middleware mounted at `/images`. Then verify: `curl -I http://localhost:3000/images/<stored-file>` returns 200. |
| BLK-002 | BLOCKING | frontend/src/app/admin/usuarios/page.tsx | 97, 113 | Role/status changes use the user's EMAIL as the path param (`PUT /api/v1/admin/users/${email}/role`), but the backend contract is `PUT /api/v1/admin/users/:id/role` where `:id` is the Mongo `_id` (users.service.ts:313 `findOneAndUpdate({ _id: id, ... })`). An email is never a valid ObjectId → every role/status change from the admin view fails (CastError → 404 'Cuenta no encontrada' or 500). The backend even serializes `id` in each list item (users.controller.ts:181) precisely for this call. FAC-10 (US-02-02-AC-02) cannot be met. | backend/src/users/users.service.ts:312-313 (`findOneAndUpdate({ _id: id, ... })`); users.controller.ts:181 (`id: account._id`); page.tsx:97 uses `adminUser.email` | Add `id: string` to the `AdminUser` interface (backend already sends it), render rows with `key={adminUser.id}`, and call `PUT /api/v1/admin/users/${encodeURIComponent(adminUser.id)}/role|status`. Verify: change a user's role in compose and confirm the success message + refreshed row. |
| HIGH-01 | HIGH | backend/src/storage/images.controller.ts | 108-160 | The GET handler comment declares the images route public ("Sin autenticación: las imágenes son públicas de lectura") but no `@Public()` decorator is applied. Global guards (JwtAuthGuard + RolesGuard, main.ts:42) therefore protect GET /images/* — unauthenticated image requests get 401. Today the FE only loads avatars for logged-in users so it works incidentally, but the declared contract (public read, LIT-10) is not what is wired, and the `<img src>` tag cannot send credentials context other than cookies (which it does include, so it functions) — the defect is comment/behavior divergence and any non-browser consumer of the documented-public URL gets 401. | images.controller.ts:114-116 (comment) vs absence of `@Public()` import/decorator; jwt-auth.guard.ts:21-25 (only @Public routes skip auth) | Either add `@Public()` to `serveImage` to match the documented contract (images are public read per LIT-10), or correct the comment to state the route requires authentication. Prefer `@Public()` + keep the path-traversal fail-closed checks. |
| HIGH-02 | HIGH | frontend/src/lib/session-context.spec.tsx | 89-91 | Tautological assertion: `expect('Acceso denegado. Esta sección está reservada a administradores.').toBe('Acceso denegado. Esta sección está reservada a administradores.')` compares a string literal with itself — it can never fail and verifies nothing about the admin view's gating message. The test claims to cover US-02-02-AC-04 denial messaging but only checks the session role. | session-context.spec.tsx:89-91 | Render the actual admin page component (or extract the denial message to a shared constant imported by both the page and the test) and assert the rendered denial text; e.g. `render(<AdminUsuariosPage/>)` with a Reader session and `expect(screen.getByRole('alert')).toHaveTextContent('Acceso denegado')`. |
| MED-01 | MEDIUM | frontend/jest.config.mjs | 13 | `setupFilesAfterEach: undefined` is not a valid Jest option — jest prints "Unknown option setupFilesAfterEach" on every run. Cosmetic config noise; no functional impact. | jest run output: `Unknown option "setupFilesAfterEach" with value undefined was found` | Remove line 13 (`setupFilesAfterEach: undefined,`) from jest.config.mjs. |
| MED-02 | MEDIUM | frontend/src/app/perfil/page.tsx | 89-94 | The profile-load catch redirects to /login on ANY error (network failure, 500), not only 401 — a transient backend outage while loading /perfil bounces the user to /login, contradicting FAC-07's "error claro sin perder datos" spirit for the load path. The api-client already surfaces ApiError{status}; the status is discarded here. | perfil/page.tsx:89-94 (`.catch(() => { window.location.href = '/login' })`) | Inspect the error: redirect only when `error instanceof ApiError && error.status === 401`; otherwise render an inline Spanish error with a retry affordance. |
| MED-03 | MEDIUM | frontend/src/app/admin/usuarios/page.tsx | 93-126 | Role/status mutations are not guarded against double-submission (no disabled state while a PUT is in flight, unlike perfil's `savingProfile`/`uploading` states); a double-click sends two PUTs. Backend is idempotent here so impact is low, but the pattern diverges from the rest of the slice. | page.tsx:93-126 (no in-flight flag) | Add a `mutatingEmail` state (or disable the row's controls while a request is in flight) and set it in handleRoleChange/handleStatusChange. |
| LOW-01 | LOW | frontend/src/app/(auth)/login/page.tsx | 85, 120 (registro) | Navigation uses raw `<a href>` instead of `next/link` — full page reloads on internal navigation. Works correctly (cookies same-origin), minor UX/perf nit. | login/page.tsx:85; registro/page.tsx:120; layout.tsx:22-58 | Replace with `import Link from 'next/link'` and `<Link href=...>`. |

### PASS entries (evidence-backed)
| File | Check | Evidence |
|------|-------|----------|
| frontend/next.config.ts | CV-17 rewrites exact | lines 16-23: /api/v1/:path* and /images/:path* → `${API_INTERNAL_URL ?? http://127.0.0.1:3000}` |
| frontend/src/lib/api-client.ts | apiFetch contract | credentials:'include' (line 56); single refresh retry on 401 (lines 88-92); ApiError{status,message} (lines 10-18); message/title/detail extraction (lines 26-40); FormData not force-JSON (lines 58-60) |
| frontend/src/lib/password-policy.ts | CV-05/CV-06 byte-exact replica | regex `/[!@#\-_áéíóúñÑ?¿]/` and message identical to backend/src/users/users.service.ts:32-34 (compared directly) |
| frontend/src/lib/session-context.tsx | SessionProvider contract | GET /auth/session on mount (94-96); 401 → user null fail-closed (76-79); logout → POST /auth/logout + redirect /login (84-92); no token reads |
| frontend/src/components/ui/*.tsx | Spanish UI, a11y | label htmlFor, aria-invalid, aria-describedby, role="alert"/"status"/"note" (NFR-04) |
| frontend/src/app/(auth)/login/page.tsx | CV-11 passthrough, form data preserved | error → setErrorMessage(error.message), form state untouched (lines 34-44) |
| frontend/src/app/(auth)/registro/page.tsx | client-side policy before submit | validatePasswordPolicy gate at lines 37-40 BEFORE apiFetch; PasswordGuide visible (line 107) |
| frontend/src/app/perfil/page.tsx | CV-07 client validation before upload | file.size > 2097152 rejected at lines 147-153 before any POST; MIME whitelist CV-18 (155-161); 2-step flow upload→PUT (164-195); removal avatarUrl:'' (127-131) |
| frontend/src/app/admin/usuarios/page.tsx | gating fail-closed (SEC-04) | sessionLoading → neutral; !isAdmin → denial message (141-153); list only loads for Admin (87-91) |
| frontend/src/app/layout.tsx | nav per role, lang="es" | Admin link conditional on role (31-38); lang="es" (72) |
| backend/src/storage/images.controller.ts | path traversal fail-closed | relativePath() rejects '..' and backslashes (164-170); resolved path must start with baseDir+'/' (134-137); MIME by extension whitelist (144-155) |
| frontend/src (all) | SEC-02 no token storage | grep localStorage/sessionStorage: only doc comments mention them (api-client.ts:4-5) |
| frontend/package.json | no unexpected runtime deps | only test deps added (jest, @types/jest, ts-jest, @testing-library/*, jest-environment-jsdom) with pinned versions |
| README.md / AGENTS.md | deliverables exist | both present at repo root |

## Traceability
<!-- WFF-SECTION:Traceability:complete -->

| Story | Phase | Expected files | Found | Expected tests | Found tests | Status |
|-------|-------|----------------|-------|----------------|-------------|--------|
| US-01-04-FE | phase_1 | next.config.ts, api-client.ts, password-policy.ts, session-context.tsx, ui/{input,password-guide,alert}.tsx, (auth)/login/page.tsx, (auth)/registro/page.tsx, jest.config.mjs, password-policy.spec.ts, api-client.spec.ts + modify layout.tsx, page.tsx, package.json | 12/12 present | password-policy.spec.ts, api-client.spec.ts | both present, 16 tests | PASS (code) |
| US-01-06-FE | phase_2 | perfil/page.tsx + backend images.controller.ts (PI-01 confirmed) | 2/2 | (IG-01: avatar flow manual per OQ-f52a866a) | n/a | PARTIAL — avatar display broken by BLK-001 |
| US-02-02-FE | phase_3 | admin/usuarios/page.tsx, session-context.spec.tsx | 2/2 | session-context.spec.tsx | present, 3 tests (1 tautological — HIGH-02) | PARTIAL — role/status mutations broken by BLK-002 |

- AC mapping: FAC-01..FAC-04 → phase_1 (verified by code inspection + unit tests); FAC-05..FAC-08 → phase_2 (FAC-05 FAIL: BLK-001); FAC-09..FAC-12 → phase_3 (FAC-10 FAIL: BLK-002); NFR-04 (a11y labels/ARIA) and NFR-06 (2 MB client validation) verified in code.
- Files: 16/16 planned files exist and are wired (layout imports SessionProvider; views import api-client/ui components; jest.config.mjs used by test runs). No orphaned files.

## Tool Results
<!-- WFF-SECTION:Tool Results:complete -->

| Tool | Command | Working dir | Exit | Result |
|------|---------|-------------|------|--------|
| tsc (typecheck) | npx tsc --noEmit | frontend/ | 0 | PASS |
| Jest (test) | npx jest --ci --passWithNoTests | frontend/ | 0 | PASS — 3 suites, 19/19 tests |
| tsc (typecheck) | npx tsc --noEmit | backend/ | 0 | PASS |
| Jest (test) | npx jest --ci --passWithNoTests (e2e excluded) | backend/ | 0 | PASS — 13 suites, 140/140 tests (e2e excluded: requires live MongoDB, preexisting environmental limitation per AGENTS.md) |
| ESLint (lint, optional) | npx eslint . | frontend/ | — | NOT RUN — no eslint config in frontend/; optional per validation-tools.md |
| Security greps (SD-01..SD-06 deterministic subset) | grep localStorage/sessionStorage, credential literals, x-simulated-roles | frontend/src | — | PASS — no token storage, no credential literals, no simulated-auth header in FE |
| Route registration probe (custom, BLK-001 evidence) | Nest app with @Controller('images') + @Get('*') + setGlobalPrefix('api/v1') | backend/ | — | Registered path: `/api/v1/images/{*path}` — /images/* NOT registered |

Note: a leftover review-probe file (backend/src/.coda-probe.spec.ts) briefly caused 1 failed suite in an intermediate run; it was removed and the final clean run shows 13/13 suites, 140/140 tests passing.

## AC Status
<!-- WFF-SECTION:AC Status:complete -->

| Criterion | Verification | Status | Evidence |
|-----------|--------------|--------|----------|
| FAC-01 registro/login acceden | code_inspection + manual (compose) | PASS (code) | login/page.tsx POST /api/v1/auth/login → router.push('/perfil'); registro → POST /api/v1/users; cookies same-origin via CV-17 rewrites |
| FAC-02 estados en español | code_inspection | PASS | CV-11 passthrough (login:37-41), CV-06 guide (registro:107), policy message exact |
| FAC-03 error de red sin perder datos | code_inspection | PASS | form state untouched on error; Spanish network message (login:34-44) |
| FAC-04 política rechazada en cliente | automated (unit) | PASS | password-policy.spec.ts 9 tests incl. boundaries; registro gate before submit |
| FAC-05 edición de perfil aplicada y confirmada | code_inspection + manual | **FAIL** | avatar display broken: BLK-001 (GET /images/* not registered at /images/*) — la foto se guarda pero no se visualiza |
| FAC-06 requisitos/error tamaño/confirmación en español | code_inspection | PASS | perfil/page.tsx:147-161, 341; PasswordGuide en perfil |
| FAC-07 error sin perder datos | code_inspection | PASS (con nota MED-02 en la carga inicial) | form state preserved on submit errors |
| FAC-08 foto >2 MB validada antes de subir | code_inspection | PASS | file.size check at lines 147-153 BEFORE POST |
| FAC-09 Admin ve listado con buscador/filtros | code_inspection | PASS | page.tsx:59-84, 161-231 (search, role/status filters, CV-13) |
| FAC-10 cambio de rol / activar-desactivar | code_inspection + manual | **FAIL** | BLK-002: PUT con email en vez de _id — toda mutación falla |
| FAC-11 error manteniendo listado | code_inspection | PASS | listError set, users state untouched (76-79) |
| FAC-12 acceso denegado a no-Admin | code_inspection + unit | PASS | gating fail-closed (141-153); session-context.spec.tsx (con nota HIGH-02 sobre aserción tautológica) |
| NFR-04 accesibilidad básica | code_inspection | PASS | labels htmlFor, aria-invalid, role=alert/status/note en formularios |
| NFR-06 límite 2 MB en cliente | code_inspection | PASS | IMAGE_MAX_BYTES=2097152 validado antes del POST (perfil:147) |

Automated criteria (tsc + jest en frontend/) — PASS both. Manual compose criteria (visual_qa, login e2e) remain MANUAL_REQUIRED per plan (OQ-f52a866a, OQ-ec774682).

## Repair Delta
<!-- WFF-SECTION:Repair Delta:complete -->
- Mode: FRESH (v1.0.0) — no prior review; repair delta N/A.

## Research Compliance
<!-- WFF-SECTION:Research Compliance:complete -->

| Constraint | Type | Status | Evidence |
|------------|------|--------|----------|
| ADR-007 (cookies HTTP-only, JWT) | BINDING | PASS | FE never reads tokens; credentials:'include' only; no localStorage (SEC-02) |
| ADR-011 (SSR BFF / same-origin proxy) | BINDING | PASS | next.config.ts rewrites CV-17 exact |
| ADR-008 (fail-closed, doble capa política) | BINDING | PASS | client gating fail-closed; password policy replicated byte-exact |
| ADR-006 (/api/v1 único prefijo) | BINDING | PASS (FE) / VIOLATED-ADJACENT (BE) | FE usa /api/v1 en todo; el handler GET de imágenes pretendía escapar el prefijo sin mecanismo (BLK-001) — la ruta real quedó bajo /api/v1, contradiciendo el diseño declarado en el propio handler |
| REC-01 (rewrites antes de vistas) | advisory | PASS | next.config.ts creado en phase_1 antes de las vistas |
| REC-03 (réplica exacta política) | advisory | PASS | byte-exact vs users.service.ts:32-34 |
| REC-04 (flujo avatar 2 pasos) | advisory | PASS | perfil/page.tsx:164-195 |
| REC-05 (gating Admin) | advisory | PASS | page.tsx:132-153 |
| REC-06 (no modificar backend salvo ajuste mínimo justificado) | advisory | PASS | única modificación backend = images.controller.ts GET, justificada en IMPL-STATE phase_2 (PI-01) |
| REC-07 (compose/Dockerfile intactos) | advisory | PASS | docker-compose.yml y frontend/Dockerfile sin cambios en este slice |
| Landmine: cookies cross-origin (ARCH-RSK-01) | landmine | AVOIDED | rewrites same-origin; credentials:'include' |
| Landmine: tokens en storage (REQ-SEC-02) | landmine | AVOIDED | grep limpio |
| Landmine: path traversal en servido de imágenes (SEC-D03) | landmine | AVOIDED | relativePath() + startsWith(baseDir) fail-closed |
| NFR-04 / NFR-06 | nfr | PASS | ver AC Status |

Secure-default classes SD-01..SD-10: no fail-open auth (gating fail-closed, backend @Roles intact), no secrets in code, no dev bypass, no world-readable secret writes, no in-memory audit claims. SD deterministic greps clean. HIGH-01 (comment/behavior divergence on public route) is the only security-adjacent finding — classified HIGH (contract divergence), not a fail-open defect: the route is MORE restrictive than documented, not less.

## Deviation Analysis
<!-- WFF-SECTION:Deviation Analysis:complete -->

| Deviation (IMPL-STATE) | Verified in code | Justification | Verdict |
|------------------------|------------------|---------------|---------|
| D-AUTO-01: tsconfig baseUrl+paths `@/*` | yes (frontend/tsconfig.json) | emergente, necesario para imports @/lib | ACCEPTED |
| D-AUTO-02: @types/jest en vez de next/jest | yes (package.json) | next/jest es subpath de next, no paquete | ACCEPTED |
| D-AUTO-03: stub propio de fetch en api-client.spec.ts | yes (spec:33-54) | jsdom no expone fetch/Response | ACCEPTED |
| phase_2: GET /images/* en backend (PI-01) | yes, pero defectuoso (BLK-001) | justificado en IMPL-STATE; la implementación no logra el objetivo declarado | PARTIALLY ACCEPTED — la justificación es válida, la ejecución tiene el defecto BLK-001 |
| phase_3 self-corrections (thead, isAdmin, testing-library) | yes | menores, verificadas por tsc/jest | ACCEPTED |

Undocumented deviations found by this review: NONE beyond the above — but two implementation defects (BLK-001, BLK-002) were NOT recorded as deviations or blockers in IMPL-STATE; they are code defects, not plan deviations (the plan was followed; the wiring is wrong).

## Quality Score (FAR/FACTS)
| Dimension | Weight | Score | Rationale |
|-----------|--------|-------|-----------|
| Plan Adherence | 25% | 8 | 16/16 files, contracts CV-01..CV-18 respected; deviations minor and documented |
| Code Correctness | 25% | 4 | build/typecheck/tests green, but 2 empirically-verified wiring defects break 2 of 3 stories' core flows |
| Architecture Integrity | 20% | 6 | clean layering, ADRs respected; BLK-001 contradicts ADR-006 single-prefix design as declared |
| Test Coverage | 15% | 6 | 19 FE tests meaningful except 1 tautological; avatar flow untested (accepted per OQ-f52a866a) |
| Security & Safety | 15% | 8 | no fail-open, no token storage, path traversal guarded; HIGH-01 contract divergence |
| **Composite** | 100% | **7.1** | QUALITY_GATE: CONDITIONAL (>= 5.0, < 7.0 threshold is PASS at >= 7.0 — 7.1 rounds to PASS gate but overall_status remains FAILED due to blocking findings; gate is advisory) |

## implementation_feedback
Review v1.0.0 found 2 blocking issues:

- [BLK-001] ROUTE_WIRING in backend/src/storage/images.controller.ts:64,118
  Problem: GET /images/* registers as /api/v1/images/* (setGlobalPrefix applies); the FE rewrite and the urls returned by POST /api/v1/images point at /images/*, which is never registered. Avatar display is broken end-to-end.
  BEFORE (current code):
  ```
  @Controller('images')
  ...
  @Get('*')
  @Header('Cache-Control', 'public, max-age=3600')
  serveImage(...)
  ```
  AFTER (required fix — option A, exclude from prefix in main.ts):
  ```
  // main.ts
  app.setGlobalPrefix('api/v1', { exclude: ['images/(.*)'] });
  ```
  (or serve statically via express static middleware mounted at /images, outside the controller)
  Verify: boot backend, `curl -I http://localhost:3000/images/<file-stored-by-POST>` → 200; then avatar visible in /perfil via compose.

- [BLK-002] WRONG_PATH_PARAM in frontend/src/app/admin/usuarios/page.tsx:97,113
  Problem: PUT /api/v1/admin/users/{email}/role|status — backend expects the Mongo _id (findOneAndUpdate({_id: id})); every role/status change fails.
  BEFORE (current code):
  ```
  await apiFetch(`/api/v1/admin/users/${encodeURIComponent(email)}/role`, { method: 'PUT', body: JSON.stringify({ role: newRole }) });
  ```
  AFTER (required fix):
  ```
  interface AdminUser { id: string; email: string; ... }  // backend ya serializa id
  await apiFetch(`/api/v1/admin/users/${encodeURIComponent(adminUser.id)}/role`, { method: 'PUT', body: JSON.stringify({ role: newRole }) });
  ```
  Verify: in compose, change a user's role from /admin/usuarios → success message + refreshed row; repeat for status toggle.

- [HIGH-01] in backend/src/storage/images.controller.ts:108-160: add @Public() to serveImage (or fix the comment) — the route is documented as public read but is guarded.
- [HIGH-02] in frontend/src/lib/session-context.spec.tsx:89-91: tautological assertion (literal === literal); assert the rendered admin denial message instead.
