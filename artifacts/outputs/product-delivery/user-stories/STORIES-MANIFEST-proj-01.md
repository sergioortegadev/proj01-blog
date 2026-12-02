# Sistema de Gestión de Blog (Headless CMS + SSR) — Stories Manifest
version: 1.0.1
session: proj-01
mode: BUILD
date: 2026-12-02T14:34:11Z
language: es
prd_source: artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md
epics_source: artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md
contract_format: structured
prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
epics_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
prototype_applicability: APPLICABLE
status: draft

---

## story_map

### EPIC-08: Infraestructura y seguridad transversal
- US-08-01-INFRA: Arranque dockerizado del stack completo en un solo comando
- US-08-02-BE: Estructura modular desacoplada del backend NestJS
- US-08-03-BE: Guards de roles y validación estricta de DTOs transversales
- file: epics/epic-08.md

### EPIC-01: Autenticación y cuentas
- US-01-01-BE: Inicio de sesión con JWT en cookies HTTP-only
- US-01-02-BE: Registro público con rol Reader por defecto
- US-01-03-BE: Seed idempotente del usuario administrador
- US-01-04-FE: Vistas de inicio de sesión y registro con guía de política de contraseñas
- US-01-05-BE: Gestión de perfil propio (datos, avatar y contraseña)
- US-01-06-FE: Vista Mi Perfil con edición de datos, avatar y contraseña
- file: epics/epic-01.md

### EPIC-07: Almacenamiento de imágenes
- US-07-01-BE: Subida y almacenamiento de imágenes vía StorageService con límite 2 MB
- file: epics/epic-07.md

### EPIC-03: Ciclo de vida y redacción de artículos
- US-03-01-BE: CRUD de artículos con ciclo de vida Draft/Published/Archived
- US-03-02-BE: Sanitización XSS del contenido del editor antes de persistir
- US-03-03-FE: Formulario de redacción con editor WYSIWYG
- US-03-04-FE: Consola de gestión de artículos con alcance por rol
- file: epics/epic-03.md

### EPIC-02: Administración de usuarios
- US-02-01-BE: API de administración de usuarios (listar, cambiar rol, activar/desactivar)
- US-02-02-FE: Vista de administración de usuarios con buscador y filtros
- file: epics/epic-02.md

### EPIC-04: Curación editorial y taxonomías
- US-04-01-BE: API de taxonomías (Categorías y Tags) con soft delete
- US-04-02-FE: Vistas de gestión de Categorías y Tags
- US-04-03-BE: Asignación de los 3 artículos destacados (featuredPosition)
- US-04-04-BE: Moderación de comentarios (responder y eliminar)
- file: epics/epic-04.md

### EPIC-05: Interacciones de usuario
- US-05-01-BE: Likes con garantía de 1 por usuario
- US-05-02-BE: Favoritos con filtrado automático por estado
- US-05-02-FE: Lista de favoritos del usuario
- US-05-03-BE: Comentarios inmediatos con hilos de respuestas
- US-05-04-BE: Notificaciones internas con contador de no leídas
- US-05-04-FE: Campanita de notificaciones en la barra de navegación
- file: epics/epic-05.md

### EPIC-06: Sitio público SSR
- US-06-01-FE: Portada con destacados 70/15/15 y feed reciente
- US-06-02-FE: Listado paginado de artículos con filtros por Categoría y Tags
- US-06-03-FE: Buscador dinámico en la barra de navegación
- US-06-04-FE: Detalle de artículo público con like, favoritos y comentarios
- US-06-05-FE: Perfil público de creador
- US-06-06-FE: 404 para contenido no publicado
- file: epics/epic-06.md

### EPIC-09: Pie de página legal
- US-09-01-FE: Pie de página global con copyright, enlaces legales y mapa del sitio
- file: epics/epic-09.md

### counts
- total_stories: 33
- by_tag: BE: 17, FE: 15, INFRA: 1, DATA: 0, AI: 0, FS: 0
- stories_per_epic:
  - EPIC-08: 3
  - EPIC-01: 6
  - EPIC-07: 1
  - EPIC-03: 4
  - EPIC-02: 2
  - EPIC-04: 4
  - EPIC-05: 6
  - EPIC-06: 6
  - EPIC-09: 1
- flagged:
  - EPIC-09: 1 story, possible merge — kept as single-story epic (matches upstream EPICS-SPEC structure)

---

## dependencies

| story_id | depends_on | type | risk |
|----------|-----------|------|------|
| US-08-01-INFRA | — | none | — |
| US-08-02-BE | US-08-01-INFRA | technical | module skeleton lives inside the dockerized stack |
| US-08-03-BE | US-08-02-BE | functional | guards/DTO validation apply to the module skeleton |
| US-01-01-BE | US-08-02-BE | functional | auth implements against the module skeleton |
| US-01-02-BE | US-01-01-BE | functional | registration reuses the auth module and password policy |
| US-01-03-BE | US-08-01-INFRA | functional | seed runs during dockerized startup |
| US-01-04-FE | US-01-01-BE, US-01-02-BE | cross_layer | FE blocked until auth API ready |
| US-01-05-BE | US-01-01-BE | functional | profile endpoints require authenticated session |
| US-01-06-FE | US-01-05-BE | cross_layer | FE blocked until profile API ready |
| US-07-01-BE | US-08-02-BE | functional | storage module inside backend skeleton |
| US-03-01-BE | US-01-01-BE | functional | article CRUD requires authenticated roles |
| US-03-02-BE | US-03-01-BE | functional | sanitization runs in the article save pipeline |
| US-03-03-FE | US-03-01-BE, US-03-02-BE, US-07-01-BE | cross_layer | editor blocked until article API + sanitization + image upload ready |
| US-03-04-FE | US-03-01-BE | cross_layer | management console blocked until article API ready |
| US-02-01-BE | US-01-01-BE | functional | user admin requires authenticated Admin sessions |
| US-02-02-FE | US-02-01-BE | cross_layer | FE blocked until user admin API ready |
| US-04-01-BE | US-08-02-BE | functional | taxonomy module inside backend skeleton |
| US-04-02-FE | US-04-01-BE | cross_layer | FE blocked until taxonomy API ready |
| US-04-03-BE | US-03-01-BE | functional | featured selection operates on Published articles |
| US-04-04-BE | US-05-03-BE | functional | moderation operates on existing comments |
| US-05-01-BE | US-03-01-BE | functional | likes apply only to Published articles |
| US-05-02-BE | US-05-01-BE | functional | favorites list filters by article state |
| US-05-02-FE | US-05-02-BE | cross_layer | FE blocked until favorites API ready |
| US-05-03-BE | US-05-01-BE | functional | comments apply only to Published articles |
| US-05-04-BE | US-05-03-BE | functional | notifications fire on comment creation |
| US-05-04-FE | US-05-04-BE | cross_layer | FE blocked until notifications API ready |
| US-06-01-FE | US-04-03-BE, US-03-01-BE | cross_layer | homepage renders curated featured + published articles |
| US-06-02-FE | US-03-01-BE | cross_layer | listing renders Published articles |
| US-06-03-FE | US-06-02-FE | functional | search operates over the published listing |
| US-06-04-FE | US-05-01-BE, US-05-02-BE, US-05-03-BE | cross_layer | detail page integrates like/favorite/comment APIs |
| US-06-05-FE | US-03-01-BE | cross_layer | public profile lists Published articles |
| US-06-06-FE | US-03-01-BE | cross_layer | 404 behavior for non-public articles |
| US-09-01-FE | US-06-01-FE | functional | footer renders on the public pages |

Rules:
- EVERY story ID from story_map has a row. No omissions.
- FE/MOBILE MUST list corresponding BE (cross_layer).
- Types: cross_layer, functional, technical, resource, external, epic_to_epic.

---

## validations

| check | result | details |
|-------|--------|-------|
| completeness | PASS | 33/33 stories from story_map written to epics/epic-01..09.md; every story has scope in/out, business_rules, sourced_constraints, ACs, dod, traceability, status |
| relevance | PASS | every story traces to ≥1 FR of its epic (FR-01..FR-26) and to a persona/JTBD of the EPICS-SPEC |
| id_consistency | PASS | story IDs match story_map verbatim (33/33); AC IDs follow US-XX-YY-AC-ZZ and were machine-verified consistent (0 mismatches) |
| tech_neutrality | PASS | structural mandates only where sourced: LIT-18 (docker command), LIT-19 (module list), LIT-20 (cookies), LIT-10 (storage path), LIT-08/09 (image limit/codes); all in sourced_constraints with source_ref |
| nfr_preservation | PASS | NFR-01 (OQ-7e602052), NFR-02 (OQ-a82971d8), NFR-03 (OQ-a6f5efd6), NFR-04 (OQ-e9c34972), NFR-05, NFR-06 carried into story nfr_dod/fallback_behavior with pending targets preserved |
| rsk_asm_carryforward | PASS | RSK-01 (US-04-04, US-05-03, US-05-04), RSK-02 (US-03-02, US-08-*), RSK-03 (US-01-03, US-01-05, US-01-06), RSK-04 (US-07-01), RSK-05 (US-01-04 out-of-scope); ASM-03 (US-01-01/05), ASM-04 (US-05-01) carried as assumptions |
| persona_coverage | PASS | P-01 (EPIC-01/05/06), P-02 (EPIC-01/03/05/06), P-03 (EPIC-02/04/05), P-04 (EPIC-01/02/04/05/08) — all 4 personas covered |
| kpi_coverage | PASS | KPI-01 → US-03-02-BE, US-08-*; KPI-02 → US-07-01-BE; KPI-03 → US-08-01-INFRA, US-01-03-BE |
| api_path_fidelity | PASS | no API paths invented; only PRD-sourced literals (LIT-10 storage path, LIT-18 docker command) appear, with source_ref |
| anti_fade | PASS | all FR acceptance criteria from the PRD are represented in story ACs with FR-XX-AC-NN citations; no FR dropped or weakened |
| dod_consistency | PASS | DoD per tag: BE → code_review, unit_tests, integration_tests, security_scan, error_handling; FE → code_review, visual_qa, responsive, accessibility; INFRA → code_review, plan_apply_verified, monitoring, rollback_tested |
| ac_minimum | PASS | every story has ≥1 genuine [happy_path] AC first plus ≥1 non-happy-path AC (validation_error, auth_unauthorized, system_failure, api_network_error, visual_states, idempotency) |
| domain_technical_matrix | PASS | BE/INFRA stories include ≥1 [system_failure] and ≥1 [auth_unauthorized] AC; FE stories include ≥1 [api_network_error] and ≥1 [visual_states] AC |
| invest_compliance | PASS | each story independent within its epic, valuable, estimable, small (single sprint), testable with binary ACs |
| story_vs_task | PASS | stories describe user/behavioral value with Given/When/Then ACs, not task lists |
| input_output_count | PASS | 33 stories in, 33 story blocks out; manifest story_map matches per-epic files exactly |
| cross_artifact_id_integrity | PASS | FR/NFR/KPI/JTBD/RSK/ASM/LIT/PI-E ids preserved verbatim from PRD/EPICS-SPEC; no phantom ids (grep-verified) |
| structured_contract | PASS | all stories follow the structured contract: header block, tag/personas/platforms before scope, one-line ACs with [kind] tags, status: complete |
| architecture_authority | PASS | no un-sourced structural mandates; technology names appear only with PRD source_ref (LIT-18/19/20, LIT-08/09/10, ASM-03/04, constraints.technical) |

---

## surface_classification

| story_id | surface | reason |
|----------|---------|--------|
| US-08-01-INFRA | non_ui | INFRA tag; dockerized stack orchestration, no rendered surface |
| US-08-02-BE | non_ui | BE tag; backend module skeleton, no rendered surface |
| US-08-03-BE | non_ui | BE tag; guards and DTO validation, no rendered surface |
| US-01-01-BE | non_ui | BE tag; auth API behavior |
| US-01-02-BE | non_ui | BE tag; registration API behavior |
| US-01-03-BE | non_ui | BE tag; seed script behavior |
| US-01-04-FE | ui | FE tag; login/registration screens with rendered states |
| US-01-05-BE | non_ui | BE tag; profile API endpoints |
| US-01-06-FE | ui | FE tag; Mi Perfil view with forms and visual states |
| US-07-01-BE | non_ui | BE tag; storage/upload API behavior |
| US-03-01-BE | non_ui | BE tag; article CRUD API |
| US-03-02-BE | non_ui | BE tag; sanitization in save pipeline |
| US-03-03-FE | ui | FE tag; WYSIWYG authoring form |
| US-03-04-FE | ui | FE tag; article management console view |
| US-02-01-BE | non_ui | BE tag; user admin API |
| US-02-02-FE | ui | FE tag; user administration view |
| US-04-01-BE | non_ui | BE tag; taxonomy CRUD API |
| US-04-02-FE | ui | FE tag; category/tag management views |
| US-04-03-BE | non_ui | BE tag; featuredPosition assignment API |
| US-04-04-BE | non_ui | BE tag; comment moderation API |
| US-05-01-BE | non_ui | BE tag; likes API |
| US-05-02-BE | non_ui | BE tag; favorites API with state filtering |
| US-05-02-FE | ui | FE tag; favorites list view |
| US-05-03-BE | non_ui | BE tag; comments API with threads |
| US-05-04-BE | non_ui | BE tag; notifications API |
| US-05-04-FE | ui | FE tag; notification bell in navigation bar |
| US-06-01-FE | ui | FE tag; public homepage with featured layout |
| US-06-02-FE | ui | FE tag; paginated public listing with filters |
| US-06-03-FE | ui | FE tag; dynamic search in navigation bar |
| US-06-04-FE | ui | FE tag; article detail page with like/favorite/comment interactions |
| US-06-05-FE | ui | FE tag; public creator profile page |
| US-06-06-FE | ui | FE tag; 404 page for non-public content |
| US-09-01-FE | ui | FE tag; global footer on all public pages |

### rollup
- ui: 15
- non_ui: 18
- prototype_applicability: APPLICABLE

---

## open_questions

### pending_inputs

| id | affected_ids | blocking | type | epic | story_id | field | impact | question | fallback_behavior | source_ref |
|----|--------------|----------|------|------|----------|-------|--------|----------|-------------------|------------|
| (none — no story-level AC, business rule or technical-matrix scenario is blocked by missing input; upstream pending inputs PI-01..PI-07 / PI-E01..PI-E06 are inherited as fallback_behavior, not re-raised) | | | | | | | | | | |

### coverage_gaps

| id | affected_ids | blocking | type | item_id | impact | description | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|--------|-------------|-------------------|------------|
| (none — no coverage gap detected; every FR of the EPICS-SPEC maps to ≥1 story) | | | | | | | | | |

### assumptions_to_validate

| id | affected_ids | blocking | assumption | story_id | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|----------|-----------------|-------------------|-------------------|------------|
| (none — upstream assumptions ASM-01..ASM-04 are carried on the stories that trace to them, not re-raised) | | | | | | | | |

### summary
- total_stories: 33
- by_tag: BE: 17, FE: 15, INFRA: 1, DATA: 0, AI: 0, FS: 0
- epics_decomposed: 9
- pending_inputs: 0
- coverage_gaps: 0
- assumptions: 0
- validations_passed: 19/19
- status: complete
