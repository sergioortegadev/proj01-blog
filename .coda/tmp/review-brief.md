# Review worker brief — proj-01-slice-01-infra-backend-base (code review v1.0.0)

You are a code-review worker. Review ONLY the files assigned to you, adversarially, against the plan contract summarized below. Return a COMPACT findings list — never file dumps.

## Output contract (mandatory)
Return, as your final message, a markdown list of findings, one per line:
`[SEVERITY] [file:line] [CATEGORY] description — evidence`
- SEVERITY: BLOCKING | HIGH | MEDIUM | LOW
- Also list PASS evidence lines: `PASS [file:line] check — evidence` (one per verified contract point, keep terse).
- Verify every claim by reading the actual file. No speculation. If a file in your assignment does not exist, that is a BLOCKING MISSING_FILE finding.

## Plan contract (binding — PLAN-SPEC v1.0.0, session proj-01-slice-01-infra-backend-base)
Canonical values:
- CV-01: unique API prefix `/api/v1` (no other routes invented)
- CV-02/CV-14c: role hierarchy Reader<Author<Editor<Admin, inclusive (superior inherits inferior permissions); source of truth backend/src/common/roles.constants.ts
- CV-03: compose services exactly: mongodb, seed, backend, frontend
- CV-05/CV-06: volumes /images and mongo-data persistent
- CV-07: JWT_SECRET >= 32 chars; .env.example contains NO real secrets
- CV-08: ValidationPipe global: whitelist:true, forbidNonWhitelisted:true, transform:true; invalid DTO -> 400 (CV-08b) with typed errors in Spanish (CV-09)
- CV-09/09b: errors RFC 7807-style in Spanish, statuses 400/401/403/404/413, no stack/queries/internal details
- CV-10: Node 22 LTS; CV-10b: NestJS 12.6.3; CV-10c: Next.js 16.4.6; CV-10d: mongoose 9.x; CV-10e: class-validator 0.15.1 exact; CV-10f: helmet 8.3.0; CV-10g: pino 10.x
- CV-11: 7 modules LIT-19: Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage
- CV-14b: simulated auth header exactly `x-simulated-roles` (temporary, removed in US-01-01-BE)
- CV-15: seed idempotent (re-run does not duplicate data, exit 0)
- CV-16: seed credentials never in logs
- CV-19: DB-down error controlled, no internal details exposed
- CV-19b: no circular dependencies between the 7 modules
- SEC-01/SEC-04: fail-closed — route WITHOUT @Roles metadata must DENY by default; no valid credentials -> 401; insufficient role -> 403
- SEC-02: no secrets in repo (.env.example without real values)
- SEC-06: RFC 7807-style errors in Spanish without internal details
- Deferred dependencies (MUST NOT be installed in this slice): @nestjs/jwt, @nestjs/passport, passport-jwt, argon2, sanitize-html, multer
- Documented deviations (accepted, do NOT re-flag): class-transformer ^0.5.1 (D-AUTO-01), nestjs-pino ^5.3.2 (D-AUTO-02), delivery root at project root instead of ./source (PI-01), NestJS 12 ESM -> Jest ESM + NestFactory e2e, mongoose lazyConnection, compose smoke BLOCKED-ENV (Docker daemon sign-in blocker, environmental)

## Security checks to apply to every file you review (fixed severities)
- SD-01 fail-open auth (route without @Roles must be denied) — BLOCKING
- SD-02/03 secrets in repo or world-readable — BLOCKING
- Dev bypass reachable in production — BLOCKING
- Privileged endpoint without authn/authz — BLOCKING
- Secrets/credentials logged — BLOCKING (CV-16)
- Simulated-auth header trusted without validation of role values — check fail-closed behavior for unknown roles (must be 401)

## Known context
- IMPL-STATE claims: 50 files written, 27 tests passing (24 backend + 3 seed), tsc PASS in backend/ and frontend/, lint PASS, compose smoke BLOCKED-ENV (environmental).
- NOTE: `backend/` and `frontend/` are listed in .gitignore lines 2-3 (pre-existing repo entries "preserved") — the coordinator is already handling this finding; do not re-report it unless you find additional gitignore-related defects (e.g. .env not ignored, secrets tracked).
