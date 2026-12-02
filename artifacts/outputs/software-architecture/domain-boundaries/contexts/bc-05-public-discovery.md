# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-05: Public Discovery (Descubrimiento público SSR)

bc_id: BC-05
subdomain: Core
capability: Sitio público SSR: portada, listado, buscador, perfil público y pie de página
fr_ids: [FR-17, FR-18, FR-19, FR-20, FR-26]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Portada (Homepage) | Vista pública con sección destacada y feed reciente | FR-18 |
| Destacados (Featured) | Los 3 artículos destacados renderizados en portada (70%/15%/15% desktop, columna en móvil) | FR-18, LIT-12, LIT-13 |
| Feed reciente (Recent Feed) | Los últimos 5 artículos publicados en portada | FR-18, LIT-14 |
| Listado (Listing) | Listado paginado de artículos Published ordenado del más reciente al más antiguo, filtrable por Categoría y Tags | FR-19 |
| Buscador dinámico (Dynamic Search) | Búsqueda en la barra de navegación activada a partir de 3 caracteres con resultados en tiempo real | FR-20, LIT-15 |
| Perfil público (Public Profile) | Vista de un creador con foto, nombre, biografía y sus artículos Published | FR-17 |
| Visibilidad pública (Public Visibility) | Solo artículos Published con isActive: true son visibles; acceso directo a no publicados devuelve 404 | LIT-16, LIT-17, FR-06-AC-02 |
| Pie de página (Footer) | Copyright, enlaces legales y mapa del sitio en todas las páginas | FR-26 |
| SSR | Renderizado del lado del servidor para SEO y primera carga | TERM-02 |

## Aggregate Roots

### Aggregate: PublicArticleView (Vista pública de artículo)
- identity: articleId / slug
- invariants:
  - INV-01: solo artículos Published con isActive: true son visibles públicamente (LIT-16) — source: FR-19, FR-06-AC-02
  - INV-02: el acceso directo a un artículo Draft, Archived o eliminado devuelve 404 Not Found (LIT-17) — source: FR-06-AC-02
  - INV-03: el listado es paginado y ordenado del más reciente al más antiguo (FR-19-AC-01)
- consistency_rules: este BC es un read model de proyección; no posee la verdad de los artículos (BC-02) ni de los destacados (BC-03); la visibilidad se evalúa en cada render
- lifecycle: proyección reconstruida en cada render SSR; sin estado propio persistente

### Aggregate: PublicProfileView (Vista de perfil público)
- identity: accountId del creador
- invariants:
  - INV-02: muestra foto, nombre, apellido, biografía y el listado de artículos Published del creador (FR-17-AC-01)
- consistency_rules: proyección de solo lectura sobre datos de BC-01 (perfil) y BC-02 (artículos publicados)
- lifecycle: sin estado propio; render bajo demanda

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| PublicArticleCard | Tarjeta de artículo publicada (título truncado, bajada, imagen) | articleId | PublicArticleView |
| PublicProfile | Perfil público de creador con sus artículos Published | accountId | PublicProfileView |
| FeaturedLayout | Distribución de destacados 70%/15%/15% desktop, columna en móvil | posición 1..3 | PublicArticleView |
| SearchQuery | Consulta del buscador dinámico (activación ≥ 3 caracteres) | queryId | PublicSearchView |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| SearchThreshold | Umbral de activación del buscador | 3 caracteres (LIT-15) | yes |
| FeaturedDistribution | Distribución de destacados en desktop | 70% / 15% / 15% (LIT-12) | yes |
| FeedSize | Tamaño del feed reciente de portada | 5 artículos (LIT-14) | yes |
| TruncationRule | Reglas de truncado de tarjetas destacadas | título 1 línea, bajada 2 líneas (LIT-13) | yes |
| LegalLinks | Enlaces legales del pie de página | Términos y condiciones, Política de privacidad | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| SearchExecuted | produced | Búsqueda dinámica ejecutada con ≥ 3 caracteres | query, resultCount, activatedAt |

Consumed: ArticlePublished / FeaturedSelectionChanged (de BC-02, BC-03) — la portada renderiza destacados y feed; ArticleArchived / ArticleDeactivated (de BC-02) — el acceso directo devuelve 404.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| SearchActivationService | Activa la búsqueda dinámica solo con 3 o más caracteres | yes |
| VisibilityService | Filtra contenido no público (solo Published con isActive: true) | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| PublicArticleReadRepository | PublicArticleView | findFeatured, findRecentFeed, listPublishedWithPagination, filterByTaxonomy, searchByQuery |
| PublicProfileReadRepository | PublicProfile | findByAccountId, listPublishedArticlesByAuthor |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | parámetros de paginación, umbral de búsqueda ≥ 3 caracteres, validación de parámetros de filtro |
| Business Rules (Domain) | Domain | visibilidad pública (solo Published + isActive), 404 para no publicados, activación del buscador con 3 caracteres |

## Consistency Boundaries

- Internal consistency: el read model es consistente con los eventos de publicación; la portada puede mostrar destacados con ligera latencia (consistencia eventual aceptable)
- External sync: proyecta artículos de BC-02, destacados de BC-03 y perfiles de BC-01 mediante contratos publicados; no posee datos maestros
- Transaction scope: sin transacciones propias — es un read model de render

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Public Discovery - Domain Model [Figure DM-05]

Container_Boundary(bc05, "Public Discovery") {
  Component(agg, "PublicArticleView (Read Model)", "Domain Model", "Proyección pública de artículos Published") #1168bd
  Component(agg2, "PublicProfileView (Read Model)", "Domain Model", "Perfil público de creador") #1168bd
  Component(vo, "FeaturedLayout", "Value Object", "Distribución 70/15/15 y truncado") #999999
  Component(svc, "SearchActivationService", "Service", "Activa búsqueda con 3+ caracteres") #6db33f
  Component(svc2, "VisibilityService", "Service", "Filtra solo contenido Published") #6db33f
  Component(repo, "PublicArticleReadRepository", "Data Access", "Proyección pública de artículos") #999999
  Component(repo2, "PublicProfileReadRepository", "Data Access", "Proyección pública de perfiles") #999999
}

Rel(agg, repo, "projected by")
Rel(agg2, repo2, "projected by")
Rel(svc, agg, "activates search on")
Rel(svc2, agg, "filters visibility of")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Public Discovery - Render de portada con destacados [Figure EF-06]

participant "Visitante" as visitor
participant "Public Discovery" as bc05
queue "Async Channel" as channel
participant "Content Authoring" as bc02
participant "Editorial Curation" as bc03

bc02 -> channel: Publish ArticlePublished
bc03 -> channel: Publish FeaturedSelectionChanged
channel -> bc05: Receive events
visitor -> bc05: Request homepage
bc05 --> visitor: Featured (70/15/15) + Recent feed (5)

@enduml
```

```plantuml
@startuml
skinparam backgroundColor white
title Public Discovery - Buscador dinámico [Figure EF-07]

participant "Visitante" as visitor
participant "Public Discovery" as bc05

visitor -> bc05: Type query (>= 3 chars)
bc05 -> bc05: Activate dynamic search
bc05 -> bc05: SearchByQuery (real-time perceived)
bc05 --> visitor: Suggestions / results

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-01 | performance | búsqueda en tiempo real percibida desde 3 caracteres; umbral de latencia pendiente (OQ-7e602052) | PRD:NFR-01 |
| NFR-04 | usability | Mobile-First y UI en español en todas las vistas públicas | PRD:NFR-04 |
| NFR-02 | scalability | 10K TPS (derived-default: Core) | derived-default |
| NFR-03 | availability | 99.95% (derived-default: Core) | derived-default |

## Team Ownership

- suggested_team: Equipo de experiencia pública (frontend SSR + backend de proyecciones)
- expertise_required: SSR y SEO, read models, búsqueda dinámica, Mobile-First

## Gherkin Specifications

```gherkin
Feature: Portada con destacados y feed reciente (FR-18)

  Scenario: Render de portada (Happy Path)
    Given la portada pública
    When se renderiza
    Then muestra la sección destacada (3 artículos según FR-09) y debajo el feed con los últimos 5 artículos publicados

  Scenario: Acceso directo a artículo no público (Unhappy Path)
    Given un artículo Draft, Archived o eliminado
    When se accede por URL directa
    Then el frontend devuelve una página 404 Not Found
```

```gherkin
Feature: Buscador dinámico (FR-20)

  Scenario: Activación con 3 caracteres (Happy Path)
    Given un visitante o usuario autenticado
    When escribe 3 caracteres en el buscador
    Then se activa y muestra sugerencias/resultados en tiempo real

  Scenario: Umbral no alcanzado (Unhappy Path)
    Given el buscador
    When se escribe menos de 3 caracteres
    Then no se activa la búsqueda dinámica
```
