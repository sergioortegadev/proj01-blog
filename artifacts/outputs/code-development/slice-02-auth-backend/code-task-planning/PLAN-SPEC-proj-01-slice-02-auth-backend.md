# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-02-auth-backend
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-03T15:45:00Z
language: es
tdad_mode: true
research_session: proj-01-slice-02-auth-backend
research_source: artifacts/outputs/code-development/slice-02-auth-backend/research-output
research_fingerprint: sha256:b6399bb4fb74bcb5226a9c87f2a9768095b50a9d84d7898ebe065d5b4cdc76ab
plan_status: PROCEED
validation_status: PASS
quality_score: 0
status: draft

## required_artifacts
<!-- WFF-SECTION:required_artifacts:complete -->
| path | purpose | phases_using |
|------|---------|--------------|
| artifacts/outputs/product-delivery/user-stories/epics/epic-01.md | ACs de US-01-01-BE, US-01-02-BE, US-01-03-BE (fuente de los criterios de aceptación) | all |
| artifacts/outputs/software-architecture/adrs/adr-007-auth-jwt-argon2.md | ADR-007: JWT cookies HTTP-only, argon2id OWASP, versiones fijadas | all |
| artifacts/outputs/software-architecture/adrs/adr-008-security.md | ADR-008: fail-closed, ValidationPipe, helmet, @Public | all |
| AGENTS.md | Convenciones críticas del repo (ESM, /api/v1, fail-closed, secretos) | all |
| context-pack/validation-tools.md | Comandos de validación (typecheck, tests, lint, smoke) | all |

## canonical_values
<!-- WFF-SECTION:canonical_values:complete -->
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | única ruta API (ADR-006); no inventar otras |
| CV-02 | role_hierarchy | ['Reader','Author','Editor','Admin'] | enum | all | LIT-01 inclusiva; fuente única backend/src/common/roles.constants.ts |
| CV-03 | argon2_params | { memoryCost: 19456, timeCost: 2, parallelism: 1 } | runtime_constant | phase_1, phase_2, phase_3 | OWASP m=19 MiB, t=2, p=1 (ADR-007, OQ-f7962195) |
| CV-04 | jwt_secret_min_length | 32 | validation_range | phase_1 | CV-07; validación de arranque con fallo claro |
| CV-05 | access_token_ttl | 15m | duration | phase_1 | EG-01: TTL no especificado upstream; valor fijado por este plan y documentado |
| CV-06 | refresh_token_ttl | 7d | duration | phase_1 | EG-01: valor fijado por este plan; rotación de refresh en cada refresh |
| CV-07 | cookie_flags | HttpOnly; SameSite=Lax; Secure en producción | cookie_flags | phase_1 | LIT-20, ADR-007; path=/ |
| CV-08 | seed_admin_email | admin@correo.com | literal | phase_3 | LIT-06 |
| CV-09 | seed_admin_password | Pass1234! | literal | phase_3 | LIT-06; nunca en logs (CV-16) |
| CV-10 | password_policy | min 8 chars + al menos un símbolo de ! @ # - _ á é í ó ú ñ Ñ ? ¿ | validation_rule | phase_2 | LIT-04 + LIT-05 |
| CV-11 | register_route | POST /api/v1/users | route | phase_2 | registro público @Public |
| CV-12 | auth_routes | POST /api/v1/auth/login, POST /api/v1/auth/logout, POST /api/v1/auth/refresh | route_set | phase_1 | EG-02: contrato definido por este plan conforme a ADR-006 y SVC-01 api_contract |
| CV-13 | account_status_values | ['Active','Inactive'] | enum | phase_1, phase_2, phase_3 | LIT-02; login y refresh deniegan Inactive |
| CV-14 | default_reader_role | Reader | literal | phase_2 | FR-03: registro público crea rol Reader |
| CV-15 | jwt_claims | sub, role, status | jwt_claims | phase_1 | AV-02/OQ-3032e230: RolesGuard aplica jerarquía LIT-01 sin lookup por request |
| CV-16 | fixed_dependency_versions | @nestjs/jwt@12.0.5, @nestjs/passport@12.0.2, passport-jwt@4.0.1, argon2@0.45.2 | dependency_versions | phase_1, phase_3 | ADR-007; seed añade argon2@0.45.2 propio (EG-03) |
| CV-17 | simulated_auth_header | x-simulated-roles | literal | phase_1 | CV-14b; retirar por completo (grep = 0 resultados en backend/) |
| CV-18 | error_messages | 'No autenticado' (401), 'Acceso denegado' (403), 'La cuenta se encuentra inactiva', 'Credenciales inválidas' | error_literals | phase_1, phase_2 | RFC 7807 en español (CV-09); sin filtración de datos de cuenta |

## plan_status_semantics
<!-- WFF-SECTION:plan_status_semantics:complete -->
| status | execution_meaning |
|--------|-------------------|
| PROCEED | Implement all planned phases normally. |
| CONDITIONAL | Implement using populated fallback_behavior for every non-blocking pending input. |
| BLOCKED | Do not implement; at least one implementability-gating input has no deterministic fallback. |
| VERIFY_ONLY | Do not implement; verify every file row's `pre_applied` evidence and run the cheapest relevant validation. |
| PARTIAL_APPLIED | Verify file rows with populated `pre_applied` evidence, skip those changes, and implement only rows where `pre_applied` is `none`. |

## security_decisions
<!-- WFF-SECTION:security_decisions:complete -->
| id | concern | decision | fallback_when_config_absent | evidence_ref |
|----|---------|----------|-----------------------------|--------------|
| SEC-01 | auth failure mode | fail-closed: sin credenciales válidas → 401; rol insuficiente → 403; ruta sin @Roles → denegación (SEC-04 de ADR-008) | deny | ADR-008; roles.guard.ts existente |
| SEC-02 | secret storage & lifecycle | JWT_SECRET solo vía entorno (≥ 32 chars, CV-07); validación de arranque con fallo claro; sin secretos en repo ni logs (CV-16) | refuse to start (fallo claro si falta o < 32 chars) | ADR-010; CV-07; REC-03 |
| SEC-03 | session/cookie flags | access_token y refresh_token en cookies HttpOnly, SameSite=Lax, Secure en producción, path=/ (LIT-20); prohibido localStorage | n/a (cookies siempre emitidas con flags) | ADR-007; REQ-SEC-02 |
| SEC-04 | privileged endpoint protection | RolesGuard global fail-closed se mantiene; rutas públicas solo con @Public explícito (login, registro); refresh revalida estado Active en cada uso | deny | ADR-007; ADR-008; SEC-RSK-03 |
| SEC-05 | audit/security log durability | logs pino sin credenciales ni tokens (CV-16); credenciales semilla nunca en logs (RSK-03, US-01-03-AC-03) | n/a | ADR-009; CV-16 |
| SEC-06 | password hashing | argon2id con parámetros OWASP m=19 MiB, t=2, p=1 en login, registro y seed (REQ-SEC-01) | n/a | ADR-007 (OQ-f7962195) |
| SEC-07 | account state revocation | login y refresh verifican status Active (LIT-02); cuenta Inactive denegada con mensaje claro sin filtrar datos | deny | FR-01-AC-02; BR-02; SEC-RSK-03 |

## plan_overview
<!-- WFF-SECTION:plan_overview:complete -->
- plan_status: PROCEED
- fr_count: 5
- story_count: 3
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [REF-01..REF-12 del RESEARCH-SPEC; epic-01.md; ADR-007; ADR-008; AGENTS.md]

## blocker_resolution
<!-- WFF-SECTION:blocker_resolution:complete -->
- blockers_from_open_questions: [] (ningún pending input de este plan es implementability-gating; ver open_questions)
- critical_assumptions: [ASM-01 (versiones npm de ADR-007 disponibles y compatibles ESM), ASM-02 (claims sub+role+status en JWT), ASM-03 (imagen Docker soporta node-gyp de argon2)]
- plan_status_impact: PROCEED — los 3 gaps upstream (EG-01 TTLs, EG-02 contrato logout/refresh, EG-03 argon2 en seed) tienen fallback determinista aplicado en canonical_values (CV-05/06, CV-12, CV-16); las decisiones OQ-9abd9ad1, OQ-3032e230, OQ-3f603a2f, OQ-f0929ab0, OQ-8a327a15, OQ-961cc845 están en vigor y se citan donde se aplican

## current_state
<!-- WFF-SECTION:current_state:complete -->
- build_context: BROWNFIELD
- summary: esqueleto NestJS 12.6.3 ESM con capa transversal de seguridad entregado en slice-01; este slice sustituye la autenticación simulada por JWT real y añade registro y seed del admin

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| Esqueleto NestJS 12.6.3 ESM, 7 módulos LIT-19 | working | sin lógica de negocio; este slice añade lógica auth/users |
| RolesGuard global fail-closed + jerarquía LIT-01 (roles.constants.ts) | working | lee cabecera x-simulated-roles (CV-14b) — sustituir por request.user de passport |
| VerificationController temporal (backend/src/auth/verification.controller.ts) | deprecated | eliminar en este slice (SLICE-AC-02) |
| Filtro global RFC 7807 en español (http-exception.filter.ts) | working | reutilizar tal cual |
| ValidationPipe global estricto (main.ts) | working | reutilizar; añadir DTOs login/registro |
| Mongoose lazyConnection (mongoose.config.ts) | working | reutilizar; añadir schemas Account/Profile |
| Seed mínimo de conectividad (seed/src/index.ts) | partial | sustituir por seed real del admin con argon2id |
| Dependencias diferidas (@nestjs/jwt, @nestjs/passport, passport-jwt, argon2) | missing | instalar con versiones fijadas de ADR-007 (CV-16) |
| 24 tests backend + 3 seed en verde | working | actualizar tests de guards a JWT real en la misma fase (REC-05) |

## desired_end_state
<!-- WFF-SECTION:desired_end_state:complete -->
- summary: autenticación JWT real (login/logout/refresh en cookies HTTP-only), registro público con rol Reader, seed idempotente del admin con argon2id, autenticación simulada retirada por completo, suite completa en verde

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | login/logout/refresh JWT con cookies HTTP-only; RolesGuard sobre request.user; retirada de x-simulated-roles y verification.controller.ts | modify + create + remove |
| phase_2 | registro público con rol Reader/Active, política de contraseñas LIT-04/05, unicidad email | create |
| phase_3 | seed idempotente del admin (admin@correo.com / Pass1234!) con hashing argon2id | replace |

## implementation_strategy
<!-- WFF-SECTION:implementation_strategy:complete -->
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | JWT real + retirada autenticación simulada | 1 (US-01-01-BE) | 15 | MEDIUM |
| phase_2 | Registro público UsersModule | 1 (US-01-02-BE) | 7 | LOW |
| phase_3 | Seed idempotente del admin | 1 (US-01-03-BE) | 4 | LOW |

Orden obligatorio (custom_message): US-01-01-BE → US-01-02-BE → US-01-03-BE. El registro (phase_2) reutiliza el módulo auth y la política de contraseñas; el seed (phase_3) reutiliza argon2 con los mismos parámetros CV-03.

## phases
<!-- WFF-SECTION:phases:complete -->

### phase_1: JWT real + retirada de la autenticación simulada (US-01-01-BE)
- goal: sustituir la cabecera x-simulated-roles por JWT real (passport-jwt) con login/logout/refresh en cookies HTTP-only, manteniendo fail-closed y la suite en verde
- story_ids: [US-01-01-BE]
- prerequisites: [US-08-02-BE entregado (slice-01); JWT_SECRET ≥ 32 chars en entorno]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-04, CV-05, CV-06, CV-07, CV-12, CV-13, CV-15, CV-16, CV-17, CV-18]
- evidence_refs: [epic-01.md US-01-01-BE; ADR-007; ADR-008; REC-01, REC-02, REC-03, REC-05]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/auth/auth.controller.ts | POST /api/v1/auth/login, /auth/logout, /auth/refresh; emisión y borrado de cookies HTTP-only | null |
| backend/src/auth/auth.service.ts | verificación de credenciales argon2id, estado Active/Inactive, emisión access/refresh tokens con claims CV-15 | null |
| backend/src/auth/jwt.strategy.ts | estrategia passport-jwt: valida firma + estado Active; alimenta request.user | null |
| backend/src/auth/jwt-refresh.strategy.ts | estrategia refresh_token: revalida estado Active en cada uso | null |
| backend/src/auth/dto/login.dto.ts | DTO login (email, password) con class-validator | null |
| backend/src/common/decorators/public.decorator.ts | decorador @Public (IS_PUBLIC_KEY = 'is_public') para rutas públicas | null |
| backend/src/auth/auth.service.spec.ts | unit: verificación credenciales, estado Inactive, emisión tokens | null |
| backend/src/auth/dto/login.dto.spec.ts | unit: validación DTO login | null |
| backend/test/auth.e2e-spec.ts | e2e: login/logout/refresh con cookies HTTP-only, cuenta inactiva, credenciales inválidas (NestFactory directo, ESM) | null |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/package.json | añadir @nestjs/jwt@12.0.5, @nestjs/passport@12.0.2, passport-jwt@4.0.1, argon2@0.45.2 (versiones fijadas, CV-16) | null |
| backend/src/auth/auth.module.ts | JwtModule (con JWT_SECRET de @nestjs/config), PassportModule, UsersModule import; registrar estrategias y AuthService; eliminar VerificationController | null |
| backend/src/common/guards/roles.guard.ts | sustituir lectura de cabecera simulada por request.user (payload JWT con claims CV-15); respetar @Public; mantener fail-closed y jerarquía LIT-01 | null |
| backend/src/common/roles.constants.ts | retirar SIMULATED_AUTH_HEADER (CV-17); mantener ROLE_HIERARCHY/ROLE_LEVELS intactos | null |
| backend/src/main.ts | revisar registro del guard global con passport; añadir validación de arranque JWT_SECRET ≥ 32 chars (CV-04) con fallo claro | null |
| backend/test/roles.guard.spec.ts | actualizar tests del slice-01 de cabecera simulada a JWT real (REC-05): mockExecutionContext con request.user en lugar de cabecera x-simulated-roles | null |
| backend/test/guards.e2e-spec.ts | sustituir `.set('x-simulated-roles', ...)` por sesión JWT real (login previo + cookies) en los 5 sitios que usan la cabecera | null |
| backend/test/dto-validation.e2e-spec.ts | sustituir `.set('x-simulated-roles', 'Reader')` por sesión JWT real en los 5 sitios que usan la cabecera | null |

#### files_to_delete
| file_path | reason |
|-----------|--------|
| backend/src/auth/verification.controller.ts | autenticación simulada temporal (SLICE-AC-02, custom_message) |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/auth/login | body { email: string, password: string } (DTO validado) | 200; Set-Cookie access_token (CV-07, maxAge CV-05) + refresh_token (CV-07, maxAge CV-06); body { email, role } | 401 'Credenciales inválidas' si credenciales inválidas; 401 'La cuenta se encuentra inactiva' si status Inactive (CV-13); 503 controlado si BD no responde |
| POST /api/v1/auth/logout | cookies access_token/refresh_token | 200; borra ambas cookies (maxAge 0); 204 si no hay sesión | n/a |
| POST /api/v1/auth/refresh | cookie refresh_token | 200; rota refresh token (nueva cookie, maxAge CV-06) y re-emite access_token; 401 si token inválido o cuenta Inactive | 401 'No autenticado' |
| JwtStrategy.validate | payload { sub, role, status } (CV-15) | request.user = { id: sub, role, status } | 401 si firma inválida o status ≠ Active |
| JwtRefreshStrategy.validate | payload { sub, role, status } | request.user | 401 si firma inválida o status Inactive |
| AuthService.login | email, password | { accessToken, refreshToken, user } | UnauthorizedException 'Credenciales inválidas'; UnauthorizedException 'La cuenta se encuentra inactiva' |
| @Public() | metadata IS_PUBLIC_KEY | RolesGuard omite verificación | n/a |

#### implementation_steps
1. [RED] Escribir backend/src/auth/dto/login.dto.spec.ts con casos: email válido+password válido pasa; email ausente/malformado rechaza; password vacío rechaza. Ejecutar `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci src/auth/dto/login.dto.spec.ts` — expected: FAIL (DTO no existe).
2. [RED] Escribir backend/src/auth/auth.service.spec.ts con casos: credenciales válidas de cuenta Active → tokens emitidos; credenciales inválidas → UnauthorizedException 'Credenciales inválidas'; cuenta Inactive → UnauthorizedException 'La cuenta se encuentra inactiva'; hash argon2id verificado con CV-03. Ejecutar — expected: FAIL.
3. [GREEN] Instalar dependencias fijadas: `cd backend && npm install @nestjs/jwt@12.0.5 @nestjs/passport@12.0.2 passport-jwt@4.0.1 argon2@0.45.2` (CV-16; ASM-01/OQ-9abd9ad1). Verificar suite existente en verde tras la instalación.
4. [GREEN] Crear dto/login.dto.ts (class-validator: @IsEmail, @IsString, @IsNotEmpty), auth.service.ts (argon2.verify con CV-03; emisión con @nestjs/jwt, secret JWT_SECRET, expiresIn CV-05/CV-06, claims CV-15), jwt.strategy.ts y jwt-refresh.strategy.ts (passport-jwt, extracción de cookie, validación status Active CV-13).
5. [GREEN] Crear public.decorator.ts (@Public con IS_PUBLIC_KEY) y modificar roles.guard.ts: comprobar IS_PUBLIC_KEY primero; después leer request.user (payload JWT); sin request.user → 401 'No autenticado'; jerarquía CV-02 con satisfiesHierarchy existente; 403 'Acceso denegado'. Cambio atómico con @Public (REC-02) para no dejar rutas desprotegidas.
6. [GREEN] Modificar auth.module.ts: eliminar VerificationController, registrar JwtModule/PassportModule/estrategias/AuthService; importar UsersModule para acceso al schema Account. Eliminar backend/src/auth/verification.controller.ts.
7. [GREEN] Modificar main.ts: validación de arranque JWT_SECRET (CV-04) con fallo claro; mantener RolesGuard global y ValidationPipe.
8. [GREEN] Escribir backend/test/auth.e2e-spec.ts (NestFactory directo, ESM, supertest): login Active → 200 + cookies HttpOnly; credenciales inválidas → 401; cuenta Inactive → 401 con mensaje claro; refresh rota cookie; logout borra cookies; ruta protegida sin sesión → 401.
9. [REFACTOR] Actualizar los tests del slice-01 que dependen de la cabecera simulada (REC-05): backend/test/roles.guard.spec.ts (mockExecutionContext con request.user), backend/test/guards.e2e-spec.ts (5 sitios `.set('x-simulated-roles', ...)` → sesión JWT con cookies), backend/test/dto-validation.e2e-spec.ts (5 sitios `.set('x-simulated-roles', 'Reader')` → sesión JWT). Mantener casos fail-closed y jerarquía LIT-01.
10. [VERIFY] Ejecutar suite completa: `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — expected: PASS (tests slice-01 actualizados + nuevos en verde). `npx tsc --noEmit` y `npx eslint .` en backend/ — expected: sin errores.
11. [VERIFY] `grep -ri "x-simulated-roles" backend/ | wc -l` — expected: 0 (CV-17 retirada completa).

#### constraints
- Cambio atómico de @Public + RolesGuard (REC-02): no dejar rutas desprotegidas ni romper fail-closed (SEC-04) en ningún commit intermedio
- JWT_SECRET ≥ 32 chars validado en arranque con fallo claro (CV-04, REC-03); nunca en logs ni repo (CV-16)
- Tokens JWT solo en cookies HTTP-only (CV-07); prohibido localStorage (REQ-SEC-02)
- Claims del access_token: sub, role, status (CV-15, OQ-3032e230); refresh revalida estado Active en cada uso (SEC-RSK-03)
- TTLs fijados por este plan: access 15m (CV-05), refresh 7d (CV-06) con rotación en cada refresh (OQ-961cc845)
- Contrato REST conforme a ADR-006 y SVC-01 api_contract (OQ-f0929ab0): solo CV-12, bajo prefijo CV-01
- Tests ESM: NODE_OPTIONS=--experimental-vm-modules; e2e vía NestFactory directo (no @nestjs/testing desde Jest CJS)
- Los 24 tests del slice-01 deben quedar en verde o actualizados antes de cerrar la fase (REC-05, ARCH-RSK-02)

#### edge_cases
- Cuenta Inactive con credenciales válidas → 401 con mensaje claro 'La cuenta se encuentra inactiva' (FR-01-AC-02), sin exponer si el email existe
- BD no responde en login → error controlado RFC 7807 sin detalles internos (US-01-01-AC-04)
- Refresh token de cuenta desactivada tras emisión → 401 (revalidación de estado Active, SEC-RSK-03)
- Cabecera x-simulated-roles presente en una request → ignorada (ya no forma parte del contrato)
- JWT_SECRET ausente o < 32 chars → la app no arranca con mensaje claro (CV-04)

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Guard global + decoradores | ADR-008 | backend/src/common/guards/roles.guard.ts |
| Errores RFC 7807 en español | ADR-006; CV-09 | backend/src/common/filters/http-exception.filter.ts |
| Módulo por bounded context | ADR-003 | backend/src/auth/auth.module.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/auth/dto/login.dto.spec.ts | DTO login válido/inválido | unit | [derived] |
| backend/src/auth/auth.service.spec.ts | credenciales válidas/inválidas, Inactive, emisión tokens con claims CV-15 | unit | [derived] |
| backend/test/roles.guard.spec.ts | fail-closed con JWT real, jerarquía LIT-01, @Public | unit | [derived] |
| backend/test/auth.e2e-spec.ts | login/logout/refresh cookies HTTP-only, inactiva, inválidas | e2e | [derived] |

#### success_criteria
- automated:
  - `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — PASS (24 tests slice-01 actualizados + nuevos)
  - `npx tsc --noEmit` en backend/ — sin errores
  - `npx eslint .` en backend/ — sin errores
  - `grep -ri "x-simulated-roles" backend/ | wc -l` — 0 resultados
  - `test ! -f backend/src/auth/verification.controller.ts` — existe (eliminado)
- manual:
  - ninguna
- performance:
  - ninguna (sin criterio source-backed en esta fase)

#### rollback
1. Revertir el commit de la fase: git revert restaura la cabecera simulada y verification.controller.ts (estado slice-01)

#### out_of_scope
- Registro público (phase_2), seed del admin (phase_3), gestión de perfil (US-01-05-BE), frontend (US-01-04-FE)

### phase_2: Registro público UsersModule (US-01-02-BE)
- goal: registro público que crea cuenta rol Reader + estado Active con política de contraseñas LIT-04/05 y unicidad de email
- story_ids: [US-01-02-BE]
- prerequisites: [phase_1 completo (módulo auth y RolesGuard JWT operativos)]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-10, CV-11, CV-13, CV-14, CV-18]
- evidence_refs: [epic-01.md US-01-02-BE; FR-02, FR-03; ADR-005; ADR-007; REC-06]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/users/schemas/account.schema.ts | colección Account: email único (índice único), passwordHash, role, status, isActive (LIT-22, soft delete) | null |
| backend/src/users/schemas/profile.schema.ts | colección Profile: firstName, lastName, bio, avatarUrl | null |
| backend/src/users/dto/register.dto.ts | DTO registro con política de contraseñas LIT-04/05 (CV-10) | null |
| backend/src/users/users.controller.ts | POST /api/v1/users (registro público, @Public) | null |
| backend/src/users/users.service.ts | creación cuenta Reader/Active; unicidad email; hashing argon2id CV-03 | null |
| backend/src/users/users.service.spec.ts | unit: registro Reader/Active, política de contraseñas LIT-04/05, email duplicado | null |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/users/users.module.ts | registrar MongooseModule.forFeature([Account, Profile]), UsersService, UsersController | null |
| backend/src/app.module.ts | verificar import de UsersModule ya presente (esqueleto LIT-19); sin cambios si ya está | null |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/users | body { email, password, firstName, lastName } (DTO validado) | 201; crea Account { email, passwordHash (argon2id CV-03), role: 'Reader' (CV-14), status: 'Active' (CV-13), isActive: true } + Profile { firstName, lastName } | 409 si email ya existe, sin exponer datos de la cuenta existente (US-01-02-AC-03); 400 si contraseña sin política CV-10; 503 controlado si BD no responde |
| RegisterDto | email (@IsEmail), password (CV-10: min 8 + símbolo de ! @ # - _ á é í ó ú ñ Ñ ? ¿), firstName, lastName | instancia validada | ValidationPipe global rechaza con 400 |
| UsersService.register | RegisterDto | Account + Profile creados | ConflictException si email duplicado; error controlado sin registros parciales (US-01-02-AC-04) |

#### implementation_steps
1. [RED] Escribir backend/src/users/users.service.spec.ts con casos: registro válido → Account role Reader + status Active (FR-03-AC-01); contraseña sin política CV-10 → rechazada (FR-02-AC-01); email duplicado → rechazo sin exponer datos de la cuenta existente (US-01-02-AC-03). Ejecutar — expected: FAIL.
2. [GREEN] Crear schemas/account.schema.ts (SchemaFactory, índice único en email, campos LIT-22: email, passwordHash, role, status, isActive) y schemas/profile.schema.ts (firstName, lastName, bio, avatarUrl).
3. [GREEN] Crear dto/register.dto.ts con validadores class-validator para CV-10 (longitud mínima 8 + símbolo permitido LIT-05).
4. [GREEN] Crear users.service.ts: hashing argon2id CV-03, creación Account+Profile, unicidad email vía índice único (LIT-22), error 409 sin exponer datos (US-01-02-AC-03).
5. [GREEN] Crear users.controller.ts: POST /api/v1/users con @Public (CV-11); modificar users.module.ts para registrar providers/controllers/schemas.
6. [REFACTOR] Verificar que el registro reutiliza la política de contraseñas sin duplicarla (misma validación que el DTO de login donde aplique).
7. [VERIFY] `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — expected: PASS (incluye nuevos tests de users). `npx tsc --noEmit` y `npx eslint .` — sin errores.

#### constraints
- Registro público accesible sin sesión: @Public explícito (REQ-SEC-03); el resto de rutas siguen fail-closed
- Política de contraseñas LIT-04/05 validada en backend (CV-10, REQ-SEC-05); doble capa con FE es fuera de alcance
- Unicidad de email por índice único en Account (LIT-22); error sin exponer datos de la cuenta existente (US-01-02-AC-03)
- Hashing argon2id con CV-03 en el registro (REQ-SEC-01)
- Colecciones Account/Profile propiedad exclusiva de BC-01 (ADR-005); soft delete isActive (UNIT-02 SPEC-02-02)
- Sin registros parciales si la BD falla (US-01-02-AC-04): creación Account+Profile en una unidad lógica

#### edge_cases
- Email ya existente → 409 sin exponer datos de la cuenta existente (US-01-02-AC-03)
- Contraseña sin política (menos de 8 chars o sin símbolo de CV-10) → 400 en backend (FR-02-AC-01)
- BD no responde → error controlado sin registros parciales (US-01-02-AC-04)
- Campos no whitelisted en el body → 400 por ValidationPipe global (whitelist + forbidNonWhitelisted)

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Colecciones por contexto | ADR-005 | backend/src/mongoose.config.ts |
| DTOs estrictos con ValidationPipe global | ADR-008 | backend/src/main.ts |
| Errores RFC 7807 en español | CV-09 | backend/src/common/filters/http-exception.filter.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/users/users.service.spec.ts | registro Reader/Active, política LIT-04/05, email duplicado | unit | [derived] |

#### success_criteria
- automated:
  - `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — PASS (incluye users.service.spec.ts)
  - `npx tsc --noEmit` en backend/ — sin errores
  - `npx eslint .` en backend/ — sin errores
- manual:
  - ninguna
- performance:
  - ninguna

#### rollback
1. Revertir el commit de la fase (los schemas nuevos no afectan a colecciones existentes)

#### out_of_scope
- Gestión de perfil propio (US-01-05-BE); validación de política en Frontend (US-01-04-FE)

### phase_3: Seed idempotente del admin (US-01-03-BE)
- goal: sustituir el seed mínimo por el seed real del admin (admin@correo.com / Pass1234!, LIT-06) con hashing argon2id, idempotente y sin credenciales en logs
- story_ids: [US-01-03-BE]
- prerequisites: [phase_1 completo (argon2 instalado en backend); US-08-01-INFRA entregado (docker-compose con job seed)]
- canonical_values_used: [CV-03, CV-08, CV-09, CV-13, CV-16]
- evidence_refs: [epic-01.md US-01-03-BE; FR-04; LIT-06; ADR-007; ADR-010; REC-04; EG-03]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| (ninguno — el seed reutiliza la estructura existente de seed/) | | |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| seed/src/index.ts | sustituir por seed real: upsert idempotente del admin (CV-08) con hashing argon2id CV-03; credenciales nunca en logs (CV-16, RSK-03) | null |
| seed/package.json | añadir argon2@0.45.2 como dependencia propia (EG-03, OQ-8a327a15) | null |
| seed/test/idempotency.spec.ts | ampliar: no duplica admin (FR-04-AC-02), hash argon2id, credenciales no en logs (US-01-03-AC-03) | null |
| seed/package.json | verificar que argon2 queda en dependencies con versión fijada | null |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| seedAdmin (seed/src/index.ts) | MONGODB_URI, credenciales semilla CV-08/CV-09 | Account admin { email: CV-08, passwordHash argon2id CV-03, role: 'Admin', status: 'Active', isActive: true } | upsert por email único (LIT-06); fallo claro si BD no disponible (US-01-03-AC-04); re-ejecución no duplica (FR-04-AC-02) |
| connectAndExit | MONGODB_URI | conexión verificada | se conserva como función de conexión del seed real |

#### implementation_steps
1. [RED] Ampliar seed/test/idempotency.spec.ts con casos: primera ejecución crea admin con role Admin (FR-04-AC-01); re-ejecución no duplica (FR-04-AC-02); salida de logs no contiene CV-08 ni CV-09 (US-01-03-AC-03); hash argon2id verificable con CV-03. Ejecutar `cd seed && npx jest --ci` — expected: FAIL.
2. [GREEN] Añadir argon2@0.45.2 a seed/package.json (EG-03, OQ-8a327a15).
3. [GREEN] Sustituir seed/src/index.ts: conectar vía MONGODB_URI (conservar connectAndExit), upsert del admin por email único (CV-08) con passwordHash argon2id CV-03, role Admin, status Active; logs sin credenciales (CV-16, RSK-03).
4. [REFACTOR] Extraer la función de upsert idempotente como unidad testeable; mantener exit 0 en éxito y exit 1 con mensaje claro en fallo.
5. [VERIFY] `cd seed && npx jest --ci` — expected: PASS (idempotencia + no-exposición de credenciales). Re-ejecutar el seed dos veces contra la misma BD — expected: 1 solo admin (FR-04-AC-02).
6. [VERIFY] `./scripts/compose-smoke.sh` (raíz, requiere Docker con sesión) — expected: 4 servicios healthy y seed sin duplicar admin (KPI-03; ASM-03/OQ-3f603a2f: build del contenedor con node-gyp de argon2).

#### constraints
- Upsert idempotente por email único (LIT-06, FR-04-AC-02, PAT-05-02); re-ejecución no duplica
- Credenciales semilla CV-08/CV-09 nunca en logs ni en el repo (CV-16, RSK-03, US-01-03-AC-03)
- Hashing argon2id con CV-03 (mismos parámetros que backend, REQ-SEC-01)
- BD no disponible → fallo claro y re-ejecución posterior completa sin estado corrupto (US-01-03-AC-04)
- argon2 como dependencia propia del job seed (contenedor independiente, EG-03/OQ-8a327a15)
- docker-compose.yml sin cambios de topología (4 servicios, OQ-70b54099)

#### edge_cases
- Admin ya existente → upsert no duplica y no sobrescribe cambios posteriores de contraseña (FR-04-AC-02)
- BD no disponible → exit 1 con mensaje claro sin exponer URI ni credenciales (CV-16); re-ejecución posterior completa sin estado corrupto (US-01-03-AC-04)
- Logs de la ejecución → nunca contienen CV-08/CV-09 (US-01-03-AC-03)

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Seed idempotente (upsert) | ADR-010; PAT-05-02 | seed/src/index.ts |
| Hashing argon2id OWASP | ADR-007 | CV-03 |
| Sin credenciales en logs | CV-16 | seed/src/index.ts (patrón existente) |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| seed/test/idempotency.spec.ts | no duplica admin, hash argon2id, credenciales no en logs | unit | [derived] |

#### success_criteria
- automated:
  - `cd seed && npx jest --ci` — PASS (idempotencia, hash argon2id, credenciales no en logs)
  - `./scripts/compose-smoke.sh` — 4 servicios healthy, seed sin duplicar admin (KPI-03)
- manual:
  - ninguna
- performance:
  - ninguna

#### rollback
1. Revertir el commit de la fase; el seed mínimo de conectividad del slice-01 se restaura

#### out_of_scope
- Cambio de contraseña del admin tras primer arranque (FR-16, US-01-05-BE); otros datos semilla

## cross_phase
<!-- WFF-SECTION:cross_phase:complete -->

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | el registro reutiliza el módulo auth (argon2, JWT) y el @Public decorator | blocking |
| phase_2 | phase_3 | el seed reutiliza el schema Account y los parámetros argon2id CV-03 | blocking |
| phase_1 | phase_3 | argon2 instalado en backend valida la versión fijada antes de replicarla en seed | soft |

### sequence_constraints
1. Orden obligatorio: phase_1 → phase_2 → phase_3 (custom_message; REC-06)
2. El cambio atómico @Public + RolesGuard (REC-02) debe completarse dentro de phase_1 antes de añadir rutas públicas nuevas en phase_2
3. La suite completa (backend + seed) debe estar en verde al cierre de cada fase (REC-05, ARCH-RSK-02)

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Fail-closed (SEC-04) | phase_1, phase_2 | RolesGuard global se mantiene; rutas públicas solo con @Public explícito |
| Sin secretos/credenciales en logs ni repo (CV-16) | phase_1, phase_2, phase_3 | JWT_SECRET validado en arranque; credenciales semilla nunca logueadas |
| Errores RFC 7807 en español (CV-09) | phase_1, phase_2 | filtro global existente reutilizado; mensajes de dominio CV-18 |
| ESM-only en tests | phase_1, phase_2, phase_3 | NODE_OPTIONS=--experimental-vm-modules; e2e vía NestFactory directo |
| argon2 nativo en contenedores (node-gyp) | phase_1, phase_3 | imagen base con toolchain; verificar con compose-smoke (ASM-03/OQ-3f603a2f) |

## risks
<!-- WFF-SECTION:risks:complete -->

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | (PRD) | (PRD) | fuera de alcance de este slice (US-05-03-BE, US-04-04-BE) | N/A |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | (PRD) | (PRD) | fuera de alcance de este slice (US-03-02-BE) | N/A |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | (PRD) | (PRD) | hashing argon2id; credenciales nunca en logs (CV-16); cambio de contraseña tras primer arranque (FR-16) | phase_3 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | (PRD) | (PRD) | fuera de alcance de este slice (US-07-01-BE) | N/A |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | (PRD) | (PRD) | acknowledged — fuera de alcance (brief §4.1) | N/A |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | Regresión en los 24 tests del slice-01 al sustituir la autenticación simulada (ARCH-RSK-02) | MEDIUM | MEDIUM | actualizar tests de guards a JWT real en phase_1 (REC-05); suite en verde antes de cerrar cada fase |
| PRISK-02 | Incompatibilidad de argon2 nativo con la imagen Docker (ARCH-RSK-01, ASM-03/OQ-3f603a2f) | LOW | LOW | imagen base con toolchain de compilación; verificar build con compose-smoke en phase_3 |
| PRISK-03 | Cookies HTTP-only mal configuradas rompen el SSR de Next.js (ARCH-RSK-03) | MEDIUM | MEDIUM | configuración centralizada CV-07 (SameSite=Lax, Secure en producción); pruebas e2e de sesión en phase_1 |
| PRISK-04 | Versiones fijadas de ADR-007 no disponibles o incompatibles ESM (ASM-01/OQ-9abd9ad1) | LOW | MEDIUM | instalar en phase_1 paso 3 y verificar suite en verde; desviación documentada en IMPL-STATE si aplica |

## deployment
<!-- WFF-SECTION:deployment:complete -->

### migrations
| migration | phase | type | rollback |
|-----------|-------|------|----------|
| creación de colecciones Account/Profile (índice único email) | phase_2 | schema | drop de colecciones nuevas (no afecta datos existentes) |

### feature_flags
(ninguno — sin flags en este slice)

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| JWT_SECRET | firma de access_token/refresh_token; ≥ 32 chars (CV-04, CV-07) | phase_1 |
| MONGODB_URI | conexión del backend y del job seed (ya definida en .env.example) | phase_2, phase_3 |

### deployment_sequence
1. Instalar dependencias fijadas (phase_1) y verificar suite en verde
2. Despliegue local: `docker compose up --build` (KPI-03) — el job seed ejecuta el seed real del admin en el arranque (phase_3)
3. Verificación: `./scripts/compose-smoke.sh` — 4 servicios healthy, login/registro/seed operativos (KPI-03)

## acceptance_criteria
<!-- WFF-SECTION:acceptance_criteria:complete -->

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | Login de cuenta Active con credenciales válidas emite sesión JWT en cookies HTTP-only y permite acceso (FR-01-AC-01, US-01-01-AC-01) | e2e auth.e2e-spec.ts con supertest: 200 + cookies HttpOnly | phase_1 |
| FAC-02 | Credenciales inválidas → acceso denegado 401 (FR-01-AC-03, US-01-01-AC-02) | e2e: 401 'Credenciales inválidas' | phase_1 |
| FAC-03 | Cuenta Inactive con credenciales válidas → denegada con mensaje claro 'La cuenta se encuentra inactiva' (FR-01-AC-02, US-01-01-AC-03) | unit + e2e | phase_1 |
| FAC-04 | BD no responde en login → error controlado sin exponer detalles internos (US-01-01-AC-04) | unit (mock de fallo) | phase_1 |
| FAC-05 | Refresh rota el refresh_token y revalida estado Active; cuenta desactivada tras emisión → 401 (SEC-RSK-03) | e2e | phase_1 |
| FAC-06 | Logout borra ambas cookies | e2e | phase_1 |
| FAC-07 | Ruta sin @Roles deniega; rutas públicas solo con @Public (SEC-04, REQ-SEC-03) | unit roles.guard.spec.ts | phase_1 |
| FAC-08 | Registro válido crea cuenta rol Reader + estado Active (FR-03-AC-01, US-01-02-AC-01) | unit users.service.spec.ts | phase_2 |
| FAC-09 | Contraseña sin política LIT-04/05 rechazada en backend (FR-02-AC-01, US-01-02-AC-02) | unit (DTO + servicio) | phase_2 |
| FAC-10 | Email ya existente → rechazo sin exponer datos de la cuenta existente (US-01-02-AC-03) | unit | phase_2 |
| FAC-11 | BD no responde en registro → error controlado sin registros parciales (US-01-02-AC-04) | unit (mock de fallo) | phase_2 |
| FAC-12 | Primera inicialización crea admin admin@correo.com / Pass1234! con rol Admin (FR-04-AC-01, US-01-03-AC-01) | seed/test/idempotency.spec.ts | phase_3 |
| FAC-13 | Re-ejecución del seed no duplica el admin (FR-04-AC-02, US-01-03-AC-02) | seed/test/idempotency.spec.ts | phase_3 |
| FAC-14 | Credenciales semilla no expuestas en logs (RSK-03, CV-16, US-01-03-AC-03) | seed/test/idempotency.spec.ts (captura de stdout) | phase_3 |
| FAC-15 | BD no disponible en seed → fallo claro y re-ejecución posterior completa sin estado corrupto (US-01-03-AC-04) | seed/test/idempotency.spec.ts | phase_3 |
| FAC-16 | Autenticación simulada retirada por completo: grep x-simulated-roles = 0 en backend/ y verification.controller.ts eliminado (SLICE-AC-02) | grep + test de existencia de archivo | phase_1 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | 100% rutas protegidas; DTOs estrictos; fail-closed | 100% rutas con guard global; ValidationPipe estricto activo | suite de guards + ValidationPipe en tests |
| NFR-02 | JWT stateless evita lookup de sesión por request | claims sub+role+status (CV-15) | revisión de estrategia + tests unitarios |

### go_no_go_gate
- preconditions:
  - KPI-03 arranque reproducible con 1 comando (docker compose up --build)
  - Retirada completa de x-simulated-roles y verification.controller.ts (SLICE-AC-02)
  - JWT_SECRET ≥ 32 chars (CV-04)
- success_criteria:
  - login emite cookies HTTP-only (FR-01-AC-01)
  - cuenta Inactive denegada con mensaje claro (FR-01-AC-02)
  - registro crea Reader/Active (FR-03-AC-01)
  - política de contraseñas rechaza en backend (FR-02-AC-01)
  - seed idempotente sin duplicar admin (FR-04-AC-02)
  - credenciales no en logs (US-01-03-AC-03)
- gherkin:
  - given: el stack dockerizado con seed idempotente ejecutado (KPI-03)
    when: se ejecutan los flujos de login, registro y re-ejecución del seed
    then: los ACs de US-01-01-BE, US-01-02-BE y US-01-03-BE pasan y la autenticación simulada (CV-14b) ya no existe en el código

## validation_summary
<!-- WFF-SECTION:validation_summary:complete -->
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-02-auth-backend.md#spec_validation_results

## open_questions
<!-- WFF-SECTION:open_questions:complete -->

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| (none — ningún input pendiente de este plan es implementability-gating; los gaps upstream EG-01/EG-02/EG-03 se resolvieron con los valores deterministas de canonical_values CV-05/06, CV-12, CV-16) | | | | | | | | | |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_1 | missing_detail | US-01-01-BE | El PRD/ADR-007 no especifica TTL de access_token/refresh_token ni política de rotación; este plan fija access 15m (CV-05) y refresh 7d con rotación (CV-06) y los documenta | ADR-007 (EG-01, OQ-961cc845) |
| IG-02 | phase_1 | missing_detail | US-01-01-BE | El PRD no define el contrato exacto de logout/refresh; este plan fija POST /api/v1/auth/logout y POST /api/v1/auth/refresh conforme a ADR-006 y SVC-01 api_contract (CV-12) | svc-01-identity-access.md (EG-02, OQ-f0929ab0) |
| IG-03 | phase_3 | coverage_gap | US-01-03-BE | El job seed necesita argon2 como dependencia propia en seed/package.json; este plan lo añade con la misma versión fijada (CV-16) | ADR-007 (EG-03, OQ-8a327a15) |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | phase_1, phase_3 | Las versiones @nestjs/jwt 12.0.5, @nestjs/passport 12.0.2, passport-jwt 4.0.1 y argon2 0.45.2 (ADR-007) están disponibles en npm y son compatibles con NestJS 12.6.3 ESM | RES-ASM-01 | la instalación con versiones fijadas falla; habría que ajustar versiones con desviación documentada en IMPL-STATE | npm install + suite de tests en verde (phase_1 paso 3) | ADR-007 (OQ-9abd9ad1) |
| ASM-02 | phase_1 | El claim del JWT incluye rol y estado (sub, role, status) para que RolesGuard aplique la jerarquía LIT-01 sin lookup por request | RES-ASM-02 | el guard consultaría la BD por request (degrada NFR-02) o el rol quedaría desactualizado hasta expiración | revisión del diseño de claims en phase_1; refresh revalida estado Active | ADR-007 (OQ-3032e230) |
| ASM-03 | phase_1, phase_3 | La imagen Docker del backend/seed soporta la compilación nativa de argon2 (node-gyp) | ARCH-RSK-01 | el build del contenedor falla; KPI-03 no se verifica | verificar build del contenedor con compose-smoke (phase_3) | ADR-007 (OQ-3f603a2f) |

### summary
- total_phases: 3
- pending_inputs: 0
- implementation_gaps: 3
- assumptions: 3
- status: PROCEED
