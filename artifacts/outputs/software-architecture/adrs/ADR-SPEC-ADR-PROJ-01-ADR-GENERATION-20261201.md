# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR Specification

version: 1.0.0
session: ADR-PROJ-01-ADR-GENERATION-20261201
mode: BUILD
date: 2026-12-01T15:10:00Z
total_adrs: 12
categories_covered: 12
language: es
contract_format: structured
status: complete

---

## tech_stack_evaluation

### evaluation_matrix

| Layer | Category | Option A | Option B | Option C | Recommended | Score | ADR Ref |
|-------|----------|----------|----------|----------|-------------|-------|---------|
| Runtime | Application Runtime | Node.js 24.x LTS (Krypton) | Node.js 22.x LTS (Jod) | Node.js 20.x LTS (Iron) | Node.js 22.x LTS (Jod) | 28 | ADR-001 |
| Application | Backend Framework | NestJS 12.x | Express 5.x | Fastify 5.x | NestJS 12.x | 29 | ADR-001 |
| Presentation | Frontend Framework | Next.js 16.x (App Router SSR) | Next.js 15.x | Remix 2.x | Next.js 16.x (App Router, SSR) | 29 | ADR-001 |
| Styling | CSS Framework | Tailwind CSS 4.x | CSS Modules | styled-components | Tailwind CSS 4.x | 28 | ADR-001 |
| Data | Primary Store | MongoDB 9.x (Mongoose 9.x) | PostgreSQL 18.x (Prisma) | MySQL 9.x (TypeORM) | MongoDB 9.x (Mongoose 9.x ODM) | 28 | ADR-005 |
| Security | Auth Provider | bcrypt 6.x | argon2 0.45.x | scrypt (built-in) | argon2 0.45.x | 26 | ADR-007 |
| Infrastructure | Container/Orchestration | Docker Compose 5.x | Kubernetes | Nomad | Docker Compose 5.x | 26 | ADR-010 |
| Observability | Monitoring Stack | pino + Docker logs | ELK | Datadog SaaS | pino + Docker logs | 27 | ADR-009 |

Source: ADR_INDEX.technology_eval — one row per layer. Versiones grounded live 2026-12-01 (nodejs.org/dist, registry.npmjs.org, downloads.mongodb.org, api.github.com/repos/docker/compose).

### scoring_detail

| Layer | Performance | Scalability | Team Expertise | Cost/TCO | Community | Licensing | Total |
|-------|-------------|-------------|----------------|----------|-----------|-----------|-------|
| Runtime (Node 22 Jod) | 4 | 4 | 5 | 5 | 5 | 5 | 28 |
| Backend (NestJS 12) | 4 | 5 | 5 | 5 | 5 | 5 | 29 |
| Frontend (Next.js 16) | 5 | 4 | 5 | 5 | 5 | 5 | 29 |
| Styling (Tailwind 4) | 4 | 4 | 5 | 5 | 5 | 5 | 28 |
| Store (MongoDB 9 + Mongoose 9) | 4 | 4 | 5 | 5 | 5 | 5 | 28 |
| Auth (argon2 0.45) | 4 | 4 | 4 | 5 | 4 | 5 | 26 |
| Orchestration (Compose 5) | 4 | 2 | 5 | 5 | 5 | 5 | 25 |
| Observability (pino) | 5 | 3 | 5 | 5 | 4 | 5 | 27 |

Team Expertise scored 5 [Assumption] — el caso de estudio no declara perfiles del equipo; ver engineering_assumptions.

### tco_analysis

| Component | Year 1 (Setup + Licensing) | Years 2-3 (Ops + Maintenance) | Training | Total 3Y |
|-----------|---------------------------|-------------------------------|----------|----------|
| NestJS 12.x | $0 (MIT) | $0 [Assumption: ops internas] | Low | Low |
| Next.js 16.x | $0 (MIT) | $0 [Assumption] | Low | Low |
| MongoDB 9.x Community | $0 (SSPL, uso interno) | $0 [Assumption] | Low | Low |
| Docker Compose 5.x | $0 | $0 | Low | Low |
| argon2 0.45.x | $0 (MIT) | $0 | Low | Low |
| pino 10.x | $0 (MIT) | $0 | Low | Low |

[Assumption] TCO estimado por benchmarks de industria; sin techo de presupuesto declarado (PRD constraints.budget pendiente, PI-05).

### governance_constraints

| Constraint | Source | Impact on Recommendation |
|-----------|--------|--------------------------|
| Stack tecnológico mandatorio (TypeScript, NestJS, Next.js, Tailwind, MongoDB/Mongoose) | PRD constraints.technical | determina las opciones evaluadas; las ADRs fijan solo versiones y patrones |

status: "Stack fijado por constraint del PRD; versiones seleccionadas por mérito técnico con fuente citada."

---

## adr_catalog

| ADR | Title | Category | Status | Decision Summary | Affected BCs | File |
|-----|-------|----------|--------|------------------|--------------|------|
| ADR-001 | Adopt TypeScript full-stack con NestJS, Next.js SSR y Tailwind CSS sobre Node.js LTS | Technology Stack | Proposed | TypeScript full-stack con NestJS 12.x (API), Next.js 16.x App Router SSR (frontend), Tailwind CSS 4.x (estilos) sobre Node.js 22.x LTS | BC-01..BC-07 | adrs/adr-001-technology-stack.md |
| ADR-002 | Arquitectura headless con CQRS-lite | Architecture Style | Proposed | Headless CMS: monolito modular NestJS (write side) + sitio público Next.js SSR que consume read models de solo lectura (CQRS-lite, sin bus de eventos dedicado) | BC-01..BC-05 | adrs/adr-002-architecture-style.md |
| ADR-003 | Descomposición en módulos NestJS alineados 1:1 con los bounded contexts | Service Decomposition | Proposed | Un módulo NestJS por bounded context, con el sitio público SSR (BC-05) como aplicación Next.js separada | BC-01..BC-07 | adrs/adr-003-service-decomposition.md |
| ADR-004 | Comunicación REST/HTTP síncrona con eventos de dominio in-process | Communication Patterns | Proposed | REST/HTTP síncrono entre frontend y API; eventos de dominio in-process (EventEmitter2) para notificaciones y cambios de estado; sin broker externo | BC-01..BC-07 | adrs/adr-004-communication-patterns.md |
| ADR-005 | Persistencia documental compartida con colecciones por contexto y soft delete universal | Data Management | Proposed | MongoDB 9.x con Mongoose 9.x: base compartida, colecciones separadas por contexto, índices únicos (slug/email/{user,article}), soft delete universal | BC-01..BC-06 | adrs/adr-005-data-management.md |
| ADR-006 | API RESTful versionada bajo /api/v1 con contratos DTO validados | API Design | Proposed | REST versionado /api/v1, recursos por contexto, DTOs con class-validator, paginación por query string, errores tipados con mensajes en español | BC-01..BC-06 | adrs/adr-006-api-design.md |
| ADR-007 | Autenticación JWT en cookies HTTP-only con hashing argon2id y Passport | Authentication Strategy | Proposed | argon2id (0.45.x) para hashing con parámetros OWASP; sesión JWT con @nestjs/jwt + passport-jwt; access/refresh en cookies HTTP-only | BC-01..BC-05 | adrs/adr-007-authentication-strategy.md |
| ADR-008 | Seguridad transversal: sanitización XSS en pipeline, Guards de roles y validación DTO/MIME | Security Architecture | Proposed | 4 capas transversales: sanitize-html en pipeline de guardado, Guards de roles jerárquicos, ValidationPipe global de DTOs, validación MIME+2MB en subidas; helmet en el API | BC-01..BC-07 | adrs/adr-008-security-architecture.md |
| ADR-009 | Observabilidad con logging estructurado por contexto y logs de Docker | Observability | Proposed | Logging estructurado JSON con pino 10.x por request/contexto; agregación por docker logs; sin ELK ni SaaS | BC-01..BC-07 | adrs/adr-009-observability.md |
| ADR-010 | Despliegue local dockerizado con Compose: 4 servicios, volúmenes persistentes y seed idempotente | Deployment & Infrastructure | Proposed | Docker Compose 5.x con 4 servicios (mongodb, seed job, backend, frontend), volúmenes persistentes, arranque con docker-compose up --build | BC-01..BC-07 | adrs/adr-010-deployment-infrastructure.md |
| ADR-011 | Sin gateway dedicado: el API NestJS expone directamente /api/v1 y el SSR actúa como BFF de lectura | API Gateway / Service Mesh | Proposed | Sin gateway ni mesh: API NestJS como punto de entrada único; Next.js SSR como BFF de lectura; topología de 4 contenedores | BC-01..BC-07 | adrs/adr-011-api-gateway-service-mesh.md |
| ADR-012 | Integración de datos vía StorageService (Adapter/Strategy) y read models proyectados | Data Integration | Proposed | StorageService como OHS (Adapter/Strategy) para archivos — local hoy, S3 a futuro; read models proyectados in-process consumidos vía REST | BC-02..BC-06 | adrs/adr-012-data-integration.md |

---

## cross_reference_map

| ADR | Related ADRs | Relationship Type |
|-----|--------------|-------------------|
| ADR-001 | ADR-002, ADR-005, ADR-007, ADR-010 | stack base de todas las decisiones |
| ADR-002 | ADR-001, ADR-003, ADR-004, ADR-005, ADR-006 | estilo que condiciona descomposición, comunicación y datos |
| ADR-003 | ADR-001, ADR-002, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-010 | descomposición que consume stack, estilo y seguridad |
| ADR-004 | ADR-002, ADR-003, ADR-005, ADR-006, ADR-012 | comunicación sobre estilo y descomposición |
| ADR-005 | ADR-001, ADR-002, ADR-004, ADR-012 | datos del monolito; integración de imágenes |
| ADR-006 | ADR-001, ADR-002, ADR-004, ADR-005, ADR-007, ADR-008 | contratos REST sobre el stack y la seguridad |
| ADR-007 | ADR-001, ADR-003, ADR-006, ADR-008 | autenticación sobre stack, módulos, API y seguridad |
| ADR-008 | ADR-001, ADR-005, ADR-006, ADR-007 | controles transversales sobre stack, datos y API |
| ADR-009 | ADR-001, ADR-004, ADR-008, ADR-010 | observabilidad del stack, eventos, seguridad y despliegue |
| ADR-010 | ADR-001, ADR-003, ADR-005, ADR-009 | despliegue del stack, módulos, datos y logs |
| ADR-011 | ADR-002, ADR-003, ADR-006, ADR-008, ADR-010 | topología de entrada condicionada por estilo, descomposición, API, seguridad y despliegue |
| ADR-012 | ADR-002, ADR-004, ADR-005, ADR-006 | integración de archivos y read models |

---

## impact_matrix

| ADR | Performance | Scalability | Reliability | Security | Maintainability | Cost | Complexity |
|-----|-------------|-------------|-------------|----------|-----------------|------|------------|
| ADR-001 | positive | neutral | positive | positive | positive | Low | Low |
| ADR-002 | positive | positive | positive | positive | positive | Low | Med |
| ADR-003 | neutral | neutral | neutral | positive | positive | Low | Low |
| ADR-004 | positive | neutral | neutral | neutral | positive | Low | Low |
| ADR-005 | positive | neutral | positive | positive | positive | Low | Low |
| ADR-006 | positive | neutral | positive | positive | positive | Low | Low |
| ADR-007 | neutral | positive | positive | positive | positive | Low | Low |
| ADR-008 | neutral | neutral | neutral | positive | positive | Med | Med |
| ADR-009 | positive | neutral | neutral | neutral | positive | Low | Low |
| ADR-010 | neutral | negative | positive | neutral | positive | Low | Low |
| ADR-011 | positive | neutral | neutral | neutral | positive | Low | Low |
| ADR-012 | positive | neutral | positive | positive | positive | Low | Low |

---

## bc_coverage

| BC-XX | Name | ADRs Addressing It |
|-------|------|--------------------|
| BC-01 | Identity & Access | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-009, ADR-010, ADR-011 |
| BC-02 | Content Authoring | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-008, ADR-012 |
| BC-03 | Editorial Curation | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-008, ADR-012 |
| BC-04 | User Interactions | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-012 |
| BC-05 | Public Discovery | ADR-001, ADR-002, ADR-003, ADR-004, ADR-006, ADR-007, ADR-011, ADR-012 |
| BC-06 | Media Storage | ADR-001, ADR-003, ADR-005, ADR-006, ADR-008, ADR-010, ADR-012 |
| BC-07 | Platform Infrastructure | ADR-001, ADR-003, ADR-004, ADR-008, ADR-009, ADR-010, ADR-011 |

Sin BCs UNCOVERED: 7/7 cubiertos.

---

## nfr_coverage

| NFR-XX | Description | ADRs Addressing It |
|--------|-------------|--------------------|
| NFR-01 | Rendimiento del buscador dinámico (umbral pendiente, OQ-be74517a) | ADR-001, ADR-002, ADR-004, ADR-005, ADR-006, ADR-009 |
| NFR-02 | Capacidad de usuarios y concurrencia (target pendiente, OQ-6834c10c) | ADR-001, ADR-002, ADR-003, ADR-005, ADR-010 |
| NFR-03 | Disponibilidad del servicio (SLA pendiente, OQ-6fe32970) | ADR-009, ADR-010 |
| NFR-04 | Usabilidad y accesibilidad (Mobile-First, español; estándar pendiente, OQ-e9c34972) | ADR-001 |
| NFR-05 | Seguridad de aplicación (XSS, guards, DTO, MIME) | ADR-006, ADR-008 |
| NFR-06 | Límite de tamaño de imágenes (2 MB) | ADR-008, ADR-012 |

Sin NFRs UNCOVERED: 6/6 cubiertos.

---

## category_coverage

| Category | ADR(s) | Status |
|----------|--------|--------|
| Technology Stack | ADR-001 | covered |
| Architecture Style | ADR-002 | covered |
| Service Decomposition | ADR-003 | covered |
| Communication Patterns | ADR-004 | covered |
| Data Management | ADR-005 | covered |
| API Design | ADR-006 | covered |
| Authentication Strategy | ADR-007 | covered |
| Security Architecture | ADR-008 | covered |
| Observability | ADR-009 | covered |
| Deployment & Infrastructure | ADR-010 | covered |
| API Gateway / Service Mesh | ADR-011 | covered |
| Data Integration | ADR-012 | covered |

12/12 categorías cubiertas.

---

## risk_coverage

| RSK-XX | Description | ADRs Addressing It |
|--------|-------------|--------------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | ADR-002, ADR-003, ADR-004, ADR-008 |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | ADR-001, ADR-006, ADR-008 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | ADR-007, ADR-010 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | ADR-005, ADR-010, ADR-012 |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | ADR-007 (acknowledged — fuera de alcance, brief §4.1) |

5/5 riesgos cubiertos (RSK-05 acknowledged, fuera de alcance).

---

## assumption_coverage

| ASM-XX | Description | ADRs Referencing It |
|--------|-------------|---------------------|
| ASM-01 | Nivel de competencia técnica de los usuarios no especificado | ADR-001, ADR-006, ADR-008 |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | ADR-002, ADR-004 |
| ASM-03 | Elección de bcrypt o argon2 para hashing de contraseñas | ADR-007 (resuelta: argon2id) |
| ASM-04 | Modelo de likes como colección intermedia usuario-artículo | ADR-005 (resuelta: colección intermedia con índice único) |

4/4 ASMs del PRD referenciados; ASM-NEW-01 (domain-boundaries) referenciada en ADR-003.

---

## validations

### reference_map

| ADR | Forces (context) | Constraints | Sources |
|-----|------------------|-------------|---------|
| ADR-001 | FR-24, FR-22, NFR-01, NFR-02, FR-25, ED-01 | C-STACK, C-REPOS, C-LANG | PRD, domain-boundaries |
| ADR-002 | FR-19, FR-06-AC-02, NFR-01, BD-02, ASM-02 | C-HEADLESS, C-SEO, C-MODULAR | PRD, domain-boundaries |
| ADR-003 | FR-24, LIT-19, BD-01, BD-03, BD-04, BD-05 | C-MONO, C-REPOS | PRD, domain-boundaries |
| ADR-004 | FR-15, FR-12-AC-02, FR-18, ED-01, NFR-01 | C-MONO, C-SSR | PRD, domain-boundaries |
| ADR-005 | FR-06, FR-11, FR-12-AC-02, FR-13, LIT-22..26, ED-01, ASM-04 | C-STORE, C-SOFT, C-IMG | PRD, domain-boundaries |
| ADR-006 | FR-01, FR-19, FR-20, FR-21, NFR-05, FR-25 | C-REST, C-CODE | PRD |
| ADR-007 | FR-01, FR-02, FR-01-AC-02, FR-16-AC-02, ASM-03, RSK-03 | C-JWT, C-POLICY | PRD |
| ADR-008 | FR-23, NFR-05, RSK-01, RSK-02, BD-05 | C-SEC, C-ROLES, C-IMG | PRD, domain-boundaries |
| ADR-009 | NFR-01, NFR-03, nfr_matrix, KPI-03 | C-LOCAL, C-LOGS | PRD, domain-boundaries |
| ADR-010 | FR-22, FR-04, KPI-03, RSK-04, NFR-03, NFR-02 | C-DOCKER, C-VOL, C-SEED | PRD, domain-boundaries |
| ADR-011 | FR-24, KPI-03, NFR-05, BD-05, C-MONO | C-TOPO, C-SSR | PRD, domain-boundaries |
| ADR-012 | FR-21, FR-16, BD-04, RSK-04, AG-01 | C-STORAGE, C-IMG | PRD, domain-boundaries |

### forward_traceability

| Check | Expected | Actual | Coverage % | Status |
|-------|----------|--------|------------|--------|
| Bounded contexts referenciados por >= 1 ADR | 7 | 7 | 100% | PASS |
| NFR-XX addressed por >= 1 ADR | 6 | 6 | 100% | PASS |
| RSK-XX referenced | 5 | 5 | 100% | PASS |
| ASM-XX referenced | 4 (+1 ASM-NEW-01) | 5 | 100% | PASS |
| Technology constraints acknowledged | 4 (C-STACK, C-DOCKER, C-STORE, C-STORAGE) | 4 | 100% | PASS |

### backward_traceability

| ADR | Source References | Status |
|-----|-------------------|--------|
| ADR-001 | FR-24, FR-22, NFR-01, NFR-02, FR-25, ED-01, LIT-19 | traced |
| ADR-002 | BD-02, FR-19, FR-06-AC-02, NFR-01, LIT-16/17 | traced |
| ADR-003 | FR-24, LIT-19, BD-01/03/04/05, ASM-NEW-01 | traced |
| ADR-004 | FR-15, FR-12, FR-18, BD-03, event_flow_summary | traced |
| ADR-005 | DEP-01, FR-11/12, LIT-22..26, ED-01, ASM-04 | traced |
| ADR-006 | FR-01/19/20/21, NFR-05, LIT-09/20 | traced |
| ADR-007 | FR-01/02/16, ASM-03, RSK-03/05, LIT-20 | traced |
| ADR-008 | FR-23, NFR-05/06, KPI-01/02, RSK-01/02, BD-05, LIT-01 | traced |
| ADR-009 | KPI-03, NFR-01/03, nfr_matrix | traced |
| ADR-010 | FR-22, FR-04, DEP-02/03, LIT-18, RSK-03/04, KPI-03 | traced |
| ADR-011 | FR-24, KPI-03, BD-05, ADR-002/003 | traced |
| ADR-012 | FR-21, BD-02/04, LIT-10, RSK-04, KPI-02, AG-01 | traced |

Sin ADRs huérfanos: 12/12 con trazabilidad a PRD o domain-boundaries.

### technology_neutrality_audit

| ADR | Tech Subject | Violations Found | Corrections Applied | Status |
|-----|--------------|------------------|---------------------|--------|
| ADR-001 | NestJS, Next.js, Tailwind, Node.js, TypeScript | 0 | 0 | PASS |
| ADR-002 | Next.js SSR | 0 | 0 | PASS |
| ADR-003 | NestJS modules | 0 | 0 | PASS |
| ADR-004 | NestJS EventEmitter, REST/HTTP | 0 | 0 | PASS |
| ADR-005 | MongoDB, Mongoose | 0 | 0 | PASS |
| ADR-006 | REST/HTTP, class-validator | 0 | 0 | PASS |
| ADR-007 | argon2, @nestjs/jwt, passport-jwt, cookies HTTP-only | 0 | 0 | PASS |
| ADR-008 | sanitize-html, class-validator, Guards, helmet | 0 | 0 | PASS |
| ADR-009 | pino, Docker logs | 0 | 0 | PASS |
| ADR-010 | Docker, Docker Compose | 0 | 0 | PASS |
| ADR-011 | NestJS API, Next.js SSR (BFF-lite) | 0 | 0 | PASS |
| ADR-012 | StorageService (Adapter/Strategy), filesystem | 0 | 0 | PASS |

### diagram_validation

| ADR | Checks Passed (of 10) | Status |
|-----|----------------------|--------|
| ADR-003 | 10/10 (C4_Component, include correcto, aliases declarados, paréntesis balanceados) | PASS |
| ADR-004 | 10/10 (Sequence, sin C4 includes, labels en línea única) | PASS |
| ADR-005 | 10/10 (C4_Container) | PASS |
| ADR-007 | 10/10 (Sequence) | PASS |
| ADR-008 | 10/10 (Security, rectangle zones, sin C4) | PASS |
| ADR-010 | 10/10 (C4_Deployment) | PASS |
| ADR-012 | 10/10 (Sequence) | PASS |

7 ADRs con diagrama; 7/7 validados (10 checks cada uno).

### gherkin_validation

| ADR | Happy Path | Unhappy Path | Status |
|-----|------------|--------------|--------|
| ADR-001 | stack-versiones-fijadas | stack-mandatorio | PASS |
| ADR-002 | solo-publicado-visible | no-publicado-404 | PASS |
| ADR-003 | modulos-nominales | sin-duplicacion-comment | PASS |
| ADR-004 | notificacion-inmediata | evento-sin-broker | PASS |
| ADR-005 | like-unico, soft-delete-uniforme | like-duplicado-rechazado | PASS |
| ADR-006 | paginado-filtrable | dto-invalido-rechazado | PASS |
| ADR-007 | login-valido, hash-robusto | cuenta-inactiva | PASS |
| ADR-008 | xss-sanitizado | ruta-protegida, mime-invalido | PASS |
| ADR-009 | log-por-request | sin-secreto-en-logs | PASS |
| ADR-010 | arranque-1-comando, seed-idempotente | volumen-persistente | PASS |
| ADR-011 | ruta-unica-api | sin-contenedor-extra | PASS |
| ADR-012 | imagen-almacenada, consumidor-desacoplado | imagen-excedida | PASS |

12/12 ADRs con Gherkin (happy + unhappy).

### count_verification

| Metric | Expected | Actual | Status |
|--------|----------|--------|--------|
| ADRs en adr_catalog | 12 | 12 | PASS |
| Archivos adr-*.md en adrs/ | 12 | 12 | PASS |
| Categorías cubiertas | 12 | 12 | PASS |
| BCs cubiertos | 7 | 7 | PASS |
| NFRs cubiertos | 6 | 6 | PASS |
| RSKs cubiertos | 5 | 5 | PASS |
| ASMs referenciados | 4 (+1) | 5 | PASS |
| ADRs con diagrama | 7 | 7 | PASS |
| ADRs con Gherkin | 12 | 12 | PASS |

### anti_fade_verification

| Metric | First ADR (ADR-001) | Last ADR (ADR-012) | Delta | Status |
|--------|---------------------|--------------------| ------|--------|
| Secciones ## | 9 | 9 | 0 | PASS |
| Diagrama presente | no | sí (secuencia) | — | PASS (ambos con estructura completa; diagrama solo cuando es arquitecturalmente relevante) |
| Alternativas | 3 | 3 | 0 | PASS |
| Forces | 6 | 6 | 0% | PASS |

Status: PASS — sin degradación de calidad entre el primer y el último ADR.

### overall_status

PASS — 12/12 ADRs generados con cobertura completa de BCs, NFRs, categorías, riesgos y asunciones; validaciones de trazabilidad, neutralidad tecnológica, diagramas y Gherkin sin fallos.

---

## open_questions

| ID | Category | Description | Severity | Source |
|----|----------|-------------|----------|--------|
| OQ-ADR-01 | pending_input | ¿Qué latencia máxima debe tener el buscador dinámico (NFR-01) al escribir 3 o más caracteres? | medium | PRD:PI-01 / OQ-be74517a — heredada, no re-raise |
| OQ-ADR-02 | pending_input | ¿Qué volumen de usuarios concurrentes y artículos debe soportar el sistema (NFR-02)? | medium | PRD:PI-02 / OQ-6834c10c — heredada, no re-raise |
| OQ-ADR-03 | pending_input | ¿Qué SLA de disponibilidad se compromete (NFR-03)? | medium | PRD:PI-03 / OQ-6fe32970 — heredada, no re-raise |
| OQ-ADR-04 | coverage_gap | NFR-04 sin estándar de accesibilidad formal (OQ-e9c34972) — heredada, no re-raise | low | PRD:PI-04 |
| OQ-ADR-05 | alignment_gap | Orden de construcción StorageService antes del editor difiere del grafo del PRD (AG-01, OQ-5fa313b6) — heredada, no re-raise | low | domain-boundaries AG-01 |

Nota: las 5 filas anteriores son referencias a open questions YA TRACKED upstream (no re-raise; citadas por id en los ADRs). Las preguntas nuevas de ESTE run se listan en engineering_assumptions y en el sidecar `_open_questions`.

---

## engineering_assumptions

| ASM-ID | Description | ADRs Affected | Rationale | Confidence |
|--------|-------------|---------------|-----------|------------|
| EA-01 | El equipo tiene experiencia previa con NestJS/Next.js (Team Expertise = 5 en scoring) | ADR-001 | el caso de estudio no declara perfiles del equipo | medium |
| EA-02 | Carga moderada: los targets de NFR-02/NFR-03 se tratan como derived-defaults por subdominio | ADR-002, ADR-003, ADR-005, ADR-010 | OQ-6834c10c y OQ-6fe32970 sin resolver | medium |
| EA-03 | argon2id con parámetros OWASP (m=19 MiB, t=2, p=1) cumple el requisito de hashing robusto del brief | ADR-007 | ASM-03 resuelta por esta ADR; validable con product owner | high |
| EA-04 | La whitelist de sanitize-html se mantiene sincronizada con el editor WYSIWYG | ADR-008 | riesgo de degradación de formato legítimo | medium |
| EA-05 | Los eventos in-process no persistentes son suficientes (0 sagas identificadas) | ADR-004 | el análisis de coordinación no identifica compensaciones | high |

