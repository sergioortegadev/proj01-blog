# Sistema de Gestión de Blog — SVC-02: Content Authoring

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-02-BE |
| bounded_context | BC-02: Content Authoring |
| subdomain_type | Core |
| responsibility | Ciclo de vida (Draft/Published/Archived), redacción con editor enriquecido y sanitización XSS de artículos |
| api_contract | /api/v1/articles (CRUD + transiciones de estado + acciones rápidas), /api/v1/articles?estado=&categoria=&tag= (filtros), paginación por query string — REST/HTTP, JSON, DTOs con class-validator |
| data_ownership | Article (colección propia en el store documental compartido, ADR-005; slug único, soft delete) |
| dependencies | SVC-01-BE (Customer-Supplier, identidad/roles, sync), SVC-06-BE (Open Host Service, imágenes, sync) |
| technology_stack | NestJS 12.x, MongoDB 9.x + Mongoose 9.x, sanitize-html (pipeline de guardado), class-validator, EventEmitter2 (eventos de dominio in-process), pino 10.x |
| nfr_targets | p99 < 100ms; 10K TPS; 99.95% disponibilidad (derived-default, Core, OQ-6fe32970); sanitización XSS 100% (KPI-01, NFR-05); soft delete de artículos; logs del pipeline de guardado (ADR-09) |
| team_ownership | Equipo de contenido |

## horizontal_slicing

- [SVC-02-BE]: Ciclo de vida de artículos, redacción, sanitización XSS en pipeline antes de persistir, slug autogenerado/editable, permisos por rol (Author propio; Editor/Admin total), eventos de dominio in-process (ArticleCreated, ArticlePublished, ArticleArchived)

No hybrid services. (La UI del Backoffice de redacción se entrega con el frontend; el slice BE es el entregable de este servicio.)

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Publicación de artículo con sanitización
  Given un Author autenticado con un artículo en el editor WYSIWYG
  When guarda el artículo con estado Published
  Then el HTML/JSON del contenido es sanitizado contra XSS antes de persistir
  And el evento ArticlePublished se emite para los read models de BC-03, BC-04 y BC-05
```

### unhappy_path

```gherkin
Scenario: Contenido malicioso rechazado
  Given un payload de artículo con script malicioso en el contenido enriquecido
  When se guarda el artículo
  Then el pipeline de sanitización elimina el vector XSS antes de persistir (KPI-01)
  And el sistema permanece consistente sin contenido no sanitizado en el store
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| SVC-01-BE | Customer-Supplier (downstream) | REST/HTTP (JWT cookies HTTP-only) | Identidad y rol del autor |
| SVC-06-BE | Open Host Service (downstream) | REST/HTTP | Rutas de imágenes (portada y contenido) |

Traces: FR-06, FR-07, FR-08; RSK-02; KPI-01; NFR-05; ASM-01; EA-04 (whitelist sanitize-html sincronizada con editor, OQ-52dc6792).
