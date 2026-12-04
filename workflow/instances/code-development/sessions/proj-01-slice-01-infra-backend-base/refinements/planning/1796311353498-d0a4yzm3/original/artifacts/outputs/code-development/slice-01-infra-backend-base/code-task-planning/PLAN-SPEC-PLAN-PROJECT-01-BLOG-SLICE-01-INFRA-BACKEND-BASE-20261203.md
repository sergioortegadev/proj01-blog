# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: PLAN-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-03
language: es
tdad_mode: true
research_session: RESEARCH-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203
research_source: artifacts/outputs/code-development/slice-01-infra-backend-base/research-output
research_fingerprint: sha256:e1c3127eea22a472ba18fb18b4ed07ab517749485bbd62162bb3df176c13dc75
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 100
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| context-pack/validation-tools.md | registro de herramientas de validación (comandos Jest/ESLint/tsc, smoke compose, working dirs backend/ y frontend/) | all |
| artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md | ADRs citados (ADR-001/005/006/007/008/010) — decisiones de stack, datos, API, auth, seguridad, despliegue | all |
| artifacts/outputs/software-architecture/target-architecture/specs/ARCH-SPECS-MANIFEST-proj-01-20261202.md | manifiesto de specs de arquitectura (unit-03 security, unit-05 infrastructure) | phase_1, phase_2, phase_3 |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route | phase_2, phase_3 | única ruta API (ADR-006); no inventar otras |
| CV-02 | role_hierarchy | Reader<Author<Editor<Admin | enum | phase_3 | LIT-01; jerarquía inclusiva: rol superior hereda permisos de inferiores |
| CV-03 | compose_services | mongodb, seed, backend, frontend | enum | phase_1, phase_2, phase_3 | 4 servicios ADR-010; nombres exactos de servicio |
| CV-04 | startup_command | docker-compose up --build | command | phase_1, phase_2, phase_3 | LIT-18 literal |
| CV-05 | images_volume_path | /images | route | phase_1 | volumen persistente; ruta física LIT-10 /images/YYYY/MM/DD/<uuid>.<ext> (US-07-01-BE) |
| CV-06 | mongo_volume_name | mongo-data | config | phase_1 | volumen persistente MongoDB (DEP-01, RSK-04) |
| CV-07 | jwt_secret_min_length | 32 | validation_range | phase_1 | JWT secret ≥ 32 chars aleatorio (UNIT-05 SPEC-05-03); .env.example sin secretos reales |
| CV-08 | dto_validation_options | whitelist: true, forbidNonWhitelisted: true, transform: true | config | phase_3 | ValidationPipe global class-validator 0.15.1 (ADR-008) |
| CV-08b | dto_error_status | 400 | error_code | phase_3 | rechazo de DTO inválido con errores tipados en español (ADR-006) |
| CV-09 | error_format | RFC 7807-style en español | contract | phase_2, phase_3 | errores tipificados 400/401/403/404/413, sin detalles internos (ADR-006) |
| CV-09b | error_status_set | 400, 401, 403, 404, 413 | enum | phase_3 | estados de error tipificados ADR-006 |
| CV-10 | node_version | 22.23.5 LTS (Jod) | runtime_constant | phase_1, phase_2 | runtime backend/seed/frontend (ADR-001) |
| CV-10b | nestjs_version | 12.6.3 | runtime_constant | phase_2, phase_3 | @nestjs/core, @nestjs/common, @nestjs/platform-express (ADR-001) |
| CV-10c | nextjs_version | 16.4.6 (App Router) | runtime_constant | phase_1 | esqueleto frontend (ADR-001) |
| CV-10d | mongoose_version | 9.x | runtime_constant | phase_1, phase_2 | ODM MongoDB (ADR-005) |
| CV-10e | class_validator_version | 0.15.1 | runtime_constant | phase_3 | class-validator + class-transformer (ADR-008) |
| CV-10f | helmet_version | 8.3.0 | runtime_constant | phase_3 | cabeceras de seguridad (ADR-008) |
| CV-10g | pino_version | 10.x | runtime_constant | phase_2 | pino + nestjs-pino logging estructurado (svc-07) |
| CV-11 | lit19_modules | Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage | enum | phase_2, phase_3 | 7 módulos NestJS desacoplados (LIT-19) |
| CV-12 | compose_up_verify_command | docker compose up -d --build && docker compose ps --format json | command | phase_1 | smoke compose (validation-tools.md; timeout 120s) |
| CV-12b | compose_down_command | docker compose down -v | command | phase_1 | teardown (validation-tools.md) |
| CV-13 | typecheck_command | npx tsc --noEmit | command | phase_1, phase_2, phase_3 | obligatorio en backend/ y frontend/ (validation-tools.md) |
| CV-13b | jest_command | npx jest --ci --passWithNoTests | command | phase_1, phase_2, phase_3 | obligatorio (validation-tools.md) |
| CV-13c | lint_command | npx eslint . | command | phase_1, phase_2, phase_3 | opcional (required=false) (validation-tools.md) |
| CV-14 | simulated_auth_mechanism | cabecera de prueba x-simulated-roles | config | phase_3 | autenticación simulada temporal para Guards (SLICE-AC-02, ASM-02, OQ-e268060f); se retira en US-01-01-BE |
| CV-14b | simulated_auth_header | x-simulated-roles | config | phase_3 | nombre exacto de la cabecera de prueba; valores: lista de roles separados por coma |
| CV-14c | simulated_auth_roles | Reader, Author, Editor, Admin | enum | phase_3 | valores válidos de la cabecera de prueba (LIT-01) |
| CV-15 | seed_idempotency_rule | re-ejecutar el arranque no duplica datos y ningún servicio falla | predicate | phase_1 | BR-02 / FR-04-AC-02 (US-08-01-AC-02) |
| CV-16 | seed_log_rule | credenciales del admin semilla nunca en logs | constraint | phase_1 | RSK-03 / US-08-01-AC-04 |
| CV-17 | backend_dir | backend/ | path | phase_1, phase_2, phase_3 | directorio de entrega independiente en la raíz del proyecto (PI-01 fallback; validation-tools.md) |
| CV-17b | frontend_dir | frontend/ | path | phase_1 | directorio de entrega independiente en la raíz del proyecto (PI-01 fallback) |
| CV-17c | seed_dir | seed/ | path | phase_1 | job seed idempotente mínimo; el seed real del admin es US-01-03-BE |
| CV-18 | compose_file_location | raíz del proyecto | path | phase_1 | docker-compose.yml y .env.example en la raíz (excepción documentada ADR-010/UNIT-05) |
| CV-18b | env_file | .env.example | path | phase_1 | plantilla sin secretos reales en la raíz del proyecto |
| CV-19 | db_down_error_rule | error controlado sin exponer detalles internos | constraint | phase_2, phase_3 | US-08-02-AC-02, US-08-03-AC-04; ADR-006 |
| CV-19b | modules_no_cycles | sin dependencias circulares entre los 7 módulos | constraint | phase_2, phase_3 | FR-24-AC-01; BOUNDARIES-SPEC circular scan CLEAR |
| CV-20 | healthcheck_timeout | 120s | runtime_constant | phase_1 | timeout de verificación compose (validation-tools.md) |

## plan_status_semantics
| status | execution_meaning |
|--------|-------------------|
| PROCEED | Implement all planned phases normally. |
| CONDITIONAL | Implement using populated fallback_behavior for every non-blocking pending input. |
| BLOCKED | Do not implement; at least one implementability-gating input has no deterministic fallback. |
| VERIFY_ONLY | Do not implement; verify every file row's `pre_applied` evidence and run the cheapest relevant validation. |
| PARTIAL_APPLIED | Verify file rows with populated `pre_applied` evidence, skip those changes, and implement only rows where `pre_applied` is `none`. |

## security_decisions
| id | concern | decision | fallback_when_config_absent | evidence_ref |
|----|---------|----------|-----------------------------|--------------|
| SEC-01 | auth failure mode | fail-closed: petición sin credenciales válidas a ruta protegida → 401/403 por RolesGuard; sin credenciales simuladas válidas no hay acceso | deny | ADR-008; US-08-03-AC-02 |
| SEC-02 | secret storage & lifecycle | sin secretos en el repositorio: .env.example sin valores reales; JWT secret ≥ 32 chars aleatorio (CV-07); credenciales semilla solo en entorno, nunca en logs (CV-16) | n/a | UNIT-05 SPEC-05-03; RSK-03 |
| SEC-03 | session/cookie flags | fuera de alcance en este slice (JWT real es US-01-01-BE, ADR-007); la autenticación simulada usa cabecera de prueba, no cookies | n/a | ADR-007; SLICE-AC-02 |
| SEC-04 | privileged endpoint protection | RolesGuard global + @Roles en 100% de rutas protegidas (NFR-05); denegación antes de la lógica de negocio (BR-01); endpoints de verificación temporales marcados para retirar en US-01-01-BE | deny | ADR-008; NFR-05; SLICE-AC-02 |
| SEC-05 | audit/security log durability | logging estructurado pino 10.x a stdout (Docker logs); sin credenciales ni secretos en logs (RSK-03) | n/a | svc-07; ADR-009 |
| SEC-06 | error responses | filtro global RFC 7807-style en español sin detalles internos (stack, queries) | n/a | ADR-006; US-08-02-AC-02 |

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 3 (FR-22, FR-23, FR-24)
- story_count: 3
- phase_count: 3
- complexity: MEDIUM
- risk_level: LOW
- evidence_refs: [RESEARCH-SPEC-RESEARCH-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203.md#implementation_sequencing, #acceptance_criteria, #file_specifications, #test_strategy]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-01, ASM-02, ASM-03, ASM-04, ASM-05, ASM-06]
- plan_status_impact: CONDITIONAL — los 2 pending inputs (PI-01, PI-02) tienen fallback_behavior determinista y no bloquean la implementación; los 3 stories son M complexity con decisiones upstream ya tomadas (ASSEMBLY)

## current_state
- build_context: GREENFIELD
- summary: repositorio sin código de entrega; backend/ y frontend/ vacíos; primer slice sin dependencias previas (custom_message)

## desired_end_state
- summary: stack dockerizado arrancable con 1 comando (LIT-18), backend NestJS 12.6.3 modular con 7 módulos LIT-19 sin ciclos, capa transversal de seguridad (RolesGuard + ValidationPipe + helmet + filtro RFC 7807) verificada con autenticación simulada

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | Infraestructura dockerizada + esqueletos arrancables | US-08-01-INFRA | 14 | MEDIUM |
| phase_2 | Esqueleto backend NestJS modular | US-08-02-BE | 17 | MEDIUM |
| phase_3 | Seguridad transversal (Guards + DTO + helmet + errores) | US-08-03-BE | 9 | MEDIUM |

## phases

### phase_1: Infraestructura dockerizada + esqueletos arrancables
- goal: stack dockerizado arrancable con 1 comando (LIT-18): 4 servicios compose, volúmenes persistentes, esqueletos seed y frontend mínimos
- story_ids: [US-08-01-INFRA]
- prerequisites: [ninguna — primer slice, greenfield]
- canonical_values_used: [CV-03, CV-04, CV-05, CV-06, CV-07, CV-10, CV-10c, CV-10d, CV-12, CV-12b, CV-13, CV-13b, CV-15, CV-16, CV-17, CV-17b, CV-17c, CV-18, CV-18b, CV-20]
- evidence_refs: [RESEARCH-SPEC#implementation_sequencing order 1, #file_specifications core_files, #acceptance_criteria US-08-01-INFRA, ADR-010, UNIT-05 SPEC-05-01/02/03]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| docker-compose.yml | orquestación de los 4 servicios CV-03 (mongodb, seed, backend, frontend) con volúmenes mongo-data (CV-06) y /images (CV-05), healthchecks y depends_on | ADR-010; UNIT-05 SPEC-05-01 |
| .env.example | plantilla de variables: MONGODB_URI, JWT_SECRET (≥ 32 chars, CV-07), LOG_LEVEL; sin secretos reales | UNIT-05 SPEC-05-03 |
| backend/Dockerfile | imagen del API NestJS sobre Node.js 22 LTS (CV-10); multi-stage, build determinista | UNIT-05 SPEC-05-02 |
| seed/Dockerfile | imagen del job seed idempotente mínimo | ADR-010; custom_message |
| frontend/Dockerfile | imagen del esqueleto Next.js 16.4.6 App Router (CV-10c) | ADR-001; custom_message |
| seed/package.json | manifiesto del job seed (mongoose 9.x, CV-10d) | ADR-005 |
| seed/src/index.ts | script idempotente mínimo: conecta al store vía MONGODB_URI y termina limpio (CV-15); sin credenciales en logs (CV-16) | custom_message; ADR-010 |
| seed/test/idempotency.spec.ts | test de idempotencia: re-ejecución no duplica datos | US-08-01-AC-02 |
| frontend/package.json | manifiesto esqueleto Next.js 16.4.6 + Tailwind 4.x | ADR-001 |
| frontend/tsconfig.json | TypeScript estricto frontend | ADR-001 |
| frontend/src/app/layout.tsx | layout raíz App Router mínimo | custom_message (SLICE-AC-01) |
| frontend/src/app/page.tsx | página mínima arrancable | custom_message (SLICE-AC-01) |
| scripts/compose-smoke.sh | smoke test: docker compose up -d --build + docker compose ps --format json, timeout 120s (CV-20) | validation-tools.md; ADR-010 |
| .gitignore (raíz) | excluye node_modules, dist, .env, volúmenes locales | convención de entrega |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| (ninguno — greenfield; todos los archivos son CREATE) | — | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| seed/src/index.ts (main) | MONGODB_URI (env) | proceso termina con exit 0 tras conectar; re-ejecución no duplica datos (CV-15) | fallo de conexión → exit 1 con mensaje claro, sin credenciales en logs (CV-16) |
| docker-compose.yml (servicios) | .env (MONGODB_URI, JWT_SECRET, LOG_LEVEL) | 4 servicios: mongodb, seed, backend, frontend con healthchecks | depends_on con condition service_healthy para seed/backend/frontend |
| frontend/src/app/page.tsx | — | página SSR mínima que responde en el puerto expuesto por compose | — |

#### implementation_steps
1. [RED] Crear seed/test/idempotency.spec.ts: test que ejecuta el script seed dos veces y verifica que la segunda ejecución no duplica datos y termina con exit 0 (CV-15). Expected: FAIL (el script no existe aún).
2. [GREEN] Crear seed/package.json (mongoose 9.x) y seed/src/index.ts: script mínimo que conecta a MONGODB_URI, verifica conectividad y termina con exit 0; sin escritura de datos en este slice (ASM-04); nunca imprime credenciales (CV-16).
3. [REFACTOR] Extraer la lógica de conexión a una función `connectAndExit()` reutilizable por el seed real de US-01-03-BE.
4. Crear backend/Dockerfile multi-stage sobre node:22 (CV-10): stage build (npm ci + build) y stage runtime (solo dist + node_modules de producción).
5. Crear frontend/package.json (next 16.4.6, react, react-dom, tailwindcss 4.x) y esqueleto App Router mínimo: frontend/src/app/layout.tsx + page.tsx (ASM-03).
6. Crear frontend/Dockerfile sobre node:22 con build Next.js.
7. Crear seed/Dockerfile sobre node:22.
8. Crear .env.example en la raíz (CV-18b): MONGODB_URI=mongodb://mongodb:27017/blog (valor estándar no secreto), JWT_SECRET= (vacío, con comentario ≥ 32 chars aleatorio, CV-07), LOG_LEVEL=info.
9. Crear docker-compose.yml en la raíz (CV-18): servicios CV-03 con volúmenes mongo-data (CV-06) y /images (CV-05), healthchecks (mongosh ping para mongodb; curl al health endpoint para backend; wget para frontend), depends_on con service_healthy.
10. [RED] Crear scripts/compose-smoke.sh: docker compose up -d --build + docker compose ps --format json, verificar 4 servicios running, timeout 120s (CV-20). Ejecutarlo: expected FAIL hasta que compose esté completo.
11. [GREEN] Completar docker-compose.yml hasta que el smoke test pase: los 4 servicios running (US-08-01-AC-01, KPI-03).
12. [VERIFY] Re-ejecutar el arranque completo: seed no duplica datos, ningún servicio falla (US-08-01-AC-02, CV-15). Revisar logs del seed: sin credenciales (US-08-01-AC-04, CV-16).
13. Ejecutar npx tsc --noEmit en frontend/ (CV-13) y npx jest --ci --passWithNoTests en seed/ (CV-13b).

#### constraints
- docker-compose.yml y .env.example viven en la raíz del proyecto (CV-18); backend/, frontend/ y seed/ son directorios independientes con package.json/tsconfig propios (CV-17/17b/17c) — PI-01 fallback.
- LIT-18 literal: docker-compose up --build (CV-04).
- Volumen /images se crea aunque la subida de imágenes sea US-07-01-BE (ASM-06; LIT-10: /images/YYYY/MM/DD/<uuid>.<ext>).
- Sin secretos reales en .env.example (CV-07); credenciales semilla nunca en logs (CV-16).
- El seed de este slice es esqueleto mínimo idempotente; la creación del admin es US-01-03-BE (SLICE-AC-01, ASM-04).
- El frontend es esqueleto Next.js 16.4.6 App Router mínimo arrancable; funcionalidad en slices posteriores (SLICE-AC-01, ASM-03).

#### edge_cases
- BD no disponible al arrancar: backend reporta fallo claro y controlado sin estado corrupto (US-08-01-AC-03); seed termina con exit 1 y mensaje claro.
- Re-ejecución del arranque con stack ya inicializado: idempotencia (CV-15), ningún servicio falla por datos preexistentes.
- Primera build: doble build (NestJS + Next.js) puede exceder el timeout del smoke; reintentar tras completar builds (PRISK-03).

#### success_criteria
- automated:
  - scripts/compose-smoke.sh pasa: 4 servicios running en entorno limpio (US-08-01-AC-01, KPI-03)
  - seed/test/idempotency.spec.ts pasa (US-08-01-AC-02)
  - npx tsc --noEmit pasa en frontend/ (CV-13)
- manual:
  - revisión de logs del seed: sin credenciales del admin semilla (US-08-01-AC-04)
- performance:
  - smoke compose completa en ≤ 120s tras builds en caché (CV-20)

#### rollback
1. docker compose down -v (CV-12b) — elimina contenedores y volúmenes creados por up.

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| seed/test/idempotency.spec.ts | re-ejecución del seed no duplica datos y termina limpio | unit | [derived] |
| scripts/compose-smoke.sh | 4 servicios running en entorno limpio (KPI-03) | e2e | [derived] |
| (revisión de logs del seed) | credenciales del admin semilla ausentes en logs | manual | [derived] |

#### out_of_scope
- Seed real del administrador (US-01-03-BE).
- Subida de imágenes / StorageService + validación MIME (US-07-01-BE); aquí solo el volumen /images.
- Funcionalidad del frontend (slices posteriores).

### phase_2: Esqueleto backend NestJS modular
- goal: esqueleto NestJS 12.6.3 en backend/ con los 7 módulos LIT-19 desacoplados, API /api/v1 arrancable y conexión Mongoose
- story_ids: [US-08-02-BE]
- prerequisites: [phase_1 — backend/Dockerfile, docker-compose.yml y .env.example existen]
- canonical_values_used: [CV-01, CV-03, CV-06, CV-08, CV-09, CV-10, CV-10b, CV-10d, CV-10e, CV-10f, CV-10g, CV-11, CV-13, CV-13b, CV-13c, CV-17, CV-19, CV-19b]
- evidence_refs: [RESEARCH-SPEC#implementation_sequencing order 2, #file_specifications core_files/supporting_files, #acceptance_criteria US-08-02-BE, ADR-001/002/003/005/006, LIT-19]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/package.json | manifiesto: @nestjs/core+common+platform-express 12.6.3 (CV-10b), mongoose 9.x, @nestjs/config 12.x, class-validator+class-transformer 0.15.1 (CV-10e), helmet 8.3.0 (CV-10f), pino+nestjs-pino 10.x (CV-10g), reflect-metadata, rxjs, typescript 5.x, jest, supertest, eslint | ADR-001/005/008; validation-tools.md |
| backend/tsconfig.json | TypeScript estricto | ADR-001 |
| backend/tsconfig.build.json | configuración de build NestJS determinista | UNIT-05 SPEC-05-02 |
| backend/.eslintrc (o eslint.config.js) | lint | validation-tools.md |
| backend/jest.config.js | configuración Jest (unit + e2e con supertest) | validation-tools.md |
| backend/src/main.ts | bootstrap NestJS: prefijo global /api/v1 (CV-01), ValidationPipe global (CV-08), helmet (CV-10f), filtro de errores global | ADR-006/008 |
| backend/src/app.module.ts | módulo raíz que importa los 7 módulos LIT-19 (CV-11) | LIT-19; FR-24-AC-01 |
| backend/src/mongoose.config.ts | conexión Mongoose vía MONGODB_URI (env) | ADR-005; DEP-01 |
| backend/src/auth/auth.module.ts | módulo Auth esqueleto desacoplado | LIT-19 |
| backend/src/users/users.module.ts | módulo Users esqueleto | LIT-19 |
| backend/src/articles/articles.module.ts | módulo Articles esqueleto | LIT-19 |
| backend/src/taxonomies/taxonomies.module.ts | módulo Taxonomies esqueleto | LIT-19 |
| backend/src/comments/comments.module.ts | módulo Comments esqueleto | LIT-19 |
| backend/src/notifications/notifications.module.ts | módulo Notifications esqueleto | LIT-19 |
| backend/src/storage/storage.module.ts | módulo Storage esqueleto | LIT-19 |
| backend/test/modules-structure.spec.ts | verificación de los 7 módulos y ausencia de dependencias circulares | US-08-02-AC-01 |
| backend/test/db-down.e2e-spec.ts | error controlado con BD caída, sin detalles internos | US-08-02-AC-02 |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| (ninguno — todos los archivos son CREATE) | — | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| backend/src/main.ts (bootstrap) | MONGODB_URI, LOG_LEVEL (env) | API NestJS escuchando bajo /api/v1 (CV-01) | BD no disponible → fallo claro y controlado sin estado corrupto (US-08-01-AC-03) |
| AppModule | importa AuthModule, UsersModule, ArticlesModule, TaxonomiesModule, CommentsModule, NotificationsModule, StorageModule | aplicación NestJS modular sin ciclos (CV-19b) | — |
| cada módulo LIT-19 (esqueleto) | — | módulo NestJS vacío registrable, sin lógica de negocio (ASM-01) | — |
| MongooseModule (config) | MONGODB_URI | conexión al store compartido | error de conexión controlado, sin exponer detalles internos (CV-19) |

#### implementation_steps
1. [RED] Crear backend/test/modules-structure.spec.ts: verifica que existen los 7 módulos LIT-19 (CV-11) y que no hay dependencias circulares entre ellos (CV-19b). Expected: FAIL (no existen aún).
2. [GREEN] Crear backend/package.json con dependencias exactas (CV-10b, mongoose 9.x, @nestjs/config 12.x, class-validator 0.15.1, helmet 8.3.0, pino+nestjs-pino 10.x) y scripts compatibles con npx (validation-tools.md). Ejecutar npm install.
3. [GREEN] Crear backend/tsconfig.json (estricto) y backend/tsconfig.build.json.
4. [GREEN] Crear los 7 módulos esqueleto LIT-19 (CV-11): backend/src/auth/auth.module.ts, users/, articles/, taxonomies/, comments/, notifications/, storage/ — cada uno con su @Module() vacío, sin lógica de negocio (ASM-01).
5. [GREEN] Crear backend/src/app.module.ts que importa los 7 módulos; sin dependencias circulares (CV-19b).
6. [GREEN] Crear backend/src/mongoose.config.ts: MongooseModule.forRootAsync leyendo MONGODB_URI de @nestjs/config.
7. [GREEN] Crear backend/src/main.ts: prefijo global /api/v1 (CV-01), ValidationPipe global (CV-08), helmet (CV-10f), filtro de excepciones global registrado.
8. [REFACTOR] Verificar que cada módulo es registrable de forma independiente (sin imports cruzados entre módulos de negocio).
9. [VERIFY] Ejecutar backend/test/modules-structure.spec.ts: expected PASS (7 módulos, sin ciclos — US-08-02-AC-01).
10. Ejecutar npx tsc --noEmit (CV-13) y npx eslint . (CV-13c) en backend/.
11. [RED] Crear backend/test/db-down.e2e-spec.ts: petición a /api/v1 con MongoDB no disponible → error controlado sin exponer detalles internos (stack, queries) (CV-19). Expected: FAIL.
12. [GREEN] Implementar el manejo de error de BD en el filtro/módulo hasta que db-down.e2e-spec pase (US-08-02-AC-02).
13. Ejecutar npx jest --ci --passWithNoTests en backend/ (CV-13b): todos los tests en verde.

#### constraints
- Un módulo NestJS por bounded context; sin dependencias circulares entre los 7 módulos (CV-19b; ADR-002/003; LIT-19).
- Prefijo global único /api/v1 (CV-01; ADR-006).
- TypeScript estricto; npx tsc --noEmit obligatorio (CV-13).
- Sin dependencias diferidas en este slice: @nestjs/jwt, @nestjs/passport, passport-jwt, argon2, sanitize-html, multer NO se instalan (deferred_dependencies del research).
- Los módulos son esqueletos sin lógica de negocio (ASM-01); controladores/DTOs mínimos por módulo.
- backend/ es un proyecto independiente con package.json/tsconfig propios (CV-17) — PI-01 fallback.

#### edge_cases
- BD no responde durante petición: error controlado sin exponer detalles internos; módulos no afectados siguen sirviendo (US-08-02-AC-02, CV-19).
- Petición sin credenciales a endpoint protegido del esqueleto: denegada por la capa de Guards (US-08-02-AC-03) — la protección completa llega en phase_3.

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/test/modules-structure.spec.ts | 7 módulos LIT-19 existen; sin dependencias circulares | unit | [derived] |
| backend/test/db-down.e2e-spec.ts | petición con BD caída → error controlado sin detalles internos | e2e | [derived] |

#### success_criteria
- automated:
  - backend/test/modules-structure.spec.ts pasa: 7 módulos, sin ciclos (US-08-02-AC-01)
  - backend/test/db-down.e2e-spec.ts pasa: error controlado sin detalles internos (US-08-02-AC-02)
  - npx tsc --noEmit y npx jest --ci --passWithNoTests pasan en backend/ (CV-13, CV-13b)
- manual:
  - inspección de app.module.ts: los 7 módulos LIT-19 importados, sin imports cruzados de negocio

#### out_of_scope
- Lógica de negocio en los módulos (slices posteriores).
- Guards/DTO/helmet (phase_3) — main.ts se crea aquí con la configuración global, el endurecimiento completo llega en phase_3.
- JWT real, argon2, sanitize-html, multer (US-01-01-BE, US-01-03-BE, US-03-02-BE, US-07-01-BE).

### phase_3: Seguridad transversal con autenticación simulada
- goal: RolesGuard global + @Roles (jerarquía LIT-01), ValidationPipe global estricto, helmet y filtro de errores RFC 7807 en español, verificados con autenticación simulada temporal
- story_ids: [US-08-03-BE]
- prerequisites: [phase_2 — esqueleto NestJS con 7 módulos LIT-19 y /api/v1 arrancable]
- canonical_values_used: [CV-01, CV-02, CV-08, CV-08b, CV-09, CV-09b, CV-10e, CV-10f, CV-11, CV-13, CV-13b, CV-13c, CV-14, CV-14b, CV-14c, CV-17, CV-19]
- evidence_refs: [RESEARCH-SPEC#implementation_sequencing order 3, #file_specifications core_files, #acceptance_criteria US-08-03-BE + slice_level_acs, ADR-006/008, LIT-01, NFR-05]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/common/guards/roles.guard.ts | RolesGuard global con jerarquía Reader<Author<Editor<Admin (CV-02); denegación antes de la lógica de negocio (BR-01) | ADR-008; NFR-05 |
| backend/src/common/decorators/roles.decorator.ts | decorador @Roles por ruta | ADR-008 |
| backend/src/common/filters/http-exception.filter.ts | filtro de excepciones global: errores RFC 7807-style en español (CV-09), sin detalles internos | ADR-006; US-08-02-AC-02 |
| backend/src/auth/verification.controller.ts | endpoint temporal de verificación de Guards con autenticación simulada (cabecera x-simulated-roles, CV-14b); marcado para retirar en US-01-01-BE | SLICE-AC-02; custom_message |
| backend/test/roles.guard.spec.ts | tests unitarios del RolesGuard: jerarquía LIT-01, allow/deny, con auth simulada | US-08-03-AC-01/02 |
| backend/test/dto-validation.e2e-spec.ts | validación DTO estricta: 400 con errores tipados en español | US-08-03-AC-03 |
| backend/test/guards.e2e-spec.ts | e2e de Guards con autenticación simulada (401/403 sin credenciales, acceso con rol) | US-08-02-AC-03, US-08-03-AC-01/02 |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/main.ts | registrar RolesGuard como guard global (APP_GUARD), confirmar ValidationPipe global con CV-08, helmet 8.3.0 (CV-10f) y filtro de errores global | ADR-008 |
| backend/src/auth/auth.module.ts | registrar VerificationController temporal (se retira en US-01-01-BE) | SLICE-AC-02 |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| RolesGuard (canActivate) | ExecutionContext; roles requeridos vía metadata @Roles | acceso concedido si el rol del usuario satisface la jerarquía CV-02; si no, 403 | sin credenciales válidas → 401; rol insuficiente → 403 (CV-09b) |
| @Roles(...roles) | roles de CV-14c | metadata de roles requeridos en la ruta | — |
| ValidationPipe global | payload HTTP | DTO validado (whitelist, forbidNonWhitelisted, transform — CV-08) | rechazo 400 con errores tipados en español (CV-08b, CV-09) |
| HttpExceptionFilter | excepción lanzada | respuesta RFC 7807-style en español (CV-09), estados CV-09b, sin stack/queries | — |
| GET /api/v1/auth/verify (temporal) | cabecera x-simulated-roles (CV-14b) con roles de CV-14c | 200 con rol efectivo si el Guard concede; 401/403 si deniega | sin cabecera → 401; rol insuficiente → 403 |

#### implementation_steps
1. [RED] Crear backend/test/roles.guard.spec.ts: tests unitarios del RolesGuard — jerarquía CV-02 (Reader<Author<Editor<Admin), allow para rol suficiente, deny para rol insuficiente y para ausencia de credenciales (US-08-03-AC-01/02). Expected: FAIL (el Guard no existe).
2. [GREEN] Crear backend/src/common/decorators/roles.decorator.ts: decorador @Roles que fija metadata de roles requeridos (SetMetadata).
3. [GREEN] Crear backend/src/common/guards/roles.guard.ts: RolesGuard global que lee la metadata @Roles y la cabecera x-simulated-roles (CV-14b); jerarquía CV-02 inclusiva (rol superior hereda permisos de inferiores); sin roles requeridos en la ruta → denegación por defecto (fail-closed, SEC-01/SEC-04).
4. [REFACTOR] Extraer la jerarquía de roles a una constante compartida en backend/src/common/ (fuente única de CV-02/CV-14c).
5. [VERIFY] backend/test/roles.guard.spec.ts: expected PASS (US-08-03-AC-01/02).
6. [RED] Crear backend/test/guards.e2e-spec.ts: peticiones al endpoint temporal GET /api/v1/auth/verify con/sin cabecera x-simulated-roles y con distintos roles de CV-14c → 200/401/403 según jerarquía (US-08-02-AC-03, US-08-03-AC-01/02). Expected: FAIL.
7. [GREEN] Crear backend/src/auth/verification.controller.ts (endpoint temporal GET /api/v1/auth/verify) y registrarlo en AuthModule; documentar en el código que es temporal y se retira en US-01-01-BE (SLICE-AC-02).
8. [VERIFY] backend/test/guards.e2e-spec.ts: expected PASS.
9. [RED] Crear backend/test/dto-validation.e2e-spec.ts: payload con campos ausentes, tipos incorrectos o fuera de rango a cualquier endpoint → 400 con errores tipados en español (CV-08b, CV-09). Expected: FAIL.
10. [GREEN] Configurar ValidationPipe global con CV-08 (whitelist, forbidNonWhitelisted, transform) hasta que dto-validation.e2e-spec pase (US-08-03-AC-03).
11. [RED/GREEN] Verificar helmet 8.3.0 (CV-10f) activo en main.ts: cabeceras de seguridad presentes en la respuesta (revisión en guards.e2e-spec o test dedicado).
12. [RED/GREEN] Extender backend/test/db-down.e2e-spec.ts: BD no responde durante petición a ruta protegida → error controlado sin detalles internos (US-08-03-AC-04, CV-19).
13. Ejecutar npx tsc --noEmit (CV-13), npx eslint . (CV-13c) y npx jest --ci --passWithNoTests (CV-13b) en backend/: todo en verde.

#### constraints
- RolesGuard global + @Roles: 100% de rutas protegidas (NFR-05); denegación antes de la lógica de negocio (BR-01 de US-08-03-BE).
- Jerarquía de roles LIT-01 literal: Reader<Author<Editor<Admin (CV-02); inclusiva.
- ValidationPipe global class-validator 0.15.1 con whitelist: true, forbidNonWhitelisted: true (CV-08); rechazo 400 con errores tipados en español (CV-08b, CV-09).
- helmet 8.3.0 en el API (CV-10f).
- Errores RFC 7807-style en español, sin detalles internos (CV-09, CV-19; ADR-006).
- Autenticación simulada: cabecera de prueba x-simulated-roles (CV-14b) con valores de CV-14c; mecanismo temporal, retirable en US-01-01-BE (SLICE-AC-02, ASM-02, OQ-e268060f). NO instalar @nestjs/jwt, @nestjs/passport, passport-jwt ni argon2 en este slice.
- Los endpoints de verificación temporales no dejan rutas sin proteger en el esqueleto final (security_assessment del research).
- Fail-closed: sin credenciales válidas → 401; rol insuficiente → 403 (SEC-01).

#### edge_cases
- Ruta sin metadata @Roles: denegación por defecto (fail-closed) — ninguna ruta del esqueleto queda abierta sin decisión explícita.
- Payload con campos ausentes, tipos incorrectos o fuera de rango: rechazo 400 con errores tipados en español (US-08-03-AC-03).
- BD no responde durante petición a ruta protegida: fallo con error controlado sin exponer detalles internos (US-08-03-AC-04, CV-19).
- Cabecera x-simulated-roles con rol desconocido: tratar como sin credenciales válidas → 401 (fail-closed).

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/test/roles.guard.spec.ts | jerarquía LIT-01 (CV-02): allow rol suficiente, deny rol insuficiente, deny sin credenciales | unit | [derived] |
| backend/test/guards.e2e-spec.ts | 401/403 sin credenciales; 200 con rol requerido; cabeceras helmet presentes | e2e | [derived] |
| backend/test/dto-validation.e2e-spec.ts | payload inválido → 400 con errores tipados en español | e2e | [derived] |
| backend/test/db-down.e2e-spec.ts (extensión) | BD caída en ruta protegida → error controlado sin detalles internos | e2e | [derived] |

#### success_criteria
- automated:
  - backend/test/roles.guard.spec.ts pasa: jerarquía LIT-01, allow/deny (US-08-03-AC-01/02)
  - backend/test/guards.e2e-spec.ts pasa: 401/403 sin credenciales, acceso con rol requerido (US-08-02-AC-03, US-08-03-AC-01/02)
  - backend/test/dto-validation.e2e-spec.ts pasa: 400 tipado en español (US-08-03-AC-03)
  - npx tsc --noEmit y npx jest --ci --passWithNoTests pasan en backend/ (CV-13, CV-13b)
- manual:
  - revisión de logs: sin credenciales ni secretos (RSK-03, CV-16)

#### rollback
1. Revertir los cambios en backend/src/main.ts (registrar RolesGuard/helmet) — el esqueleto de phase_2 sigue arrancable sin la capa transversal.

#### out_of_scope
- JWT real, cookies HTTP-only, argon2 (US-01-01-BE) — la autenticación simulada se retira entonces.
- Sanitización XSS con sanitize-html (US-03-02-BE).
- Validación MIME / límite 2 MB (US-07-01-BE).

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | backend/ esqueleto arrancable + docker-compose.yml + .env.example existen | blocking |
| phase_2 | phase_3 | esqueleto NestJS con 7 módulos LIT-19 y /api/v1 arrancable | blocking |

### sequence_constraints
1. Orden vinculante del custom_message: US-08-01-INFRA -> US-08-02-BE -> US-08-03-BE; no investigar, planificar ni implementar ninguna otra US.
2. Sin dependencias previas: primer slice, greenfield (custom_message).
3. backend/ y frontend/ se crean en la raíz del proyecto (fallback PI-01, convención DTR/validation-tools.md); ./source queda vacío en greenfield.
4. Un solo desarrollador (OQ-1cec3fae) — fases secuenciales, sin paralelización.

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| TypeScript estricto + typecheck obligatorio | phase_1, phase_2, phase_3 | npx tsc --noEmit en backend/ y frontend/ (CV-13) |
| Sin secretos en el repositorio | phase_1, phase_2, phase_3 | .env.example sin valores reales; JWT secret ≥ 32 chars (CV-07); credenciales nunca en logs (CV-16) |
| Logging estructurado pino | phase_2, phase_3 | pino 10.x + nestjs-pino a stdout (Docker logs) |
| Idempotencia del seed | phase_1 | script mínimo idempotente (CV-15); el seed real del admin es US-01-03-BE |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-02 | Contenido malicioso (XSS) vía editor enriquecido | M | H | En este slice: validación DTO estricta + Guards (capas 2-3 ADR-008); sanitización completa en US-03-02-BE | phase_3 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | M | M | seed idempotente; credenciales solo en entorno, nunca en logs (US-08-01-AC-04) | phase_1 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | L | M | volúmenes Docker persistentes mongo-data y /images (ADR-010) | phase_1 |
| RSK-NEW-01 | Next.js 16.x es línea current (no LTS); breaking changes entre majors | medium | low | fijar versión exacta 16.4.6 en package.json | phase_1 |
| RSK-NEW-03 | Doble build (NestJS + Next.js) alarga el arranque del stack | low | low | docker-compose paraleliza builds; aceptado por ADR-001 | phase_1 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | Los tests de Guards con autenticación simulada se reescriben en US-01-01-BE si el mecanismo difiere (OQ-e268060f) | M | M | mecanismo temporal documentado (CV-14), endpoints marcados para retirar |
| PRISK-02 | Next.js 16.x current: breaking changes pueden romper el esqueleto frontend | medium | low | versión exacta fijada; esqueleto mínimo sin features |
| PRISK-03 | Doble build alarga el smoke compose; timeout 120s puede quedarse corto en primera build | medium | low | compose paraleliza builds; reintentar smoke tras completar builds |

## deployment

### migrations
| migration | phase | type | rollback |
|-----------|-------|------|----------|
| none: no schema migration tool in scope — Mongoose schemas create collections on first use; seed job idempotente (FR-04) | phase_1 | config | docker compose down -v (CV-12b) |

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| MONGODB_URI | URI de conexión MongoDB (mongodb:// estándar) | phase_1, phase_2 |
| JWT_SECRET | secreto JWT ≥ 32 chars aleatorio (CV-07); sin valor real en .env.example | phase_1 |
| LOG_LEVEL | nivel de logging pino | phase_1, phase_2 |

### deployment_sequence
1. docker compose up -d --build desde la raíz del proyecto (CV-12)
2. docker compose ps --format json — 4 servicios running, timeout 120s (CV-20)
3. Re-ejecutar arranque para verificar idempotencia (US-08-01-AC-02)
4. docker compose down -v para teardown (CV-12b)

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | docker-compose up --build levanta MongoDB, seed idempotente, API backend y frontend en entorno limpio (US-08-01-AC-01; FR-22-AC-01; KPI-03; LIT-18) | compose smoke test (CV-12): 4 servicios running | phase_1 |
| FAC-02 | re-ejecutar el arranque no duplica datos y ningún servicio falla (US-08-01-AC-02; FR-04-AC-02) | seed/test/idempotency.spec.ts + re-ejecución del arranque | phase_1 |
| FAC-03 | BD no disponible → fallo claro y controlado sin estado corrupto (US-08-01-AC-03) | backend/test/db-down.e2e-spec.ts | phase_1, phase_2 |
| FAC-04 | credenciales del admin semilla no expuestas en logs (US-08-01-AC-04; RSK-03) | revisión de logs del seed | phase_1 |
| FAC-05 | 7 módulos desacoplados LIT-19 sin dependencias circulares (US-08-02-AC-01; FR-24-AC-01) | backend/test/modules-structure.spec.ts | phase_2 |
| FAC-06 | BD no responde → error controlado sin detalles internos, módulos no afectados siguen sirviendo (US-08-02-AC-02) | backend/test/db-down.e2e-spec.ts | phase_2 |
| FAC-07 | petición sin credenciales a endpoint protegido → denegada por Guards (US-08-02-AC-03; FR-23-AC-02) | backend/test/guards.e2e-spec.ts | phase_2, phase_3 |
| FAC-08 | rol requerido → Guard otorga acceso y la operación se ejecuta (US-08-03-AC-01) | backend/test/roles.guard.spec.ts + guards.e2e-spec | phase_3 |
| FAC-09 | sin rol requerido o sin credenciales → Guard deniega (US-08-03-AC-02) | roles.guard.spec + guards.e2e-spec (jerarquía LIT-01) | phase_3 |
| FAC-10 | payload inválido → rechazo 400 con errores tipados en español (US-08-03-AC-03) | backend/test/dto-validation.e2e-spec.ts | phase_3 |
| FAC-11 | BD no responde en ruta protegida → error controlado sin detalles internos (US-08-03-AC-04) | db-down.e2e-spec | phase_3 |
| FAC-12 | seed y frontend Next.js son esqueletos mínimos arrancables (SLICE-AC-01) | compose smoke test + arranque del esqueleto | phase_1 |
| FAC-13 | Guards verificados con autenticación simulada; endpoints de verificación temporales retirados en US-01-01-BE (SLICE-AC-02) | guards.e2e-spec con cabecera x-simulated-roles (CV-14b) | phase_3 |
| FAC-14 | backend/ y frontend/ como directorios independientes con package.json/tsconfig propios (SLICE-AC-02b; PI-01 fallback) | ls backend/package.json frontend/package.json | phase_1 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | 100% rutas protegidas por Guards de roles; validación estricta de DTOs | 100% rutas protegidas; whitelist + forbidNonWhitelisted (CV-08) | roles.guard.spec + dto-validation.e2e-spec |
| NFR-02 | capacidad: caso de estudio, carga moderada; 10000 usuarios concurrentes (OQ-a82971d8); Generic 1K TPS default (OQ-6834c10c) | dimensionado documental del stack local Docker; sin tuning en este slice | revisión de docker-compose.yml |
| NFR-03 | disponibilidad: despliegue local Docker sin objetivo de uptime (OQ-6fe32970); SLA 98% a nivel proyecto (OQ-a6f5efd6) | healthchecks de compose | docker compose ps --format json |
| KPI-03 | arranque reproducible en 1 comando | docker-compose up --build (LIT-18) | compose smoke test (CV-12) |
| KPI-01 | cobertura de seguridad de contenido (parcial: DTO + Guards; sanitización XSS en US-03-02-BE) | validación DTO estricta + Guards | roles.guard.spec + dto-validation.e2e-spec |

### go_no_go_gate
- preconditions:
  - phase_1: stack levanta con 1 comando en entorno limpio
  - phase_2: esqueleto NestJS con 7 módulos sin ciclos y /api/v1 arrancable
  - phase_3: Guards + ValidationPipe + helmet + filtro de errores activos
- success_criteria:
  - los 4 servicios compose running (KPI-03)
  - npx tsc --noEmit y npx jest --ci --passWithNoTests pasan en backend/ y frontend/
  - tests de Guards/DTO/estructura/db-down en verde
- gherkin:
  - given: repositorio clonado en entorno limpio
    when: docker-compose up --build
    then: MongoDB, seed idempotente, API backend y frontend en ejecución y accesibles

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-PLAN-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | phase_1, phase_2 | ambiguity | scope | — | delivery_root | MEDIUM | ¿backend/ y frontend/ en la raíz del proyecto o bajo ./source? | backend/ y frontend/ en la raíz del proyecto (convención DTR/validation-tools.md ya fijada); ./source queda vacío en greenfield | PRD constraints.organizational; validation-tools.md; custom_message |
| PI-02 | phase_3 | ambiguity | security | ASM-02 | simulated_auth_mechanism | MEDIUM | ¿Qué mecanismo concreto de autenticación simulada para verificar los Guards (cabecera de prueba, stub de Passport, otro)? | stub temporal documentado en el esqueleto: cabecera de prueba x-simulated-roles (CV-14b), marcado para retirar en US-01-01-BE | custom_message (ASM-02) |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_1, phase_2, phase_3 | missing_detail | EG-01 | sin FTCs upstream (carpeta test-cases inexistente, paso quality-engineering-design no ejecutado); este slice define su propia cobertura en test_strategy con test_case_id [derived] | RESEARCH-SPEC#open_questions EG-01 |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | phase_2 | el esqueleto backend NestJS arranca sin módulos de negocio implementados (controladores/DTOs mínimos por módulo, sin lógica) | US-08-02-BE | el stack no levanta o los Guards no son verificables | verificación de arranque del esqueleto en phase_2 | custom_message |
| ASM-02 | phase_3 | la autenticación simulada usa cabecera de prueba x-simulated-roles (CV-14b), retirable en US-01-01-BE | US-08-03-BE | los tests de Guards se reescriben en US-01-01-BE | confirmación del mecanismo al integrar JWT real en US-01-01-BE | custom_message (inferred); OQ-e268060f |
| ASM-03 | phase_1 | el esqueleto frontend Next.js es una app App Router mínima que responde en el puerto expuesto por compose | US-08-01-INFRA | KPI-03 falla si el frontend no arranca | US-08-01-AC-01 compose smoke test | custom_message |
| ASM-04 | phase_1 | el contenedor seed ejecuta un script idempotente mínimo (conexión al store y salida limpia); la creación del admin es US-01-03-BE | US-08-01-INFRA | el AC-02 de idempotencia se verifica con el esqueleto, no con datos reales | seed/test/idempotency.spec.ts | custom_message |
| ASM-05 | phase_1 | los healthchecks de compose son suficientes para NFR-03 en despliegue local (sin réplicas ni orquestador) | NFR-03 | disponibilidad limitada al entorno local | aceptado por OQ-6fe32970 | OQ-6fe32970 |
| ASM-06 | phase_1 | el volumen /images se crea en este slice aunque la subida de imágenes sea US-07-01-BE (LIT-10 define la ruta) | US-08-01-INFRA | el volumen queda sin uso hasta US-07-01-BE | revisión de docker-compose.yml | ADR-010 C-VOL |

### summary
- total_phases: 3
- pending_inputs: 2
- implementation_gaps: 1
- assumptions: 6
- status: CONDITIONAL

<!-- WFF-SECTION:open_questions:complete -->
