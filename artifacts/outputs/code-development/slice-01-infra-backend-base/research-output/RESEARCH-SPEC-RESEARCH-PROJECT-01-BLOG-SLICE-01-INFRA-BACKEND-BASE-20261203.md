# Sistema de Gestión de Blog (Headless CMS + SSR) — RESEARCH-SPEC
version: 1.0.0
session_id: RESEARCH-PROJECT-01-BLOG-SLICE-01-INFRA-BACKEND-BASE-20261203
mode: BUILD
build_context: GREENFIELD
research_mode: ASSEMBLY
input_mode: FULL_SDLC
date: 2026-12-03
language: es
project_name: Project 01 - Blog
effective_feature_id: slice-01-infra-backend-base
scope: EPIC-08 only — US-08-01-INFRA, US-08-02-BE, US-08-03-BE (custom_message binding)
spec_status: complete
loading_strategy: two-tier

## context_inventory

| input | path | contract_mode | hash_status | loaded_as |
|---|---|---|---|---|
| Task Description | artifacts/inputs/task-description.md | N/A | N/A | missing — custom_message in prompt is the authoritative scope directive |
| PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | structured | match (declared 4f8dd9ac…38baa; epics + stories manifest declare the same prd_source_hash) | Tier 1 — in-scope sections only (FR-22/23/24, NFR-02/03/05, LIT-01/10/18/19, KPI-01/03, JTBD-06, RSK-02/03, DEP-01/02/03, PI-02/PI-03) |
| Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | structured | match (prd_source_hash = PRD content_hash) | Tier 1 — EPIC-08 row only |
| User Stories | artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md | structured | match (prd_source_hash + epics_source_hash declared) | Tier 1 manifest + Tier 2 epics/epic-08.md (full, 109 lines) |
| Architecture | artifacts/outputs/software-architecture/target-architecture/ARCH-FOUNDATION-SPEC-proj-01-20261201.md | structured | N/A (no hash contract) | Tier 1 — service catalog, phase mapping, C2 |
| Arch Specs | artifacts/outputs/software-architecture/target-architecture/specs/ARCH-SPECS-MANIFEST-proj-01-20261202.md | structured | N/A | Tier 1 manifest; Tier 2 units 03/05 |
| ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md | structured | N/A | Tier 1 manifest; Tier 2 ADR-001/005/006/007/008/010 |
| Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | structured | N/A | Tier 1 — BC-07 rows + relationship map |
| Context Pack | context-pack/ (decisions.md, validation-tools.md) | N/A | N/A | Tier 1 |
| Source Code | ./source | N/A | N/A | N/A (empty — GREENFIELD, ASSEMBLY mode) |
| Test Cases | artifacts/outputs/quality-engineering-design/test-cases | N/A | N/A | missing (upstream step not run) — status: pending |

### scope_resolution
- EFFECTIVE_FEATURE_ID: slice-01-infra-backend-base (feature_id parameter, non-empty)
- SPEC_FOLDER: artifacts/outputs/code-development/slice-01-infra-backend-base/research-output
- custom_message binding: SOLO US-08-01-INFRA, US-08-02-BE, US-08-03-BE (EPIC-08); orden US-08-01-INFRA -> US-08-02-BE -> US-08-03-BE; sin dependencias previas (primer slice, greenfield); backend/ y frontend/ como directorios independientes dentro de source_path; seed y frontend Next.js = esqueletos mínimos arrancables; Guards verificados con autenticación simulada (JWT real es US-01-01-BE)
- decisions applied: OQ-a82971d8 (capacidad 10000), OQ-a6f5efd6 (SLA 98%), OQ-6fe32970 (disponibilidad despliegue local Docker), OQ-6834c10c (defaults por subdominio), OQ-1cec3fae (un solo desarrollador), OQ-5fa313b6 (orden topológico de epics), OQ-9b249921 (sin techo de presupuesto)

## executive_metrics

| metric | value | source |
|---|---|---|
| in_scope_epics | 1 (EPIC-08) | custom_message |
| in_scope_stories | 3 (US-08-01-INFRA, US-08-02-BE, US-08-03-BE) | epics/epic-08.md |
| bounded_contexts_touched | 1 (BC-07 Platform Infrastructure, Generic subdomain) | BOUNDARIES-SPEC |
| services_touched | 1 (SVC-07-BE) + esqueletos arrancables de SVC-01-BE..SVC-06-BE | ARCH-FOUNDATION-SPEC service catalog |
| adr_count_cited | 6 (ADR-001, ADR-005, ADR-006, ADR-007, ADR-008, ADR-010) | ADR-SPEC manifest |
| spec_units_loaded | 2 (unit-03 security, unit-05 infrastructure) | ARCH-SPECS-MANIFEST |
| fr_in_scope | 3 (FR-22, FR-23, FR-24) | PRD |
| nfr_in_scope | 3 (NFR-02, NFR-03, NFR-05) | PRD |
| kpi_in_scope | 2 (KPI-01, KPI-03) | PRD |
| jtbd_in_scope | 1 (JTBD-06) | PRD |
| rsk_in_scope | 2 (RSK-02, RSK-03) + RSK-04 (volúmenes, ADR-010) | PRD + ADR-010 |
| lit_in_scope | 4 (LIT-01, LIT-10, LIT-18, LIT-19) | PRD literal_registry |
| personas | P-04 (Admin) | epic-08.md |
| build_context | GREENFIELD — source/ y backend/ vacíos | filesystem check |
| research_mode | ASSEMBLY (SOURCE_STATE=EMPTY, DECISION_ARTIFACTS=6, REQUIREMENT_ARTIFACTS=3) | Step 1.7 |

### persona_capability_map

| persona | goals | slice capability delivered |
|---|---|---|
| P-04 (Admin) | levantar el stack completo en un solo comando; backend modular validable paso a paso; rutas protegidas por rol | US-08-01-INFRA (arranque dockerizado), US-08-02-BE (esqueleto modular), US-08-03-BE (Guards + DTO) |

<!-- WFF-SECTION:executive_metrics:complete -->
## architecture

### service_catalog (in-scope)

| service | BC | subdomain | responsibility | tech | source |
|---|---|---|---|---|---|
| SVC-07-BE | BC-07 Platform Infrastructure | Generic | Dockerización, seguridad transversal (Guards, DTO, helmet), estructura modular desacoplada | Docker Compose 5.x, NestJS 12.x, helmet 8.x, class-validator 0.15.x, pino 10.x | svc-07-platform-infrastructure.md, ADR-010 |
| SVC-01-BE..SVC-06-BE | BC-01..BC-06 | Core/Supporting | esqueletos arrancables (módulos NestJS vacíos) en este slice | NestJS 12.x sobre Node.js 22.x LTS | custom_message + ARCH-FOUNDATION-SPEC |

### architecture_decisions (cited, not re-derived — ASSEMBLY mode)

| decision | chosen | adr_ref |
|---|---|---|
| Stack | TypeScript full-stack: NestJS 12.6.3 (API), Next.js 16.4.6 App Router SSR (frontend), Tailwind CSS 4.x, Node.js 22.23.5 LTS (Jod) | ADR-001 |
| Estilo | Monolito modular: un módulo NestJS por bounded context, API única /api/v1 | ADR-002/003 |
| Datos | MongoDB 9.x + Mongoose 9.x, store compartido, colecciones por contexto, soft delete (isActive) | ADR-005 |
| API | REST versionada /api/v1, DTOs class-validator, errores RFC 7807-style en español | ADR-006 |
| Auth | JWT en cookies HTTP-only (access_token/refresh_token), argon2id, @nestjs/jwt + passport-jwt | ADR-007 |
| Seguridad transversal | 4 capas: sanitize-html pipeline, Guards de roles jerárquicos, ValidationPipe global, MIME+2MB; helmet 8.x | ADR-008 |
| Despliegue | Docker Compose 5.x: 4 servicios (mongodb, seed job, backend, frontend), volúmenes persistentes, `docker-compose up --build` (LIT-18) | ADR-010 |

### slice_architecture_shape

- Monolito modular NestJS en `backend/`: un módulo NestJS por bounded context (LIT-19: Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) — esqueleto sin lógica de negocio en este slice (US-08-02-BE).
- Transversal compartido (BC-07 Shared Kernel): RolesGuard global + decorador @Roles, ValidationPipe global, helmet, filtro de errores RFC 7807 en español (US-08-03-BE).
- Orquestación: `docker-compose.yml` con 4 servicios (mongodb, seed, backend, frontend) + volúmenes persistentes (mongo-data, /images) — US-08-01-INFRA.
- En este slice: seed = job idempotente mínimo arrancable (el seed real del admin es US-01-03-BE); frontend = esqueleto Next.js mínimo arrancable (funcionalidad en slices posteriores); Guards verificados con autenticación simulada (JWT real es US-01-01-BE) — custom_message.
- BC-07 es upstream puro (Open Host Service / Shared Kernel hacia BC-01..BC-06); sin dependencias circulares (BOUNDARIES-SPEC: circular scan CLEAR).

<!-- WFF-SECTION:architecture:complete -->
## requirements_traceability

| req_id | type | description | priority | in_slice | traced_to | status |
|---|---|---|---|---|---|---|
| FR-22 | FR | Dockerización completa con arranque en un solo comando | must_have | yes | US-08-01-INFRA; KPI-03; LIT-18; DEP-02; JTBD-06 | complete |
| FR-23 | FR | Seguridad de contenido y rutas | must_have | yes (parcial: Guards + DTO; sanitización XSS es US-03-02-BE, MIME es US-07-01-BE) | US-08-03-BE; NFR-05; LIT-01; RSK-02 | complete |
| FR-24 | FR | Estructura modular desacoplada para Stepwise | must_have | yes | US-08-02-BE; LIT-19; JTBD-06 | complete |
| FR-04 | FR | Usuario administrador inicial por seed idempotente | must_have | no (US-01-03-BE) — este slice entrega el contenedor seed mínimo arrancable e idempotente | US-08-01-INFRA (BR-02, AC-02) | complete |
| NFR-02 | NFR | Capacidad de usuarios y concurrencia | must_have | yes (dimensionado) | US-08-01-INFRA; OQ-a82971d8 (10000); OQ-6834c10c (defaults por subdominio) | complete |
| NFR-03 | NFR | Disponibilidad del servicio | must_have | yes (contexto) | US-08-01-INFRA; OQ-a6f5efd6 (98%); OQ-6fe32970 (despliegue local Docker sin uptime) | complete |
| NFR-05 | NFR | Seguridad de aplicación: 100% rutas protegidas por Guards de roles; validación estricta de DTOs | must_have | yes | US-08-02-BE, US-08-03-BE; ADR-008 | complete |
| KPI-01 | KPI | Cobertura de seguridad de contenido | must_have | yes (parcial — sanitización en US-03-02-BE) | US-08-03-BE (DTO/Guards) | complete |
| KPI-03 | KPI | Arranque reproducible del entorno (1 comando) | must_have | yes | US-08-01-INFRA | complete |
| JTBD-06 | JTBD | construir el proyecto de forma incremental y validable | — | yes | EPIC-08 completo | complete |
| RSK-02 | RSK | Contenido malicioso (XSS) vía editor enriquecido | — | yes (mitigación parcial: DTO estricto; sanitización en US-03-02-BE) | US-08-03-BE | complete |
| RSK-03 | RSK | Credenciales de administrador semilla conocidas por defecto | — | yes (no exponer credenciales en logs — US-08-01-AC-04) | US-08-01-INFRA | complete |
| RSK-04 | RSK | Pérdida de imágenes por dependencia de volumen local | — | yes (volúmenes persistentes) | US-08-01-INFRA; ADR-010 | complete |
| LIT-01 | LIT | Roles jerárquicos Admin, Editor, Author, Reader | enum | yes | US-08-03-BE (Guards) | complete |
| LIT-10 | LIT | Ruta física de imágenes /images/YYYY/MM/DD/<uuid>.<ext> | route | yes (volumen /images) | US-08-01-INFRA | complete |
| LIT-18 | LIT | Comando de arranque: docker-compose up --build | route | yes | US-08-01-INFRA | complete |
| LIT-19 | LIT | Módulos backend desacoplados: Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage | enum | yes | US-08-02-BE | complete |
| DEP-01 | DEP | MongoDB como persistencia principal | constraint | yes | US-08-01-INFRA | complete |
| DEP-02 | DEP | Docker y Docker Compose | constraint | yes | US-08-01-INFRA | complete |
| DEP-03 | DEP | Almacenamiento de archivos local persistente | constraint | yes (volumen /images) | US-08-01-INFRA | complete |

### out_of_scope_requirements (explicitly excluded by custom_message)

| req_id | reason | owner |
|---|---|---|
| FR-01..FR-21, FR-25 | epics funcionales posteriores | custom_message |
| US-01-03-BE (seed real del admin) | slice posterior; aquí solo contenedor seed mínimo | custom_message |
| US-03-02-BE (sanitización XSS) | slice posterior | custom_message + US-08-03-BE scope.out |
| US-07-01-BE (StorageService + MIME) | slice posterior; aquí solo volumen /images | custom_message + US-08-01-INFRA scope.out |

<!-- WFF-SECTION:requirements_traceability:complete -->
## nfr_implementation

| nfr_id | target | implementation_mechanism | file/dependency | status |
|---|---|---|---|---|
| NFR-05 | 100% rutas protegidas por Guards de roles; validación estricta de DTOs en todos los endpoints | RolesGuard global + decorador @Roles (jerarquía Reader<Author<Editor<Admin, LIT-01); ValidationPipe global class-validator 0.15.x con whitelist/forbidNonWhitelisted, rechazo 400 con errores tipados en español | backend/src/common/guards/, backend/src/common/pipes/, backend/src/main.ts | complete |
| NFR-02 | Capacidad: caso de estudio, carga moderada; 10000 usuarios concurrentes (OQ-a82971d8); defaults por subdominio Generic 1K TPS (OQ-6834c10c) | Dimensionamiento del stack local Docker; sin tuning de rendimiento en este slice | docker-compose.yml (dimensionado documental) | complete |
| NFR-03 | Disponibilidad: despliegue local Docker sin objetivo de uptime (OQ-6fe32970); SLA 98% registrado a nivel proyecto (OQ-a6f5efd6) | Arranque reproducible con healthchecks de compose; sin réplicas ni orquestador en este slice | docker-compose.yml (healthchecks) | complete |
| KPI-03 | 1 comando levanta MongoDB, seed, API y frontend | LIT-18: docker-compose up --build; verificación de los 4 servicios en entorno limpio | docker-compose.yml | complete |
| KPI-01 | Cobertura de seguridad de contenido | En este slice: validación DTO estricta + Guards (la sanitización XSS es US-03-02-BE) | backend/src/common/ | complete |

### nfr_fallbacks (per story fallback_behavior)

| nfr | fallback | decision_ref |
|---|---|---|
| NFR-02 | sin objetivo de capacidad; dimensionado para caso de estudio con carga moderada | OQ-a82971d8 |
| NFR-03 | sin SLA comprometido; disponibilidad del despliegue local Docker sin objetivo de uptime | OQ-6fe32970 |

<!-- WFF-SECTION:nfr_implementation:complete -->
## implementation_sequencing

| order | story | tag | depends_on | deliverable | dod | complexity | rationale |
|---|---|---|---|---|---|---|---|
| 1 | US-08-01-INFRA | INFRA | none (primer slice, greenfield) | docker-compose.yml (4 servicios: mongodb, seed, backend, frontend), Dockerfiles por servicio, volúmenes persistentes (mongo-data, /images), .env.example (sin secretos), esqueleto seed idempotente mínimo, esqueleto Next.js mínimo arrancable | code_review, plan_apply_verified, monitoring, rollback_tested | M | el stack arrancable es prerrequisito de todo lo demás (KPI-03, LIT-18) |
| 2 | US-08-02-BE | BE | US-08-01-INFRA | esqueleto backend NestJS 12.x en backend/ con los 7 módulos desacoplados LIT-19 (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage), sin dependencias circulares, API /api/v1 arrancable, conexión Mongoose | code_review, unit_tests, integration_tests, security_scan, error_handling | M | el esqueleto modular es la base sobre la que se montan Guards y DTO transversales |
| 3 | US-08-03-BE | BE | US-08-02-BE | RolesGuard global + decorador @Roles (jerarquía LIT-01), ValidationPipe global class-validator, helmet, filtro de errores RFC 7807 en español; verificación con autenticación simulada (JWT real en US-01-01-BE) | code_review, unit_tests, integration_tests, security_scan, error_handling | M | la capa transversal se aplica sobre el esqueleto ya estructurado |

### sequencing_constraints

- Orden vinculante del custom_message: US-08-01-INFRA -> US-08-02-BE -> US-08-03-BE; no investigar, planificar ni implementar ninguna otra US.
- Sin dependencias previas: primer slice, greenfield (custom_message).
- backend/ y frontend/ como directorios independientes dentro de source_path (custom_message + PRD constraints.organizational). Nota de ruta: el parámetro source_path de esta ejecución es ./source; los directorios de entrega se crean como backend/ y frontend/ independientes en la raíz del proyecto (convención ya fijada por validation-tools.md y DTR, que apuntan a backend/ y frontend/ como working dirs) — ver open_questions OQ-PI-01.
- EPIC-08 es Phase 1 (Foundation) junto a EPIC-01 y EPIC-07 (ARCH-FOUNDATION-SPEC phase_mapping); el orden topológico de epics sitúa EPIC-08 primero (OQ-5fa313b6).
- Equipo: un solo desarrollador (OQ-1cec3fae) — sin paralelización de workstreams.

<!-- WFF-SECTION:implementation_sequencing:complete -->
## dependencies

### runtime_dependencies (backend/)

| dependency | version | purpose | source |
|---|---|---|---|
| @nestjs/core + @nestjs/common | 12.6.3 | framework API modular | ADR-001 |
| @nestjs/platform-express | 12.6.3 | adaptador HTTP | ADR-001 |
| mongoose | 9.x | ODM MongoDB | ADR-005 |
| @nestjs/config | 12.x | configuración por entorno (URI Mongo, secretos JWT, logging) | UNIT-05 SPEC-05-02 |
| class-validator + class-transformer | 0.15.1 | validación estricta de DTOs (ValidationPipe global) | ADR-008 |
| helmet | 8.3.0 | cabeceras de seguridad HTTP | ADR-008 |
| pino + nestjs-pino | 10.x | logging estructurado (stack logs, ADR-09) | svc-07 tech_stack |
| reflect-metadata, rxjs | (peer de NestJS) | DI y decoradores | ADR-001 |
| typescript | 5.x | compilación | ADR-001 |

### runtime_dependencies (frontend/ — esqueleto mínimo)

| dependency | version | purpose | source |
|---|---|---|---|
| next | 16.4.6 (App Router) | SSR esqueleto arrancable | ADR-001 |
| react + react-dom | (peer de Next.js 16) | runtime React | ADR-001 |
| tailwindcss | 4.x | estilos (config mínima) | ADR-001 |

### runtime_dependencies (seed job — esqueleto mínimo)

| dependency | version | purpose | source |
|---|---|---|---|
| mongoose | 9.x | conexión idempotente al store (el seed real del admin es US-01-03-BE) | ADR-005/010 |

### infrastructure_dependencies

| dependency | version | purpose | source |
|---|---|---|---|
| Docker + Docker Compose | 5.x (compose 5.8.1) | orquestación 4 servicios (LIT-18) | ADR-010 |
| MongoDB (contenedor) | 9.x | store compartido, volumen mongo-data | ADR-005, DEP-01 |
| Node.js | 22.23.5 LTS (Jod) | runtime backend/seed/frontend | ADR-001 |

### deferred_dependencies (no instalar en este slice)

| dependency | reason | owner_story |
|---|---|---|
| @nestjs/jwt, @nestjs/passport, passport-jwt | JWT real es US-01-01-BE; este slice usa autenticación simulada | US-01-01-BE |
| argon2 | hashing de contraseñas — US-01-01-BE / US-01-03-BE | US-01-01-BE |
| sanitize-html | sanitización XSS — US-03-02-BE | US-03-02-BE |
| multer | subida de imágenes — US-07-01-BE | US-07-01-BE |

<!-- WFF-SECTION:dependencies:complete -->
## complexity_assessment

| story | complexity | drivers | rating_basis |
|---|---|---|---|
| US-08-01-INFRA | M | 4 servicios compose + 3 Dockerfiles + volúmenes + healthchecks + esqueletos seed/frontend; idempotencia del arranque (BR-02) | epic-08.md (epic complexity L repartido en 3 US) |
| US-08-02-BE | M | 7 módulos NestJS desacoplados sin dependencias circulares + conexión Mongoose + /api/v1 | epic-08.md; LIT-19 |
| US-08-03-BE | M | RolesGuard global con jerarquía de roles + ValidationPipe global + helmet + filtro de errores; verificación con auth simulada | epic-08.md; ADR-008 |

### slice_complexity

| dimension | rating | basis |
|---|---|---|
| overall | M | 3 historias, 1 bounded context, decisiones ya tomadas upstream (ASSEMBLY) |
| uncertainty | low | sin código existente; decisiones de arquitectura aprobadas y citadas |
| integration_risk | low | BC-07 upstream puro; sin dependencias circulares (BOUNDARIES-SPEC) |

<!-- WFF-SECTION:complexity_assessment:complete -->
## security_assessment

| control | requirement | mechanism | adr_ref | slice_status |
|---|---|---|---|---|
| Guards de roles | NFR-05: 100% rutas protegidas; jerarquía Reader<Author<Editor<Admin (LIT-01) | RolesGuard global + decorador @Roles; denegación antes de la lógica de negocio (BR-01 de US-08-03-BE) | ADR-008 | in-scope (US-08-03-BE) |
| Validación DTO | NFR-05: validación estricta en todos los endpoints | ValidationPipe global class-validator 0.15.x (whitelist, forbidNonWhitelisted); rechazo 400 con errores tipados en español | ADR-006/008 | in-scope (US-08-03-BE) |
| Cabeceras HTTP | endurecimiento transversal del API | helmet 8.3.0 en el API NestJS | ADR-008 | in-scope (US-08-03-BE) |
| Sanitización XSS | FR-23-AC-01; RSK-02; KPI-01 | sanitize-html 2.x en pipeline antes de persistir | ADR-008 | deferred — US-03-02-BE (fuera de este slice) |
| Validación MIME/tamaño | FR-23-AC-03; límite 2 MB (LIT-09) | multer fileFilter + class-validator | ADR-008 | deferred — US-07-01-BE |
| Sesión JWT | FR-01: cookies HTTP-only access_token/refresh_token | @nestjs/jwt + passport-jwt; cookies HTTP-only SameSite=Lax | ADR-007 | deferred — US-01-01-BE; este slice verifica Guards con autenticación simulada (custom_message) |
| Credenciales semilla | RSK-03: no exponer credenciales en logs | seed escribe credenciales solo en configuración de entorno, nunca en logs (US-08-01-AC-04) | ADR-010 (RSK-03) | in-scope (US-08-01-INFRA) |
| Secretos en repositorio | UNIT-05 SPEC-05-03: sin secretos en el repositorio | .env.example sin valores reales; JWT secret ≥ 32 chars aleatorio; URI mongodb:// estándar | UNIT-05 SPEC-05-03 | in-scope (US-08-01-INFRA) |
| Errores sin detalles internos | US-08-02-AC-02, US-08-03-AC-04 | filtro de excepciones global: errores controlados sin exponer detalles internos | ADR-006 | in-scope (US-08-02-BE/03-BE) |

### security_defaults_applied (skill authentication defaults)

- No aplica persistencia de reset-tokens ni OAuth en este slice (US-01-01-BE los introducirá; ADR-007 ya fija cookies HTTP-only + argon2id).
- La autenticación simulada para verificar Guards en este slice NO debe dejar rutas de prueba sin proteger en el esqueleto final: los endpoints de verificación se marcan como temporales y se retiran cuando US-01-01-BE entregue el JWT real.

<!-- WFF-SECTION:security_assessment:complete -->
## patterns_conventions

| pattern/convention | rule | applies_to | source | status |
|---|---|---|---|---|
| Monolito modular | un módulo NestJS por bounded context; sin dependencias circulares entre módulos | backend/ | ADR-002/003; LIT-19 | complete |
| API versionada | prefijo global /api/v1 | backend/ | ADR-006 | complete |
| Errores RFC 7807-style en español | errores tipificados 400/401/403/404/413 con mensajes localizados | backend/ | ADR-006; FR-25 | complete |
| Guards + decoradores | guard global + @Roles por ruta; jerarquía de roles LIT-01 | backend/src/common/ | ADR-008 | complete |
| Validación transversal | ValidationPipe global; DTOs class-validator en todos los endpoints | backend/ | ADR-008; NFR-05 | complete |
| Configuración por entorno | variables de entorno para URI Mongo, secretos JWT, logging; sin secretos en el repositorio | backend/, seed, compose | UNIT-05 SPEC-05-03 | complete |
| Logging estructurado | pino 10.x + Docker logs | backend/ | svc-07; ADR-009 | complete |
| Idempotencia del seed | re-ejecutar el arranque no duplica datos (BR-02 de US-08-01-INFRA) | seed job | FR-04; ADR-010 | complete |
| Volúmenes persistentes | mongo-data y /images en volúmenes Docker; imágenes en /images/YYYY/MM/DD (LIT-10) | compose | DEP-02/03; RSK-04 | complete |
| Repositorios independientes | backend/ y frontend/ como proyectos separados, cada uno con su package.json/tsconfig | raíz del proyecto | PRD constraints.organizational; validation-tools.md | complete |
| TypeScript estricto | tsconfig estricto en backend/ y frontend/; npx tsc --noEmit como typecheck | backend/, frontend/ | ADR-001; validation-tools.md | complete |
| Tests | Jest como framework de test (npx jest --ci) en backend/ y frontend/ | backend/, frontend/ | validation-tools.md | complete |
| Lint | ESLint en backend/ y frontend/ | backend/, frontend/ | validation-tools.md | complete |

### greenfield_self_containment (Project Self-Containment Rule)

- Todo archivo de entrega (package.json, tsconfig, Dockerfiles, docker-compose.yml, node_modules, dist) debe resolver bajo los directorios de entrega backend/ y frontend/ — nunca como hermanos de la raíz del proyecto. Excepción documentada: docker-compose.yml y .env.example viven en la raíz del proyecto porque ADR-010/UNIT-05 los definen como orquestación de los 4 servicios (convención del proyecto citada en validation-tools.md, que ejecuta docker compose desde la raíz).
- Convención de entrega ya fijada por el DTR/validation-tools.md: backend/ y frontend/ en la raíz del proyecto (working dirs del toolchain). El parámetro source_path=./source de esta ejecución queda vacío en greenfield; ver open_questions OQ-PI-01.

<!-- WFF-SECTION:patterns_conventions:complete -->
## acceptance_criteria

### US-08-01-INFRA

| ac_id | type | criterion | source |
|---|---|---|---|
| US-08-01-AC-01 | happy_path | given: repositorio clonado en entorno limpio; when: docker-compose up --build; then: MongoDB, seed idempotente, API backend y frontend en ejecución y accesibles (FR-22-AC-01, KPI-03) | epic-08.md |
| US-08-01-AC-02 | idempotency | given: stack ya inicializado; when: re-ejecutar comando de arranque; then: seed no duplica datos y ningún servicio falla por datos preexistentes (FR-04-AC-02) | epic-08.md |
| US-08-01-AC-03 | system_failure | given: base de datos no disponible; when: backend intenta iniciar o recibir peticiones; then: fallo reportado de forma clara y controlada sin estado corrupto | epic-08.md |
| US-08-01-AC-04 | auth_unauthorized | given: arranque ejecuta seed con credenciales conocidas; when: revisar logs y configuración; then: credenciales del admin semilla no expuestas en logs (mitigación RSK-03) | epic-08-AC-04 |

### US-08-02-BE

| ac_id | type | criterion | source |
|---|---|---|---|
| US-08-02-AC-01 | happy_path | given: backend NestJS implementado; when: se implementa la estructura; then: 7 módulos desacoplados LIT-19 (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) sin dependencias circulares (FR-24-AC-01) | epic-08.md |
| US-08-02-AC-02 | system_failure | given: base de datos no responde; when: API recibe petición; then: error controlado sin exponer detalles internos, módulos no afectados siguen sirviendo | epic-08.md |
| US-08-02-AC-03 | auth_unauthorized | given: petición sin credenciales a endpoint protegido del esqueleto; when: se procesa; then: denegada por la capa de Guards (FR-23-AC-02) | epic-08.md |

### US-08-03-BE

| ac_id | type | criterion | source |
| US-08-03-AC-01 | happy_path | given: usuario autenticado con rol requerido; when: accede a ruta protegida; then: Guard otorga acceso y la operación se ejecuta (FR-23-AC-02 lado permitido) | epic-08.md |
| US-08-03-AC-02 | auth_unauthorized | given: petición a ruta protegida sin rol requerido o sin credenciales válidas; when: se procesa; then: Guard de roles deniega el acceso (FR-23-AC-02) | epic-08.md |
| US-08-03-AC-03 | validation_error | given: payload con campos ausentes, tipos incorrectos o fuera de rango; when: se envía a cualquier endpoint; then: validación estricta de DTOs lo rechaza con mensaje claro | epic-08.md |
| US-08-03-AC-04 | system_failure | given: base de datos no responde durante petición a ruta protegida; when: se procesa; then: fallo con error controlado sin exponer detalles internos | epic-08.md |

### slice_level_acs (custom_message)

| ac_id | type | criterion | source |
|---|---|---|---|
| SLICE-AC-01 | constraint | seed y frontend Next.js son esqueletos mínimos arrancables (seed real = US-01-03-BE; frontend funcional en slices posteriores) | custom_message |
| SLICE-AC-02 | constraint | Guards verificados con autenticación simulada (JWT real es US-01-01-BE); endpoints de verificación temporales, retirados al llegar el JWT real | custom_message + security_assessment |
| SLICE-AC-02b | constraint | backend/ y frontend/ creados como directorios independientes dentro de source_path | custom_message |

<!-- WFF-SECTION:acceptance_criteria:complete -->
## risks

| risk_id | description | likelihood | impact | mitigation | source |
|---|---|---|---|---|---|
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | M | H | En este slice: validación DTO estricta + Guards (capas 2-3 de ADR-008); sanitización XSS completa en US-03-02-BE | PRD; ADR-008 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | M | M | seed idempotente; credenciales solo en entorno, nunca en logs (US-08-01-AC-04); cambio de contraseña (FR-16) post-arranque | PRD; ADR-010 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | L | M | volúmenes Docker persistentes para db e /images; StorageService Adapter/Strategy preparado para S3 (ADR-012) | ADR-010; UNIT-05 |
| RSK-NEW-01 | Next.js 16.x es línea current (no LTS); breaking changes entre majors | medium | low | fijar versión exacta en package.json; actualizar en ventanas planificadas | ADR-001 risk register |
| RSK-NEW-02 | Bypass de sanitización por vector no contemplado en la whitelist | low | high | (fuera de este slice — US-03-02-BE; registrado por trazabilidad de RSK-02) | ADR-008 |
| RSK-NEW-03 | Doble build (NestJS + Next.js) alarga el arranque del stack | low | low | docker-compose paraleliza builds; aceptado por ADR-001 | ADR-001 |

<!-- WFF-SECTION:risks:complete -->
## assumptions

| asm_id | assumption | impact_if_wrong | validation_needed | source |
|---|---|---|---|---|
| ASM-01 | El esqueleto backend NestJS arranca sin módulos de negocio implementados (controladores/DTOs mínimos por módulo, sin lógica) | el stack no levanta o los Guards no son verificables | none — es la definición de "esqueleto" del custom_message | custom_message |
| ASM-02 | La autenticación simulada para Guards usa un mecanismo temporal (p. ej. cabecera de prueba o stub de Passport) que se retira con US-01-01-BE | los tests de Guards se reescriben en US-01-01-BE | yes — confirmar el mecanismo en planning | custom_message (inferred) |
| ASM-03 | El esqueleto frontend Next.js es una app App Router mínima que responde en el puerto expuesto por compose | KPI-03 falla si el frontend no arranca | none — verificado por US-08-01-AC-01 | custom_message |
| ASM-04 | El contenedor seed en este slice ejecuta un script idempotente mínimo (conexión al store y salida limpia); la creación del admin es US-01-03-BE | el AC-02 de idempotencia se verifica con el esqueleto, no con datos reales | none — definido por custom_message | custom_message |
| ASM-05 | Los healthchecks de compose son suficientes para NFR-03 en despliegue local (sin réplicas ni orquestador) | disponibilidad limitada al entorno local; aceptado por OQ-6fe32970 | no | OQ-6fe32970 |
| ASM-06 | El volumen /images se crea en este slice aunque la subida de imágenes sea US-07-01-BE (LIT-10 define la ruta) | el volumen queda sin uso hasta US-07-01-BE | no — requisito de ADR-010 (C-VOL) | ADR-010 C-VOL |

<!-- WFF-SECTION:assumptions:complete -->
## file_specifications

### core_files

| file_path | story | purpose | key_constraints | source |
|---|---|---|---|---|
| docker-compose.yml | US-08-01-INFRA | orquestación de los 4 servicios (mongodb, seed, backend, frontend) | LIT-18 (docker-compose up --build); volúmenes mongo-data y /images; healthchecks; depends_on | ADR-010; UNIT-05 SPEC-05-01 |
| backend/Dockerfile | US-08-01-INFRA | imagen del API NestJS sobre Node.js 22 LTS | build determinista; multi-stage | ADR-001; UNIT-05 SPEC-05-02 |
| seed/Dockerfile | US-08-01-INFRA | imagen del job seed idempotente | script mínimo arrancable; el seed real es US-01-03-BE | ADR-010; custom_message |
| frontend/Dockerfile | US-08-01-INFRA | imagen del esqueleto Next.js SSR | Next.js 16.4.6 App Router | ADR-001; custom_message |
| backend/src/main.ts | US-08-02-BE | bootstrap NestJS: prefijo /api/v1, ValidationPipe global, helmet, filtro de errores | NFR-05; ADR-006/008 | ADR-006/008 |
| backend/src/app.module.ts | US-08-02-BE | módulo raíz que importa los 7 módulos LIT-19 | sin dependencias circulares (FR-24-AC-01) | LIT-19 |
| backend/src/auth/ (módulo esqueleto) | US-08-02-BE | módulo Auth desacoplado (sin lógica de negocio) | LIT-19 | LIT-19 |
| backend/src/users/ (módulo esqueleto) | US-08-02-BE | módulo Users desacoplado | LIT-19 | LIT-19 |
| backend/src/articles/ (módulo esqueleto) | US-08-02-BE | módulo Articles desacoplado | LIT-19 | LIT-19 |
| backend/src/taxonomies/ (módulo esqueleto) | US-08-02-BE | módulo Taxonomies desacoplado | LIT-19 | LIT-19 |
| backend/src/comments/ (módulo esqueleto) | US-08-02-BE | módulo Comments desacoplado | LIT-19 | LIT-19 |
| backend/src/notifications/ (módulo esqueleto) | US-08-02-BE | módulo Notifications desacoplado | LIT-19 | LIT-19 |
| backend/src/storage/ (módulo esqueleto) | US-08-02-BE | módulo Storage desacoplado | LIT-19 | LIT-19 |
| backend/src/mongoose.config.ts | US-08-02-BE | conexión Mongoose a MongoDB vía variable de entorno | DEP-01; URI por entorno (SPEC-05-03) | ADR-005 |
| backend/src/common/guards/roles.guard.ts | US-08-03-BE | RolesGuard global con jerarquía Reader<Author<Editor<Admin | NFR-05; LIT-01 | ADR-008 |
| backend/src/common/decorators/roles.decorator.ts | US-08-03-BE | decorador @Roles por ruta | ADR-008 | ADR-008 |
| backend/src/common/pipes/validation.pipe (config global) | US-08-03-BE | ValidationPipe global class-validator (whitelist, forbidNonWhitelisted) | NFR-05 | ADR-008 |
| backend/src/common/filters/http-exception.filter.ts | US-08-03-BE | errores RFC 7807-style en español, sin detalles internos | ADR-006; US-08-02-AC-02 | ADR-006 |
| backend/src/common/middleware/helmet (config) | US-08-03-BE | cabeceras de seguridad helmet 8.x | ADR-008 | ADR-008 |
| backend/src/auth/verification-endpoint (temporal) | US-08-03-BE | endpoint de verificación de Guards con autenticación simulada; temporal hasta US-01-01-BE | SLICE-AC-02 | custom_message |
| frontend/src/app/layout.tsx + page.tsx | US-08-01-INFRA | esqueleto Next.js App Router mínimo arrancable | SLICE-AC-01 | custom_message |
| seed/src/index (script) | US-08-01-INFRA | script idempotente mínimo: conecta al store y termina limpio | BR-02; FR-04-AC-02 (verificación con esqueleto) | custom_message; ADR-010 |

### supporting_files

| file_path | story | purpose | key_constraints | source |
|---|---|---|---|---|
| backend/package.json | US-08-02-BE | manifiesto backend (NestJS 12.6.3, mongoose 9.x, class-validator 0.15.1, helmet 8.3.0, pino 10.x) | versiones ADR-001/005/008 | ADR-001/005/008 |
| backend/tsconfig.json | US-08-02-BE | TypeScript estricto | ADR-001 | ADR-001 |
| backend/package.json scripts | US-08-02-BE | scripts start/dev/test/lint compatibles con npx (validation-tools) | validation-tools.md | validation-tools.md |
| backend/jest.config + tests | US-08-02-BE/03-BE | tests unitarios/integración Jest | dod: unit_tests, integration_tests | validation-tools.md |
| backend/.eslintrc / eslint.config.js | US-08-02-BE | lint | validation-tools.md | validation-tools.md |
| frontend/package.json | US-08-01-INFRA | manifiesto esqueleto Next.js 16.4.6 + Tailwind 4.x | ADR-001 | ADR-001 |
| frontend/tsconfig.json | US-08-01-INFRA | TypeScript estricto frontend | ADR-001 | ADR-001 |
| seed/package.json | US-08-01-INFRA | manifiesto del job seed (mongoose 9.x) | esqueleto mínimo | ADR-005 |
| .env.example | US-08-01-INFRA | plantilla de variables: URI MongoDB, secretos JWT, logging | sin secretos reales; JWT secret ≥ 32 chars aleatorio | UNIT-05 SPEC-05-03 |
| backend/tsconfig.build.json | US-08-02-BE | configuración de build NestJS | build determinista | UNIT-05 SPEC-05-02 |

### test_files

| file_path | story | purpose | source |
|---|---|---|---|
| backend/test/roles.guard.spec.ts | US-08-03-BE | tests del RolesGuard (jerarquía LIT-01, allow/deny) con auth simulada | US-08-03-AC-01/02 |
| backend/test/dto-validation.e2e-spec.ts | US-08-03-BE | tests de validación DTO estricta (400 con errores tipados) | US-08-03-AC-03 |
| backend/test/modules-structure.spec.ts | US-08-02-BE | verificación de los 7 módulos y ausencia de dependencias circulares | US-08-02-AC-01 |
| backend/test/db-down.e2e-spec.ts | US-08-02-BE | error controlado con BD caída, sin detalles internos | US-08-02-AC-02, US-08-03-AC-04 |
| backend/test/guards.e2e-spec.ts | US-08-03-BE | e2e de Guards con autenticación simulada | US-08-02-AC-03, US-08-03-AC-01/02 |
| seed/test/idempotency.spec.ts | US-08-01-INFRA | re-ejecución no duplica datos | US-08-01-AC-02 |
| compose smoke test (script) | US-08-01-INFRA | docker compose up + verificación de los 4 servicios (KPI-03) | US-08-01-AC-01 |

<!-- WFF-SECTION:file_specifications:complete -->
## test_strategy

| level | tool | command | scope | source |
|---|---|---|---|---|
| unit | Jest (npx jest --ci) | backend/ y frontend/ | Guards, filtro de errores, estructura de módulos | validation-tools.md |
| integration/e2e | Jest + supertest (e2e-spec) | backend/ | Guards con auth simulada, validación DTO, BD caída | dod de US-08-02/03-BE |
| smoke compose | docker compose up -d --build + docker compose ps --format json | raíz del proyecto | KPI-03: 4 servicios en ejecución; timeout 120s | validation-tools.md; ADR-010 |
| lint | npx eslint . | backend/ y frontend/ | opcional (required=false en toolchain) | validation-tools.md |
| typecheck | npx tsc --noEmit | backend/ y frontend/ | obligatorio | validation-tools.md |

### test_coverage_by_ac

| ac | verification |
|---|---|
| US-08-01-AC-01 | compose smoke test: 4 servicios running en entorno limpio (KPI-03) |
| US-08-01-AC-02 | seed/test/idempotency.spec.ts + re-ejecución del arranque |
| US-08-01-AC-03 | db-down.e2e-spec (backend con BD no disponible) |
| US-08-01-AC-04 | revisión de logs del seed: sin credenciales (RSK-03) |
| US-08-02-AC-01 | modules-structure.spec (7 módulos, sin ciclos) |
| US-08-02-AC-02 | db-down.e2e-spec (error controlado) |
| US-08-02-AC-03 | guards.e2e-spec (401/403 sin credenciales) |
| US-08-03-AC-01/02 | roles.guard.spec + guards.e2e-spec (jerarquía LIT-01) |
| US-08-03-AC-03 | dto-validation.e2e-spec (400 tipado) |
| US-08-03-AC-04 | db-down.e2e-spec (sin detalles internos) |

### test_notes

- e2e suite general: no definida upstream (DTR Toolchain Notes TBD); este slice usa Jest e2e con supertest sobre /api/v1.
- Los tests de Guards usan autenticación simulada (SLICE-AC-02); se reescriben en US-01-01-BE con JWT real.
- security_scan del dod: en este slice se cubre con lint + revisión de cabeceras helmet y validación DTO; sin scanner externo declarado en el toolchain.

<!-- WFF-SECTION:test_strategy:complete -->
## sources

| # | source | path | mode |
|---|---|---|---|
| 1 | Task Description | artifacts/inputs/task-description.md | missing — custom_message del prompt es la directiva de alcance autoritativa |
| 2 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | loaded (in-scope sections) |
| 3 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | loaded (EPIC-08 row) |
| 4 | User Stories | artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md + epics/epic-08.md | loaded (manifest + epic-08 full) |
| 5 | Architecture | artifacts/outputs/software-architecture/target-architecture/ARCH-FOUNDATION-SPEC-proj-01-20261201.md | loaded (service catalog, phase mapping) |
| 6 | Arch Specs | artifacts/outputs/software-architecture/target-architecture/specs/ARCH-SPECS-MANIFEST-proj-01-20261202.md + units/unit-03-security.md + units/unit-05-infrastructure.md | loaded (Tier 2) |
| 7 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md + adrs/adr-001/005/006/007/008/010 | loaded (manifest + 6 ADRs Tier 2) |
| 8 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | loaded (BC-07 + relationship map) |
| 9 | Context Pack | context-pack/decisions.md + context-pack/validation-tools.md | loaded |
| 10 | Source Code | ./source | N/A (empty — GREENFIELD) |
| 11 | Test Cases | artifacts/outputs/quality-engineering-design/test-cases | missing (upstream step not run) — status: pending |

<!-- WFF-SECTION:sources:complete -->
## validations

| check | name | result | notes |
|---|---|---|---|
| CHECK 1 | fr_coverage | PASS | FR-22/23/24 en requirements_traceability; FR-04 marcado out-of-slice con owner |
| CHECK 2 | nfr_id_preservation | pass | NFR-02/03/05 con IDs originales |
| CHECK 3 | jtbd_coverage | pass | JTBD-06 presente |
| CHECK 4 | kpi_coverage | pass | KPI-01/03 en nfr_implementation |
| CHECK 5 | rsk_carry_forward | pass | RSK-02/03/04 + 3 riesgos nuevos de ADR-001/008 |
| CHECK 6 | asm_carry_forward | pass | ASM-01..06 (sin ASM upstream en epic-08: asm_refs: —) |
| CHECK 7 | persona_coverage | pass | P-04 en persona_capability_map |
| CHECK 8 | technology_fidelity | pass | todas las tecnologías citan ADR-001/005/006/007/008/010 o validation-tools.md |
| CHECK 9 | api_path_fidelity | pass | única ruta /api/v1 (ADR-006); sin paths nuevos inventados |
| CHECK 10 | upstream_gap_surfacing | pass | PI-02/PI-03 resueltos por decisiones OQ; test-cases ausente registrado |
| CHECK 11 | story_count | pass | 3 = 3 (STORIES-MANIFEST EPIC-08) |
| CHECK 12 | anti_fade | pass | secciones con profundidad uniforme |
| CHECK 13 | adr_cross_reference | pass | 6 ADRs citados en architecture/dependencies |
| CHECK 14 | section_completeness | pass | 19/19 secciones |
| CHECK 15 | cross_section_consistency | pass | session_id, project_name, date consistentes |
| CHECK 16 | id_uniqueness | pass | sin duplicados por sección |
| CHECK 17 | source_tags | pass | toda fila complete lleva source |
| CHECK 18 | bias_detection | pass | tecnologías solo de ADRs/toolchain |
| CHECK 19 | artifact_fidelity | pass | LIT-18/19/10, LIT-01, jerarquía de roles, /api/v1, 2 MB preservados literalmente |
| CHECK 20 | contract_mode_detection | pass | PRD/Epics/Stories = structured; hashes SHA-256 declarados coinciden entre artifacts |
| CHECK 21 | structured_cross_check | pass | epic-08.md (prosa) cruzado con EPICS-SPEC: sin discrepancias |
| CHECK 22 | hash_forward_verification | pass | prd_source_hash idéntico en PRD, Epics y Stories manifest; sin overrides |
| CHECK 23 | requirement_to_file_linkage | pass | NFR-05→guards/pipes/main.ts; KPI-03→docker-compose.yml; RSK-03→seed logs; ACs→test_files |

<!-- WFF-SECTION:validations:complete -->
## open_questions

### pending_inputs

| id | question | subject | why_it_matters | blocking | fallback_behavior | affected_ids | source |
|---|---|---|---|---|---|---|---|
| PI-01 | ¿Los directorios de entrega backend/ y frontend/ se crean en la raíz del proyecto (convención DTR/validation-tools.md) o bajo ./source como indica el parámetro source_path de esta ejecución? | scope | El planning y la implementación necesitan una única raíz de entrega; validation-tools.md ya fija backend/ y frontend/ como working dirs del toolchain | no | backend/ y frontend/ en la raíz del proyecto (convención DTR ya fijada); ./source queda vacío en greenfield | US-08-01-INFRA, US-08-02-BE | PRD constraints.organizational; validation-tools.md; custom_message |
| PI-02 | ¿Qué mecanismo concreto de autenticación simulada se usa para verificar los Guards en este slice (cabecera de prueba, stub de Passport, otro)? | security | Los tests de Guards (US-08-03-AC-01/02) y el endpoint temporal dependen del mecanismo; debe ser retirable cuando US-01-01-BE entregue el JWT real | no | stub temporal documentado en el esqueleto, marcado para retirar en US-01-01-BE | US-08-03-BE, SLICE-AC-02 | custom_message (inferred — ASM-02) |

### evidence_gaps

| id | artifact | affected_ids | description | decision |
|---|---|---|---|---|
| EG-01 | artifacts/outputs/quality-engineering-design/test-cases | US-08-01-INFRA, US-08-02-BE, US-08-03-BE | La carpeta test-cases no existe (paso upstream de quality-engineering-design no ejecutado); no hay FTCs que poblar el inventario | este slice define su propia cobertura de tests en test_strategy; los FTCs llegarán con el paso upstream |
| EG-02 | artifacts/inputs/task-description.md | — | task_description_path declarado en el prompt pero ausente en disco; el alcance se tomó del custom_message | custom_message aplicado como directiva autoritativa |

### assumptions_to_validate

| id | assumption | section | impact_if_wrong | confidence | validation_needed |
|---|---|---|---|---|---|
| ASM-02 | La autenticación simulada para Guards usa un mecanismo temporal (cabecera de prueba o stub) que se retira con US-01-01-BE | security_assessment | los tests de Guards se reescriben en US-01-01-BE | medium | yes — confirmar mecanismo en planning |

### summary

| metric | count |
|---|---|
| pending_inputs | 2 |
| evidence_gaps | 2 |
| assumptions_to_validate | 1 |

<!-- WFF-SECTION:open_questions:complete -->
