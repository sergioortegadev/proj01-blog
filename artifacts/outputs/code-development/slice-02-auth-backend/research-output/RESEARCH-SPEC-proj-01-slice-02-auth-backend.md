# Project 01 - Blog — Code Design Research Spec
version: 1.0.0
session: proj-01-slice-02-auth-backend
operation_mode: BUILD
build_context: BROWNFIELD
date: 2026-12-03T18:04:40Z
language: es
sources:
  prd: artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md
  epics: artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md
  stories: artifacts/outputs/product-delivery/user-stories
  architecture: artifacts/outputs/software-architecture/target-architecture
  adrs: artifacts/outputs/software-architecture/adrs
  domains: artifacts/outputs/software-architecture/domain-boundaries
  source_code: ./
  context_pack: ./context-pack
  test_strategy: N/A
  test_planning: N/A
  test_cases: N/A
  legacy_docs: N/A
contract_modes:
  prd: partial
  epics: partial
  stories: structured
upstream_hashes:
  prd_content_hash: invalid
  epics_prd_source_hash: invalid
  stories_prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
  stories_epics_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
status: complete
loading_strategy: two-tier
scope: slice-02-auth-backend (US-01-01-BE, US-01-02-BE, US-01-03-BE — EPIC-01)

---

## executive_metrics

- mode: BROWNFIELD
- overall_complexity: MEDIUM
- complexity_rationale: 3 historias BE sobre un esqueleto NestJS 12 ESM ya entregado (slice-01); la complejidad se concentra en la sustitución de la autenticación simulada por JWT real (ADR-007) y en el seed idempotente con hashing argon2id; sin flujos distribuidos ni sagas (OQ-866e2f2e)
- technical_risk: MEDIUM
- integration_risk: LOW
- security_risk: MEDIUM
- counts:
  - functional_requirements: 5
  - non_functional_requirements: 6
  - user_stories: 3
  - bounded_contexts: 1
  - adrs: 6
  - epics: 1
  - personas: 4
  - kpis: 3
  - jtbds: 6
  - risks_prd: 5
  - risks_architecture: 3
  - assumptions_prd: 4
  - assumptions_research: 2
  - core_files: 14
  - test_files: 6

### persona_capability_map
| persona | capabilities | epic_coverage | jtbd_fulfilled | source |
|---------|-------------|---------------|----------------|--------|
| P-01 (Reader) | registro público con rol Reader, inicio/cierre de sesión | EPIC-01 | JTBD-01, JTBD-02 | PRD personas; epic-01.md |
| P-02 (Author) | inicio de sesión con sesión JWT | EPIC-01 | JTBD-01, JTBD-02 | PRD personas |
| P-03 (Editor) | inicio de sesión con sesión JWT | EPIC-01 | JTBD-01, JTBD-02 | PRD personas |
| P-04 (Admin) | seed idempotente de cuenta Admin, inicio de sesión | EPIC-01 | JTBD-06 | PRD personas; RSK-03 |

<!-- WFF-SECTION:executive_metrics:complete -->

---

## context_inventory

### artifact_inventory
| artifact | status | path | extraction_summary |
|----------|--------|------|--------------------|
| PRD | loaded | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | 26 FRs, 6 NFRs, 6 JTBDs, 3 KPIs, 22 LITs (in-scope: FR-01..FR-04, FR-16; LIT-01/02/04/05/06/07/20/22) |
| Epics | loaded | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | 9 epics; in-scope: EPIC-01 |
| User Stories | loaded | artifacts/outputs/product-delivery/user-stories | 33 stories total; in-scope: US-01-01-BE, US-01-02-BE, US-01-03-BE (epics/epic-01.md) |
| Architecture | loaded | artifacts/outputs/software-architecture/target-architecture | 8 services (SVC-01..SVC-07); 10 spec units (UNIT-01..UNIT-10) |
| ADRs | loaded | artifacts/outputs/software-architecture/adrs | 12 decisions (ADR-001..ADR-012) |
| Domain Boundaries | loaded | artifacts/outputs/software-architecture/domain-boundaries | 7 bounded contexts (BC-01..BC-07) |
| Source Code | present | ./backend, ./seed, ./scripts | esqueleto NestJS 12.6.3 ESM (7 módulos LIT-19), capa transversal de seguridad, seed mínimo, compose-smoke |
| Context Pack | present | ./context-pack | decisions.md, validation-tools.md, system/execution-protocol.md |
| Test Strategy | absent | N/A | N/A |
| Test Planning | absent | N/A | N/A |
| Test Cases | absent | N/A | upstream quality-engineering-design no ejecutado (OQ-93452b0f) |
| Legacy Docs | absent | N/A | N/A |

### contract_inventory
| artifact | contract_mode | structured_fields_used | cross_check_required | hash_format | hash_status | notes |
|----------|---------------|------------------------|----------------------|-------------|-------------|-------|
| PRD | partial | literal_registry, open_questions (PI-01..PI-07) | yes | invalid | N/A | PRD-SPEC no declara content_hash SHA-256; extracción por prosa + tablas estructuradas (literal_registry, pending_inputs) |
| Epics | partial | prd_id_ownership, open_questions | yes | invalid | N/A | EPICS-SPEC declara hashes no-SHA (session id); demoted a partial |
| User Stories | structured | literal_refs, fallback_refs, source_hashes, story_catalog | no | valid_sha256 | match | STORIES-MANIFEST declara prd_source_hash/epics_source_hash de 64 hex; verificación forward de dependencias en audit |

### accepted_hash_overrides
| artifact | declared_hash | observed_hash | verification_result | decision |
|----------|---------------|---------------|---------------------|----------|
| (none — no SHA-256 mismatch detected; PRD/Epics hashes are non-SHA placeholders, demoted to partial per CHECK 20) | | | | |

### build_scope
| component | priority | epic | bounded_context | fr_coverage | status |
|-----------|----------|------|-----------------|-------------|--------|
| AuthModule — login/logout/refresh JWT cookies HTTP-only | must_have | EPIC-01 | BC-01 | FR-01 | pending |
| UsersModule — registro público rol Reader | must_have | EPIC-01 | BC-01 | FR-02, FR-03 | pending |
| Seed job — admin idempotente | must_have | EPIC-01 | BC-01 | FR-04 | pending |
| Retirada autenticación simulada (x-simulated-roles + verification.controller) | must_have | EPIC-01 | BC-01 | FR-01 (transversal) | pending |

### existing_code_analysis (BROWNFIELD only)
| component | status | location | gap | source |
|-----------|--------|----------|-----|--------|
| Esqueleto NestJS 12.6.3 ESM, 7 módulos LIT-19 | complete | backend/src/ | sin lógica de negocio (ASM-01 del slice-01); este slice añade la lógica de auth/users | backend/package.json |
| RolesGuard global fail-closed + jerarquía LIT-01 | complete | backend/src/common/guards/roles.guard.ts, roles.constants.ts | autenticación simulada vía cabecera x-simulated-roles (CV-14b) — sustituir por JWT passport (US-01-01-BE) | backend/src/common/ |
| VerificationController temporal | complete | backend/src/auth/verification.controller.ts | retirar en este slice (SLICE-AC-02) | backend/src/auth/ |
| Filtro global RFC 7807 en español | complete | backend/src/common/filters/http-exception.filter.ts | reutilizar tal cual; añadir títulos 409 si el registro lo necesita | backend/src/common/filters/ |
| ValidationPipe global estricto | complete | backend/src/main.ts | reutilizar; añadir DTOs de auth/registro | backend/src/main.ts |
| Mongoose lazyConnection | complete | backend/src/mongoose.config.ts | reutilizar; añadir schemas Account/Profile en UsersModule | backend/src/mongoose.config.ts |
| Seed mínimo (conectividad) | complete | seed/src/index.ts | sustituir por seed real del admin (US-01-03-BE) con argon2id | seed/src/index.ts |
| Dependencias diferidas no instaladas | missing | backend/package.json | instalar @nestjs/jwt, @nestjs/passport, passport-jwt, argon2 con versiones fijadas (ADR-007) | AGENTS.md; ADR-007 |

<!-- WFF-SECTION:context_inventory:complete -->

---

## architecture

- architecture_style: Modular monolith NestJS con 7 módulos por bounded context, CQRS-lite in-process, API REST /api/v1 única
- architecture_style_source: ADR-002, ADR-003, ADR-006

### bc_service_map
| bc_id | bc_name | subdomain_type | responsibility | service_id | source |
|-------|---------|----------------|----------------|------------|--------|
| BC-01 | Identity & Access | Supporting | Cuentas, sesiones, roles, perfiles; hashing argon2id; JWT en cookies HTTP-only; seed del admin | SVC-01-BE | ARCH-FOUNDATION-SPEC services/svc-01-identity-access.md; BOUNDARIES-SPEC BC-01 |

### technology_stack
| layer | technology | version | adr_ref | purpose | status |
|-------|------------|---------|---------|---------|--------|
| runtime | Node.js | 22.x LTS | ADR-001 | runtime backend (ESM) | complete |
| framework | NestJS | 12.6.3 | ADR-001 | API /api/v1 | complete |
| hashing | argon2 | 0.45.2 (argon2id, m=19 MiB, t=2, p=1) | ADR-007 | hashing de contraseñas (resuelve ASM-03, OQ-f7962195) | complete |
| jwt | @nestjs/jwt | 12.0.5 | ADR-007 | emisión/verificación access_token/refresh_token | complete |
| auth | @nestjs/passport | 12.0.2 | ADR-007 | integración Passport | complete |
| auth | passport-jwt | 4.0.1 | ADR-007 | estrategia JWT para Guards | complete |
| odm | Mongoose | ^9.0.0 | ADR-005 | colecciones Account/Profile | complete |
| validation | class-validator | 0.15.1 | ADR-008 | DTOs estrictos (ya instalado) | complete |
| security headers | helmet | 8.3.0 | ADR-008 | cabeceras HTTP (ya instalado) | complete |
| logging | nestjs-pino / pino | ^5.3.2 / ^10.0.0 | ADR-009 | logs sin credenciales (CV-16) | complete |
| store | MongoDB | 9.x | ADR-005 | colecciones Account/Profile | complete |
| seed | mongoose (standalone job) | ^9.0.0 | ADR-010 | seed idempotente del admin | complete |

### package_structure
```
backend/src/
├── auth/
│   ├── auth.module.ts            (modificar: JwtModule, PassportModule, UsersModule import)
│   ├── auth.controller.ts        (nuevo: POST auth/login, POST auth/logout, POST auth/refresh)
│   ├── auth.service.ts           (nuevo: verificación credenciales, emisión tokens, estado Active/Inactive)
│   ├── jwt.strategy.ts           (nuevo: passport-jwt, validación de firma + estado Active)
│   ├── jwt-refresh.strategy.ts   (nuevo: estrategia refresh_token)
│   ├── dto/login.dto.ts          (nuevo)
│   └── verification.controller.ts (ELIMINAR — SLICE-AC-02)
├── users/
│   ├── users.module.ts           (modificar: schemas Mongoose)
│   ├── users.controller.ts       (nuevo: POST users/registro público)
│   ├── users.service.ts          (nuevo: creación cuenta Reader/Active, unicidad email)
│   ├── schemas/account.schema.ts (nuevo: colección Account, email único, LIT-22)
│   ├── schemas/profile.schema.ts (nuevo: colección Profile)
│   └── dto/register.dto.ts       (nuevo: política de contraseñas LIT-04/05)
├── common/
│   ├── guards/roles.guard.ts     (modificar: sustituir cabecera simulada por request.user de passport)
│   ├── decorators/roles.decorator.ts (reutilizar)
│   ├── decorators/public.decorator.ts (nuevo: rutas públicas login/registro)
│   ├── filters/http-exception.filter.ts (reutilizar)
│   └── roles.constants.ts        (modificar: retirar SIMULATED_AUTH_HEADER)
└── main.ts                       (revisar: registro de guard global con passport)
seed/
├── src/index.ts                  (sustituir: seed real admin idempotente argon2id)
└── test/idempotency.spec.ts      (ampliar: no duplica admin, credenciales no en logs)
```

### communication_patterns
| source | target | pattern | protocol | adr_ref | status |
|--------|--------|---------|----------|---------|--------|
| SVC-01-FE (SSR Next.js) | SVC-01-BE | sync | REST/HTTP + cookies HTTP-only (LIT-20) | ADR-007 | complete |
| SVC-02-BE..SVC-04-BE | SVC-01-BE | sync | REST/HTTP (JWT cookies) | ADR-004 | complete |
| seed job | MongoDB | sync | Mongoose | ADR-010 | complete |

### design_decisions
| decision | rationale | adr_ref |
|----------|-----------|---------|
| argon2id 0.45.x con parámetros OWASP (m=19 MiB, t=2, p=1) para hashing | ASM-03 resuelta; resistencia GPU/ASIC superior a bcrypt | ADR-007 (OQ-f7962195) |
| JWT access_token/refresh_token en cookies HTTP-only, SameSite=Lax, Secure en producción | mandato del brief (LIT-20); compatibilidad SSR Next.js | ADR-007 |
| @nestjs/jwt 12.0.5 + @nestjs/passport 12.0.2 + passport-jwt 4.0.1 | estándar NestJS; emisión y verificación de tokens | ADR-007 |
| Colecciones Account (email único) y Profile separadas, propiedad exclusiva de BC-01 | ADR-005 colecciones por contexto; LIT-22 campos de User | ADR-005; UNIT-02 SPEC-02-02 |
| Registro público crea cuenta rol Reader + estado Active | LIT-07, FR-03 | ADR-007 |
| Seed idempotente del admin (admin@correo.com / Pass1234!, LIT-06) con hashing argon2id | FR-04; RSK-03 mitigado por hashing + cambio de clave posterior (FR-16) | ADR-007; ADR-010 |
| Retirada de x-simulated-roles y verification.controller.ts | sustitución de la autenticación simulada por JWT real en este slice | custom_message; CV-14b |
| Fail-closed se mantiene: rutas sin @Roles deniegan; rutas públicas marcadas con @Public | SEC-04; login/registro deben ser accesibles sin sesión | ADR-008 |

<!-- WFF-SECTION:architecture:complete -->

---

## requirements_traceability

### fr_component_matrix
| fr_id | description | priority | component | bounded_context | epic | stories | status |
|-------|-------------|----------|-----------|-----------------|------|---------|--------|
| FR-01 | Autenticación por email y contraseña con sesión JWT en cookies HTTP-only | must_have | AuthModule (login/logout/refresh, estrategias passport-jwt) | BC-01 | EPIC-01 | US-01-01-BE | pending |
| FR-02 | Validación de política de contraseñas en Frontend y Backend | must_have | UsersModule (DTO registro, política LIT-04/05) | BC-01 | EPIC-01 | US-01-02-BE | pending |
| FR-03 | Registro público de usuarios con rol Reader por defecto | must_have | UsersModule (POST registro) | BC-01 | EPIC-01 | US-01-02-BE | pending |
| FR-04 | Usuario administrador inicial por seed idempotente | must_have | Seed job (admin@correo.com / Pass1234!, LIT-06) | BC-01 | EPIC-01 | US-01-03-BE | pending |
| FR-16 | Gestión de perfil propio | must_have | fuera de alcance de este slice (US-01-05-BE, slice posterior) | BC-01 | EPIC-01 | US-01-05-BE | pending |

### jtbd_capability_map
| jtbd_id | description | capabilities | epics | components | status |
|---------|-------------|-------------|-------|------------|--------|
| JTBD-01 | descubrir y leer artículos publicados | autenticación previa para interactuar | EPIC-01 | AuthModule | complete |
| JTBD-02 | interactuar con el contenido | sesión JWT que habilita interacciones | EPIC-01 | AuthModule, UsersModule | complete |
| JTBD-03 | publicar contenido con control de ciclo de vida | fuera de alcance (EPIC-03) | EPIC-03 | N/A | pending |
| JTBD-05 | gobernar las cuentas de la plataforma | fuera de alcance (EPIC-02) | EPIC-02 | N/A | pending |
| JTBD-06 | construir el proyecto de forma incremental y validable | seed idempotente del admin en el arranque | EPIC-01 | Seed job | complete |
| JTBD-04 | (fuera de alcance de este slice) | N/A | N/A | N/A | pending |

### kpi_component_map
| kpi_id | description | target | measurement_method | components | status |
|--------|-------------|--------|-------------------|------------|--------|
| KPI-01 | Cobertura de seguridad de contenido | 100% contenido sanitizado antes de persistir | pruebas automatizadas de sanitización | fuera de alcance (US-03-02-BE) | pending |
| KPI-02 | Cobertura de validación de subida de imágenes | 100% subidas validadas 2 MB + MIME | pruebas unitarias/e2e de endpoints de subida | fuera de alcance (US-07-01-BE) | pending |
| KPI-03 | Arranque reproducible del entorno | 1 comando (docker-compose up --build) con seed idempotente | ejecución en entorno limpio, verificación 4 servicios | Seed job (US-01-03-BE) + scripts/compose-smoke.sh | pending |

<!-- WFF-SECTION:requirements_traceability:complete -->

---

## nfr_implementation

### nfr_targets (PRD Original IDs — NEVER RENUMBER)
| nfr_id | description | target | implementation_approach | components | adr_ref | status |
|--------|-------------|--------|------------------------|------------|---------|--------|
| NFR-01 | Rendimiento del buscador dinámico | búsqueda en tiempo real percibida desde 3 caracteres (LIT-15); sin SLA de latencia (OQ-7e602052) | fuera de alcance de este slice | N/A | N/A | pending |
| NFR-02 | Capacidad de usuarios y concurrencia | caso de estudio con carga moderada (OQ-a82971d8, OQ-6834c10c) | JWT stateless evita lookup de sesión por request | AuthModule | ADR-007 | complete |
| NFR-03 | Disponibilidad del servicio | despliegue local Docker sin objetivo de uptime; healthchecks compose (OQ-6fe32970, OQ-fb8cb84f) | lazyConnection Mongoose ya en su lugar | backend | ADR-010 | complete |
| NFR-04 | Mobile-First y UI en español | Mobile-First + español; accesibilidad WCAG 2.1 AA (OQ-e9c34972) | fuera de alcance (US-01-04-FE) | N/A | N/A | pending |
| NFR-05 | Seguridad de aplicación | 100% contenido sanitizado; 100% rutas protegidas; DTOs estrictos; MIME/tamaño 100% | RolesGuard global fail-closed se mantiene; JWT real sustituye la cabecera simulada; ValidationPipe global ya activo | AuthModule, UsersModule, common | ADR-007, ADR-008 | pending |
| NFR-06 | Límite de tamaño de imágenes | 2 MB máximo por imagen, validado FE+BE | fuera de alcance (US-07-01-BE); aplica a avatar en US-01-05-BE | N/A | N/A | pending |

### performance_targets
| component | target | measurement | nfr_ref | status |
|-----------|--------|-------------|---------|--------|
| SVC-01-BE | p99 < 200ms; 5K TPS (derived-default, OQ-6fe32970) | pruebas de carga del caso de estudio | NFR-02 | pending |
| hashing argon2id | ~19 MiB por hash; solo en login/registro/cambio de clave | aceptado para carga moderada (ADR-007) | NFR-02 | complete |

### availability_targets
| component | target | notes | nfr_ref | status |
|-----------|--------|-------|---------|--------|
| backend | 99.9% (derived-default Supporting, OQ-6fe32970) | despliegue local Docker; healthchecks compose suficientes (OQ-fb8cb84f) | NFR-03 | complete |

<!-- WFF-SECTION:nfr_implementation:complete -->

---

## implementation_sequencing

### phase_1_mvp
- epics: [EPIC-01 (solo BE: US-01-01-BE, US-01-02-BE, US-01-03-BE)]
- priority: must_have
- story_sequence:
  1. US-01-01-BE — depends_on: US-08-02-BE (entregado slice-01); instala @nestjs/jwt, @nestjs/passport, passport-jwt, argon2 con versiones fijadas; sustituye x-simulated-roles y elimina verification.controller.ts
  2. US-01-02-BE — depends_on: US-01-01-BE (reutiliza módulo auth y política de contraseñas)
  3. US-01-03-BE — depends_on: US-08-01-INFRA (entregado slice-01); sustituye el seed mínimo por el seed real del admin

### phase_2
- epics: [EPIC-01 (FE), EPIC-07, EPIC-03] — fuera de alcance de este slice
- priority: must_have
- story_sequence:
  1. US-01-04-FE — depends_on: US-01-01-BE, US-01-02-BE (este slice)
  2. US-01-05-BE — depends_on: US-01-01-BE (este slice)
  3. US-01-06-FE — depends_on: US-01-05-BE

<!-- WFF-SECTION:implementation_sequencing:complete -->

---

## dependencies

### technical_dependencies
| dependency | type | purpose | required_by | adr_ref | status |
|------------|------|---------|-------------|---------|--------|
| argon2@0.45.2 | library (nativa, node-gyp) | hashing argon2id m=19 MiB, t=2, p=1 | AuthModule, seed | ADR-007 | assumption |
| @nestjs/jwt@12.0.5 | library | emisión/verificación access_token/refresh_token | AuthModule | ADR-007 | assumption |
| @nestjs/passport@12.0.2 | library | integración Passport en NestJS | AuthModule | ADR-007 | assumption |
| passport-jwt@4.0.1 | library | estrategia JWT para Guards | AuthModule | ADR-007 | assumption |
| @nestjs/config (ya instalado) | library | lectura JWT_SECRET de entorno | AuthModule | ADR-010 | complete |
| Mongoose ^9.0.0 (ya instalado) | library | colecciones Account/Profile y seed | UsersModule, seed | ADR-005 | complete |

### internal_dependencies
| component | depends_on | relationship | status |
|-----------|------------|--------------|--------|
| AuthModule | UsersModule (schemas Account) | lectura de credenciales para login | complete |
| UsersModule | common (RolesGuard, ValidationPipe, filtro RFC 7807) | reutilización transversal | complete |
| RolesGuard | estrategias passport (request.user) | sustitución de la cabecera simulada | complete |
| seed job | MONGODB_URI + argon2 | hashing de la contraseña del admin semilla | complete |
| US-01-02-BE | US-01-01-BE | reutiliza módulo auth y política de contraseñas | complete |
| US-01-03-BE | US-08-01-INFRA | seed corre en el arranque dockerizado | complete |

### external_dependencies
- none

<!-- WFF-SECTION:dependencies:complete -->

---

## complexity_assessment

### component_complexity
| component | lines_estimate | complexity | risk | bounded_context | source |
|-----------|---------------|------------|------|-----------------|--------|
| AuthModule (controller, service, 2 estrategias, DTO) | ~350 | MEDIUM | MEDIUM | BC-01 | ADR-007; epic-01.md US-01-01-BE |
| UsersModule (controller, service, 2 schemas, DTO registro) | ~250 | LOW | MEDIUM | BC-01 | epic-01.md US-01-02-BE |
| RolesGuard refactor (JWT + @Public) | ~80 | LOW | MEDIUM | BC-01 (transversal) | backend/src/common/ |
| Seed admin idempotente | ~120 | LOW | MEDIUM | BC-01 | epic-01.md US-01-03-BE |
| Tests backend (unit + e2e auth/registro) | ~500 | MEDIUM | LOW | BC-01 | validation-tools.md |

### hotspots
| area | complexity_reason | mitigation | status |
|------|-------------------|------------|--------|
| Sustitución de la autenticación simulada por JWT real | RolesGuard global y todos los tests del slice-01 dependen de x-simulated-roles; la sustitución debe mantener fail-closed (SEC-04) y los 24 tests existentes en verde o actualizados | @Public decorator para rutas públicas; estrategia passport-jwt que valida firma + estado Active; actualizar tests de guards | complete |
| Dependencia nativa argon2 en contenedor | node-gyp requiere toolchain de compilación en la imagen Docker | imagen base con toolchain (ADR-007 negative trade-off); verificar build del contenedor | assumption |
| Cookies HTTP-only compatibles con SSR | configuración SameSite/Secure para localhost y producción (LIT-20) | configuración de cookies centralizada en AuthModule; ADR-007 SPEC-05-04 | complete |
| Seed idempotente con credenciales conocidas | RSK-03: credenciales conocidas por defecto; nunca en logs (CV-16) | hashing argon2id; upsert idempotente; logs sin credenciales; cambio de clave posterior (FR-16) | complete |

### implementation_scale
| phase | stories | complexity | risk_level |
|-------|---------|------------|------------|
| phase_1 (este slice) | 3 | MEDIUM | MEDIUM |
| total | 3 | MEDIUM | MEDIUM |

<!-- WFF-SECTION:complexity_assessment:complete -->

---

## security_assessment

### security_architecture
| layer | control | implementation | adr_ref | status |
|-------|---------|----------------|---------|--------|
| Autenticación | JWT access_token/refresh_token en cookies HTTP-only, SameSite=Lax, Secure en producción | @nestjs/jwt + passport-jwt; cookies configuradas para SSR Next.js (LIT-20) | ADR-007 | pending |
| Hashing | argon2id 0.45.x, parámetros OWASP (m=19 MiB, t=2, p=1) | argon2.verify/hash en login, registro y seed | ADR-007 | pending |
| Autorización | RolesGuard global fail-closed con jerarquía inclusiva LIT-01 | se mantiene; fuente de identidad pasa de cabecera simulada a request.user (JWT) | ADR-008 | pending |
| Validación | ValidationPipe global estricto (whitelist, forbidNonWhitelisted) | ya activo en main.ts; nuevos DTOs login/registro | ADR-008 | complete |
| Cabeceras | helmet 8.3.0 | ya activo | ADR-008 | complete |
| Errores | RFC 7807-style en español sin detalles internos | filtro global existente; mensajes de cuenta inactiva/credenciales inválidas sin filtración | ADR-006 | complete |
| Secretos | JWT_SECRET ≥ 32 chars vía entorno; sin secretos en repo ni logs | .env.example ya define JWT_SECRET vacío; CV-07, CV-16 | ADR-010 | complete |

### security_controls
| control | required | notes | status |
|---------|----------|-------|--------|
| Cookies HTTP-only access_token/refresh_token | yes | LIT-20; compatibilidad SSR Next.js | pending |
| Verificación de estado Active/Inactive en login | yes | FR-01-AC-02, BR-02 de US-01-01-BE | pending |
| Política de contraseñas en backend | yes | LIT-04 (8+ chars) + LIT-05 (símbolos ! @ # - _ á é í ó ú ñ Ñ ? ¿); FR-02 | pending |
| Unicidad de email | yes | índice único en colección Account (LIT-22); error sin exponer datos de cuenta existente (US-01-02-AC-03) | pending |
| Credenciales semilla nunca en logs | yes | CV-16, RSK-03, US-01-03-AC-03 | pending |
| Tokens JWT en localStorage | prohibited | XSS puede leer localStorage; solo cookies HTTP-only (ADR-007 prohibited) | complete |
| Sanitización XSS de contenido | future | US-03-02-BE (fuera de alcance de este slice) | pending |
| Validación MIME/tamaño de subidas | future | US-07-01-BE (fuera de alcance) | pending |

### security_risks
| risk_id | risk | likelihood | impact | mitigation | status |
|---------|------|------------|--------|------------|--------|
| SEC-RSK-01 | Credenciales semilla conocidas (RSK-03) explotadas antes del primer cambio de clave | M | H | hashing argon2id; credenciales nunca en logs (CV-16); cambio de contraseña tras primer arranque (FR-16, US-01-05-BE) | complete |
| SEC-RSK-02 | JWT_SECRET débil o ausente en el entorno | L | H | validación de arranque: JWT_SECRET ≥ 32 chars (CV-07); fallo claro si falta | complete |
| SEC-RSK-03 | Refresh token emitido para cuenta desactivada tras la emisión | M | M | estrategia refresh valida estado Active en cada uso (ADR-007 positive: revocación vía estado de cuenta, LIT-02) | complete |

### security_requirements
- REQ-SEC-01: contraseñas nunca en texto plano; hashing argon2id m=19 MiB, t=2, p=1 — source: ADR-007
- REQ-SEC-02: tokens solo en cookies HTTP-only; prohibido localStorage — source: ADR-007 (LIT-20)
- REQ-SEC-03: fail-closed en toda ruta sin @Roles; rutas públicas solo con @Public explícito — source: ADR-008 (SEC-04)
- REQ-SEC-04: credenciales del admin semilla nunca en logs ni en el repo — source: CV-16, RSK-03
- REQ-SEC-05: política de contraseñas LIT-04/05 validada en backend (doble capa con FE) — source: PRD FR-02
- REQ-SEC-06: errores RFC 7807 en español sin stack/queries — source: CV-09, SEC-06

<!-- WFF-SECTION:security_assessment:complete -->

---

## patterns_conventions

### coding_conventions
| convention | specification | example | source |
|------------|---------------|---------|--------|
| ESM-only | NestJS 12 es ESM; tests con NODE_OPTIONS=--experimental-vm-modules bajo Node 20+ | backend/package.json | AGENTS.md |
| Prefijo API único | /api/v1 (CV-01, ADR-006); no inventar otras rutas | app.setGlobalPrefix('api/v1') | AGENTS.md; ADR-006 |
| Fail-closed | toda ruta sin metadata @Roles deniega por defecto (SEC-04) | RolesGuard global | AGENTS.md; ADR-008 |
| Jerarquía de roles única | backend/src/common/roles.constants.ts fuente única CV-02/CV-14c | ROLE_HIERARCHY, ROLE_LEVELS | AGENTS.md |
| Errores RFC 7807 en español | sin stack/queries (CV-09, SEC-06) | http-exception.filter.ts | AGENTS.md |
| Sin secretos en repo/logs | .env.example sin valores; JWT_SECRET ≥ 32 chars; credenciales nunca en logs | .env.example | AGENTS.md (CV-07, CV-16) |
| Errores de dominio en español | mensajes de negocio en español (cuenta inactiva, credenciales inválidas) | epic-01.md BR-02 | epic-01.md |
| Nombres descriptivos | funciones verbo, variables sustantivo, sin abreviaturas de 1-2 caracteres | connectAndExit, satisfiesHierarchy | código existente |

### architecture_patterns
| pattern | usage | source |
|---------|-------|--------|
| Modular monolith por bounded context | 1 módulo NestJS por BC (ADR-003); AuthModule=BC-01 junto a UsersModule | ADR-003 |
| Guards globales + decoradores | RolesGuard global APP_GUARD; @Roles por ruta; @Public para rutas públicas | ADR-008; backend/src/main.ts |
| Colecciones por contexto | Account/Profile propiedad exclusiva de BC-01; ningún módulo escribe colecciones de otro | ADR-005; UNIT-02 SPEC-02-02 |
| Soft delete universal | isActive en todas las colecciones (UNIT-02 SPEC-02-02) | ADR-005 |
| Seed idempotente | upsert del admin; re-ejecución no duplica (FR-04-AC-02) | PAT-05-02 |
| CQRS-lite in-process | read models proyectados in-process; sin sagas (OQ-866e2f2e) | ADR-002 |

### testing_conventions
| test_type | naming | focus | source |
|-----------|--------|-------|--------|
| unit | *.spec.ts junto al módulo | servicios, estrategias, política de contraseñas | backend/package.json (jest) |
| e2e | *.e2e-spec.ts; app vía NestFactory directo (no @nestjs/testing desde Jest CJS) | flujos login/registro/seed con supertest | AGENTS.md (NestJS 12 ESM) |
| seed | seed/test/*.spec.ts | idempotencia y no-exposición de credenciales | seed/test/idempotency.spec.ts |

### error_handling
| layer | pattern | example | source |
|-------|---------|---------|--------|
| HTTP | RFC 7807-style en español, sin detalles internos | { type, title, status, detail, instance, timestamp } | CV-09; http-exception.filter.ts |
| Guard | 401 sin credenciales válidas; 403 rol insuficiente | UnauthorizedException('No autenticado'), ForbiddenException('Acceso denegado') | roles.guard.ts (CV-09b) |
| Dominio | mensajes claros de negocio en español | 'La cuenta se encuentra inactiva' (FR-01-AC-02) | epic-01.md BR-02 |

<!-- WFF-SECTION:patterns_conventions:complete -->

---

## acceptance_criteria

### phase_1_criteria
| story_id | ac_summary | nfr_constraints | status |
|-----------|-----------|-----------------|--------|
| US-01-01-BE | AC-01 [happy_path]: usuario Active con credenciales válidas → sesión JWT en cookies HTTP-only y acceso (FR-01-AC-01); AC-02 [auth_unauthorized]: credenciales inválidas → acceso denegado (FR-01-AC-03); AC-03 [validation_error]: usuario Inactive con credenciales válidas → denegado con mensaje claro de cuenta inactiva (FR-01-AC-02); AC-04 [system_failure]: BD no responde → error controlado sin exponer detalles internos | NFR-05 | pending |
| US-01-02-BE | AC-01 [happy_path]: registro válido → cuenta rol Reader + estado Active (FR-03-AC-01); AC-02 [validation_error]: contraseña sin política (LIT-04/05) → rechazada en backend (FR-02-AC-01); AC-03 [auth_unauthorized]: email ya existente → rechazado sin exponer datos de la cuenta existente; AC-04 [system_failure]: BD no responde → error controlado sin registros parciales | NFR-05 | pending |
| US-01-03-BE | AC-01 [happy_path]: primera inicialización → admin admin@correo.com / Pass1234! (LIT-06) rol Admin (FR-04-AC-01); AC-02 [idempotency]: re-ejecución no duplica el admin (FR-04-AC-02); AC-03 [auth_unauthorized]: credenciales semilla no expuestas en logs (RSK-03, CV-16); AC-04 [system_failure]: BD no disponible → fallo claro y re-ejecución posterior completa sin estado corrupto | NFR-05 | pending |

### phase_1_gate
- type: go_no_go
- preconditions: [KPI-03 arranque reproducible; retirada completa de x-simulated-roles y verification.controller.ts; JWT_SECRET ≥ 32 chars]
- success_criteria: [login emite cookies HTTP-only (FR-01-AC-01); cuenta Inactive denegada con mensaje claro (FR-01-AC-02); registro crea Reader/Active (FR-03-AC-01); política de contraseñas rechaza en backend (FR-02-AC-01); seed idempotente sin duplicar admin (FR-04-AC-02); credenciales no en logs (US-01-03-AC-03)]
- gherkin: |
    Given el stack dockerizado con seed idempotente ejecutado (KPI-03)
    When se ejecutan los flujos de login, registro y re-ejecución del seed
    Then los ACs de US-01-01-BE, US-01-02-BE y US-01-03-BE pasan y la autenticación simulada (CV-14b) ya no existe en el código

<!-- WFF-SECTION:acceptance_criteria:complete -->

---

## risks

### prd_risks (MANDATORY — every RSK-XX from PRD)
| risk_id | description | likelihood | impact | mitigation | mitigating_adrs | status |
|---------|-------------|------------|--------|------------|-----------------|--------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | (PRD) | (PRD) | fuera de alcance de este slice (US-05-03-BE, US-04-04-BE) | ADR-008 | pending |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | (PRD) | (PRD) | fuera de alcance de este slice (US-03-02-BE); sanitize-html en pipeline | ADR-008 | pending |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | (PRD) | (PRD) | hashing argon2id del hash almacenado; credenciales nunca en logs (CV-16); cambio de contraseña tras primer arranque (FR-16) | ADR-007, ADR-008 | pending |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | (PRD) | (PRD) | fuera de alcance de este slice (US-07-01-BE); volumen persistente | ADR-010, ADR-012 | pending |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | (PRD) | (PRD) | acknowledged — fuera de alcance (brief §4.1); política de contraseñas reduce olvidos | ADR-007 | pending |

### architecture_risks
| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| ARCH-RSK-01 | Incompatibilidad de la dependencia nativa argon2 con la imagen Docker del backend o del seed | L | L | imagen base con toolchain de compilación (ADR-007); verificar build del contenedor en compose-smoke | complete |
| ARCH-RSK-02 | Regresión en los 24 tests del slice-01 al sustituir la autenticación simulada | M | M | actualizar tests de guards a JWT real; mantener fail-closed (SEC-04); suite en verde antes de cerrar el slice | complete |
| ARCH-RSK-03 | Cookies HTTP-only mal configuradas rompen el SSR de Next.js (localhost vs producción) | M | M | configuración de cookies centralizada según ADR-007 (SameSite=Lax, Secure en producción); pruebas e2e de sesión | assumption |

<!-- WFF-SECTION:risks:complete -->

---

## assumptions

### prd_assumptions (MANDATORY — every ASM-XX from PRD)
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| ASM-01 | El nivel de competencia técnica de los usuarios no está especificado; se asume usuario general sin perfil técnico especializado | la complejidad de la interfaz del Backoffice podría no ajustarse | confirmar perfiles con el product owner | active |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | la priorización de vistas públicas sobre el Backoffice podría invertirse | confirmar volumen lectores vs. creadores | active |
| ASM-03 | Se usará bcrypt o argon2 para hashing de contraseñas | la implementación difiere en algoritmo y parámetros; el comportamiento observable no cambia | resuelta por ADR-007: argon2id 0.45.x parámetros OWASP (OQ-f7962195) | validated |
| ASM-04 | Los likes se modelan como colección intermedia usuario-artículo | la estructura de datos difiere; la garantía observable no cambia | fuera de alcance de este slice (US-05-01-BE) | active |

### research_assumptions
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| RES-ASM-01 | Las versiones exactas de @nestjs/jwt (12.0.5), @nestjs/passport (12.0.2), passport-jwt (4.0.1) y argon2 (0.45.2) citadas en ADR-007 siguen disponibles en npm y compatibles con NestJS 12.6.3 ESM | la instalación con versiones fijadas falla o introduce incompatibilidades ESM | verificar con npm install y suite de tests en verde tras la instalación | assumption |
| RES-ASM-02 | El claim del JWT incluye el rol y el estado de la cuenta (sub, role, status) de forma que el RolesGuard pueda aplicar la jerarquía LIT-01 sin lookup adicional por request | el guard necesitaría consultar la BD en cada request (degrada NFR-02) o el rol quedaría desactualizado tras un cambio de rol hasta expiración del access_token | revisar diseño de claims en plan; el refresh token revalida estado Active en cada uso | assumption |

<!-- WFF-SECTION:assumptions:complete -->

---

## file_specifications

### core_files
| file_path | purpose | bounded_context | stories | design_ref | status |
|-----------|---------|-----------------|---------|------------|--------|
| backend/src/auth/auth.module.ts | módulo Auth con JwtModule, PassportModule y UsersModule import | BC-01 | US-01-01-BE | null | pending |
| backend/src/auth/auth.controller.ts | POST /api/v1/auth/login, /auth/logout, /auth/refresh; emisión de cookies HTTP-only | BC-01 | US-01-01-BE | null | pending |
| backend/src/auth/auth.service.ts | verificación de credenciales (argon2id), estado Active/Inactive, emisión access/refresh tokens | BC-01 | US-01-01-BE | null | pending |
| backend/src/auth/jwt.strategy.ts | estrategia passport-jwt: valida firma + estado Active; alimenta request.user | BC-01 | US-01-01-BE | null | pending |
| backend/src/auth/jwt-refresh.strategy.ts | estrategia refresh_token: revalida estado Active en cada uso | BC-01 | US-01-01-BE | null | pending |
| backend/src/auth/dto/login.dto.ts | DTO login (email, password) con class-validator | BC-01 | US-01-01-BE | null | pending |
| backend/src/users/users.module.ts | módulo Users con schemas Mongoose Account/Profile | BC-01 | US-01-02-BE | null | pending |
| backend/src/users/users.controller.ts | POST /api/v1/users (registro público, @Public) | BC-01 | US-01-02-BE | null | pending |
| backend/src/users/users.service.ts | creación de cuenta rol Reader + estado Active; unicidad email | BC-01 | US-01-02-BE | null | pending |
| backend/src/users/schemas/account.schema.ts | colección Account: email único, passwordHash, role, status, isActive (LIT-22, soft delete) | BC-01 | US-01-02-BE, US-01-03-BE | null | pending |
| backend/src/users/schemas/profile.schema.ts | colección Profile: firstName, lastName, bio, avatarUrl | BC-01 | US-01-02-BE | null | pending |
| backend/src/users/dto/register.dto.ts | DTO registro con política de contraseñas LIT-04/05 | BC-01 | US-01-02-BE | null | pending |
| backend/src/common/guards/roles.guard.ts | sustituir cabecera x-simulated-roles por request.user de passport; mantener fail-closed | BC-01 (transversal) | US-01-01-BE | null | pending |
| backend/src/common/decorators/public.decorator.ts | decorador @Public para rutas públicas (login, registro) | BC-01 (transversal) | US-01-01-BE | null | pending |
| seed/src/index.ts | seed real idempotente del admin (LIT-06) con hashing argon2id; credenciales nunca en logs | BC-01 | US-01-03-BE | null | pending |

### supporting_files
| file_path | purpose | source | status |
|-----------|---------|--------|--------|
| backend/package.json | añadir @nestjs/jwt@12.0.5, @nestjs/passport@12.0.2, passport-jwt@4.0.1, argon2@0.45.2 con versiones fijadas | ADR-007; AGENTS.md | pending |
| backend/src/common/roles.constants.ts | retirar SIMULATED_AUTH_HEADER (CV-14b); mantener jerarquía LIT-01 | AGENTS.md | pending |
| backend/src/auth/verification.controller.ts | ELIMINAR (SLICE-AC-02) | custom_message | pending |
| .env.example | ya define JWT_SECRET (≥ 32 chars, CV-07); sin cambios de valores reales | CV-18b; UNIT-05 SPEC-05-03 | complete |
| seed/package.json | añadir argon2 para hashing del admin semilla | ADR-007 | pending |
| docker-compose.yml | el job seed ejecuta el seed real del admin (sin cambios de topología, 4 servicios) | ADR-010; PAT-05-01 | complete |

### test_files
| file_path | purpose | coverage_target | status |
|-----------|---------|-----------------|--------|
| backend/src/auth/auth.service.spec.ts | unit: verificación credenciales, estado Inactive, emisión tokens | unit | pending |
| backend/src/auth/dto/login.dto.spec.ts | unit: validación DTO login | unit | pending |
| backend/src/users/users.service.spec.ts | unit: registro Reader/Active, política de contraseñas LIT-04/05, email duplicado | unit | pending |
| backend/src/common/guards/roles.guard.spec.ts | unit: fail-closed con JWT real, jerarquía LIT-01, @Public | unit | pending |
| backend/test/auth.e2e-spec.ts | e2e: login/logout/refresh con cookies HTTP-only, cuenta inactiva, credenciales inválidas (NestFactory directo, ESM) | e2e | pending |
| seed/test/idempotency.spec.ts | ampliar: no duplica admin, hash argon2id, credenciales no en logs | unit | pending |

<!-- WFF-SECTION:file_specifications:complete -->

---

## test_strategy

### test_pyramid
| level | coverage_pct | focus | source |
|-------|-------------|-------|--------|
| unit | 60 | servicios auth/users, estrategias passport, política de contraseñas, guard fail-closed | derived (sin test_strategy upstream; OQ-93452b0f) |
| integration | 30 | módulos con Mongoose (Account/Profile), emisión de cookies | derived |
| e2e | 10 | flujos login/registro/seed vía NestFactory + supertest | derived |

### test_case_coverage (if test_cases_path provided)
- N/A — upstream quality-engineering-design no ejecutado; sin FTCs (OQ-93452b0f). Este slice define su propia cobertura con test_case_id [derived].

### test_commands
- unit: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci
- integration: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci (con MongoDB en docker compose)
- e2e: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci --config jest-e2e.config (app vía NestFactory directo)
- seed: cd seed && npx jest --ci
- coverage: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci --coverage
- smoke compose: ./scripts/compose-smoke.sh (raíz; requiere Docker con sesión iniciada)

<!-- WFF-SECTION:test_strategy:complete -->

---

## recommendations

### key_findings
| finding_id | dimension | value | source | status |
|-----------|-----------|-------|--------|--------|
| KF-01 | mode | BROWNFIELD (esqueleto NestJS 12.6.3 ESM + capa transversal de seguridad ya entregados en slice-01) | ./backend | complete |
| KF-02 | architecture | Modular monolith NestJS, 1 módulo por BC, API /api/v1 única, CQRS-lite in-process | ADR-002, ADR-003, ADR-006 | complete |
| KF-03 | technology | NestJS 12.6.3 + argon2id 0.45.2 + @nestjs/jwt 12.0.5 + @nestjs/passport 12.0.2 + passport-jwt 4.0.1 + Mongoose 9 + MongoDB 9.x | ADR-001, ADR-005, ADR-007 | complete |
| KF-04 | security | JWT en cookies HTTP-only (LIT-20), argon2id OWASP, fail-closed, sin secretos en repo/logs | ADR-007, ADR-008 | complete |
| KF-05 | complexity | MEDIUM — sustitución de autenticación simulada por JWT real sobre esqueleto existente | análisis de este spec | complete |

### implementation_recommendations
| rec_id | recommendation | source | affects | priority | status |
|--------|---------------|--------|---------|----------|--------|
| REC-01 | Instalar las 4 dependencias diferidas con versiones fijadas de ADR-007 y verificar compatibilidad ESM antes de escribir código | AGENTS.md; ADR-007 | backend/package.json | high | complete |
| REC-02 | Introducir @Public decorator y modificar RolesGuard en un solo cambio atómico para no dejar rutas desprotegidas ni romper fail-closed (SEC-04) | roles.guard.ts; ADR-008 | common/ | high | complete |
| REC-03 | Validar JWT_SECRET ≥ 32 chars en el arranque con fallo claro (CV-07) | .env.example; CV-07 | main.ts / auth.module | high | complete |
| REC-04 | El seed usa upsert por email único (LIT-06) para garantizar idempotencia (FR-04-AC-02) y nunca loguea credenciales (CV-16) | epic-01.md US-01-03-BE | seed/src/index.ts | high | complete |
| REC-05 | Actualizar los tests de guards del slice-01 a JWT real en la misma US-01-01-BE para no dejar la suite en rojo | AGENTS.md (24 tests en verde) | backend tests | high | complete |
| REC-06 | Mantener el orden US-01-01-BE → US-01-02-BE → US-01-03-BE (custom_message); el registro reutiliza el módulo auth y la política de contraseñas | custom_message; STORIES-MANIFEST dependencies | implementation_sequencing | high | complete |

### success_criteria
| criterion | measurement | kpi_ref | status |
|-----------|-------------|---------|--------|
| Login emite sesión JWT en cookies HTTP-only para cuenta Active | pruebas e2e con supertest | FR-01-AC-01 | pending |
| Cuenta Inactive denegada con mensaje claro | pruebas unitarias/e2e | FR-01-AC-02 | pending |
| Registro público crea Reader/Active y rechaza contraseñas sin política | pruebas unitarias | FR-03-AC-01, FR-02-AC-01 | pending |
| Seed idempotente crea admin sin duplicar y sin credenciales en logs | seed/test/idempotency.spec.ts | KPI-03, FR-04-AC-02 | pending |
| Autenticación simulada retirada por completo | grep x-simulated-roles = 0 resultados en backend/ | custom_message | pending |

<!-- WFF-SECTION:recommendations:complete -->

---

## sources

| ref_id | document | path | purpose |
|--------|----------|------|---------|
| REF-01 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | Requisitos FR/NFR/KPI/JTBD/RSK/ASM/LIT |
| REF-02 | Architecture | artifacts/outputs/software-architecture/target-architecture | Catálogo de servicios, UNIT-01..UNIT-10 |
| REF-03 | ADRs | artifacts/outputs/software-architecture/adrs | ADR-001..ADR-012 (ADR-007 y ADR-008 load-bearing) |
| REF-04 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-01.md | ACs de US-01-01-BE, US-01-02-BE, US-01-03-BE |
| REF-05 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | Definición de EPIC-01 |
| REF-06 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries | BC-01 Identity & Access |
| REF-07 | Context Pack | ./context-pack | decisions.md, validation-tools.md, execution-protocol |
| REF-08 | Stories Manifest | artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md | story_map, dependencias, validaciones |
| REF-09 | Source Code | ./backend, ./seed, ./scripts | esqueleto slice-01, capa transversal, seed mínimo |
| REF-10 | AGENTS.md | AGENTS.md | convenciones críticas del repo |
| REF-11 | SVC-01 spec | artifacts/outputs/software-architecture/target-architecture/services/svc-01-identity-access.md | service card BC-01 |
| REF-12 | UNIT-02/03/05 | artifacts/outputs/software-architecture/target-architecture/specs/units/ | datos, seguridad, infraestructura |

<!-- WFF-SECTION:sources:complete -->

---

## validations

| check | result | details |
|-------|--------|---------|
| fr_coverage | pass | 5/5 FRs in-scope (FR-01..FR-04, FR-16) mapeados en fr_component_matrix |
| nfr_id_preservation | pass | 6/6 NFRs con IDs originales PRD (NFR-01..NFR-06) |
| jtbd_coverage | pass | 6/6 JTBDs mapeados (JTBD-01/02/06 in-scope; JTBD-03/04/05 fuera de alcance marcados) |
| kpi_coverage | pass | 3/3 KPIs mapeados (KPI-03 in-scope vía seed) |
| rsk_carry_forward | pass | 5/5 RSKs del PRD en risks |
| asm_carry_forward | pass | 4/4 ASMs del PRD en assumptions (ASM-03 validated por ADR-007) |
| persona_coverage | pass | 4/4 personas (P-01..P-04) en persona_capability_map |
| technology_fidelity | pass | 12 refs de tecnología con versión exacta de ADR-001/005/007/008/009/010 |
| api_path_fidelity | pass | rutas /api/v1/auth/*, /api/v1/users conforme a ADR-006 y SVC-01 api_contract; sin rutas inventadas |
| upstream_gap_surfacing | pass | PI-01..PI-04 heredados como decisiones (OQ-7e602052, OQ-a82971d8, OQ-6fe32970, OQ-e9c34972); sin re-raise |
| story_count | pass | actual=3 (in-scope) reportado=3; total manifest=33 |
| anti_fade | pass | open_questions (última sección) con 3 registros detallados |
| adr_cross_reference | pass | ADR-001..ADR-012 referenciados vía índice; ADR-007/008/005/006/010/002/003/009 citados en cuerpo |
| section_completeness | pass | 19/19 secciones |
| cross_section_consistency | pass | session_id, project_name, date consistentes |
| id_uniqueness | pass | sin duplicados por sección |
| source_tags | pass | todos los items complete llevan source |
| bias_detection | pass | tecnologías solo de ADRs/código; complejidad con rationale |
| contract_mode_detection | pass | PRD=partial; Epics=partial; Stories=structured |
| structured_cross_check | pass | stories structured con hash SHA-256 válido; PRD/Epics partial cross-check por prosa (0 discrepancias) |
| hash_forward_verification | pass | accepted_hash_overrides=0; blocked=0 |
| requirement_to_file_linkage | pass | security_requirements REQ-SEC-01..06 y ACs con mecanismo concreto mapeados a file_specifications (15 core_files + 6 test_files) |

<!-- WFF-SECTION:validations:complete -->

---

## open_questions

### pending_inputs
| id | affected_ids | blocking | type | section | item_id | field | impact | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|-------------------|------------|
| (none — ningún AC, regla de negocio o escenario técnico de las 3 US in-scope está bloqueado por un input ausente; los PI-01..PI-07 upstream están resueltos como decisiones OQ-* citadas en el cuerpo) | | | | | | | | | |

### evidence_gaps
| id | affected_ids | type | item_id | description | source_ref | decision |
|----|--------------|------|---------|-------------|------------|----------|
| EG-01 | FR-01, US-01-01-BE | traceability_gap | US-01-01-BE | El PRD/ADR-007 no especifica la duración (TTL) de access_token y refresh_token ni la política de rotación del refresh token | ADR-007 | carried_forward — el plan debe fijar TTLs razonables (p. ej. access corto, refresh largo) y documentarlos |
| EG-02 | FR-01, US-01-01-BE | traceability_gap | US-01-01-BE | El PRD no define el endpoint de logout/refresh con precisión de contrato (métodos, códigos de estado); SVC-01 api_contract los nombra (login, logout, refresh) sin detalle | svc-01-identity-access.md | carried_forward — el plan define el contrato REST concreto bajo /api/v1/auth conforme a ADR-006 |
| EG-03 | FR-04, US-01-03-BE | coverage_gap | US-01-03-BE | El seed necesita argon2 como dependencia propia en seed/package.json (el job es un contenedor independiente del backend); ADR-007 no lo declara explícitamente para el job | ADR-007; seed/package.json | accepted — añadir argon2 a seed/package.json con la misma versión fijada |

### assumptions_to_validate
| id | affected_ids | blocking | assumption | item_id | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|---------|-----------------|-------------------|-------------------|------------|
| AV-01 | FR-01, US-01-01-BE | no | Las versiones de @nestjs/jwt 12.0.5, @nestjs/passport 12.0.2, passport-jwt 4.0.1 y argon2 0.45.2 (ADR-007) están disponibles en npm y son compatibles con NestJS 12.6.3 ESM | RES-ASM-01 | la instalación con versiones fijadas falla; habría que ajustar versiones con desviación documentada respecto a ADR-007 | npm install + suite de tests en verde | instalar la versión más cercana disponible documentando la desviación en IMPL-STATE | ADR-007 |
| AV-02 | FR-01, US-01-01-BE | no | El claim del JWT incluye rol y estado (sub, role, status) para que RolesGuard aplique la jerarquía LIT-01 sin lookup por request | RES-ASM-02 | el guard consultaría la BD por request (degrada NFR-02) o el rol quedaría desactualizado hasta expiración | revisar diseño de claims en plan; refresh revalida estado Active | claims sub+role+status en access_token; revalidación de estado en refresh | ADR-007; RES-ASM-02 |
| AV-03 | FR-01, US-01-01-BE | no | La imagen Docker del backend/seed soporta la compilación nativa de argon2 (node-gyp) | ARCH-RSK-01 | el build del contenedor falla | verificar build del contenedor con compose-smoke | imagen base con toolchain de compilación | ADR-007 |

### summary
- total_sections: 19
- pending_inputs: 0
- evidence_gaps: 3
- assumptions_to_validate: 3
- status: complete

<!-- WFF-SECTION:open_questions:complete -->
