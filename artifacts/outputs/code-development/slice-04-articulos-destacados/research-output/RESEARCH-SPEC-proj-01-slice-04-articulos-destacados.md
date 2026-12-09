# RESEARCH-SPEC — Project 01 - Blog

version: 1.0.0
session_id: proj-01-slice-04-articulos-destacados
mode: BUILD
build_context: BROWNFIELD
input_mode: FULL_SDLC
research_mode: DISCOVERY
date: 2026-12-09
language: es
scope: slice-04-articulos-destacados (US-03-01-BE, US-03-02-BE, US-04-03-BE)
spec_status: complete
loading_strategy: two-tier

## context_inventory

| artifact | path | contract_mode | hash_status | role |
|---|---|---|---|---|
| Task/custom_message | capability custom_message (US-03-01-BE, US-03-02-BE, US-04-03-BE) | N/A | N/A | authoritative scope constraint |
| PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | partial | N/A (no hash gate run; IDs forward-verified) | FR/NFR/KPI/JTBD/RSK/ASM/LIT source |
| Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | partial | N/A | EPIC-03/EPIC-04 ownership |
| User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-03.md, epic-04.md | structured (per-story rows, no SHA hash fields) | N/A | US-03-01-BE, US-03-02-BE, US-04-03-BE authoritative |
| Test Cases | artifacts/outputs/quality-engineering-design/test-cases | N/A | N/A | missing (OQ-93452b0f: slice defines own coverage, test_case_id [derived]) |
| Architecture | artifacts/outputs/software-architecture/target-architecture/specs/units/unit-02-data.md, unit-03-security.md | structured | N/A | data + security units |
| ADRs | artifacts/outputs/software-architecture/adrs/adrs/adr-001..adr-012 | structured catalog | N/A | decision catalog |
| Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | structured | N/A | BC-02/BC-03 mapping |
| Source | backend/src (NestJS 12.6.3 ESM) | N/A | N/A | BROWNFIELD patterns |
| Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | N/A | N/A | settled decisions + validation commands |

<!-- WFF-SECTION:context_inventory:complete -->

## executive_metrics

| metric | value | source |
|---|---|---|
| user_stories_in_scope | 3 (US-03-01-BE, US-03-02-BE, US-04-03-BE) | custom_message; epic-03.md, epic-04.md |
| epics_in_scope | 2 (EPIC-03, EPIC-04) | EPICS-SPEC-proj-01-20261130.md |
| bounded_contexts | 2 (BC-02 Content Authoring, BC-03 Editorial Curation) | BOUNDARIES-SPEC; ADR-006 |
| adrs_cited | ADR-001, ADR-003, ADR-005, ADR-006, ADR-007, ADR-008, ADR-012 | story traceability + ADR-006 |
| fr_ids | FR-06, FR-07, FR-08, FR-09, FR-23 | PRD |
| nfr_ids | NFR-05 (in scope), NFR-04/NFR-06 (FE-side, out of scope) | PRD |
| kpi_ids | KPI-01 | PRD |
| jtbd_ids | JTBD-03, JTBD-04 | PRD |
| rsk_ids | RSK-02 (in scope) | PRD |
| asm_ids | ASM-01 | PRD |
| personas | P-02 (Author), P-03 (Editor), P-04 (Admin) | PRD personas |
| persona_capability_map | P-02: redacta/gestiona artículos propios; P-03: gestiona todos + destacados; P-04: hereda todo por jerarquía LIT-01 | PRD + roles.constants.ts |
| api_paths_in_scope | /api/v1/articles (CRUD), /api/v1/featured (asignación destacados) | ADR-006 BC-02/BC-03 |
| new_dependencies | sanitize-html ^1.7.0 + @types/sanitize-html (devDep) | ADR-008; unit-03 SPEC-03-03 |
| test_case_coverage | 0 upstream FTCs (OQ-93452b0f); slice defines own coverage with test_case_id [derived] | custom_message; OQ-93452b0f |

<!-- WFF-SECTION:executive_metrics:complete -->

## architecture

| id | decision | source | application_in_slice |
|---|---|---|---|
| ARCH-01 | Monolito modular NestJS (write side) + Next.js SSR read side (CQRS-lite) | ADR-002 | ArticlesModule (BC-02) y FeaturedController (BC-03) en el monolito backend |
| ARCH-02 | Un módulo NestJS por bounded context | ADR-003 | ArticlesModule = BC-02; destacados en BC-03 (/api/v1/featured) |
| ARCH-03 | REST versionado /api/v1, recursos por contexto, DTOs class-validator, errores RFC 7807 en español | ADR-006 | /api/v1/articles, /api/v1/featured; mensajes de error en español (CV-09) |
| ARCH-04 | MongoDB compartida, colecciones por contexto, índices únicos, soft delete universal | ADR-005 | Colección articles con slug único parcial, isActive soft delete |
| ARCH-05 | Seguridad transversal 4 capas: sanitize-html pipeline + Guards jerárquicos + ValidationPipe + MIME/2MB | ADR-008 | Sanitización en pipeline de guardado de artículos (US-03-02-BE) |
| ARCH-06 | Autenticación JWT cookies HTTP-only; claims sub/role/status | ADR-007; OQ-3032e230 | Guards existentes (jwt-auth.guard, roles.guard) reutilizados sin cambios |
| ARCH-07 | StorageService como OHS Adapter/Strategy; read models proyectados in-process | ADR-012 | coverImageUrl guarda URL de /api/v1/images; sin import de StorageModule en ArticlesModule (CV-19b) |
| ARCH-08 | Jerarquía inclusiva Reader < Author < Editor < Admin | LIT-01; roles.constants.ts | @Roles('Author') permite Editor/Admin; @Roles('Editor') permite Admin |

| svc | bc | responsibility | api | nfr |
|---|---|---|---|---|
| SVC-02-BE (ArticlesModule) | BC-02 | CRUD artículos con ciclo de vida Draft/Published/Archived, slug único, soft delete, alcance por rol, sanitización XSS en pipeline | /api/v1/articles | NFR-05 (sanitización 100%, DTOs estrictos) |
| SVC-03-BE (FeaturedController en taxonomies o módulo curation) | BC-03 | Asignación de 3 destacados (featuredPosition 1/2/3) sobre artículos Published | /api/v1/featured | — |

<!-- WFF-SECTION:architecture:complete -->

## requirements_traceability

| req_id | description | priority | owning_epic | in_scope_stories | status |
|---|---|---|---|---|---|
| FR-06 | Ciclo de vida de artículos con estados Draft, Published y Archived; transiciones libres según permisos | must_have | EPIC-03 | US-03-01-BE | complete |
| FR-07 | Creación y edición de artículos con editor enriquecido (backend: pipeline de guardado + sanitización) | must_have | EPIC-03 | US-03-01-BE, US-03-02-BE | complete |
| FR-08 | Gestión de artículos propios (Author) y totales (Editor/Admin) | must_have | EPIC-03 | US-03-01-BE | complete |
| FR-09 | Selección de los 3 artículos destacados de portada (featuredPosition 1/2/3, solo Published) | must_have | EPIC-04 | US-04-03-BE | complete |
| FR-23 | Seguridad de contenido y rutas (sanitización XSS, Guards, DTOs) | must_have | EPIC-03 | US-03-02-BE | complete |
| NFR-05 | Seguridad de aplicación: 100% contenido sanitizado, Guards en 100% rutas, DTOs estrictos | must_have | EPIC-03 | US-03-01-BE, US-03-02-BE | complete |
| KPI-01 | Cobertura de seguridad de contenido: 100% sanitizado antes de persistir; medido con pruebas automatizadas | must_have | EPIC-03 | US-03-02-BE | complete |
| JTBD-03 | Author publica contenido: crear y gestionar artículos con control de ciclo de vida | core_functional | EPIC-03 | US-03-01-BE | complete |
| JTBD-04 | Editor cura contenido: gestiona artículos, taxonomías y destacados | related | EPIC-04 | US-04-03-BE | complete |
| FR-06-AC-02 | Acceso directo a artículo no publicado → 404 | must_have | EPIC-03 | out of scope (render FE, EPIC-06) | deferred |
| FR-09-AC-02 | Render portada destacados 70/15/15 | must_have | EPIC-06 | out of scope (FE) | deferred |

<!-- WFF-SECTION:requirements_traceability:complete -->

## nfr_implementation

| nfr_id | target | mechanism | file/dependency | status |
|---|---|---|---|---|
| NFR-05 | 100% del contenido del editor sanitizado contra XSS antes de persistir | sanitize-html con whitelist estándar aplicado en ArticlesService.create/update antes de model.create / findOneAndUpdate; nunca se persiste sin sanitizar (PAT-03-04) | backend/src/articles/articles.service.ts; dep sanitize-html | complete (ADR-008, unit-03 SPEC-03-03, KPI-01) |
| NFR-05 | 100% de rutas protegidas cubiertas por Guards de roles | @Roles() en cada handler de ArticlesController/FeaturedController; fail-closed (SEC-04): handler sin @Roles deniega | backend/src/articles/articles.controller.ts; common/guards reutilizados | complete (ADR-008) |
| NFR-05 | Validación estricta de DTOs en todos los endpoints | ValidationPipe global ya configurado en main.ts; DTOs con class-validator (whitelist, forbidNonWhitelisted) | backend/src/articles/dto/*.ts | complete (ADR-006, ADR-008) |
| NFR-05 | Validación MIME/tamaño en subidas | out of scope (US-07-01-BE entregado en S3) | — | deferred |
| KPI-01 | 100% sanitizado antes de persistir, medido con pruebas automatizadas | pruebas unitarias/integración del pipeline de sanitización con vectores XSS (script, onerror, javascript:) | backend/src/articles/articles.service.spec.ts | complete (PRD KPI-01) |

<!-- WFF-SECTION:nfr_implementation:complete -->

## implementation_sequencing

| order | story | epic | bc | summary | depends_on | complexity | dod |
|---|---|---|---|---|---|---|---|
| 1 | US-03-01-BE | EPIC-03 | BC-02 | CRUD /api/v1/articles con estados Draft/Published/Archived (transiciones libres según permisos), slug autogenerado y editable, soft delete isActive, alcance por rol (Author solo lo propio; Editor/Admin todo) | S1 esqueleto + S2 auth JWT + S3 taxonomías (categoría/tags por id) | L | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 2 | US-03-02-BE | EPIC-03 | BC-02 | Sanitización XSS obligatoria del contenido del editor en el pipeline de guardado, antes de persistir | US-03-01-BE (mismo pipeline) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 3 | US-04-03-BE | EPIC-04 | BC-03 | API destacados: asigna exactamente 3 artículos Published a posiciones 1/2/3; rechaza no-Published, posición fuera de 1/2/3 o duplicada | US-03-01-BE (colección articles + estados) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |

Out of scope (no investigar ni planificar): US-03-03-FE, US-03-04-FE (EPIC-03 FE), US-04-01-BE/US-04-02-FE (S3), US-04-04-BE (moderación, slice posterior), EPIC-06 render.

<!-- WFF-SECTION:implementation_sequencing:complete -->

## dependencies

| dep | type | version | source | notes |
|---|---|---|---|---|
| sanitize-html | new runtime dep | ^1.7.0 (fijar exacta al instalar) | ADR-008; unit-03 SPEC-03-03; OQ-289a868f/OQ-52dc6792 (whitelist estándar + pruebas de regresión) | única dependencia nueva del slice; llega con US-03-02-BE |
| @types/sanitize-html | new devDep | matching | npm @types | para tsc --noEmit |
| @nestjs/mongoose ^12 / mongoose ^9 | existing | ya instalado | backend/package.json | ArticleSchema con índice único parcial {slug, isActive:true} (patrón OQ-9b776452) |
| class-validator 0.15.1 / class-transformer ^0.5.1 | existing | ya instalado | backend/package.json | DTOs CreateArticleDto/UpdateArticleDto/AssignFeaturedDto |
| common/guards (jwt-auth, roles) + @Roles decorator | existing | — | backend/src/common | reutilizar sin cambios (S2 entregó JWT real) |
| AuthenticatedUser {id, role, status} | existing | — | backend/src/auth/jwt.strategy.ts | para alcance por rol (Author filtra author=id) |
| taxonomies (Category/Tag schemas) | existing | — | backend/src/taxonomies | articles referencian category/tags por id (S3 entregó US-04-01-BE) |
| storage (S3) | existing | — | backend/src/storage | coverImageUrl: URL devuelta por POST /api/v1/images; ArticlesModule NO importa StorageModule (CV-19b, desacoplado) |

<!-- WFF-SECTION:dependencies:complete -->

## complexity_assessment

| story | complexity | drivers | rating_basis |
|---|---|---|---|
| US-03-01-BE | L | CRUD completo + 3 estados con transiciones libres, slug autogenerado/editable con colisión 409, soft delete, alcance por rol en queries (Author filtra author), índice único parcial, paginación | epic-03.md (complexity: L); patrón taxonomies ya probado reduce riesgo |
| US-03-02-BE | M | sanitize-html en pipeline create/update, whitelist estándar, pruebas de regresión de formato (EA-04) | epic-03.md; ADR-008 |
| US-04-03-BE | M | invariante transaccional: exactamente 3 posiciones 1/2/3, rechazo de duplicadas/no-Published; requiere atomicidad (findOneAndUpdate con filtro de estado o transacción) | epic-04.md (complexity: M) |

<!-- WFF-SECTION:complexity_assessment:complete -->

## security_assessment

| id | requirement | mechanism | source | status |
|---|---|---|---|---|
| SEC-01 | Sanitización XSS antes de persistir (RSK-02, FR-23-AC-01, KPI-01) | sanitize-html whitelist estándar en ArticlesService.create/update; el contenido nunca toca el store sin sanitizar (PAT-03-04); guardado falla controlado si sanitización no disponible (US-03-02-AC-03) | ADR-008; unit-03 SPEC-03-03 | complete |
| SEC-02 | Guards de roles fail-closed en 100% de rutas (FR-23-AC-02, SEC-04) | @Roles('Author') en escritura de artículos; @Roles('Editor') en destacados; lectura GET requiere sesión válida (patrón taxonomies); sin @Roles → deniega | ADR-008; common/guards | complete |
| SEC-03 | Alcance por rol (FR-08-AC-01/02) | Author: queries con filtro author=usuario autenticado; Editor/Admin: sin filtro; denegar edición de artículo ajeno (403/404) | US-03-01-BE BR-02 | complete |
| SEC-04 | Validación estricta de DTOs | class-validator con whitelist + forbidNonWhitelisted vía ValidationPipe global | ADR-006/ADR-008 | complete |
| SEC-05 | Sin secretos en logs ni repo (CV-16) | no loggear payloads de artículos ni tokens; errores RFC 7807 sin stack/queries (CV-09, SEC-06) | AGENTS.md | complete |
| SEC-06 | Destacados solo Editor/Admin (US-04-03-AC-03) | @Roles('Editor') en /api/v1/featured; jerarquía inclusiva LIT-01 permite Admin | epic-04.md | complete |

<!-- WFF-SECTION:security_assessment:complete -->

## patterns_conventions

| convention | rule | source (file:lines) |
|---|---|---|
| estructura de módulo | controller + service + dto/ + schemas/ + *.spec.ts por módulo | backend/src/taxonomies/ |
| @Roles por handler | @Roles('Editor') escritura taxonomías; @Roles('Reader') lectura con sesión válida; jerarquía inclusiva | backend/src/taxonomies/taxonomies.controller.ts |
| slug normalizado | minúsculas + trim antes de persistir; índice único parcial {slug, isActive:true}; error 11000 → ConflictException 409 en español | backend/src/taxonomies/taxonomies.service.ts (normalizeSlug, create) |
| soft delete | DELETE → isActive=false, @HttpCode(200), mensaje en español | backend/src/taxonomies/taxonomies.controller.ts |
| errores controlados | BD caída → InternalServerErrorException genérico en español (lazyConnection, US-xx-AC-04) | backend/src/taxonomies/taxonomies.service.ts |
| serialización explícita | función serialize() por controlador, sin exponer documentos crudos | backend/src/taxonomies/taxonomies.controller.ts |
| ESM + Jest | NODE_OPTIONS=--experimental-vm-modules; e2e vía NestFactory directo | AGENTS.md |
| validación de comandos | npx tsc --noEmit; npx jest --ci (NODE_OPTIONS ESM); npx eslint . | context-pack/validation-tools.md |
| comentarios de cabecera | JSDoc en español citando CV/ADR/US en cada archivo | todos los módulos backend/src |

<!-- WFF-SECTION:patterns_conventions:complete -->

## acceptance_criteria

| story | ac_id | type | criterion | test_case_id |
|---|---|---|---|---|
| US-03-01-BE | US-03-01-AC-01 | happy_path | Author/Editor/Admin crea y cambia estado entre Draft/Published/Archived en cualquier dirección según permisos (FR-06-AC-01) | [derived] TC-BE-ART-01 |
| US-03-01-BE | US-03-01-AC-02 | auth_unauthorized | Author no gestiona artículo ajeno (denegado); Editor/Admin sí (FR-08-AC-01/02) | [derived] TC-BE-ART-02 |
| US-03-01-BE | US-03-01-AC-03 | validation_error | slug duplicado, campos ausentes o tipos incorrectos → rechazo con error claro (DTOs estrictos) | [derived] TC-BE-ART-03 |
| US-03-01-BE | US-03-01-AC-04 | system_failure | BD no responde → error controlado sin estado inconsistente | [derived] TC-BE-ART-04 |
| US-03-02-BE | US-03-02-AC-01 | happy_path | contenido legítimo se persiste preservando formato enriquecido esperado (FR-07-AC-02) | [derived] TC-BE-SAN-01 |
| US-03-02-BE | US-03-02-AC-02 | validation_error | HTML malicioso (script, atributos evento, javascript:) → sanitizado antes de persistir (FR-07-AC-02, FR-23-AC-01, KPI-01) | [derived] TC-BE-SAN-02 |
| US-03-02-BE | US-03-02-AC-03 | system_failure | sanitización no disponible → guardado falla controlado sin persistir sin sanitizar | [derived] TC-BE-SAN-03 |
| US-04-03-BE | US-04-03-AC-01 | happy_path | Editor/Admin asigna exactamente 3 artículos Published a posiciones 1/2/3 (FR-09-AC-01) | [derived] TC-BE-FEA-01 |
| US-04-03-BE | US-04-03-AC-02 | validation_error | rechaza artículo no Published, posición fuera de 1/2/3 o duplicada | [derived] TC-BE-FEA-02 |
| US-04-03-BE | US-04-03-AC-03 | auth_unauthorized | sin rol Editor/Admin → denegado por Guard | [derived] TC-BE-FEA-03 |
| US-04-03-BE | US-04-03-AC-04 | system_failure | BD no responde → error controlado sin posiciones inconsistentes | [derived] TC-BE-FEA-04 |

<!-- WFF-SECTION:acceptance_criteria:complete -->

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---|---|---|---|---|---|
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | sanitización obligatoria sanitize-html en pipeline antes de persistir (KPI-01) + DTOs estrictos | complete (mitigado en US-03-02-BE) |
| RSK-02-01 | Whitelist sanitize-html desincronizada con el editor WYSIWYG | medium | medium | pruebas de regresión de formato; sincronización validada en implementación (EA-04, OQ-52dc6792) | complete |
| RSK-01 | Comentarios sin aprobación previa | medium | high | out of scope (US-04-04-BE, slice posterior) | deferred |
| RSK-03 | Credenciales admin semilla conocidas | high | high | out of scope (S2 entregó seed real argon2id) | deferred |

<!-- WFF-SECTION:risks:complete -->

## assumptions

| asm_id | description | impact_if_wrong | status |
|---|---|---|---|
| ASM-01 | Nivel de competencia técnica de usuarios no especificado; interfaz con complejidad estándar de backoffice editorial | complejidad de UI podría no ajustarse (no afecta a este slice BE) | active (OQ-ec8cab4e) |
| ASM-04 | Likes como colección intermedia usuario-artículo | no afecta a este slice (FR-11, slice posterior) | active (OQ-2367b845) |
| ASM-S4-01 [derived] | El editor WYSIWYG (US-03-03-FE) aún no existe; la whitelist estándar de sanitize-html se toma como base y se valida con pruebas de regresión de formato | posible degradación de formato legítimo cuando llegue el editor | assumption (OQ-289a868f, OQ-52dc6792) |
| ASM-S4-02 [derived] | featuredPosition se persiste en el propio documento Article (LIT-21: 1/2/3/null) y la asignación de los 3 destacados es una operación atómica de reemplazo del conjunto | semántica de asignación parcial vs. total podría diferir del FE futuro | assumption |

<!-- WFF-SECTION:assumptions:complete -->

## file_specifications

### core_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/src/articles/schemas/article.schema.ts | ArticleSchema: title, slug (único parcial {slug, isActive:true}), excerpt, content, coverImageUrl, author (ref Account), category (ref Category), tags (ref Tag[]), status enum Draft/Published/Archived (LIT-03), isActive, featuredPosition enum 1/2/3/null (LIT-21), likes, publishedAt, createdAt, updatedAt (LIT-23) | US-03-01-BE | pending |
| backend/src/articles/dto/create-article.dto.ts | CreateArticleDto class-validator estricto (title, excerpt, content, coverImageUrl?, category?, tags?, slug?, status?) | US-03-01-BE | pending |
| backend/src/articles/dto/update-article.dto.ts | UpdateArticleDto (PartialType) | US-03-01-BE | pending |
| backend/src/articles/articles.service.ts | CRUD con: slug autogenerado (title→slug) y editable, colisión 409 (patrón normalizeSlug), transiciones de estado libres según permisos, alcance por rol (Author filtra author=id), soft delete, sanitización sanitize-html de content en create/update (US-03-02-BE) | US-03-01-BE, US-03-02-BE | pending |
| backend/src/articles/articles.controller.ts | /api/v1/articles CRUD: POST @Roles('Author'), GET lista/detalle @Roles('Reader') con alcance por rol, PATCH @Roles('Author') + ownership check, DELETE soft delete @Roles('Author') + ownership | US-03-01-BE | pending |
| backend/src/articles/articles.module.ts | registra Schema Article; sin imports de otros módulos de negocio (CV-19b) | US-03-01-BE | pending (esqueleto existe) |
| backend/src/articles/featured.controller.ts | /api/v1/featured: asigna conjunto de 3 {articleId, position 1/2/3} sobre artículos Published; rechaza no-Published/fuera de rango/duplicada; @Roles('Editor') | US-04-03-BE | pending |
| backend/src/articles/sanitization.ts (o helper en service) | wrapper sanitize-html whitelist estándar (OQ-289a868f); fallo de sanitización → error controlado sin persistir | US-03-02-BE | pending |

### supporting_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/package.json | añadir sanitize-html (versión exacta fijada al instalar) + @types/sanitize-html devDep | US-03-02-BE | pending |

### test_files

| file_path | purpose | story | test_case_ids |
|---|---|---|---|
| backend/src/articles/articles.service.spec.ts | unit: CRUD, slug, estados, alcance por rol, sanitización (vectores XSS + regresión formato), errores BD | US-03-01-BE, US-03-02-BE | TC-BE-ART-01..04, TC-BE-SAN-01..03 |
| backend/src/articles/featured.service.spec.ts (o articles.service.spec) | unit: invariante 3 posiciones, rechazo no-Published/duplicada/fuera de rango | US-04-03-BE | TC-BE-FEA-01..04 |
| backend/test/articles.e2e-spec.ts (patrón NestFactory) | e2e: Guards fail-closed, flujo completo CRUD + destacados | todas | [derived] |

<!-- WFF-SECTION:file_specifications:complete -->

## test_strategy

| level | scope | tooling | coverage_target |
|---|---|---|---|
| unit | ArticlesService (CRUD, slug, estados, alcance rol, sanitización XSS, featured invariantes) | Jest (NODE_OPTIONS=--experimental-vm-modules), mocks de Model | todas las ramas de servicio |
| integration/e2e | Guards fail-closed + flujo CRUD + destacados vía NestFactory directo | supertest contra app real | ACs de cada US |
| security | vectores XSS: <script>, onerror=, javascript:, iframes; regresión de formato legítimo (negrita, enlace, lista, imagen) | pruebas automatizadas de sanitización (KPI-01) | 100% contenido sanitizado |

Comandos (validation-tools.md): `npx tsc --noEmit` (backend/), `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/), `npx eslint .` (backend/). Sin FTCs upstream (OQ-93452b0f): test_case_id [derived].

<!-- WFF-SECTION:test_strategy:complete -->

## sources

| # | source | path | load |
|---|---|---|---|
| 1 | custom_message (scope) | capability prompt | loaded |
| 2 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | loaded (traced sections) |
| 3 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | manifest-level |
| 4 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-03.md, epic-04.md | loaded full |
| 5 | Architecture | artifacts/outputs/software-architecture/target-architecture/specs/units/unit-02-data.md, unit-03-security.md | loaded (traced) |
| 6 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-*.md (catalog) + adr-006 | loaded |
| 7 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | manifest-level |
| 8 | Source | backend/src (taxonomies pattern, common guards, auth strategy, package.json) | loaded (selective) |
| 9 | Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | loaded |
| 10 | Test Cases | artifacts/outputs/quality-engineering-design/test-cases | missing (OQ-93452b0f) |

<!-- WFF-SECTION:sources:complete -->

## validations

| check | result |
|---|---|
| fr_coverage | PASS — FR-06/07/08/09/23 en requirements_traceability; FR-06-AC-02 y FR-09-AC-02 marcados deferred (FE) |
| nfr_id_preservation | PASS — NFR-05 con ID original; NFR-04/NFR-06 fuera de alcance (FE) |
| jtbd_coverage | PASS — JTBD-03, JTBD-04 |
| kpi_coverage | PASS — KPI-01 |
| rsk_carry_forward | PASS — RSK-02 (+RSK-02-01) en risks; RSK-01/RSK-03 deferred con motivo |
| asm_carry_forward | PASS — ASM-01, ASM-04 + 2 derivadas [ASM-S4-01/02] |
| persona_coverage | PASS — P-02/P-03/P-04 en executive_metrics |
| technology_fidelity | PASS — sanitize-html (ADR-008), NestJS 12.6.3, mongoose ^9, class-validator 0.15.1 verificados en backend/package.json |
| api_path_fidelity | PASS — /api/v1/articles, /api/v1/featured según ADR-006 |
| upstream_gap_surfacing | PASS — OQ-93452b0f (FTCs), featured atomicidad → open_questions |
| story_count | PASS — 3 stories in scope |
| anti_fade | PASS — secciones primera/última con densidad comparable |
| adr_cross_reference | PASS — ADR-001..008, 012 citados con rol |
| section_completeness | PASS — 19 secciones |
| cross_section_consistency | PASS — session_id/language/scope uniformes |
| id_uniqueness | PASS |
| source_tags | PASS — cada fila completa cita source |
| bias_detection | PASS — complejidades tomadas de epic files; versiones de package.json/ADR |
| artifact_fidelity | PASS — LIT-03/11/21/23/26, estados, featuredPosition, campos Article preservados verbatim |
| contract_mode_detection | PASS — PRD/Epics partial, Stories structured-sin-hash (ver context_inventory) |
| structured_cross_check | PASS — IDs de stories cruzados contra PRD (LIT/FR/NFR verificados por grep) |
| hash_forward_verification | PASS — sin hashes SHA-256 declarados upstream; verificación por IDs (forward) |
| requirement_to_file_linkage | PASS — SEC-01..06 y NFR-05/KPI-01 mapeados a file_specifications/dependencies |

<!-- WFF-SECTION:validations:complete -->

## open_questions

| id | question | kind | subject | why_it_matters | blocking | assumption_if_unanswered | audience | traces_to |
|---|---|---|---|---|---|---|---|---|
| PI-S4-01 | ¿La asignación de destacados reemplaza el conjunto completo de 3 posiciones en una sola operación atómica, o permite asignación posición a posición? | question | US-04-03-BE API design | define el contrato de /api/v1/featured y la estrategia de atomicidad (transacción vs. updates encadenados); afecta US-04-03-AC-04 (sin posiciones inconsistentes) | false | operación de reemplazo del conjunto completo (PUT /api/v1/featured con 3 pares {articleId, position}), validando Published + unicidad antes de persistir | product_owner | US-04-03-BE |
| PI-S4-02 | ¿Qué código HTTP exacto para "artículo ajeno" cuando un Author intenta editarlo: 403 Forbidden o 404 Not Found (no revelar existencia)? | question | US-03-01-BE error semantics | afecta US-03-01-AC-02 y la superficie de enumeración de recursos | false | 403 Forbidden con mensaje genérico en español (el recurso existe pero no es propio); consistente con fail-closed | architect | US-03-01-BE |
| PI-S4-03 | ¿La lista GET /api/v1/articles para Author incluye artículos en cualquier estado (propios) y para Editor/Admin todos los estados? | question | US-03-01-BE query semantics | FR-08 habla de "gestión" (CRUD + estados), lo que implica ver también Draft/Archived propios; el filtro exacto afecta al FE de gestión | false | sí: gestión ve todos los estados propios (Author) o totales (Editor/Admin); la restricción Published solo aplica a vistas públicas (LIT-16) | product_owner | US-03-01-BE |
| PI-S4-04 | ¿featuredPosition debe limpiarse (null) automáticamente cuando un artículo destacado pasa a Draft/Archived o se desactiva? | question | US-03-01-BE ↔ US-04-03-BE interacción | LIT-21 permite null; si no se limpia, la portada pública podría referenciar artículos no publicados | false | sí: al cambiar estado fuera de Published o soft delete, el servicio limpia featuredPosition a null (invariante LIT-21) | architect | US-03-01-BE, US-04-03-BE |

<!-- WFF-SECTION:open_questions:complete -->
