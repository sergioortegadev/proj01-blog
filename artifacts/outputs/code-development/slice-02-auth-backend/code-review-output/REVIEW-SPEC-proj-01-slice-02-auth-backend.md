# REVIEW-SPEC — proj-01-slice-02-auth-backend

```yaml
session_id: proj-01-slice-02-auth-backend
project_name: Project 01 - Blog
version: 1.0.0
mode: FRESH
execution_contract_mode: "PLAN"
status: COMPLETED
timestamp: 2026-12-04T10:40:00Z
plan_format: AGENT_NATIVE
research_format: AGENT_NATIVE
impl_format: AGENT_NATIVE
plan_file: artifacts/outputs/code-development/slice-02-auth-backend/code-task-planning/PLAN-SPEC-proj-01-slice-02-auth-backend.md
research_file: artifacts/outputs/code-development/slice-02-auth-backend/research-output/RESEARCH-SPEC-proj-01-slice-02-auth-backend.md
impl_file: artifacts/outputs/code-development/slice-02-auth-backend/implementation/IMPL-STATE-proj-01-slice-02-auth-backend.md
review_scope: full
overall_status: PARTIAL
blocking_count: 1
high_count: 0
medium_count: 2
low_count: 1
composite_score: 8.1
quality_gate: PASS
```

## Summary
<!-- WFF-SECTION:Summary:complete -->
- mode: FRESH · version 1.0.0 · scope: full (code-development, 3 fases del plan)
- Veredicto: **PARTIAL** — la implementación es funcionalmente correcta y está completamente verificada (48/48 tests backend, 6/6 seed, tsc y eslint limpios), pero existe 1 hallazgo BLOCKING de clase entregable: `.gitignore` sigue ignorando `backend/` y `frontend/`, de modo que el código de este slice no está versionado (decisión asentada OQ-c7d32874: el código de entrega debe commitearse).
- Cobertura del plan: 3/3 fases completadas; 32 archivos tocados; todos los archivos planificados existen; verification.controller.ts eliminado; dependencias fijadas CV-16 instaladas con las versiones exactas de ADR-007.
- Herramientas: jest backend 48/48 PASS, jest seed 6/6 PASS, tsc --noEmit PASS, eslint PASS, tautología backstop N/A (tests TypeScript, detector Python-only), compose-smoke SKIPPED (bloqueo ambiental Docker heredado del slice-01, documentado en IMPL-STATE).
- Secure-defaults: SD-01..SD-10 sin defectos confirmados (fail-closed verificado en main.ts, estrategias y RolesGuard; cookies con flags CV-07 completos; sin secretos en código tracked de producción).
- Desviaciones: 7 documentadas en IMPL-STATE (D-AUTO-01..04b, D-DEF-01, D-CONFIG-01) — todas verificadas en código y justificadas; sin desviaciones no documentadas.
- ACs: 16/16 funcionales verificados (15 PASS automatizado + FAC-04/FAC-11 verificados por unit con mock de fallo); compose-smoke (KPI-03) queda como verificación diferida al gate humano (bloqueo ambiental conocido, no defecto del código).

## Findings
<!-- WFF-SECTION:Findings:complete -->

| ID | Severity | Category | File | Line | Description | Evidence | Recommendation |
|----|----------|----------|------|------|-------------|----------|----------------|
| BLK-001 | BLOCKING | MISSING_DELIVERABLE_VERSIONED | .gitignore | 2-3 | `backend/` y `frontend/` siguen en `.gitignore` ("entradas originales preservadas"): el código entregado de este slice (32 archivos) no está bajo control de versiones. Decisión asentada OQ-c7d32874: el código de entrega debe commitearse; la reparación elimina esas dos líneas y añade backend/ + frontend/ (sin node_modules/dist) al commit. `git status` confirma que solo 4 archivos de seed/ aparecen como modificados — nada de backend/ es rastreable. | `.gitignore:2-3` = `backend/` / `frontend/`; `git status --short backend seed` solo lista seed/* | Eliminar las líneas `backend/` y `frontend/` de `.gitignore`, `git add backend/ frontend/` (los ignores de node_modules/dist/.env ya existen más abajo) y commitear. Verificar: `git ls-files backend/src | head` no vacío. |
| MED-001 | MEDIUM | TEST_COVERAGE | backend/src/auth/auth.controller.ts | 43-66 | Endpoint de login (superficie de fuerza bruta) sin rate limiting/throttling. El plan y ADR-007/008 no lo exigen en este slice (no aparece en canonical_values, security_decisions ni ACs), por lo que no es BLOCKING ni HIGH; se registra como deuda de seguridad para un slice posterior. | grep throttle/rate en backend/src/auth → 0 resultados | Añadir @nestjs/throttler en un slice futuro (no en alcance del plan actual). |
| MED-002 | MEDIUM | TEST_COVERAGE | backend/test/auth.e2e-spec.ts | 60-77 | seedAccount e2e duplica los parámetros argon2id CV-03 como literales (19456/2/1) en lugar de importar ARGON2_PARAMS de backend/src/common/argon2.constants.ts; una deriva futura de CV-03 no rompería el e2e. Riesgo bajo (los unit tests sí importan la constante). | auth.e2e-spec.ts:64-69, 76-80 vs backend/src/common/argon2.constants.ts | Importar `ARGON2_PARAMS` desde `../src/common/argon2.constants` en el e2e. |
| LOW-001 | LOW | CODE_QUALITY | backend/src/auth/auth.controller.ts | 120-127 | GET /api/v1/auth/session devuelve `email: undefined` — campo residual del contrato que serializa ausente; el plan no define este endpoint (es sustituto emergente de verification.controller). Funcional, pero el contrato de respuesta podría documentarse. | auth.controller.ts:122-126 | Devolver solo `{ role }` o documentar el contrato de la ruta de sesión. |

### PASS entries (evidencia de cumplimiento, Principio 1)
- PASS FILE_EXISTENCE: los 15 core_files + 6 test_files del RESEARCH-SPEC existen en source_path; verification.controller.ts eliminado (`test ! -f` OK).
- PASS PATTERN @Public+RolesGuard (REC-02): public.decorator.ts con IS_PUBLIC_KEY='is_public'; RolesGuard comprueba IS_PUBLIC_KEY antes de fail-closed (roles.guard.ts:36-42); JwtAuthGuard global registrado antes de RolesGuard en main.ts:42 (autenticación → autorización).
- PASS FAIL-CLOSED (SEC-04): ruta sin @Roles → `return false` (roles.guard.ts:52); sin request.user → 401 'No autenticado' (roles.guard.ts:56-59); verificado por roles.guard.spec.ts y guards.e2e-spec.ts.
- PASS CV-15 claims: payload { sub, role, status } en auth.service.ts:67-71 y reissueTokens:117-121; estrategias validan status Active (jwt.strategy.ts:39, jwt-refresh.strategy.ts:30).
- PASS CV-03 argon2id: ARGON2_PARAMS {19456,2,1} fuente única en common/argon2.constants.ts, usada por login (auth.service.ts:57 verify), registro (users.service.ts:50) y seed (seed/src/index.ts:37-41).
- PASS CV-07 cookies: httpOnly+sameSite lax+secure en producción+path=/ (auth.controller.ts:23-30); maxAge 15m/7d (CV-05/CV-06); logout borra ambas cookies con maxAge 0.
- PASS CV-04: main.ts:20-26 falla el arranque si JWT_SECRET falta o < 32 chars, sin loguear el valor.
- PASS CV-16: seed/src/index.ts nunca loguea CV-08/CV-09 (test seed lo verifica capturando stdout); errores sin URI.
- PASS CV-17/D-DEF-01: 5 menciones restantes de x-simulated-roles = 1 comentario doc (roles.guard.ts:11) + 4 aserciones e2e que verifican que la cabecera se ignora (auth.e2e-spec.ts:171-174, guards.e2e-spec.ts:104-107); 0 en código de producción activo. Interpretación de D-DEF-01 aceptada: eliminar las aserciones debilitaría FAC-16.
- PASS EXCEPTION_HANDLER_WIRING: UnauthorizedException/ForbiddenException/ConflictException/BadRequestException son HttpException de NestJS → manejadas por el filtro global http-exception.filter.ts (RFC 7807 en español, registrado en main.ts:54); sin excepciones nuevas sin registrar.
- PASS WIRING (6B): AuthModule y UsersModule importados en app.module; JwtAuthGuard/RolesGuard registrados global; estrategias registradas como providers; seed exportado y ejecutado como main module; sin archivos huérfanos.

## Traceability
<!-- WFF-SECTION:Traceability:complete -->

| story | fase | archivos esperados | encontrados | tests esperados | tests encontrados | patrones | ACs | estado |
|-------|------|--------------------|-------------|-----------------|-------------------|----------|-----|--------|
| US-01-01-BE | phase_1 | auth.controller.ts, auth.service.ts, jwt.strategy.ts, jwt-refresh.strategy.ts, dto/login.dto.ts, public.decorator.ts, auth.service.spec.ts, login.dto.spec.ts, auth.e2e-spec.ts + 8 modify (package.json, auth.module, roles.guard, roles.constants, main.ts, 3 test specs) + delete verification.controller.ts | 15/15 (+ jwt-auth.guard.ts emergente D-AUTO-03, cookie-parser D-AUTO-04) | login.dto.spec, auth.service.spec, roles.guard.spec, auth.e2e-spec | 4/4 | @Public+RolesGuard atómico, guard global passport, cookies CV-07 | FAC-01..FAC-07, FAC-16 | PASS |
| US-01-02-BE | phase_2 | account.schema.ts, profile.schema.ts, register.dto.ts, users.controller.ts, users.service.ts, users.service.spec.ts + users.module.ts modify | 7/7 | users.service.spec.ts | 1 suite (registro Reader/Active, política CV-10, email duplicado, hash CV-03) | colecciones por contexto ADR-005, DTO estricto, RFC 7807 | FAC-08..FAC-11 | PASS |
| US-01-03-BE | phase_3 | seed/src/index.ts (replace), seed/package.json (argon2@0.45.2), seed/test/idempotency.spec.ts (ampliar) | 3/3 | idempotency.spec.ts | 6 tests (FR-04-AC-01/02, hash CV-03, CV-16 logs, exit 1) | upsert idempotente PAT-05-02, sin credenciales en logs | FAC-12..FAC-15 | PASS |

- AC→test linkage: 16 criterios funcionales (FAC-01..FAC-16) mapeados a suites concretas; ver detalle en AC Status.
- Cobertura de tests negativos de DTO (4.2 input-validation check): LoginDto (email malformado, password vacío) cubierto por login.dto.spec.ts + dto-validation.e2e-spec.ts; RegisterDto (política CV-10, campos vacíos) cubierto por users.service.spec.ts + dto-validation.e2e-spec.ts. Sin hallazgos MISSING_VALIDATION_TEST.

## Tool Results
<!-- WFF-SECTION:Tool Results:complete -->

| tool | command | working_dir | exit | resultado | issues |
|------|---------|-------------|------|-----------|--------|
| Jest backend | `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` | backend/ | 0 | 48 passed / 0 skipped / 0 failed (9 suites) — re-ejecutado por esta revisión | ninguno |
| Jest seed | `npx jest --ci` | seed/ | 0 | 6 passed / 0 skipped / 0 failed (1 suite) — re-ejecutado por esta revisión | ninguno |
| tsc typecheck | `npx tsc --noEmit` | backend/ | 0 | sin errores | ninguno |
| ESLint | `npx eslint .` | backend/ | 0 | sin errores | ninguno |
| Tautology backstop | `python3 verify_test_tautology.py <specs> --json` | raíz | 0 | 0 findings; 3 archivos skipped (TypeScript, detector Python-only) — prose review aplicado en su lugar | N/A (limitación declarada del backstop) |
| grep x-simulated-roles | grep -rn backend/src backend/test | backend/ | 0 | 5 menciones: 1 doc + 4 aserciones de ignorancia (D-DEF-01); 0 en producción activa | ninguno (D-DEF-01 aceptada) |
| compose-smoke | `./scripts/compose-smoke.sh` | raíz | SKIPPED | Docker Desktop sin sesión iniciada (bloqueo ambiental heredado del slice-01, AGENTS.md); KPI-03 diferido al gate humano | verificación ambiental pendiente, no defecto de código |
| Secure-defaults (SD-01..SD-10) | grep signals + confirmación por lectura | backend/, seed/ | n/a | sin defectos confirmados (SD-01 fail-closed verificado; SD-07 cookies con flags completos; SD-06 sin secretos en tracked de producción) | ninguno |

Nota: los resultados de IMPL-STATE tool_results fueron re-ejecutados de forma independiente (trust_impl_tool_results no activado); todos coinciden.

## AC Status
<!-- WFF-SECTION:AC Status:complete -->

| id | criterio | verificación | estado | evidencia |
|----|----------|--------------|--------|-----------|
| FAC-01 | Login Active → sesión JWT cookies HTTP-only | e2e auth.e2e-spec.ts | PASS | test 'login de cuenta Active → 200 + cookies HttpOnly' (48/48 suite verde) |
| FAC-02 | Credenciales inválidas → 401 | e2e + unit | PASS | auth.service.spec.ts 'Credenciales inválidas'; auth.e2e-spec.ts |
| FAC-03 | Cuenta Inactive → 401 mensaje claro | unit + e2e | PASS | auth.service.ts:62-65; e2e cuenta inactiva |
| FAC-04 | BD no responde en login → error controlado | unit (mock fallo) | PASS | auth.service.ts:43-50 catch → InternalServerErrorException genérica; db-down.e2e-spec.ts |
| FAC-05 | Refresh rota token y revalida Active | e2e | PASS | jwt-refresh.strategy.ts:30 + findAccountById revalida en BD (auth.service.ts:108); test rotación e2e |
| FAC-06 | Logout borra ambas cookies | e2e | PASS | auth.controller.ts:75-83 (maxAge 0); test e2e logout |
| FAC-07 | Ruta sin @Roles deniega; públicas solo @Public | unit roles.guard.spec.ts | PASS | roles.guard.ts:52 fail-closed; roles.guard.spec.ts |
| FAC-08 | Registro → Reader + Active | unit users.service.spec.ts | PASS | users.service.ts:59-61; test FR-03-AC-01 |
| FAC-09 | Contraseña sin política → rechazo backend | unit (DTO + servicio) | PASS | register.dto.ts @MinLength(8)+@Matches; users.service.ts:44-48 |
| FAC-10 | Email duplicado → 409 sin exponer datos | unit | PASS | users.service.ts:63-70 (code 11000 → ConflictException) |
| FAC-11 | BD no responde en registro → sin registros parciales | unit (mock fallo) | PASS | users.service.ts:84-91 compensación deleteOne de Account |
| FAC-12 | Seed crea admin Admin | seed/test/idempotency.spec.ts | PASS | test FR-04-AC-01 (6/6 suite verde) |
| FAC-13 | Re-ejecución no duplica | seed/test/idempotency.spec.ts | PASS | seedAdmin upsert 'existing' (seed/src/index.ts:33-36) |
| FAC-14 | Credenciales no en logs | seed test (captura stdout) | PASS | test 'salida de logs no contiene credenciales CV-08 ni CV-09' |
| FAC-15 | BD no disponible → exit 1 claro | seed test | PASS | test 'fallo de conexión → exit 1 con mensaje claro, sin URI ni credenciales' |
| FAC-16 | Autenticación simulada retirada | grep + test ! -f | PASS | verification.controller.ts eliminado; 5 menciones residuales = doc + aserciones de ignorancia (D-DEF-01) |
| NFR-05 | 100% rutas protegidas; DTOs estrictos; fail-closed | suite guards + ValidationPipe | PASS | JwtAuthGuard+RolesGuard globales (main.ts:42); ValidationPipe whitelist+forbidNonWhitelisted (main.ts:45-51) |
| NFR-02 | JWT stateless sin lookup por request | claims CV-15 | PASS | claims sub/role/status (CV-15); refresh revalida estado (SEC-RSK-03) |
| KPI-03 | Arranque reproducible 1 comando (compose) | compose-smoke.sh | DEFERRED | Docker sin sesión — bloqueo ambiental documentado; verificación pendiente en gate humano |

Resumen: 18 PASS / 0 FAIL / 1 DEFERRED (KPI-03, ambiental).

## Repair Delta
<!-- WFF-SECTION:Repair Delta:complete -->
- MODE = FRESH — sin lapso previo; no aplica Repair Delta (fixed/still_failing/regressions: n/a).

## Research Compliance
<!-- WFF-SECTION:Research Compliance:complete -->

### ADRs (clasificación por ADR Binding Protocol — sin adr-enforcement-rules.md, se usa el estado del ADR)
| ADR | decisión | binding | estado en código |
|-----|----------|---------|------------------|
| ADR-007 | JWT cookies HTTP-only, argon2id OWASP m=19MiB/t=2/p=1, versiones fijadas | BINDING | CUMPLE — cookies CV-07 (auth.controller.ts:23-30), ARGON2_PARAMS CV-03 compartido, versiones exactas en package.json (backend y seed) |
| ADR-008 | fail-closed, ValidationPipe estricto, helmet, @Public | BINDING | CUMPLE — main.ts:31-51; RolesGuard fail-closed; @Public solo en login/logout/refresh/registro |
| ADR-006 | prefijo único /api/v1 | BINDING | CUMPLE — main.ts:37; rutas auth/* y users bajo el prefijo |
| ADR-005 | colecciones por contexto; Account/Profile propiedad de BC-01 | BINDING | CUMPLE — schemas en users/, sin escritura cruzada de colecciones |
| ADR-003 | 1 módulo NestJS por BC | BINDING | CUMPLE — AuthModule/UsersModule; sin imports entre módulos de negocio (CV-19b, D-AUTO-02) |
| ADR-009 | logs pino sin credenciales | BINDING | CUMPLE — sin credenciales en logs (verificado por test seed y revisión de console.* en seed) |
| ADR-010 | 4 servicios compose, seed en arranque | BINDING | CUMPLE — sin cambios de topología; verificación compose diferida (ambiental) |

### Landmines (research)
- localStorage prohibido (REQ-SEC-02): EVITADO — tokens solo en cookies HTTP-only; sin referencias a localStorage en backend.
- Credenciales semilla en logs (RSK-03): EVITADO — verificado por test de captura de stdout.
- JWT_SECRET débil (SEC-RSK-02): EVITADO — validación de arranque CV-04 en main.ts.
- Refresh de cuenta desactivada (SEC-RSK-03): EVITADO — doble revalidación (claim status en estrategia + findAccountById en BD en cada refresh).

### NFRs
- NFR-02 (stateless): PASS. NFR-05 (rutas protegidas/DTOs): PASS. NFR-01/04/06: fuera de alcance de este slice (correcto). NFR-03: lazyConnection + healthchecks ya en su lugar.

### Requisitos de seguridad REQ-SEC-01..06
- REQ-SEC-01 argon2id CV-03 en login/registro/seed: PASS. REQ-SEC-02 cookies-only: PASS. REQ-SEC-03 fail-closed/@Public: PASS. REQ-SEC-04 credenciales semilla fuera de logs: PASS. REQ-SEC-05 política LIT-04/05 en backend: PASS. REQ-SEC-06 RFC 7807 español sin stack: PASS (filtro global; e2e verifica ausencia de 'stack').

## Deviation Analysis
<!-- WFF-SECTION:Deviation Analysis:complete -->

| desviación | plan | real | verificación en código | veredicto |
|------------|------|------|------------------------|-----------|
| D-AUTO-01 | specs unitarias bajo backend/src | jest.config.js roots ampliado a ['test','src'] | jest.config.js:8 `roots: ['<rootDir>/test', '<rootDir>/src']` | ACEPTADA — funcionalmente equivalente; el plan coloca specs en src/ |
| D-AUTO-02 | auth.module importa UsersModule | MongooseModule.forFeature([Account]) directo | auth.module.ts:30; modules-structure.spec.ts (CV-19b) exige cero imports entre módulos de negocio | ACEPTADA — conflicto interno del plan resuelto a favor de CV-19b; el schema Account sigue siendo propiedad de BC-01 |
| D-AUTO-03 | plan no menciona guard de autenticación global | JwtAuthGuard global creado | jwt-auth.guard.ts + main.ts:42; sin él request.user nunca se puebla (plan step 7 lo anticipaba) | ACEPTADA — necesario para FAC-07 y todo el flujo e2e; cambio emergente documentado |
| D-AUTO-04 | plan no menciona cookie-parser | cookie-parser 1.4.7 añadido | main.ts:34; estrategias leen request.cookies | ACEPTADA — sin él toda sesión falla; causa raíz de 401 e2e documentada |
| D-AUTO-04b | plan no fija jti | claim jti (randomUUID) en ambos tokens | auth.service.ts:74-84, 122-133 | ACEPTADA — garantiza rotación real del refresh (CV-06); sin jti, tokens del mismo segundo son idénticos |
| D-DEF-01 | grep x-simulated-roles = 0 | 5 menciones: 1 doc + 4 aserciones de ignorancia | roles.guard.ts:11 (doc); auth.e2e-spec.ts:171-174; guards.e2e-spec.ts:104-107 | ACEPTADA — las aserciones verifican FAC-16 (la cabecera se ignora); eliminarlas debilitaría la verificación del AC; 0 menciones en código de producción activo |
| D-CONFIG-01 | @types/passport-jwt y @types/cookie-parser no estaban en el plan | añadidos como devDependencies | backend/package.json (@types/passport-jwt 4.0.2, @types/cookie-parser 1.4.9) | ACEPTADA — requeridos por tsc --noEmit (passport-jwt no trae tipos propios); gate typecheck de validation-tools.md |

- Desviaciones no documentadas encontradas: **0** (todas las desviaciones detectadas en código están en IMPL-STATE).
- STATE_MISMATCH: desviaciones de IMPL-STATE (7) = desviaciones verificadas en código (7). Sin discrepancias.
- execution_log/validations de IMPL-STATE: completos para las 3 fases (INCOMPLETE_EXECUTION_LOG: no aplica).

## Quality Score (FAR/FACTS)
| dimensión | peso | score | justificación |
|-----------|------|-------|---------------|
| Plan Adherence | 25% | 9 | 3/3 fases, todos los archivos, 7 desviaciones documentadas y justificadas; único gap: entregable no versionado (BLK-001, fuera del alcance del plan pero del contrato de entrega) |
| Code Correctness | 25% | 10 | build/tests/typecheck/lint todos en verde re-ejecutados |
| Architecture Integrity | 20% | 9 | ADRs BINDING cumplidos; wiring completo; desacoplamiento CV-19b mantenido |
| Test Coverage | 15% | 8 | 16/16 FACs con test; DTOs negativos cubiertos; e2e duplica constantes CV-03 (MED-002) |
| Security & Safety | 15% | 8 | sin defectos secure-default; fail-closed verificado; rate limiting ausente (MED-001, no exigido por plan) |
| **COMPOSITE** | 100% | **8.1** | QUALITY_GATE = PASS (≥ 7.0) |
