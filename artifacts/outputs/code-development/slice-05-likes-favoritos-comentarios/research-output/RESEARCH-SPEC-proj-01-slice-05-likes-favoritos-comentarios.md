# RESEARCH-SPEC — Project 01 - Blog

version: 1.0.0
session_id: proj-01-slice-05-likes-favoritos-comentarios
mode: BUILD
build_context: BROWNFIELD
input_mode: FULL_SDLC
research_mode: DISCOVERY
date: 2026-12-09
language: es
scope: slice-05-likes-favoritos-comentarios (US-05-01-BE, US-05-02-BE, US-05-03-BE)
spec_status: complete
loading_strategy: two-tier

## context_inventory

| artifact | path | contract_mode | hash_status | role |
|---|---|---|---|---|
| Task/custom_message | capability custom_message (SOLO US-05-01-BE, US-05-02-BE, US-05-03-BE) | N/A | N/A | authoritative scope constraint |
| PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | partial | N/A (no hash gate run; IDs forward-verified) | FR/NFR/KPI/JTBD/RSK/ASM/LIT source |
| Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | partial | N/A | EPIC-05 ownership (FR-11/12/13/15) |
| User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-05.md | structured (per-story rows, no SHA hash fields) | N/A | US-05-01-BE, US-05-02-BE, US-05-03-BE authoritative |
| Test Cases | artifacts/outputs/quality-engineering-design/test-cases | N/A | N/A | missing (OQ-93452b0f: slice defines own coverage, test_case_id [derived]) |
| Architecture | artifacts/outputs/software-architecture/target-architecture/services/svc-04-user-interactions.md | structured | N/A | SVC-04-BE service card |
| ADRs | artifacts/outputs/software-architecture/adrs/adrs/adr-001..adr-012 | structured catalog | N/A | decision catalog |
| Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/contexts/bc-04-user-interactions.md | structured | N/A | BC-04 aggregates, events, invariants |
| Source | backend/src (NestJS 12.6.3 ESM) | N/A | N/A | BROWNFIELD patterns |
| Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | N/A | N/A | settled decisions + validation commands |

<!-- WFF-SECTION:context_inventory:complete -->

## executive_metrics

| metric | value | source |
|---|---|---|
| user_stories_in_scope | 3 (US-05-01-BE, US-05-02-BE, US-05-03-BE) | custom_message; epic-05.md |
| epics_in_scope | 1 (EPIC-05 Interacciones de usuario) | EPICS-SPEC-proj-01-20261130.md |
| bounded_contexts | 1 (BC-04 User Interactions) | BOUNDARIES-SPEC; ADR-006 |
| adrs_cited | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-009 | story traceability + SVC-04-BE |
| fr_ids | FR-11, FR-12, FR-13, FR-15 | PRD |
| nfr_ids | NFR-05 (in scope, transversal); NFR-04 (FE-side, out of scope) | PRD |
| kpi_ids | — (ningún KPI traza a EPIC-05) | PRD |
| jtbd_ids | JTBD-02 (interactuar con el contenido) | PRD |
| rsk_ids | RSK-01 (comentarios sin aprobación previa) | PRD |
| asm_ids | ASM-04 (likes colección intermedia) | PRD; OQ-2367b845 |
| personas | P-01 (Reader), P-02 (Author), P-03 (Editor), P-04 (Admin) | epic-05.md personas |
| persona_capability_map | P-01: like/favorito/comenta artículos Published; P-02: recibe notificaciones de comentarios en artículos propios; P-03/P-04: heredan por jerarquía LIT-01 | PRD + roles.constants.ts |
| api_paths_in_scope | /api/v1/articles/{id}/likes (POST/DELETE), /api/v1/favorites (GET/POST/DELETE), /api/v1/comments (POST, GET por artículo) | SVC-04-BE api_contract (ADR-006) |
| new_dependencies | @nestjs/event-emitter (EventEmitter2, ADR-004) — única dependencia nueva candidata | ADR-004; SVC-04-BE tech_stack |
| test_case_coverage | 0 upstream FTCs (OQ-93452b0f); slice defines own coverage with test_case_id [derived] | custom_message; OQ-93452b0f |

<!-- WFF-SECTION:executive_metrics:complete -->

## architecture

| id | decision | source | application_in_slice |
|---|---|---|---|
| ARCH-01 | Monolito modular NestJS (write side) + Next.js SSR read side (CQRS-lite) | ADR-002 | CommentsModule y NotificationsModule (BC-04) en el monolito backend |
| ARCH-02 | Un módulo NestJS por bounded context | ADR-003 | CommentsModule = BC-04 (likes/favoritos/comentarios); notificaciones en el mismo BC-04 |
| ARCH-03 | REST versionado /api/v1, recursos por contexto, DTOs class-validator, errores RFC 7807 en español | ADR-006 | /api/v1/articles/{id}/likes, /api/v1/favorites, /api/v1/comments; mensajes de error en español (CV-09) |
| ARCH-04 | MongoDB compartida, colecciones por contexto, índices únicos, soft delete universal | ADR-005 | Colecciones likes (índice único {user, article}, ASM-04 resuelta por ADR-005), favorites, comments, notifications; soft delete de comentarios (isActive) |
| ARCH-05 | Seguridad transversal: Guards jerárquicos + ValidationPipe + sanitización | ADR-008 | Guards en 100% rutas de interacción; DTOs estrictos; contenido de comentario sanitizado antes de persistir |
| ARCH-06 | Autenticación JWT cookies HTTP-only; claims sub/role/status | ADR-007; OQ-3032e230 | Guards existentes (jwt-auth.guard, roles.guard) reutilizados sin cambios |
| ARCH-07 | Eventos de dominio in-process (EventEmitter2), sin broker externo; handlers idempotentes | ADR-004; OQ-866e2f2e, OQ-a745a28d | CommentCreated → NotificationCreated in-process (US-05-04-BE fuera de alcance, pero el evento se emite en US-05-03-BE) |
| ARCH-08 | Jerarquía inclusiva Reader < Author < Editor < Admin | LIT-01; roles.constants.ts | @Roles('Reader') permite interacción a todos los roles autenticados |
| ARCH-09 | Filtrado de favoritos por estado evaluado en cada lectura (consistencia eventual con eventos de BC-02) | BC-04 consistency_rules; ADR-004 | listFavorites filtra por status Published + isActive en la query (INV-03) |

| svc | bc | responsibility | api | nfr |
|---|---|---|---|---|
| SVC-04-BE (CommentsModule + NotificationsModule) | BC-04 | Likes (1 por usuario, índice único {user, article}), favoritos con filtrado por estado, comentarios inmediatos con hilos (parentComment), notificaciones internas | /api/v1/articles/{id}/likes, /api/v1/favorites, /api/v1/comments, /api/v1/notifications | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default, OQ-6fe32970); interacciones solo autenticadas (NFR-05) |

<!-- WFF-SECTION:architecture:complete -->

## requirements_traceability

| req_id | description | priority | owning_epic | in_scope_stories | status |
|---|---|---|---|---|---|
| FR-11 | Likes en artículos publicados (1 por usuario), con posibilidad de quitarlo y contador asociado | must_have | EPIC-05 | US-05-01-BE | complete |
| FR-12 | Lista de Favoritos con filtrado automático por estado | must_have | EPIC-05 | US-05-02-BE | complete |
| FR-13 | Comentarios inmediatos con respuestas (hilos vía parentComment) | must_have | EPIC-05 | US-05-03-BE | complete |
| FR-15 | Notificaciones internas (campanita) | must_have | EPIC-05 | out of scope (US-05-04-BE, slice posterior); el evento CommentCreated se emite en US-05-03-BE | deferred |
| NFR-05 | Seguridad de aplicación: Guards en 100% rutas, DTOs estrictos | must_have | EPIC-08 (transversal) | US-05-01-BE, US-05-02-BE, US-05-03-BE | complete |
| JTBD-02 | interactuar con el contenido | core_functional | EPIC-05 | US-05-01-BE, US-05-02-BE, US-05-03-BE | complete |
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | risk | EPIC-05/EPIC-04 | US-05-03-BE (mitigación: moderación US-04-04-BE + notificaciones US-05-04-BE, fuera de alcance) | complete (mitigación diferida) |
| FR-14 | Moderación de comentarios | must_have | EPIC-04 | out of scope (US-04-04-BE, slice posterior) | deferred |
| FR-25 | Interfaz completamente en español | must_have | cross_cutting | aplica a mensajes de error del API (CV-09) | complete (lado BE) |

<!-- WFF-SECTION:requirements_traceability:complete -->

## nfr_implementation

| nfr_id | target | mechanism | file/dependency | status |
|---|---|---|---|---|
| NFR-05 | 100% de rutas de interacción protegidas por Guards de roles | @Roles('Reader') en cada handler de likes/favoritos/comentarios (jerarquía inclusiva LIT-01: cualquier rol autenticado); fail-closed (SEC-04): handler sin @Roles deniega | backend/src/comments/comments.controller.ts; common/guards reutilizados | complete (ADR-008) |
| NFR-05 | Validación estricta de DTOs en todos los endpoints | ValidationPipe global ya configurado en main.ts; DTOs con class-validator (whitelist, forbidNonWhitelisted) | backend/src/comments/dto/*.ts | complete (ADR-006, ADR-008) |
| NFR-05 | Contenido de comentario sanitizado antes de persistir (superficie XSS de texto enriquecido) | reutilizar sanitizeArticleContent (backend/src/articles/sanitization.ts) o whitelist equivalente en CommentsService.create | backend/src/comments/comments.service.ts; dep sanitize-html (existente) | complete (ADR-008, CV-08) |
| NFR-05 (SVC-04) | p99 < 200ms en interacciones | índice único {user, article} en likes/favorites; queries por articleId/recipient indexados | schemas de likes/favorites/comments/notifications | complete (SVC-04-BE nfr_targets, derived-default) |
| NFR-04 | Mobile-First y UI en español en vistas de interacción | out of scope (US-05-02-FE, US-05-04-FE, slices posteriores) | — | deferred |

<!-- WFF-SECTION:nfr_implementation:complete -->

## implementation_sequencing

| order | story | epic | bc | summary | depends_on | complexity | dod |
|---|---|---|---|---|---|---|---|
| 1 | US-05-01-BE | EPIC-05 | BC-04 | API de likes sobre artículos Published: dar/quitar like con garantía 1 por usuario (colección intermedia con índice único {user, article}, ASM-04 resuelta por ADR-005) y contador asociado | S1 esqueleto + S2 auth JWT + S4 colección articles con estados | M | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 2 | US-05-02-BE | EPIC-05 | BC-04 | API de favoritos: guardar/quitar sobre artículos Published y listado con filtrado automático por estado (solo Published visibles, INV-03) | US-05-01-BE (mismo patrón de colección intermedia) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 3 | US-05-03-BE | EPIC-05 | BC-04 | API de comentarios inmediatos sin aprobación previa sobre artículos Published, con respuestas vía parentComment; emite evento CommentCreated (in-process) | US-05-01-BE (validación de artículo Published compartida) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |

Out of scope (no investigar ni planificar): US-05-02-FE, US-05-04-FE (EPIC-05 FE), US-05-04-BE (notificaciones, slice posterior), US-04-04-BE (moderación, EPIC-04), EPIC-06 render.

<!-- WFF-SECTION:implementation_sequencing:complete -->

## dependencies

| dep | type | version | source | notes |
|---|---|---|---|---|
| @nestjs/event-emitter | new runtime dep (solo si se emite CommentCreated en US-05-03-BE) | ^2.x (fijar exacta al instalar; verificar compatibilidad NestJS 12) | ADR-004; SVC-04-BE tech_stack (EventEmitter2) | única dependencia nueva candidata del slice; si el evento se difiere a US-05-04-BE, no se instala en este slice |
| @nestjs/mongoose ^12 / mongoose ^9 | existing | ya instalado | backend/package.json | Schemas Like/Favorite/Comment con índice único {user, article} (patrón OQ-9b776452) |
| class-validator 0.15.1 / class-transformer ^0.5.1 | existing | ya instalado | backend/package.json | DTOs CreateCommentDto (content, parentComment?) |
| sanitize-html 2.17.5 | existing | ya instalado (S4) | backend/package.json | sanitización de contenido de comentario (CV-08, ADR-008) |
| common/guards (jwt-auth, roles) + @Roles decorator | existing | — | backend/src/common | reutilizar sin cambios (S2 entregó JWT real) |
| AuthenticatedUser {id, role, status} | existing | — | backend/src/auth/jwt.strategy.ts | identidad del usuario para likes/favoritos/comentarios |
| articles (S4) | existing | — | backend/src/articles | validación de artículo Published; ArticlesModule NO importa CommentsModule (CV-19b, desacoplado) |
| users (S2/S3) | existing | — | backend/src/users | Account ref para author/recipient |

<!-- WFF-SECTION:dependencies:complete -->

## complexity_assessment

| story | complexity | drivers | rating_basis |
|---|---|---|---|
| US-05-01-BE | M | colección intermedia likes con índice único {user, article} (11000 → 409), validación de artículo Published, contador (likeCount derivado o campo), idempotencia de like duplicado | epic-05.md (US-05-01-BE); patrón taxonomies/articles ya probado reduce riesgo |
| US-05-02-BE | M | colección intermedia favorites, filtrado por estado en lectura (query con status Published + isActive), sin eventos requeridos en este slice | epic-05.md; mismo patrón que likes |
| US-05-03-BE | M | comentarios inmediatos con hilos (parentComment con validación de existencia y pertenencia al mismo artículo), sanitización de contenido, soft delete futuro (moderación), emisión de evento CommentCreated | epic-05.md (complexity implícita M); RSK-01 mitigación diferida |

<!-- WFF-SECTION:complexity_assessment:complete -->

## security_assessment

| id | requirement | mechanism | source | status |
|---|---|---|---|---|
| SEC-01 | Guards de roles fail-closed en 100% de rutas de interacción (US-05-01-AC-03, US-05-02-AC-03, US-05-03-AC-03) | @Roles('Reader') en cada handler (jerarquía inclusiva LIT-01: Reader/Author/Editor/Admin autenticados); fail-closed (SEC-04): sin @Roles → deniega | ADR-008; common/guards | complete |
| SEC-02 | Interacciones solo sobre artículos Published (INV-02, FR-11/12/13) | validación en servicio: artículo debe existir, isActive=true y status='Published'; si no → error claro en español (400/404) | BC-04 INV-02; FR-11/12/13 | complete |
| SEC-03 | Sanitización de contenido de comentario (superficie XSS) | sanitize-html (whitelist estándar, CV-08) aplicado a content antes de persistir; reutilizar backend/src/articles/sanitization.ts | ADR-008; CV-08 | complete |
| SEC-04 | Validación estricta de DTOs | class-validator con whitelist + forbidNonWhitelisted vía ValidationPipe global; parentComment debe ser ObjectId válido y comentario existente del mismo artículo | ADR-006/ADR-008 | complete |
| SEC-05 | Sin secretos en logs ni repo (CV-16) | no loggear payloads de comentarios ni tokens; errores RFC 7807 sin stack/queries (CV-09, SEC-06) | AGENTS.md | complete |
| SEC-06 | Alcance de notificaciones por destinatario (futuro US-05-04-BE) | cada usuario solo accede a sus propias notificaciones (US-05-04-AC-03) | epic-05.md | deferred (US-05-04-BE) |
| SEC-07 | Like/favorito duplicado no corrompe el contador (US-05-01-AC-05) | índice único {user, article} + manejo de E11000 → respuesta idempotente o 409; contador actualizado en la misma operación | ADR-005; BC-04 INV-01 | complete |

<!-- WFF-SECTION:security_assessment:complete -->

## patterns_conventions

| convention | rule | source (file:lines) |
|---|---|---|
| estructura de módulo | controller + service + dto/ + schemas/ + *.spec.ts por módulo | backend/src/taxonomies/, backend/src/articles/ |
| @Roles por handler | @Roles('Reader') lectura/interacción con sesión válida; jerarquía inclusiva LIT-01 | backend/src/articles/articles.controller.ts |
| índice único parcial | índice único {user, article} en likes/favorites; error 11000 → ConflictException 409 en español (patrón normalizeSlug) | backend/src/taxonomies/taxonomies.service.ts |
| soft delete | isActive=false; comentarios eliminados por moderación (US-04-04-BE futuro) preservan el hilo (INV-07) | backend/src/articles/schemas/article.schema.ts |
| errores controlados | BD caída → InternalServerErrorException genérico en español (lazyConnection, US-xx-AC-04/05) | backend/src/taxonomies/taxonomies.service.ts |
| serialización explícita | función serialize() por controlador, sin exponer documentos crudos | backend/src/taxonomies/taxonomies.controller.ts |
| sanitización centralizada | sanitizeArticleContent en backend/src/articles/sanitization.ts; reutilizable para comentarios | backend/src/articles/sanitization.ts |
| ESM + Jest | NODE_OPTIONS=--experimental-vm-modules; e2e vía NestFactory directo | AGENTS.md |
| validación de comandos | npx tsc --noEmit; npx jest --ci (NODE_OPTIONS ESM); npx eslint . | context-pack/validation-tools.md |
| comentarios de cabecera | JSDoc en español citando CV/ADR/US en cada archivo | todos los módulos backend/src |

<!-- WFF-SECTION:patterns_conventions:complete -->

## acceptance_criteria

| story | ac_id | type | criterion | test_case_id |
|---|---|---|---|---|
| US-05-01-BE | US-05-01-AC-01 | happy_path | usuario autenticado (Reader/Author/Editor/Admin) da like a artículo Published → like registrado y contador incrementado; 2º like del mismo usuario rechazado (FR-11-AC-01, INV-01) | [derived] TC-BE-LIKE-01 |
| US-05-01-BE | US-05-01-AC-02 | happy_path | usuario quita su like → like eliminado y contador decrementado (FR-11-AC-02) | [derived] TC-BE-LIKE-02 |
| US-05-01-BE | US-05-01-AC-03 | auth_unauthorized | visitante sin sesión válida → operación denegada por Guards | [derived] TC-BE-LIKE-03 |
| US-05-01-BE | US-05-01-AC-04 | validation_error | like sobre artículo no Published o inexistente → rechazo con error claro | [derived] TC-BE-LIKE-04 |
| US-05-01-BE | US-05-01-AC-05 | system_failure | BD no responde → error controlado sin dejar el contador inconsistente | [derived] TC-BE-LIKE-04 |
| US-05-02-BE | US-05-02-AC-01 | happy_path | guardar/quitar artículo Published en favoritos → aparece/desaparece de la lista (FR-12-AC-01) | [derived] TC-BE-FAV-01 |
| US-05-02-BE | US-05-02-AC-02 | happy_path | artículo favorito pasa a Archived o se elimina → deja de mostrarse en la lista mientras permanezca en ese estado (FR-12-AC-02, INV-03) | [derived] TC-BE-FAV-02 |
| US-05-02-BE | US-05-02-AC-03 | auth_unauthorized | visitante sin sesión → guardar/quitar/listar denegado por Guards | [derived] TC-BE-FAV-03 |
| US-05-02-BE | US-05-02-AC-04 | system_failure | BD no responde → error controlado sin lista inconsistente | [derived] TC-BE-FAV-04 |
| US-05-03-BE | US-05-03-AC-01 | happy_path | usuario autenticado publica comentario en artículo Published → publicado de forma inmediata sin aprobación previa (FR-13-AC-01, INV-05) | [derived] TC-BE-COM-01 |
| US-05-03-BE | US-05-03-AC-02 | happy_path | respuesta a comentario existente → vinculada mediante parentComment y visible en el hilo (FR-13-AC-02, INV-06) | [derived] TC-BE-COM-02 |
| US-05-03-BE | US-05-03-AC-03 | auth_unauthorized | visitante sin sesión → publicación denegada por Guards | [derived] TC-BE-COM-03 |
| US-05-03-BE | US-05-03-AC-04 | validation_error | contenido vacío o artículo no Published → rechazo con error claro (INV-02) | [derived] TC-BE-COM-04 |
| US-05-03-BE | US-05-03-AC-05 | system_failure | BD no responde → error controlado sin comentarios parciales | [derived] TC-BE-COM-05 |

<!-- WFF-SECTION:acceptance_criteria:complete -->

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---|---|---|---|---|---|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | medium | high | publicación inmediata es requisito (FR-13-AC-01); mitigación diferida: moderación (US-04-04-BE) + notificaciones (US-05-04-BE); sanitización XSS en este slice | complete (mitigación en slices posteriores) |
| RSK-01-01 [derived] | Contenido malicioso (XSS) vía contenido de comentario | medium | medium | sanitización sanitize-html de content antes de persistir (SEC-03, CV-08) | complete |
| RSK-05-01 [derived] | Condición de carrera en like simultáneo duplica contador | low | medium | índice único {user, article} + upsert atómico / manejo E11000; contador derivado de count o actualizado en la misma operación | complete |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | out of scope (mitigado en S4, US-03-02-BE) | deferred |
| RSK-03 | Credenciales admin semilla conocidas | high | high | out of scope (S2 entregó seed real argon2id) | deferred |

<!-- WFF-SECTION:risks:complete -->

## assumptions

| asm_id | description | impact_if_wrong | status |
|---|---|---|---|
| ASM-04 | Likes como colección intermedia usuario-artículo (resuelta por ADR-005: colección likes con índice único {user, article}) | modelo alternativo (array en Article) requeriría refactor de schemas | active (OQ-2367b845) |
| ASM-S5-01 [derived] | El contador de likes se expone como likeCount derivado (count de la colección likes) o campo actualizado atómicamente; la decisión exacta se toma en planificación | el FE futuro podría esperar un shape de respuesta distinto | assumption |
| ASM-S5-02 [derived] | El evento CommentCreated se emite en US-05-03-BE (in-process, ADR-004) aunque su consumidor (notificaciones, US-05-04-BE) llegue en slice posterior | si se difiere, US-05-04-BE tendría que instrumentar CommentsService retroactivamente | assumption |
| ASM-S5-02b [derived] | parentComment solo referencia comentarios activos (isActive=true) del mismo artículo | hilos rotos si la moderación elimina el padre; la visualización del hilo decide cómo renderizar huérfanos | assumption |
| ASM-01 | Nivel de competencia técnica de usuarios no especificado; interfaz con complejidad estándar | no afecta a este slice BE | active (OQ-ec8cab4e) |

<!-- WFF-SECTION:assumptions:complete -->

## file_specifications

### core_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/src/comments/schemas/like.schema.ts | LikeSchema: user (ref Account), article (ref Article), createdAt; índice único compuesto {user, article} (ASM-04, ADR-005, INV-01) | US-05-01-BE | pending |
| backend/src/comments/schemas/favorite.schema.ts | FavoriteSchema: user (ref Account), article (ref Article), createdAt; índice único {user, article} | US-05-02-BE | pending |
| backend/src/comments/schemas/comment.schema.ts | CommentSchema (LIT-24): article (ref Article), author (ref Account), content (sanitizado), parentComment (ref Comment, nullable), isActive (soft delete, INV-07), createdAt/updatedAt | US-05-03-BE | pending |
| backend/src/comments/dto/create-comment.dto.ts | CreateCommentDto class-validator estricto: content (no vacío), parentComment? (ObjectId válido) | US-05-03-BE | pending |
| backend/src/comments/comments.service.ts | lógica de likes (addLike/removeLike con validación Published + índice único + contador), favoritos (add/remove/list con filtrado por estado INV-03), comentarios (create inmediato con sanitización + parentComment válido + evento CommentCreated) | US-05-01-BE, US-05-02-BE, US-05-03-BE | pending |
| backend/src/comments/comments.controller.ts | /api/v1/articles/{id}/likes (POST/DELETE), /api/v1/favorites (GET/POST/DELETE), /api/v1/comments (POST, GET por artículo); @Roles('Reader') en todos; errores en español | US-05-01-BE, US-05-02-BE, US-05-03-BE | pending |
| backend/src/comments/comments.module.ts | registra Schemas Like/Favorite/Comment; sin imports de otros módulos de negocio (CV-19b); valida artículos vía inyección del modelo Article (patrón desacoplado) | todas | pending (esqueleto existe) |

### supporting_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/package.json | añadir @nestjs/event-emitter (versión exacta fijada al instalar) solo si se emite CommentCreated en este slice | US-05-03-BE | pending |
| backend/src/app.module.ts | EventEmitterModule.forRoot() si se instala @nestjs/event-emitter | US-05-03-BE | pending |

### test_files

| file_path | purpose | story | test_case_ids |
|---|---|---|---|
| backend/src/comments/comments.service.spec.ts | unit: likes (1 por usuario, contador, E11000), favoritos (filtrado por estado), comentarios (inmediato, hilos, sanitización, parentComment inválido), errores BD | todas | TC-BE-LIKE-01..04, TC-BE-FAV-01..04, TC-BE-COM-01..05 |
| backend/test/comments.e2e-spec.ts (patrón NestFactory) | e2e: Guards fail-closed, flujo completo like/favorito/comentario | todas | [derived] |

<!-- WFF-SECTION:file_specifications:complete -->

## test_strategy

| level | scope | tooling | coverage_target |
|---|---|---|---|
| unit | CommentsService (likes, favoritos, comentarios, hilos, sanitización, errores BD) | Jest (NODE_OPTIONS=--experimental-vm-modules), mocks de Model | todas las ramas de servicio |
| integration/e2e | Guards fail-closed + flujo like/favorito/comentario vía NestFactory directo | supertest contra app real | ACs de cada US |
| security | vectores XSS en contenido de comentario (<script>, onerror=, javascript:); verificación de Guards sin sesión | pruebas automatizadas de sanitización (CV-08) | 100% contenido de comentario sanitizado |

Comandos (validation-tools.md): `npx tsc --noEmit` (backend/), `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/), `npx eslint .` (backend/). Sin FTCs upstream (OQ-93452b0f): test_case_id [derived].

<!-- WFF-SECTION:test_strategy:complete -->

## sources

| # | source | path | load |
|---|---|---|---|
| 1 | custom_message (scope) | capability prompt | loaded |
| 2 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | loaded (traced sections: FR-11/12/13/15, LIT-22..25, RSK-01) |
| 3 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | manifest-level (EPIC-05 ownership) |
| 4 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-05.md | loaded full |
| 5 | Architecture | artifacts/outputs/software-architecture/target-architecture/services/svc-04-user-interactions.md | loaded full |
| 6 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-*.md (catalog) | loaded (catalog) |
| 7 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/contexts/bc-04-user-interactions.md | loaded full |
| 8 | Source | backend/src (articles pattern, common guards, auth strategy, package.json, app.module) | loaded (selective) |
| 9 | Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | loaded |
| 10 | Test Cases | artifacts/outputs/quality-engineering-design/test-cases | missing (OQ-93452b0f) |

<!-- WFF-SECTION:sources:complete -->

## validations

| check | result |
|---|---|
| fr_coverage | PASS — FR-11/12/13/15 en requirements_traceability; FR-15 y FR-14 marcados deferred con motivo |
| nfr_id_preservation | PASS — NFR-05 con ID original; NFR-04 fuera de alcance (FE) |
| jtbd_coverage | PASS — JTBD-02 |
| kpi_coverage | PASS — ningún KPI traza a EPIC-05 (verificado en EPICS-SPEC) |
| rsk_carry_forward | PASS — RSK-01 (+RSK-01-01, RSK-05-01 derivados) en risks; RSK-02/RSK-03 deferred con motivo |
| asm_carry_forward | PASS — ASM-04, ASM-01 + 3 derivadas [ASM-S5-01/02/02b] |
| persona_coverage | PASS — P-01..P-04 en executive_metrics |
| technology_fidelity | PASS — @nestjs/event-emitter (ADR-004), NestJS 12.6.3, mongoose ^9, class-validator 0.15.1, sanitize-html 2.17.5 verificados en backend/package.json |
| api_path_fidelity | PASS — /api/v1/articles/{id}/likes, /api/v1/favorites, /api/v1/comments según SVC-04-BE (ADR-006) |
| upstream_gap_surfacing | PASS — OQ-93452b0f (FTCs), likeCount shape, evento CommentCreated → open_questions |
| story_count | PASS — 3 stories in scope |
| anti_fade | PASS — secciones primera/última con densidad comparable |
| adr_cross_reference | PASS — ADR-001..009 citados con rol |
| section_completeness | PASS — 19 secciones |
| cross_section_consistency | PASS — session_id/language/scope uniformes |
| id_uniqueness | PASS |
| source_tags | PASS — cada fila completa cita source |
| bias_detection | PASS — complejidades tomadas de epic-05.md; versiones de package.json/ADR |
| artifact_fidelity | PASS — LIT-22/23/24/25, campos Comment (article, author, content, parentComment, isActive), INV-01..07, rutas SVC-04-BE preservados verbatim |
| contract_mode_detection | PASS — PRD/Epics partial, Stories structured-sin-hash (ver context_inventory) |
| structured_cross_check | PASS — IDs de stories cruzados contra PRD (LIT/FR/NFR verificados por grep) |
| hash_forward_verification | PASS — sin hashes SHA-256 declarados upstream; verificación por IDs (forward) |
| requirement_to_file_linkage | PASS — SEC-01..07 y NFR-05 mapeados a file_specifications/dependencies |

<!-- WFF-SECTION:validations:complete -->

## open_questions

| id | question | kind | subject | why_it_matters | blocking | assumption_if_unanswered | audience | traces_to |
|---|---|---|---|---|---|---|---|---|
| PI-S5-01 | ¿El contador de likes se expone como likeCount derivado (count de la colección likes en cada respuesta) o como campo persistido en Article actualizado atómicamente? | question | US-05-01-BE data model | define el shape de respuesta de POST/DELETE likes y la estrategia de consistencia del contador (US-05-01-AC-05: sin contador inconsistente); afecta al FE de EPIC-06 | false | likeCount derivado por count de la colección likes en la respuesta (sin campo persistido); consistencia garantizada por el índice único | architect | US-05-01-BE |
| PI-S5-02 | ¿El evento CommentCreated se emite en US-05-03-BE (requiriendo instalar @nestjs/event-emitter en este slice) o se difiere a US-05-04-BE junto con su consumidor? | question | US-05-03-BE ↔ US-05-04-BE interacción | ADR-004 fija EventEmitter2 para CommentCreated → NotificationCreated; emitirlo ahora evita instrumentar CommentsService retroactivamente, pero añade una dependencia nueva sin consumidor inmediato | false | se emite en US-05-03-BE con @nestjs/event-emitter (ASM-S5-02); el handler de notificaciones llega con US-05-04-BE | architect | US-05-03-BE, US-05-04-BE |
| PI-S5-03 | ¿Qué código HTTP exacto para like sobre artículo no Published o inexistente: 400 Bad Request, 404 Not Found, o 404 solo para inexistente y 400/409 para no-Published? | question | US-05-01-BE/US-05-03-BE error semantics | afecta US-05-01-AC-04 y US-05-03-AC-04 ("error claro") y la superficie de enumeración de recursos | false | 404 para artículo inexistente; 400 BadRequestException con mensaje genérico en español para artículo no Published (no revela estados internos) | architect | US-05-01-BE, US-05-03-BE |
| PI-S5-04 | ¿El listado GET /api/v1/comments de un artículo devuelve solo comentarios activos (isActive=true) ordenados por hilo, y qué forma tiene la respuesta (plana con parentComment o árbol anidado)? | question | US-05-03-BE read model | LIT-24 define campos pero no el shape de lectura del hilo; afecta al FE de detalle de artículo (US-06-04-FE) y a la moderación futura | false | lista plana ordenada por createdAt con parentComment incluido; el árbol lo compone el FE; solo comentarios isActive=true | product_owner | US-05-03-BE |
| PI-S5-05 | ¿La lista GET /api/v1/favorites devuelve artículos completos (con paginación) o solo referencias {articleId}? | question | US-05-02-BE response shape | FR-12 habla de "lista de favoritos" que el FE (US-05-02-FE) renderiza como tarjetas; el shape afecta al contrato del API | false | devuelve artículos completos (populate de Article Published + isActive) con paginación por query string (patrón ADR-006) | product_owner | US-05-02-BE |

<!-- WFF-SECTION:open_questions:complete -->
