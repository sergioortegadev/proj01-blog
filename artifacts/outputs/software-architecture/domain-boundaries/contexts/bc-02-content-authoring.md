# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-02: Content Authoring (Ciclo de vida y redacción de artículos)

bc_id: BC-02
subdomain: Core
capability: Ciclo de vida, redacción y gestión de artículos
fr_ids: [FR-06, FR-07, FR-08]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Artículo (Article) | Pieza de contenido con título, bajada, contenido enriquecido, portada, categoría, tags, slug y estado | FR-07, LIT-23 |
| Ciclo de vida (Lifecycle) | Estados Draft, Published y Archived con transiciones libres según permisos | FR-06, LIT-03 |
| Editor enriquecido (WYSIWYG) | Editor de contenido enriquecido con soporte de imágenes y portada | FR-07, TERM-14 |
| Slug | Identificador único del artículo en URL, autogenerado y editable | FR-07, TERM-11 |
| Bajada (Excerpt) | Resumen corto del artículo mostrado en tarjetas y listados | FR-07, TERM-10 |
| Alcance por rol (Role Scope) | Author gestiona solo sus artículos; Editor/Admin gestionan la totalidad | FR-08-AC-01/02 |
| Soft Delete (Artículo) | Desactivación lógica (isActive: false) preservando integridad referencial | FR-08-AC-03, TERM-08 |
| Sanitización (Sanitization) | Limpieza del HTML/JSON del editor contra XSS antes de persistir | FR-07-AC-02, KPI-01 |

## Aggregate Roots

### Aggregate: Article (Artículo)
- identity: articleId (slug único como identificador en URL; LIT-23)
- invariants:
  - INV-01: el slug es único en el sistema (LIT-23: slug único) — source: FR-07
  - INV-02: el estado pertenece a {Draft, Published, Archived} y puede transicionar en cualquier dirección según permisos del rol (LIT-03) — source: FR-06-AC-01
  - INV-03: el contenido HTML/JSON proveniente del editor es sanitizado contra XSS antes de persistir (FR-07-AC-02, FR-23-AC-01)
  - INV-04: un artículo con estado {Draft, Archived} o eliminado (isActive: false) no es accesible públicamente — devuelve 404 (FR-06-AC-02, LIT-17)
  - INV-05: solo artículos Published son visibles públicamente (isActive: true) (LIT-16) — source: FR-19
- consistency_rules: el estado, el contenido y la taxonomía del artículo cambian en una transacción interna del agregado; la visibilidad pública se deriva del estado
- lifecycle: creado por Author/Editor/Admin en Draft; publicado o archivado según permisos; desactivado por soft delete; nunca borrado físicamente

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| Article | Pieza de contenido con ciclo de vida y contenido enriquecido | articleId / slug único | Article |
| Authorship | Vínculo entre artículo y su autor (alcance por rol) | pertenece a Article | Article |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| ArticleStatus | Estado del ciclo de vida | {Draft, Published, Archived} | yes |
| Slug | Identificador único en URL, autogenerado y editable | cadena única | yes |
| Excerpt | Bajada mostrada en tarjetas y listados | texto corto | yes |
| SanitizedContent | Contenido enriquecido sanitizado contra XSS | HTML/JSON | yes |
| FeaturedPosition | Posición destacada de portada | {1, 2, 3, null} (LIT-21) | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| ArticleCreated | produced | Artículo creado en estado Draft | articleId, slug, authorId, status |
| ArticlePublished | produced | Artículo pasó a estado Published | articleId, slug, publishedAt |
| ArticleArchived | produced | Artículo pasó a estado Archived | articleId, slug |
| ArticleUpdated | produced | Contenido o metadatos del artículo editados | articleId, changedFields |
| ArticleDeactivated | produced | Artículo desactivado por soft delete | articleId, deactivatedBy |

Consumed: ArticlePublished (de este mismo contexto) es consumido por BC-04 (Interacciones) y BC-05 (Descubrimiento público) — ver manifest.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| SanitizationService | Sanitiza el HTML/JSON del editor contra XSS antes de persistir (KPI-01, NFR-05) | yes |
| SlugService | Autogenera y valida la unicidad del slug | yes |
| ArticleScopeService | Resuelve el alcance de gestión por rol (propios vs. totales) | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| ArticleRepository | Article | findById, findBySlug, findByAuthor, listAllWithPagination, save, changeStatus, softDelete |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | presencia de título, formato de slug, validación estricta de DTOs (NFR-05) |
| Business Rules (Domain) | Domain | transiciones de estado según permisos, sanitización XSS obligatoria, unicidad de slug, alcance por rol en gestión |

## Consistency Boundaries

- Internal consistency: estado, slug y contenido dentro del agregado Article; la transición de estado y la publicación del evento son atómicas
- External sync: la categoría y los tags referencian taxonomías de BC-03 por identificador (contrato publicado); el autor referencia la cuenta de BC-01 por identificador
- Transaction scope: un artículo por transacción; la sanitización ocurre dentro del pipeline de guardado

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Content Authoring - Domain Model [Figure DM-02]

Container_Boundary(bc02, "Content Authoring") {
  Component(agg, "Article (Aggregate Root)", "Domain Model", "Ciclo de vida Draft/Published/Archived") #1168bd
  Component(entity, "Authorship", "Domain Model", "Vínculo autor-artículo con alcance por rol") #6db33f
  Component(vo, "ArticleStatus", "Value Object", "Draft / Published / Archived") #999999
  Component(vo2, "SanitizedContent", "Value Object", "HTML/JSON sanitizado contra XSS") #999999
  Component(svc, "SanitizationService", "Service", "Sanitiza contenido contra XSS") #6db33f
  Component(svc2, "SlugService", "Service", "Autogenera y valida slug único") #6db33f
  Component(svc3, "ArticleScopeService", "Service", "Alcance de gestión por rol") #6db33f
  Component(repo, "ArticleRepository", "Data Access", "Persistencia de artículos") #999999
}

Rel(agg, entity, "contains")
Rel(agg, repo, "persisted by")
Rel(svc, agg, "sanitizes content of")
Rel(svc2, agg, "operates on")
Rel(svc3, agg, "scopes access to")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Content Authoring - Publicación de artículo [Figure EF-02]

participant "Author" as author
participant "Content Authoring" as bc02
queue "Async Channel" as channel
participant "Public Discovery" as bc05

author -> bc02: Save Article (status=Published)
bc02 -> bc02: Sanitize content (XSS)
bc02 -> channel: Publish ArticlePublished
channel -> bc05: Receive ArticlePublished

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-05 | security | 100% del contenido del editor sanitizado contra XSS antes de persistir; validación estricta de DTOs | PRD:NFR-05 |
| KPI-01 | security | 100% de cobertura de sanitización medida en el pipeline de guardado | PRD:KPI-01 |
| NFR-04 | usability | Mobile-First y UI en español en el Backoffice de redacción | PRD:NFR-04 |
| NFR-02 | scalability | 10K TPS (derived-default: Core) | derived-default |
| NFR-03 | availability | 99.95% (derived-default: Core) | derived-default |

## Team Ownership

- suggested_team: Equipo de contenido (backend + frontend del Backoffice)
- expertise_required: modelado de ciclo de vida, sanitización de contenido, control de acceso por rol

## Gherkin Specifications

```gherkin
Feature: Ciclo de vida de artículos (FR-06)

  Scenario: Transición de estado según permisos (Happy Path)
    Given un Author, Editor o Admin
    When crea o edita un artículo
    Then puede asignar y cambiar su estado entre Draft, Published y Archived en cualquier dirección según permisos

  Scenario: Acceso directo a artículo no público (Unhappy Path)
    Given un artículo en estado Draft, Archived o eliminado (isActive: false)
    When se accede por URL directa
    Then el frontend devuelve una página 404 Not Found
```

```gherkin
Feature: Redacción con editor enriquecido (FR-07)

  Scenario: Guardado con contenido sanitizado (Happy Path)
    Given un Author redacta un artículo en el formulario con editor WYSIWYG
    When guarda el artículo con título, bajada, contenido, portada, categoría, tags, slug y estado
    Then el HTML/JSON es sanitizado para prevenir XSS antes de persistir

  Scenario: Contenido malicioso (Unhappy Path)
    Given contenido HTML malicioso en el editor enriquecido
    When se guarda el artículo
    Then el HTML es sanitizado para prevenir XSS y el contenido persistido es seguro
```
