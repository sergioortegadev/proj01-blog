# Sistema de Gestión de Blog — SVC-03: Editorial Curation

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-03-BE |
| bounded_context | BC-03: Editorial Curation |
| subdomain_type | Supporting |
| responsibility | Destacados de portada (exactamente 3, posiciones 1/2/3), taxonomías (Categorías y Tags) y moderación de comentarios |
| api_contract | /api/v1/featured (GET/PUT selección de destacados), /api/v1/categories, /api/v1/tags (CRUD con slug único), /api/v1/moderation (responder/eliminar comentarios) — REST/HTTP, JSON, DTOs con class-validator |
| data_ownership | Taxonomy (Category, Tag), FeaturedSelection, ModerationAction (colecciones propias en el store documental compartido, ADR-005) |
| dependencies | SVC-02-BE (Customer-Supplier, artículos Published, async), SVC-04-BE (Customer-Supplier, contrato de moderación sobre comentarios, sync) |
| technology_stack | NestJS 12.x, MongoDB 9.x + Mongoose 9.x, class-validator, EventEmitter2 (FeaturedSelectionChanged in-process), pino 10.x |
| nfr_targets | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default, OQ-6fe32970); moderación por roles (NFR-05); soft delete de taxonomías y comentarios moderados; logs de moderación (ADR-09) |
| team_ownership | Equipo editorial |

## horizontal_slicing

- [SVC-03-BE]: Lógica de destacados (featuredPosition 1/2/3 sobre artículos Published), CRUD de taxonomías con slug único, moderación de comentarios vía contrato sin duplicar el agregado Comment (BD-03), eventos in-process

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Selección de los 3 destacados de portada
  Given un Editor autenticado y 3 artículos en estado Published
  When asigna featuredPosition 1, 2 y 3
  Then la portada pública renderiza los 3 destacados en el orden asignado
  And el evento FeaturedSelectionChanged se emite para la proyección de portada
```

### unhappy_path

```gherkin
Scenario: Selección de destacado sobre artículo no publicado
  Given un Editor intenta asignar featuredPosition a un artículo en estado Draft
  When se envía la selección
  Then el sistema rechaza la operación porque solo artículos Published pueden ser destacados
  And la selección previa permanece intacta
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| SVC-02-BE | Customer-Supplier (downstream) | Evento in-process (ArticlePublished/ArticleArchived) + REST | Estado de artículos para destacados y moderación |
| SVC-04-BE | Customer-Supplier (downstream) | REST/HTTP (contrato de moderación) | Comentarios a moderar (soft delete, respuestas) |

Traces: FR-09, FR-10, FR-14; RSK-01; BD-03; LIT-11, LIT-21, LIT-26.
