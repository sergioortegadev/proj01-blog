# REVIEW-SPEC-proj-01-slice-01-infra-backend-base

- **skill:** reviewing-code v1.0.0
- **session_id:** proj-01-slice-01-infra-backend-base
- **mode:** PLAN (adversarial, PRINCIPLE 1-7 applied)
- **date:** 2026-12-03
- **inputs:** PLAN-SPEC-PLAN-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203.md · RESEARCH-SPEC-RESEARCH-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203.md · IMPL-STATE-proj-01-slice-01-infra-backend-base.md
- **source reviewed:** ./ (backend/, frontend/, seed/, scripts/, docker-compose.yml, .env.example, .gitignore, README.md, AGENTS.md)

---

## Summary

- **overall_status:** PARTIAL
- **blocking_count:** 3
- **high_count:** 1
- **verdict rationale:** The implemented code quality is high — all deterministic gates pass (backend tsc 0 errors, backend Jest 24/24, seed Jest 3/3, frontend tsc 0, eslint 0), the security layer is genuinely fail-closed, the 7 LIT-19 modules exist with zero cross-imports, and no deferred dependencies were installed. However, three defects prevent merge: the delivery code in `backend/` and `frontend/` is entirely excluded from version control by pre-existing `.gitignore` entries (the three implementation commits contain zero backend/frontend files), the backend compose healthcheck targets a non-existent `/api/v1/health` route (frontend can never start via `service_healthy`), and the frontend Dockerfile copies a `public/` directory that does not exist (image build fails). The compose stack as committed cannot build or become healthy, so US-08-01-AC-01 / CV-04 / CV-12 are not demonstrably met.

---

## Findings

### BLOCKING

**B-01 — Delivery code not under version control** `[UNDOCUMENTED_DEVIATION]`
- File: `.gitignore:2-3`
- Evidence: lines 2-3 (`backend/`, `frontend/` under "Entradas originales del repositorio (preservadas)"). `git ls-files` returns 0 files under backend/ and frontend/; commits fbc2945/253e2f5/0621d7f contain no backend/frontend paths. The entire NestJS API and Next.js skeleton exist only on this workstation.
- Why BLOCKING: plan phase lists deliver `backend/` and `frontend/`; undocumented deviation (PRINCIPLE 4) and missing required functionality (taxonomy). A merge/PR from this branch ships without the core deliverables; CI on any other clone cannot run the passing test suites.
- Repair: remove lines 2-3 from `.gitignore` (keep `node_modules/`, `dist/`, `.next/` entries that already exist below), then `git add backend/ frontend/` excluding `dist/`, `node_modules/`, `*.tsbuildinfo`, `next-env.d.ts` (all already covered by existing ignore rules), and commit.
- Verification hint: `git ls-files backend/ frontend/ | wc -l` > 0 and `git check-ignore backend/package.json` exits 1.

**B-02 — Backend healthcheck targets a non-existent route; frontend can never start** `[MISSING_FUNCTIONALITY]`
- File: `docker-compose.yml:42` (with `backend/src/` route inventory)
- BEFORE:
  ```yaml
  healthcheck:
    test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/api/v1/health"]
  ```
- Evidence: the only registered routes are `GET/POST /api/v1/auth/verify` (verification.controller.ts:32,61). `/api/v1/health` does not exist → 404 → `wget` exits non-zero → backend never `healthy` → `frontend.depends_on.backend.condition: service_healthy` (docker-compose.yml:52-54) blocks frontend forever.
- AFTER (option A — add a health controller, recommended):
  ```ts
  // backend/src/health/health.controller.ts
  @Controller('health')
  export class HealthController {
    @Get()
    @Roles('Reader') // fail-closed SEC-04 still applies
    check() { return { status: 'ok' }; }
  }
  ```
  registered in `AuthModule` (or a minimal `HealthModule`); note the RolesGuard requires the `x-simulated-roles` header, so the compose healthcheck must send it: `test: ["CMD-SHELL", "wget -qO- --header='x-simulated-roles: Reader' http://127.0.0.1:3000/api/v1/health || exit 1"]`. Option B: exempt the health route from the guard via a public-route decorator/metadata and keep the plain wget.
- Why BLOCKING: breaks CV-04 (1-command startup), US-08-01-AC-01 (4 servicios running) and CV-12 smoke by construction — not environmental like the Docker sign-in blocker.
- Verification hint: `docker compose up -d --build` then `docker compose ps` → backend `healthy`, frontend `running` within 120 s.

**B-03 — Frontend Dockerfile copies a non-existent `public/` directory; image build fails** `[MISSING_FILE]`
- File: `frontend/Dockerfile:16`
- BEFORE:
  ```dockerfile
  COPY --from=build /app/public ./public
  ```
- Evidence: `frontend/public/` does not exist on disk (`ls frontend/public` → No such file or directory) and `next build` does not create it. `docker compose build frontend` fails at this step → the whole `up --build` fails (CV-04, US-08-01-AC-01).
- AFTER:
  ```dockerfile
  RUN mkdir -p public && COPY check removed
  ```
  i.e. either create `frontend/public/.gitkeep` in the repo, or replace the line with `RUN mkdir -p ./public` before the COPY-free final stage, or delete the COPY line entirely (Next.js serves without `public/` when it is absent).
- Verification hint: `docker compose build frontend` exits 0.

### HIGH

**H-01 — Logging stack declared but not wired; console.log in bootstrap** `[PARTIAL_IMPLEMENTATION]`
- File: `backend/src/main.ts:42` (and `backend/package.json:23-25`)
- BEFORE:
  ```ts
  console.log(`[backend] API escuchando en el puerto ${port} bajo /api/v1 (CV-01)`);
  ```
- Evidence: `nestjs-pino@^5.3.2`, `pino@^10`, `pino-http@^11` are declared dependencies (CV-10g, svc-07) but `LoggerModule`/`Logger` appear nowhere in `backend/src/` (grep: 0 hits). The exception filter uses Nest's default `Logger`, bootstrap uses `console.log`.
- AFTER:
  ```ts
  // app.module.ts
  import { LoggerModule } from 'nestjs-pino';
  imports: [ConfigModule.forRoot({ isGlobal: true }), LoggerModule.forRoot({ pinoHttp: { level: process.env.LOG_LEVEL ?? 'info' } }), ...]
  // main.ts
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true, logger: false });
  app.useLogger(app.get(Logger));
  ```
- Why HIGH: partial implementation of a declared plan item (CV-10g/svc-07); structured logging is the observability baseline for later slices. Not blocking because no AC in this slice explicitly tests log output.
- Verification hint: `grep -r "nestjs-pino\|LoggerModule" backend/src` returns the wiring; app logs are JSON on stdout.

### MEDIUM

**M-01 — `db-down.e2e-spec.ts:50` asserts against the non-existent `/api/v1/health`** — the test passes vacuously on 404; it does not exercise the DB-down error path it claims to cover (CV-19). Fix together with B-02: point the test at a route that touches the DB or at the health route once it exists, and assert the RFC 7807 body shape.

**M-02 — e2e suites replicate the bootstrap manually** (`dto-validation.e2e-spec.ts:26-38`, `db-down.e2e-spec.ts:29-39` re-declare helmet/prefix/guard/pipes/filter instead of reusing `main.ts` bootstrap) — drift risk: production bootstrap could change without tests noticing. Extract a shared `createApp()` factory used by both `main.ts` and the e2e specs.

**M-03 — `compose-smoke.sh:7` declares `TIMEOUT_SECS=120` but the loop reads `${TIMEOUT_SECONDS:-120}`** (lines 18-19) — the declared constant is dead code; the effective timeout silently depends on an undocumented env var. Use one variable name.

### LOW

**L-01 — `backend/Dockerfile:6,15` uses `npm install` instead of `npm ci`** — non-deterministic installs against the lockfile; use `npm ci` in both stages.
**L-02 — `frontend/Dockerfile:15` copies the full `node_modules` (dev deps included) into the runtime image** — image bloat; use `npm ci --omit=dev` in the runtime stage or `next standalone` output.
**L-03 — `verification.controller.ts:49-53` echoes the effective role** — acceptable for the temporary verification endpoint (retired in US-01-01-BE per OQ-e268060f); no action this slice.

---

## Traceability (plan contract → evidence)

| Contract | Status | Evidence |
|---|---|---|
| CV-01 `/api/v1` único | PASS | main.ts:22 `setGlobalPrefix('api/v1')`; only routes under it |
| CV-02/CV-14c jerarquía inclusiva | PASS | roles.constants.ts:6-15; roles.guard.ts:63-86 level comparison; unit tests |
| CV-03 4 servicios compose | PASS | docker-compose.yml: mongodb, seed, backend, frontend |
| CV-05/06 volúmenes | PASS | mongo-data:/data/db (yml:10), images:/images (yml:35), named volumes yml:62-65 |
| CV-07 JWT_SECRET ≥32, plantilla sin secretos | PASS | .env.example:7-9 (vacío, con instrucción openssl); grep JWT_SECRET en src: 0 usos (llega con JWT real) |
| CV-08/08b ValidationPipe estricto | PASS | main.ts:29-35; dto-validation e2e 4 casos 400 + 1 válido |
| CV-09/09b errores RFC 7807 español sin internals | PASS | http-exception.filter.ts (títulos español, 5xx genérico, sin stack); db-down e2e asserts |
| CV-10 Node 22 | PASS | Dockerfiles `node:22-alpine` (backend:3,11; frontend; seed) |
| CV-10b/c/d/e/f/g versiones | PASS (g parcial → H-01) | package.json: NestJS 12.6.3, Next 16.4.6, mongoose ^9, class-validator 0.15.1 exact, helmet 8.3.0; pino declarado sin integrar |
| CV-11 7 módulos LIT-19 | PASS | app.module.ts:21-27; modules-structure.spec.ts; verificado en disco |
| CV-14b cabecera x-simulated-roles | PASS | roles.constants.ts:18; guard 44-61; rol desconocido → 401 |
| CV-15/16 seed idempotente, sin credenciales en logs | PASS | seed/src/index.ts (exit 0/1, nunca imprime URI); 3/3 tests |
| CV-19b sin dependencias circulares | PASS | modules-structure.spec.ts DFS de ciclos; imports de negocio: 0 |
| SEC-01/04 fail-closed | PASS | roles.guard.ts:39-41 (sin @Roles → false → denegado); 401 sin cabecera; 403 rol insuficiente |
| SEC-02 sin secretos en repo | PASS | .env.example sin valores; `.env` en .gitignore:4; `git ls-files` sin .env |
| Dependencias diferidas ausentes | PASS | grep @nestjs/jwt, passport, argon2, sanitize-html, multer en package.json: 0 |
| CV-12/20 compose smoke | BLOCKED-ENV (documentado) | script correcto (up -d --build + ps --format json + timeout); Docker sign-in blocker ambiental |
| US-08-01-AC-01 (4 servicios running) | **FAIL** | B-02 + B-03 impiden que el stack levante por construcción |
| US-08-02-AC-01/02, US-08-03-AC-01/02/03 | PASS | 24/24 tests backend, verificados en esta revisión |

## Tool Results (executed in this review)

| Tool | Command | Result |
|---|---|---|
| typecheck backend | `npx tsc --noEmit` (backend/) | PASS exit 0 |
| tests backend | `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` | PASS 24/24 (5 suites) |
| tests seed | `npx jest --ci` (seed/) | PASS 3/3 |
| typecheck frontend | `npx tsc --noEmit` (frontend/) | PASS exit 0 |
| lint backend | `npx eslint .` | PASS exit 0 |
| compose config | `docker compose config --quiet` | PASS (sintaxis válida) |
| compose smoke | `./scripts/compose-smoke.sh` | NOT RUN — BLOCKED-ENV (Docker Desktop sin sesión; bloqueo registry.json documentado en IMPL-STATE) |

## AC Status

- SLICE-AC-01 (stack 1-comando): **FAIL** por B-02/B-03 (defectos deterministas de build/healthcheck).
- SLICE-AC-02 (Guards + validación verificados): **PASS** (24/24, calidad de aserciones revisada).
- SLICE-AC-03 (seguridad transversal fail-closed): **PASS**.
- US-08-01-AC-02/03 (seed idempotente, BD-down controlado): **PASS**.

## Deviation Analysis

Deviations documented in IMPL-STATE and accepted (not re-flagged): class-transformer ^0.5.1 (D-AUTO-01), nestjs-pino ^5.3.2 (D-AUTO-02), entrega en raíz en vez de ./source (PI-01, OQ-e7774919), Jest ESM + NestFactory e2e, mongoose lazyConnection, compose smoke BLOCKED-ENV. **Undocumented deviation found: B-01** — `backend/`/`frontend/` excluidos del control de versiones no está justificado en IMPL-STATE ni en decisiones (las entradas de .gitignore son "preservadas" del repo original, pero el plan exige entregar ambos directorios).

## Research Compliance

Cumple: argon2/sanitize-html/multer/jwt ausentes (deferred), fail-closed global, errores RFC 7807 español, jerarquía única en roles.constants.ts, sin secretos. Parcial: observabilidad pino (H-01).

## Repair Delta

No prior review existed (first review lap). All findings above are new.

## Open Questions

| id | question | kind | assumption_if_unanswered | audience | blocking |
|----|----------|------|--------------------------|----------|----------|
| PI-RV-01 | ¿Las entradas `backend/` y `frontend/` en `.gitignore:2-3` ("entradas originales preservadas") deben eliminarse para versionar el código entregado, o hay una razón para mantenerlo fuera del control de versiones? | question | Se procedió marcándolo BLOCKING: el código de entrega debe commitearse; la reparación elimina esas dos líneas y añade backend/ + frontend/ (sin node_modules/dist) al commit | client | false |
