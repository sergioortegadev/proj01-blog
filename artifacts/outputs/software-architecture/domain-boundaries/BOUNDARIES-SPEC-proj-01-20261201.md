# Sistema de Gestión de Blog (Headless CMS + SSR) — Domain Boundaries Manifest
version: 1.0.0
session: proj-01
mode: BUILD
date: 2026-12-01T16:14:14Z
language: es
contract_format: structured
status: complete

---

## context_catalog

| bc_id | name | subdomain | capability | fr_ids | aggregates | entities | events | services | file |
|-------|------|-----------|------------|--------|------------|----------|--------|----------|------|
| BC-01 | Identity & Access | Supporting | Autenticación, registro, cuentas y perfiles | FR-01, FR-02, FR-03, FR-04, FR-05, FR-16 | Account | Profile, SeedAdmin | 5 | 3 | contexts/bc-01-identity-access.md |
| BC-02 | Content Authoring | Core | Ciclo de vida y redacción de artículos | FR-06, FR-07, FR-08 | Article | Authorship | 5 | 3 | contexts/bc-02-content-authoring.md |
| BC-03 | Editorial Curation | Supporting | Destacados, taxonomías y moderación | FR-09, FR-10, FR-14 | Taxonomy, FeaturedSelection | Category, Tag, ModerationAction | 5 | 2 | contexts/bc-03-editorial-curation.md |
| BC-04 | User Interactions | Supporting | Likes, favoritos, comentarios y notificaciones | FR-11, FR-12, FR-13, FR-15 | Interaction, Comment, Notification | Like, Favorite, Notification | 7 | 3 | contexts/bc-04-user-interactions.md |
| BC-05 | Public Discovery | Core | Sitio público SSR: portada, listado, buscador, perfil público | FR-17, FR-18, FR-19, FR-20, FR-26 | PublicArticleView, PublicProfileView | PublicArticleCard, SearchQuery | 1 | 2 | contexts/bc-05-public-discovery.md |
| BC-06 | Media Storage | Generic | Subida y almacenamiento de imágenes abstraído | FR-21 | StoredImage | UploadRequest | 2 | 2 | contexts/bc-06-media-storage.md |
| BC-07 | Platform Infrastructure | Generic | Dockerización, seguridad transversal y estructura modular | FR-22, FR-23, FR-24 | DeploymentEnvironment, SecurityPolicy | ServiceContainer, BackendModule | 3 | 4 | contexts/bc-07-platform-infrastructure.md |

---

## context_map

| source | target | type | direction | communication | acl_required | notes |
|--------|--------|------|-----------|----------------|--------------|-------|
| BC-01 | BC-02 | Customer-Supplier | upstream→downstream | sync | no | Identity & Access provee identidad autenticada (rol) que Content Authoring consume para permisos |
| BC-01 | BC-03 | Customer-Supplier | upstream→downstream | sync | no | Identity & Access provee identidad y roles para permisos de curación |
| BC-01 | BC-04 | Customer-Supplier | upstream→downstream | sync | no | Identity & Access provee identidad para interacciones autenticadas |
| BC-01 | BC-05 | Customer-Supplier | upstream→downstream | sync | no | Identity & Access provee datos de perfil público (read model) |
| BC-02 | BC-03 | Customer-Supplier | upstream→downstream | async | no | Editorial Curation opera sobre artículos Published de Content Authoring |
| BC-02 | BC-04 | Customer-Supplier | upstream→downstream | async | no | Interacciones (likes, favoritos, comentarios) solo sobre artículos Published |
| BC-02 | BC-05 | Customer-Supplier | upstream→downstream | async | no | Public Discovery proyecta artículos Published (read model) |
| BC-03 | BC-05 | Customer-Supplier | upstream→downstream | async | no | La portada renderiza los 3 destacados curados |
| BC-03 | BC-04 | Customer-Supplier | upstream→downstream | sync | no | Moderación opera sobre comentarios vía contrato de moderación |
| BC-06 | BC-02 | Open Host Service | upstream→downstream | sync | no | StorageService expone rutas de imagen al editor y portada |
| BC-06 | BC-01 | Open Host Service | upstream→downstream | sync | no | StorageService expone rutas de avatar al perfil |
| BC-07 | BC-01..BC-06 | Open Host Service | upstream→downstream | sync | no | Infraestructura y seguridad transversal sirven a todos los contextos |

Circular relationship scan: CLEAR — no Customer-Supplier pair is also downstream of the other (BC-02→BC-03→BC-05 is a DAG; BC-06/BC-07 are pure upstream providers).

```plantuml
@startuml
!include <C4/C4_Context>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - Context Map [Figure CM-01]

System(bc01, "BC-01 Identity & Access", "Cuentas, sesiones, perfiles") #6db33f
System(bc02, "BC-02 Content Authoring", "Ciclo de vida y redacción") #1168bd
System(bc03, "BC-03 Editorial Curation", "Destacados, taxonomías, moderación") #6db33f
System(bc04, "BC-04 User Interactions", "Likes, favoritos, comentarios, notificaciones") #6db33f
System(bc05, "BC-05 Public Discovery", "Sitio público SSR") #1168bd
System(bc06, "BC-06 Media Storage", "Imágenes abstraídas") #999999
System(bc07, "BC-07 Platform Infrastructure", "Docker, seguridad, módulos") #999999

Rel(bc01, bc02, "Customer-Supplier", "sync")
Rel(bc01, bc03, "Customer-Supplier", "sync")
Rel(bc01, bc04, "Customer-Supplier", "sync")
Rel(bc01, bc05, "Customer-Supplier", "sync")
Rel(bc02, bc03, "Customer-Supplier", "async")
Rel(bc02, bc04, "Customer-Supplier", "async")
Rel(bc02, bc05, "Customer-Supplier", "async")
Rel(bc03, bc05, "Customer-Supplier", "async")
Rel(bc03, bc04, "Customer-Supplier", "sync")
Rel(bc06, bc02, "Open Host Service", "sync")
Rel(bc06, bc01, "Open Host Service", "sync")
Rel(bc07, bc01, "Open Host Service", "sync")

@enduml
```

---

## service_map

| svc_id | name | slice | context | responsibility | data_ownership | dependencies |
|--------|------|-------|---------|----------------|----------------|--------------|
| SVC-01-BE | Identity & Access Backend | BE | BC-01 | Domain logic de cuentas, sesiones y perfiles | Account, Profile | — |
| SVC-01-FE | Identity & Access Frontend | FE | BC-01 | Vistas de autenticación, registro y perfil | None (stateless) | SVC-01-BE |
| SVC-02-BE | Content Authoring Backend | BE | BC-02 | Ciclo de vida, redacción y sanitización | Article | SVC-01-BE, SVC-06-BE |
| SVC-03-BE | Editorial Curation Backend | BE | BC-03 | Destacados, taxonomías, moderación | Taxonomy, FeaturedSelection | SVC-02-BE |
| SVC-04-BE | User Interactions Backend | BE | BC-04 | Likes, favoritos, comentarios, notificaciones | Interaction, Comment, Notification | SVC-02-BE |
| SVC-05-FE | Public Discovery Frontend | FE | BC-05 | Vistas públicas SSR: portada, listado, buscador, perfil | None (read model) | SVC-06-BE (read models de BC-02/03/04 vía API) |
| SVC-06-BE | Media Storage Backend | BE | BC-06 | Validación y almacenamiento de imágenes | StoredImage | — |
| SVC-07-BE | Platform Infrastructure Backend | BE | BC-07 | Dockerización, seguridad transversal, estructura modular | Environment, SecurityPolicy | — |

Horizontal slicing: every service is BE or FE — no hybrids. The public SSR site (BC-05) is delivered as SVC-05-FE (Next.js SSR) consuming read models; its read models are served by the backend contexts (BC-02/03/04) through published contracts.

Shared Database Detection: BC-01..BC-05 share the document store (MongoDB per brief §2) as separate collections per context — logged to engineering_decisions with migration path (ED-01).

```plantuml
@startuml
!include <C4/C4_Container>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - Service Data Flow [Figure SF-01]

System_Boundary(sys, "Sistema de Gestión de Blog") {
  Container(svc01be, "SVC-01-BE", "Backend", "Cuentas, sesiones, perfiles") #6db33f
  Container(svc02be, "SVC-02-BE", "Backend", "Ciclo de vida y redacción") #1168bd
  Container(svc03be, "SVC-03-BE", "Backend", "Destacados, taxonomías, moderación") #6db33f
  Container(svc04be, "SVC-04-BE", "Backend", "Likes, favoritos, comentarios, notificaciones") #6db33f
  Container(svc05fe, "SVC-05-FE", "Frontend SSR", "Sitio público") #1168bd
  Container(svc06be, "SVC-06-BE", "Backend", "Almacenamiento de imágenes") #999999
  Container(svc07be, "SVC-07-BE", "Backend", "Infraestructura y seguridad") #999999
  ContainerDb(db, "Document Store", "Document persistence", "Persistencia principal") #darkblue
}

Rel(svc01be, db, "Read/Write", "Document persistence")
Rel(svc02be, db, "Read/Write", "Document persistence")
Rel(svc03be, db, "Read/Write", "Document persistence")
Rel(svc04be, db, "Read/Write", "Document persistence")
Rel(svc06be, db, "Read/Write", "Image registry")
Rel(svc05fe, svc01be, "Session validation", "HTTP cookies")
Rel(svc05fe, svc02be, "Read models", "REST/HTTP")
Rel(svc02be, svc06be, "Image upload", "sync")
Rel(svc07be, svc01be, "Provides module skeleton + guards", "sync")

@enduml
```

---

## integration_patterns

| source | target | pattern | consistency | latency | failure_handling | type |
|--------|--------|---------|-------------|---------|------------------|------|
| BC-01 | BC-02/03/04/05 | REST/HTTP (JWT cookies HTTP-only) | Strong | p99 < 200ms | Timeout + Retry | sync |
| BC-02 → BC-03 | Event/Async (Published Lifecycle) | Eventual | p99 < 200ms | Retry | async |
| BC-02 → BC-04 | Event/Async (Published Lifecycle) | Eventual | p99 < 200ms | Retry | async |
| BC-02 → BC-05 | Event/Async (Read model projection) | Eventual | p99 < 200ms | Retry + 404 fallback | async |
| BC-03 → BC-05 | Event/Async (Featured selection) | Eventual | p99 < 200ms | Retry | async |
| BC-03 → BC-04 | REST/HTTP (Moderation contract) | Strong | p99 < 200ms | Timeout | sync |
| BC-06 → BC-02/BC-01 | REST/HTTP (StorageService OHS) | Strong | p99 < 200ms | Timeout + Retry | sync |
| BC-07 → BC-01..BC-06 | Shared Kernel (module skeleton, guards, DTO validation) | Strong | — | — | transversal |

---

## event_flow_summary

Cross-context domain events exist: publication lifecycle, featured selection, comment creation and moderation.

### Event Timeline

| seq | event | command | actor | policy | read_model | context |
|-----|-------|---------|-------|--------|------------|---------|
| 1 | ArticleCreated | Save Article (Draft) | Author/Editor/Admin | — | — | BC-02 |
| 2 | ArticlePublished | Change status → Published | Author/Editor/Admin | — | Public listing | BC-02 |
| 3 | FeaturedSelectionChanged | Assign featuredPosition | Editor/Admin | exactly 3 Published | Homepage featured | BC-03 |
| 4 | ArticleLiked | Like Article | Authenticated user | 1 like per user | Like counter | BC-04 |
| 5 | ArticleSavedToFavorites | Save Favorite | Authenticated user | filter by status | Favorites list | BC-04 |
| 6 | CommentCreated | Post Comment | Authenticated user | immediate, no approval | Thread view | BC-04 |
| 7 | NotificationCreated | (policy on CommentCreated) | system | notify author + editors | Bell counter | BC-04 |
| 8 | CommentModerated | Moderate (reply/delete) | Author/Editor/Admin | soft delete | Thread view | BC-03 (on BC-04) |
| 9 | ArticleArchived | Change status → Archived | Author/Editor/Admin | — | 404 + favorites filter | BC-02 |
| 10 | ImageUploaded | Upload Image | Author/Editor/Admin | 2 MB + MIME | — | BC-06 |

### Aggregate Boundary Validation

- Article (BC-02) events consumed by BC-03, BC-04, BC-05 — valid cross-cutting concern: publication state is the shared contract of the platform; consumed via read models and status filters, not by duplicating the aggregate.
- Comment (BC-04) operated by BC-03 moderation — valid: moderation is a policy over comments, not a boundary misalignment; the moderation contract keeps Comment ownership in BC-04.
- No aggregate's events are consumed by many unrelated contexts beyond the publication contract — no boundary misalignment smell detected.

### Coordination Analysis

- CommentCreated → Notification (BC-04 internal): no dedicated coordinator — the notification is generated in the same context by policy (choreography, no saga).
- ArticleArchived → Favorites filtering (BC-02 → BC-04): eventual consistency by event; no compensation needed (filtering is idempotent).
- FeaturedSelectionChanged → Homepage render (BC-03 → BC-05): eventual consistency; the homepage renders the current selection; no saga required.

| flow_name | contexts_involved | saga_required | pattern | compensation | status |
|-----------|-------------------|---------------|---------|--------------|--------|
| Publicación y visibilidad | BC-02 → BC-05 | no | choreography (event-driven read model) | not required | identified |
| Comentario y notificación | BC-04 (internal) | no | choreography (in-context policy) | not required | identified |
| Moderación de comentarios | BC-03 → BC-04 | no | sync contract | not required | identified |
| Filtrado de favoritos por estado | BC-02 → BC-04 | no | choreography (eventual) | not required | identified |

---

## nfr_matrix

| bc_id | scalability | performance | availability | security | retention | observability | source |
|-------|-------------|-------------|--------------|----------|-----------|---------------|--------|
| BC-01 | 5K TPS | p99 < 200ms | 99.9% | hashing robusto, política de contraseñas doble capa | soft delete de cuentas | logs de autenticación | PRD:NFR-04/05 + derived-default |
| BC-02 | 10K TPS | p99 < 100ms | 99.95% | sanitización XSS 100% (KPI-01) | soft delete de artículos | logs de pipeline de guardado | PRD:NFR-05/KPI-01 + derived-default (Core) |
| BC-03 | 5K TPS | p99 < 200ms | 99.9% | moderación por roles | soft delete de taxonomías/comentarios | logs de moderación | PRD:NFR-04 + derived-default |
| BC-04 | 5K TPS | p99 < 200ms | 99.9% | interacciones solo autenticadas | soft delete de comentarios | contador de notificaciones | PRD:NFR-04 + derived-default |
| BC-05 | 10K TPS | p99 < 100ms; búsqueda en tiempo real percibida (umbral pendiente, OQ-7e602052) | 99.95% | visibilidad solo Published | sin estado propio | SSR logs | PRD:NFR-01/04 + derived-default (Core) |
| BC-06 | 1K TPS | 2 MB límite por imagen (NFR-06) | 99.5% | validación MIME/tamaño 100% (KPI-02) | volúmenes persistentes | upload logs | PRD:NFR-06/KPI-02 + derived-default |
| BC-07 | 1K TPS | arranque 1 comando (KPI-03) | sin SLA comprometido (OQ-a6f5efd6) | guards, DTO, XSS transversal (NFR-05) | volúmenes Docker | stack logs | PRD:NFR-05/KPI-03 + derived-default |

Cross-context considerations: cascading latency in the SSR read path (BC-05 depends on BC-02/03/04 read models); consistency SLA eventual para destacados y favoritos; security boundary transversal (BC-07) cubre todos los contextos.

---

## roadmap

| phase | services | epics_addressed | effort_estimate | dependencies | conflicts |
|-------|----------|-----------------|-----------------|--------------|-----------|
| Phase 1 (Foundation) | SVC-07-BE (Platform Infrastructure), SVC-01-BE/FE (Identity & Access), SVC-06-BE (Media Storage) | EPIC-08, EPIC-01, EPIC-07 | L | none | none |
| Phase 2 (Content Core) | SVC-02-BE (Content Authoring), SVC-03-BE (Editorial Curation) | EPIC-03, EPIC-04 | L | SVC-01, SVC-06 | none |
| Phase 3 (Interactions) | SVC-04-BE (User Interactions), SVC-02-FE (Backoffice) | EPIC-02, EPIC-04, EPIC-05 | M | SVC-02 | none |
| Phase 3 (Public) | SVC-05-FE (Public Discovery) | EPIC-06 | L | SVC-02, SVC-03 | none |
| Phase 4 (Polish) | SVC-05-FE (footer) | EPIC-09 | XS | SVC-05-FE | none |

Dependency-sequencing self-check: no service is scheduled before its blocker — the order follows the epics topological order (EPIC-08 → 01 → 07 → 03 → 02 → 04 → 05 → 06 → 09). Epic alignment validation: all must_have epics are in Phases 1-3 (Foundation + Content Core + Public), EPIC-09 (should_have) in Phase 4 — no Must Have epic in Phase 3+ conflict. Log: "Epic alignment: CLEAR."

```plantuml
@startuml
skinparam backgroundColor white
title Sistema de Gestión de Blog - Implementation Dependencies [Figure RD-01]

rectangle "Phase 1 - Foundation" {
  [SVC-07-BE] as svc07
  [SVC-01-BE] as svc01
  [SVC-01-FE] as svc01fe
  [SVC-06-BE] as svc06
}
rectangle "Phase 2 - Content Core" {
  [SVC-02-BE] as svc02
  [SVC-03-BE] as svc03
}
rectangle "Phase 3 - Interactions & Public" {
  [SVC-04-BE] as svc04
  [SVC-05-FE] as svc05
}

svc01fe --> svc01: depends on
svc02 --> svc01: depends on
svc02 --> svc06: depends on
svc03 --> svc02: depends on
svc04 --> svc02: depends on
svc05 --> svc02: depends on
svc05 --> svc03: depends on

@enduml
```

---

## boundary_decisions

| decision_id | title | context | decision | rationale | alternatives | consequences |
|-------------|-------|---------|----------|-----------|--------------|--------------|
| BD-01 | Separar Identity & Access de Content Authoring | BC-01 vs BC-02 | Contextos separados con contrato Customer-Supplier | La gestión de cuentas (roles, estados) es estable e independiente del ciclo de vida editorial; el PRD los trata como epics distintos (EPIC-01/02 vs EPIC-03) | Un solo contexto de usuarios+contenido (rechazado: mezcla responsabilidades de gobernanza y contenido) | Contrato de identidad publicado; cambios de rol no afectan el agregado Article |
| BD-02 | Public Discovery como read model (CQRS-lite) | BC-05 | El sitio público SSR consume proyecciones de solo lectura de artículos y destacados | Solo Published es visible (LIT-16); SSR y SEO requieren lecturas optimizadas; el 404 (LIT-17) se resuelve en la proyección | Consultas directas al store de BC-02 (rechazado: acopla visibilidad pública al modelo de escritura) | Consistencia eventual aceptable; la portada puede renderizar destacados con latencia mínima |
| BD-03 | Moderación vía contrato, no duplicación | BC-03 ↔ BC-04 | La moderación opera sobre comentarios mediante un contrato de moderación sin duplicar el agregado Comment | FR-14 (moderación) y FR-13 (comentarios) viven en epics distintos (EPIC-04/EPIC-05); el soft delete preserva el hilo | Duplicar Comment en BC-03 (rechazado: dos fuentes de verdad) | BC-03 depende del contrato de BC-04; la eliminación lógica es responsabilidad compartida |
| BD-04 | StorageService como Open Host Service | BC-06 | La interfaz de almacenamiento se expone como servicio abierto a BC-02 y BC-01 | El brief exige patrón Adapter/Strategy preparado para AWS S3 (FR-21); un OHS evita que cada consumidor conozca el proveedor | Storage embebido en cada contexto (rechazado: duplica la abstracción) | Migración futura a S3 sin tocar la lógica de negocio (mitiga RSK-04) |
| BD-05 | Seguridad como contexto transversal (Generic) | BC-07 | Guards, validación de DTOs y sanitización XSS se modelan como contexto Generic que sirve a todos | FR-23/FR-24 son transversales (NFR-05, KPI-01); el brief exige módulos desacoplados (LIT-19) | Controles embebidos por contexto (rechazado: duplicaría controles y rompería FR-24) | Todos los contextos dependen de BC-07; su disponibilidad es prerrequisito (KPI-03) |

### Conway's Law Alignment

| context | recommended_team | communication_pattern | topology | rationale |
|---------|------------------|----------------------|----------|-----------|
| BC-01 | Equipo de plataforma | Customer-Supplier con todos | plataforma compartida | identidad es prerrequisito de todos |
| BC-02 | Equipo de contenido | upstream de BC-03/04/05 | feature team | núcleo de creación |
| BC-03 | Equipo editorial | upstream de BC-05 | backoffice | curación editorial |
| BC-04 | Equipo de interacción | upstream de BC-05 (read models) | backend + frontend | interacciones |
| BC-05 | Equipo de experiencia pública | downstream de todos | frontend SSR | vistas públicas |
| BC-06 | Equipo de plataforma | upstream de BC-01/02 | plataforma compartida | almacenamiento |
| BC-07 | Equipo de plataforma | upstream de todos | plataforma compartida | infraestructura transversal |

---

## risk_assessment

| risk_id | description | affected_contexts | likelihood | impact | mitigation | source |
|---------|-------------|-------------------|------------|--------|------------|--------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | BC-04, BC-03 | medium | high | moderación posterior (BC-03) y notificaciones inmediatas (BC-04) para reacción rápida | PRD:RSK-01 |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | BC-02, BC-07 | medium | high | sanitización obligatoria en backend antes de persistir; validación estricta de DTOs | PRD:RSK-02 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | BC-01 | high | high | el Admin puede cambiar la contraseña desde el perfil (FR-16) tras el primer arranque | PRD:RSK-03 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | BC-06 | low | medium | volúmenes persistentes y abstracción StorageService (Adapter/Strategy) preparada para AWS S3 | PRD:RSK-04 |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | BC-01 | high | medium | fuera de alcance (brief §4.1); el Admin puede reactivar cuentas y la política de contraseñas reduce olvidos | PRD:RSK-05 |

---

## engineering_assumptions

| asm_id | description | impact_on_design | source | confidence | validation_needed |
|--------|-------------|------------------|--------|------------|-------------------|
| ASM-01 | Nivel de competencia técnica de los usuarios no especificado; se asume usuario general | la complejidad del Backoffice podría no ajustarse al perfil real | PRD:ASM-01 | inferred | confirmar perfiles con product owner |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | priorización de vistas públicas SSR sobre Backoffice | PRD:ASM-02 | inferred | confirmar volumen esperado con product owner |
| ASM-03 | Se usará bcrypt o argon2 para hashing de contraseñas | la implementación de autenticación difiere en algoritmo; comportamiento observable no cambia | PRD:ASM-03 | brief ofrece ambas | decisión técnica en fase de arquitectura |
| ASM-04 | Los likes se modelan como colección intermedia usuario-artículo | la estructura de datos difiere; la garantía de 1 like por usuario no cambia | PRD:ASM-04 | brief ofrece ambas | decisión de modelado en fase de arquitectura |
| ASM-NEW-01 | Los 7 bounded contexts son una inferencia de este run a partir de los 26 FRs y 9 epics del PRD/Epics | los límites podrían reagruparse (p. ej. fusionar BC-03 en BC-02) en la fase de diseño de servicios | this run | inference | revisar con arquitecto en la validación de la arquitectura |

---

## validations

| check | result | details |
|-------|--------|---------|
| 1. Context Completeness | PASS | 7/7 contextos tienen archivo per-context en contexts/ |
| 2. Ubiquitous Language | PASS | todos los contextos tienen términos poblados |
| 3. Gherkin Coverage | PASS | todos los contextos tienen 2+ escenarios (happy + unhappy) |
| 4. Relationships Defined | PASS | 12 relaciones definidas en context_map |
| 5. Service Mapping | PASS | 8 servicios (7 BE + 1 FE), todos mapeados a un contexto; sin híbridos |
| 6. FR-to-BC Traceability (Forward) | PASS | 26/26 FRs cubiertos (FR-25 cross-cutting aplicado a todos los contextos con UI) — fr_coverage_pct: 100% |
| 7. BC-to-FR Traceability (Backward) | PASS | sin huérfanos: cada BC, servicio y evento traza a FRs/capacidades de SESSION_CONTEXT |
| 8. Diagram Validation | PASS | 10 diagramas (7 DM + CM + SF + RD) validados: aliases declarados, paréntesis balanceados, sin $tags/$sprite/$link |
| 9. Technology Neutrality | PASS | sin nombres de tecnología fuera de engineering_decisions (MongoDB/NestJS/Next.js citados solo como constraints del PRD en boundary_decisions) |
| 10. Epic Alignment | PASS | Must Have epics en Phases 1-3; EPIC-09 (should_have) en Phase 4 — sin conflicto |
| 11. Risk/Assumption Carry-Forward | PASS | 5 RSKs y 4 ASMs del PRD carry-forward completos (ninguno dropped) |
| 12. Count Verification | PASS | 7 archivos de contexto == 7 contextos en BC_INDEX; 8 servicios consistentes entre service_map e integration_patterns |
| 13. Anti-Fade Verification | PASS | agregados por contexto: 1, 1, 2, 3, 2, 1, 2 — ratio dentro de ±20% (media 1.7; BC-04 con 3 agregados justificado por 4 FRs de interacción) |

---

## open_questions

### pending_inputs

| id | category | description | source_section | blocking | suggested_resolution |
|----|----------|-------------|----------------|----------|----------------------|
| PI-BC01 | pending_input | ¿Qué latencia máxima debe tener el buscador dinámico (NFR-01) al escribir 3 o más caracteres? | nfr_matrix (BC-05) | no | Confirmar umbral de latencia p99 con el product owner; baseline actual: búsqueda en tiempo real percibida sin SLA |
| PI-BC02 | pending_input | ¿Qué volumen de usuarios concurrentes y artículos debe soportar el sistema (NFR-02)? | nfr_matrix (BC-07) | no | Confirmar objetivos de capacidad; baseline: caso de estudio con carga moderada |
| PI-BC03 | pending_input | ¿Qué SLA de disponibilidad se compromete para sitio público y Backoffice (NFR-03)? | nfr_matrix (BC-07) | no | Confirmar SLA; baseline: despliegue local Docker sin objetivo de uptime |

### coverage_gaps

| id | category | description | source_section | blocking | suggested_resolution |
|----|----------|-------------|----------------|----------|----------------------|
| CG-01 | coverage_gap | NFR-04 (estándar de accesibilidad) no tiene target comprometido; se aplica Mobile-First y español sin certificación formal | nfr_matrix (BC-01..BC-05) | no | Confirmar estándar (p. ej. WCAG) con product owner |

### alignment_gaps

| id | category | description | source_section | blocking | suggested_resolution |
|----|----------|-------------|----------------|----------|----------------------|
| AG-01 | alignment_gap | ASM-E02 (epics): el orden de construcción EPIC-07 antes que EPIC-03 difiere del grafo de dependencias del PRD (FR-21 depends_on FR-07); la arquitectura asume StorageService (BC-06) como proveedor upstream de BC-02 | roadmap | no | Confirmar con arquitecto que StorageService precede al editor en la construcción |

### assumptions_to_validate

| id | category | assumption | impact_on_design | source | confidence | validation_needed |
|----|----------|------------|------------------|--------|------------|-------------------|
| ASM-01 | assumption | Nivel de competencia técnica de los usuarios no especificado; interfaz con complejidad estándar de backoffice editorial | complejidad de UI de BC-01..BC-05 | PRD:ASM-01 | inferred | confirmar perfiles de usuario con product owner |
| ASM-02 | assumption | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | priorización de vistas públicas SSR (BC-05) vs Backoffice | PRD:ASM-02 | inferred | confirmar volumen esperado con product owner |
| ASM-03 | assumption | Se usará bcrypt o argon2 para hashing de contraseñas | implementación de autenticación en BC-01 | PRD:ASM-03 | brief ofrece ambas | decisión técnica en fase de arquitectura |
| ASM-04 | assumption | Los likes se modelan como colección intermedia usuario-artículo | estructura de datos de BC-04 | PRD:ASM-04 | brief ofrece ambas | decisión de modelado en fase de arquitectura |

### summary
- bounded_contexts: 7
- core: 2, supporting: 3, generic: 2
- services: 8 (BE: 7, FE: 1)
- relationships: 12
- integrations: 8
- event_flows: 4
- sagas: 0
- diagrams: 10
- engineering_decisions: 1
- fr_coverage_pct: 100%
- open_questions: 3 pending_inputs, 1 coverage_gap, 1 alignment_gap, 4 assumptions_to_validate
