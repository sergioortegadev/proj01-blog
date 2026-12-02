# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-03: Editorial Curation (Curación editorial y taxonomías)

bc_id: BC-03
subdomain: Supporting
capability: Destacados de portada, taxonomías y moderación de comentarios
fr_ids: [FR-09, FR-10, FR-14]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Destacado (Featured) | Artículo publicado asignado a una posición destacada de portada (1, 2 o 3) | FR-09, LIT-11 |
| featuredPosition | Campo del artículo que marca la posición destacada {1, 2, 3, null} | LIT-21, FR-09 |
| Categoría (Category) | Taxonomía con name, slug único y description | FR-10, LIT-26 |
| Tag | Taxonomía con name, slug único y description | FR-10, LIT-26 |
| Moderación (Moderation) | Responder o eliminar (soft delete) comentarios en cualquier artículo | FR-14 |
| Curación (Curation) | Control editorial del sitio: destacados, taxonomías y moderación | JTBD-04 |
| Soft Delete (Taxonomía/Comentario) | Eliminación lógica (isActive: false) preservando integridad referencial | FR-10, FR-14, TERM-08 |

## Aggregate Roots

### Aggregate: Taxonomy (Taxonomía)
- identity: taxonomyId (slug único; LIT-26)
- invariants:
  - INV-01: el slug de la taxonomía es único (LIT-26) — source: FR-10-AC-01
  - INV-02: toda taxonomía tiene name, slug y description; la eliminación es soft delete (isActive: false) (FR-10-AC-01)
- consistency_rules: la creación/edición/soft delete de una taxonomía es una transacción interna del agregado
- lifecycle: creada y gestionada por Editor/Admin; eliminada lógicamente, nunca físicamente

### Aggregate: FeaturedSelection (Selección de destacados)
- identity: featuredPosition {1, 2, 3}
- invariants:
  - INV-03: exactamente 3 artículos publicados ocupan las posiciones 1, 2 y 3 (LIT-11) — source: FR-09-AC-01
  - INV-04: solo artículos Published pueden ser destacados (FR-09 depends_on FR-06) — source: brief §4.3, §5.1
  - INV-05: featuredPosition ∈ {1, 2, 3, null} (LIT-21)
- consistency_rules: la asignación de posiciones es una transacción interna del agregado; un artículo archivado o desactivado libera su posición
- lifecycle: modificado por Editor/Admin mediante el selector de destacados

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| Category | Taxonomía de primer nivel para clasificar artículos | taxonomyId / slug único | Taxonomy |
| Tag | Taxonomía de etiquetado libre | taxonomyId / slug único | Taxonomy |
| ModerationAction | Respuesta o eliminación (soft delete) de un comentario | moderationActionId | FeaturedSelection (operación sobre BC-04) |

## Entities note
ModerationAction opera sobre comentarios de BC-04 (User Interactions) mediante el contrato de moderación; no duplica el agregado Comment.

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| TaxonomySlug | Identificador único de taxonomía en URL | cadena única | yes |
| FeaturedPosition | Posición destacada {1, 2, 3} | entero 1..3 | yes |
| TaxonomyName | Nombre visible de la taxonomía | texto | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|----------------|----------------|
| FeaturedSelectionChanged | produced | El Editor/Admin reasignó los 3 destacados | positions: [{position, articleId}] |
| CategoryCreated | produced | Categoría creada | taxonomyId, name, slug |
| TagCreated | produced | Tag creada | taxonomyId, name, slug |
| TaxonomyUpdated | produced | Taxonomía editada o soft-deleted | taxonomyId, changedFields |
| CommentModerated | produced | Comentario respondido o eliminado (soft delete) por moderación | commentId, action, moderatorId |

Consumed: Comment (de BC-04) es operado por moderación vía contrato; Article (de BC-02) referenciado por identificador.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| FeaturedSelectionService | Garantiza exactamente 3 posiciones sobre artículos Published | yes |
| ModerationService | Responde o elimina (soft delete) comentarios en cualquier artículo | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| TaxonomyRepository | Taxonomy | findById, findBySlug, listAll, save, softDelete |
| FeaturedSelectionRepository | FeaturedSelection | findByPosition, save, clearPosition |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | presencia de name/slug/description, formato de slug, validación estricta de DTOs |
| Business Rules (Domain) | Domain | unicidad de slug de taxonomía, exactamente 3 destacados sobre Published, moderación solo por roles con permiso (Author/Editor/Admin) |

## Consistency Boundaries

- Internal consistency: la selección de destacados es consistente internamente (3 posiciones); las taxonomías son independientes entre sí
- External sync: los destacados referencian artículos de BC-02 por identificador; la moderación opera sobre comentarios de BC-04 vía contrato de moderación
- Transaction scope: una taxonomía o la selección de destacados por transacción

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Editorial Curation - Domain Model [Figure DM-03]

Container_Boundary(bc03, "Editorial Curation") {
  Component(agg, "Taxonomy (Aggregate Root)", "Domain Model", "Categorías y Tags con slug único") #6db33f
  Component(agg2, "FeaturedSelection (Aggregate Root)", "Domain Model", "3 posiciones destacadas de portada") #1168bd
  Component(vo, "TaxonomySlug", "Value Object", "Slug único de taxonomía") #999999
  Component(svc, "ModerationService", "Service", "Responde o elimina comentarios en cualquier artículo") #6db33f
  Component(repo, "TaxonomyRepository", "Data Access", "Persistencia de taxonomías") #999999
  Component(repo2, "FeaturedSelectionRepository", "Data Access", "Persistencia de destacados") #999999
}

Rel(agg, repo, "persisted by")
Rel(agg2, repo2, "persisted by")
Rel(svc, agg2, "operates on")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Editorial Curation - Curación de destacados [Figure EF-03]

participant "Editor" as editor
participant "Editorial Curation" as bc03
queue "Async Channel" as channel
participant "Public Discovery" as bc05

editor -> bc03: Assign featuredPosition (1, 2, 3)
bc03 -> bc03: Validate Published + exactly 3
bc03 -> channel: Publish FeaturedSelectionChanged
channel -> bc05: Receive FeaturedSelectionChanged

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-04 | usability | Mobile-First y UI en español en las vistas de curación | PRD:NFR-04 |
| NFR-02 | scalability | 5K TPS (derived-default: Supporting) | derived-default |
| NFR-03 | availability | 99.9% (derived-default: Supporting) | derived-default |

## Team Ownership

- suggested_team: Equipo editorial (backend + frontend del Backoffice)
- expertise_required: curación editorial, gestión de taxonomías, moderación de contenido

## Gherkin Specifications

```gherkin
Feature: Selección de destacados (FR-09)

  Scenario: Asignación de los 3 destacados (Happy Path)
    Given un Editor o Admin
    When usa el selector de destacados en la gestión de artículos
    Then asigna exactamente 3 artículos publicados a las posiciones destacadas 1, 2 y 3 (featuredPosition)

  Scenario: Destacado sobre artículo no publicado (Unhappy Path)
    Given un artículo en estado Draft o Archived
    When se intenta asignar a una posición destacada
    Then la operación es rechazada porque solo artículos Published pueden ser destacados
```

```gherkin
Feature: Moderación de comentarios (FR-14)

  Scenario: Respuesta o eliminación en cualquier artículo (Happy Path)
    Given un Author, Editor o Admin
    When modera comentarios (responder o eliminar) en cualquier artículo
    Then puede responder o eliminar (soft delete) comentarios en cualquier artículo

  Scenario: Eliminación lógica de comentario (Unhappy Path)
    Given un comentario inapropiado en un artículo
    When un Editor lo elimina (soft delete)
    Then el comentario deja de mostrarse pero se preserva la integridad referencial del hilo
```
