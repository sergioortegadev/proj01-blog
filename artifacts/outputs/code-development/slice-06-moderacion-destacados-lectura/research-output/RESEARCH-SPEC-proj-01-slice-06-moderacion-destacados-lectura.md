# RESEARCH-SPEC — Project 01 - Blog

version: 1.0.0
session_id: proj-01-slice-06-moderacion-destacados-lectura
mode: BUILD
build_context: BROWNFIELD
input_mode: FULL_SDLC
research_mode: DISCOVERY
date: 2026-12-09
language: es
scope: slice-06-moderacion-destacados-lectura (US-05-04-BE, US-04-04-BE, US-02-01-BE)
spec_status: draft
loading_strategy: two-tier

## context_inventory

| artifact | path | contract_mode | hash_status | role |
|---|---|---|---|---|
| Task/custom_message | capability custom_message (SOLO US-05-04-BE, US-04-04-BE, US-02-01-BE; orden US-05-04-BE -> US-04-04-BE -> US-02-01-BE) | N/A | N/A | authoritative scope constraint |
| PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | partial | N/A (no hash gate run; IDs forward-verified) | FR-05/14/15, NFR-05, RSK-01, LIT-01/02/22/24/25 source |
| Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | partial | N/A | EPIC-05 (FR-15), EPIC-04 (FR-14), EPIC-02 (FR-05) ownership |
| User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-05.md, epic-04.md, epic-02.md | structured (per-story rows, no SHA hash fields) | N/A | US-05-04-BE, US-04-04-BE, US-02-01-BE authoritative |
| Test Cases | artifacts/outputs/quality-engineering-design/test-cases | N/A | N/A | missing (OQ-93452b0f: slice defines own coverage, test_case_id [derived]) |
| Architecture | artifacts/outputs/software-architecture/target-architecture/services/svc-04-user-interactions.md, svc-03-editorial-curation.md, svc-01-identity-access.md | structured | N/A | SVC-04-BE/SVC-03-BE/SVC-01-BE service cards |
| ADRs | artifacts/outputs/software-architecture/adrs/adrs/adr-001..adr-012 | structured catalog | N/A | decision catalog |
| Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/contexts/bc-04-user-interactions.md, bc-03-editorial-curation.md, bc-01-identity-access.md | structured | N/A | BC-04/BC-03/BC-01 aggregates, events, invariants |
| Source | backend/src (NestJS 12.6.3 ESM) | N/A | N/A | BROWNFIELD patterns; S5 CommentsService ya emite CommentCreated |
| Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | N/A | N/A | settled decisions + validation commands |

<!-- WFF-SECTION:context_inventory:complete -->

## executive_metrics

| metric | value | source |
|---|---|---|
| user_stories_in_scope | 3 (US-05-04-BE, US-04-04-BE, US-02-01-BE) | custom_message; epic-05.md, epic-04.md, epic-02.md |
| epics_in_scope | 3 (EPIC-05 Interacciones, EPIC-04 Curación editorial, EPIC-02 Administración de usuarios) | EPICS-SPEC-proj-01-20261130.md |
| bounded_contexts | 3 (BC-04 User Interactions, BC-03 Editorial Curation, BC-01 Identity & Access) | BOUNDARIES-SPEC; ADR-003/ADR-006 |
| adrs_cited | ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-009 | story traceability + SVC-04-BE/SVC-03-BE/SVC-01-BE |
| fr_ids | FR-15 (notificaciones), FR-14 (moderación), FR-05 (administración de usuarios) | PRD; EPICS-SPEC ownership |
| nfr_ids | NFR-05 (in scope, transversal); NFR-04 (FE-side, out of scope) | PRD |
| kpi_ids | — (ningún KPI traza a EPIC-05/EPIC-04/EPIC-02) | PRD; EPICS-SPEC |
| jtbd_ids | JTBD-02 (interactuar), JTBD-03 (gestionar mi presencia), JTBD-04 (curar y controlar), JTBD-05 (gobernar cuentas) | PRD; epic-02/04/05.md |
| rsk_ids | RSK-01 (comentarios sin aprobación previa; mitigación = moderación + notificaciones, ambas en este slice) | PRD; epic-04/05 rsk_refs |
| asm_ids | ASM-01 (competencia técnica estándar) | PRD; epic-02 asm_refs |
| personas | P-01 (Reader), P-02 (Author), P-03 (Editor), P-04 (Admin) | epic-02/04/05 personas |
| persona_capability_map | P-02/P-03/P-04: reciben notificaciones de comentarios (US-05-04-BE); P-02/P-03/P-04: moderan comentarios en cualquier artículo (US-04-04-BE); P-04: administra usuarios (US-02-01-BE); P-01: sin capacidades nuevas en este slice | epic-02/04/05 + roles.constants.ts |
| api_paths_in_scope | /api/v1/notifications (GET contador, PUT marcar leídas), /api/v1/moderation (responder/eliminar comentarios), /api/v1/admin/users (listar, cambiar rol, activar/desactivar) | SVC-04-BE, SVC-03-BE, SVC-01-BE api_contract (ADR-006) |
| new_dependencies | ninguna — @nestjs/event-emitter 12.0.3 ya instalado en S5 (OQ-f8e11838) | backend/package.json |
| test_case_coverage | 0 upstream FTCs (OQ-93452b0f); slice defines own coverage with test_case_id [derived] | custom_message; OQ-93452b0f |

<!-- WFF-SECTION:executive_metrics:complete -->

## architecture

| id | decision | source | application_in_slice |
|---|---|---|---|
| ARCH-01 | Monolito modular NestJS (write side) + Next.js SSR read side (CQRS-lite) | ADR-002 | NotificationsModule (BC-04), moderación (BC-03 vía contrato sobre BC-04) y admin de usuarios (BC-01) en el monolito backend |
| ARCH-02 | Un módulo NestJS por bounded context | ADR-003 | NotificationsModule = BC-04 (notificaciones); moderación opera sobre el agregado Comment de BC-04 vía contrato (BD-03, sin duplicar); admin de usuarios en UsersModule (BC-01) |
| ARCH-03 | REST versionado /api/v1, recursos por contexto, DTOs class-validator, errores RFC 7807 en español | ADR-006 | /api/v1/notifications, /api/v1/moderation, /api/v1/admin/users; mensajes de error en español (CV-09) |
| ARCH-04 | MongoDB compartida, colecciones por contexto, índices únicos, soft delete universal | ADR-005 | Colección notifications (LIT-25); soft delete de comentarios (isActive, INV-07); soft delete de cuentas (status Inactive, LIT-02) |
| ARCH-05 | Seguridad transversal: Guards jerárquicos + ValidationPipe + sanitización | ADR-008 | @Roles('Reader') en notificaciones (solo propias), @Roles('Author') en moderación (jerarquía inclusiva: Author/Editor/Admin), @Roles('Admin') en admin de usuarios; DTOs estrictos |
| ARCH-06 | Autenticación JWT cookies HTTP-only; claims sub/role/status | ADR-007; OQ-3032e230 | Guards existentes (jwt-auth.guard, roles.guard) reutilizados sin cambios |
| ARCH-07 | Eventos de dominio in-process (EventEmitter2), sin broker externo; handlers idempotentes | ADR-004; OQ-866e2f2e, OQ-a745a28d, OQ-673eb53e | CommentsService ya emite CommentCreated (S5); US-05-04-BE añade el handler NotificationCreated in-process; fallo de notificación no bloquea la creación del comentario (US-05-04-AC-04) |
| ARCH-08 | Jerarquía inclusiva Reader < Author < Editor < Admin | LIT-01; roles.constants.ts | @Roles('Author') permite moderar a Author/Editor/Admin; @Roles('Admin') solo Admin; @Roles('Reader') en notificaciones propias |
| ARCH-09 | Moderación como contrato entre BC-03 y BC-04 sin duplicar el agregado Comment | SVC-03-BE horizontal_slicing; BD-03 | endpoints /api/v1/moderation en módulo de interacciones (BC-04) con @Roles('Author'); BC-03 no duplica el agregado Comment |
| ARCH-10 | Filtrado de favoritos por estado evaluado en cada lectura (consistencia eventual con eventos de BC-02) | BC-04 consistency_rules; ADR-004 | ya implementado en S5 (listFavorites); sin cambios en este slice |

| svc | bc | responsibility | api | nfr |
|---|---|---|---|---|
| SVC-04-BE (NotificationsModule) | BC-04 | Notificaciones internas al crearse un comentario (para autor del artículo y editores/admins) con mensaje descriptivo en español; contador de no leídas; marcar como leídas (isRead) | /api/v1/notifications (GET contador, PUT marcar leídas) | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default, OQ-6fe32970); cada usuario solo accede a sus propias notificaciones (US-05-04-AC-03) |
| SVC-03-BE (contrato de moderación sobre BC-04) | BC-03 | Moderación de comentarios: responder y eliminar (soft delete) en cualquier artículo | /api/v1/moderation (responder/eliminar) | p99 < 200ms; moderación por roles (NFR-05); soft delete preservando el hilo (INV-07); logs de moderación (ADR-09) |
| SVC-01-BE (UsersModule admin) | BC-01 | Administración de usuarios: listado con búsqueda y filtro por rol/estado, cambio de rol entre 4 niveles, desactivación/reactivación (soft delete) | /api/v1/admin/users (listar, cambiar rol, activar/desactivar) | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default); fail-closed Admin-only (NFR-05) |

<!-- WFF-SECTION:architecture:complete -->

## requirements_traceability

| req_id | description | priority | owning_epic | in_scope_stories | status |
|---|---|---|---|---|---|
| FR-15 | Notificaciones internas (campanita): generación al crearse un comentario para autor del artículo y editores/admins, contador de no leídas, marcar como leídas (isRead) | must_have | EPIC-05 | US-05-04-BE | complete |
| FR-14 | Moderación de comentarios (responder y eliminar con soft delete) | must_have | EPIC-04 | US-04-04-BE | complete |
| FR-05 | Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar) | must_have | EPIC-02 | US-02-01-BE | complete |
| NFR-05 | Seguridad de aplicación: Guards en 100% rutas, DTOs estrictos | must_have | EPIC-08 (transversal) | US-05-04-BE, US-04-04-BE, US-02-01-BE | complete |
| JTBD-02 | interactuar con el contenido | core_functional | EPIC-05 | US-05-04-BE | complete |
| JTBD-03 | gestionar mi presencia | core_functional | EPIC-05 | US-05-04-BE (notificaciones propias) | complete |
| JTBD-04 | curar y controlar el contenido del sitio | core_functional | EPIC-04 | US-04-04-BE | complete |
| JTBD-05 | gobernar las cuentas de la plataforma | core_functional | EPIC-02 | US-02-01-BE | complete |
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | risk | EPIC-05/EPIC-04 | US-05-04-BE (notificaciones) + US-04-04-BE (moderación) — ambas mitigaciones en este slice | complete (mitigación cerrada en este slice) |
| FR-11/12/13 | Likes, favoritos, comentarios | must_have | EPIC-05 | entregados en S5 (US-05-01/02/03-BE); este slice solo consume el evento CommentCreated | complete (S5) |
| FR-25 | Interfaz completamente en español | must_have | cross_cutting | aplica a mensajes de error y mensajes de notificación del API (CV-09) | complete (lado BE) |

<!-- WFF-SECTION:requirements_traceability:complete -->

## nfr_implementation

| nfr_id | target | mechanism | file/dependency | status |
|---|---|---|---|---|
| NFR-05 | 100% de rutas nuevas protegidas por Guards de roles | @Roles('Reader') en handlers de notificaciones (solo propias), @Roles('Author') en moderación (jerarquía inclusiva LIT-01: Author/Editor/Admin), @Roles('Admin') en admin de usuarios; fail-closed (SEC-04): handler sin @Roles deniega | backend/src/notifications/notifications.controller.ts, backend/src/users/users.controller.ts; common/guards reutilizados | complete (ADR-008) |
| NFR-05 | Validación estricta de DTOs en todos los endpoints nuevos | ValidationPipe global ya configurado en main.ts; DTOs con class-validator (whitelist, forbidNonWhitelisted) | backend/src/notifications/dto/*.ts, backend/src/users/dto/*.ts | complete (ADR-006, ADR-008) |
| NFR-05 (SVC-04) | p99 < 200ms en notificaciones | índice {recipient, isRead} en notifications; contador por countDocuments | schema notification.schema.ts | complete (SVC-04-BE nfr_targets, derived-default) |
| NFR-05 (SVC-01) | Fail-closed Admin-only en /api/v1/admin/users | @Roles('Admin') en cada handler; jerarquía LIT-01 en roles.constants.ts | backend/src/users/users.controller.ts | complete (ADR-008, SEC-04) |
| NFR-05 (SVC-03) | Moderación por roles | @Roles('Author') en /api/v1/moderation (Author/Editor/Admin por jerarquía inclusiva) | backend/src/comments/moderation.controller.ts | complete (ADR-008) |
| NFR-05 (US-05-04-AC-04) | Fallo de notificación no bloquea la creación del comentario | handler de CommentCreated captura errores de BD y los registra (pino) sin propagar; el comentario ya está persistido | backend/src/notifications/notifications.service.ts | complete (ADR-004, US-05-04-AC-04) |
| NFR-04 | Mobile-First y UI en español en vistas de interacción/moderación/admin | out of scope (US-05-04-FE, US-02-02-FE, slices posteriores) | — | deferred |

<!-- WFF-SECTION:nfr_implementation:complete -->

## implementation_sequencing

| order | story | epic | bc | summary | depends_on | complexity | dod |
|---|---|---|---|---|---|---|---|
| 1 | US-05-04-BE | EPIC-05 | BC-04 | Notificaciones internas al crearse un comentario (para autor del artículo y editores/admins) con mensaje descriptivo en español; endpoints de contador de no leídas y marcar como leídas (isRead); handler in-process de CommentCreated (ya emitido por CommentsService en S5, OQ-673eb53e); fallo de notificación no bloquea el comentario (US-05-04-AC-04) | S5 CommentsService emite CommentCreated + @nestjs/event-emitter 12.0.3 instalado; colección articles (S4) para resolver el autor del artículo | M | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 2 | US-04-04-BE | EPIC-04 | BC-03→BC-04 (contrato) | Moderación de comentarios: responder (crea respuesta con parentComment) y eliminar (soft delete isActive) en cualquier artículo; @Roles('Author') | US-05-04-BE (mismo módulo de interacciones; el evento CommentCreated también notifica respuestas de moderación) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |
| 3 | US-02-01-BE | EPIC-02 | BC-01 | API de administración de usuarios: listado con búsqueda y filtro por rol/estado, cambio de rol (LIT-01), desactivación/reactivación (LIT-02, soft delete); @Roles('Admin') | S2 auth JWT real (identidad y roles); UsersModule existente (S3 perfil) | M | code_review, unit_tests, integration_tests, security_scan, error_handling |

Out of scope (no investigar ni planificar): US-05-04-FE (campanita), US-02-02-FE (vista admin), US-04-02-FE, EPIC-06 render, vistas de moderación dedicadas (no definidas; opera desde gestión de artículos).

<!-- WFF-SECTION:implementation_sequencing:complete -->

## dependencies

| dep | type | version | source | notes |
|---|---|---|---|---|
| @nestjs/event-emitter | existing | 12.0.3 (ya instalado en S5, OQ-f8e11838) | backend/package.json | handler de CommentCreated en NotificationsModule; sin dependencias nuevas en este slice |
| @nestjs/mongoose ^12 / mongoose ^9 | existing | ya instalado | backend/package.json | Schema Notification (LIT-25) con índice {recipient, isRead} |
| class-validator 0.15.1 / class-transformer ^0.5.1 | existing | ya instalado | backend/package.json | DTOs de moderación y admin de usuarios |
| common/guards (jwt-auth, roles) + @Roles decorator | existing | — | backend/src/common | reutilizar sin cambios (S2 entregó JWT real) |
| AuthenticatedUser {id, role, status} | existing | — | backend/src/auth/jwt.strategy.ts | identidad para notificaciones propias y moderación |
| comments (S5) | existing | — | backend/src/comments | CommentsService ya emite CommentCreated (payload commentId, articleId, authorId, parentComment); moderación reutiliza CommentsService/CommentModel |
| articles (S4) | existing | — | backend/src/articles | resolver author del artículo para destinatarios de notificación; ArticlesModule NO importa NotificationsModule (CV-19b) |
| users (S2/S3) | existing | — | backend/src/users | Account ref para recipient/author; UsersModule ampliado con rutas admin (BC-01) |
| sanitize-html 2.17.5 | existing | ya instalado (S4) | backend/package.json | sanitización del contenido de respuestas de moderación (CV-08, ADR-008) |

<!-- WFF-SECTION:dependencies:complete -->

## complexity_assessment

| story | complexity | drivers | rating_basis |
|---|---|---|---|
| US-05-04-BE | M | handler in-process de CommentCreated (idempotente, no bloqueante), resolución de destinatarios (autor del artículo + editores/admins, excluyendo al autor del comentario), mensaje descriptivo en español, endpoints contador/marcar leídas con acceso restringido al propietario (US-05-04-AC-03) | epic-05.md (US-05-04-BE); evento ya emitido en S5 reduce riesgo |
| US-04-04-BE | M | moderación en cualquier artículo (sin restricción de propiedad), respuesta = comentario con parentComment (reutiliza validación de hilo de S5), soft delete isActive preservando el hilo (INV-07), sanitización del contenido de respuesta | epic-04.md (US-04-04-BE); patrón createComment ya probado reduce riesgo |
| US-02-01-BE | M | listado con búsqueda y filtro por rol/estado (paginación ADR-006), cambio de rol con enum LIT-01, desactivación/reactivación con enum LIT-02, fail-closed Admin-only, protección de auto-desactivación del propio Admin | epic-02.md (complexity implícita S-M); patrón UsersService ya probado |

<!-- WFF-SECTION:complexity_assessment:complete -->

## security_assessment

| id | requirement | mechanism | source | status |
|---|---|---|---|---|
| SEC-01 | Guards de roles fail-closed en 100% de rutas nuevas (US-05-04-AC-03, US-04-04-AC-02, US-02-01-AC-03) | @Roles('Reader') notificaciones (solo propias), @Roles('Author') moderación, @Roles('Admin') admin usuarios; fail-closed (SEC-04): sin @Roles → deniega | ADR-008; common/guards | complete |
| SEC-02 | Notificaciones solo accesibles por su destinatario (US-05-04-AC-03) | queries de contador/marcar leídas filtradas por recipient = usuario autenticado; nunca aceptar recipient del cliente | epic-05.md US-05-04-AC-03 | complete |
| SEC-03 | Moderación solo para Author/Editor/Admin en cualquier artículo (US-04-04-AC-02) | @Roles('Author') (jerarquía inclusiva LIT-01); Reader o sin sesión → denegado | ADR-008; roles.constants.ts | complete |
| SEC-04 | Admin-only en /api/v1/admin/users (US-02-01-AC-03) | @Roles('Admin'); jerarquía inclusiva garantiza que solo Admin pasa | ADR-008; roles.constants.ts | complete |
| SEC-05 | Validación estricta de DTOs | class-validator con whitelist + forbidNonWhitelisted vía ValidationPipe global; role ∈ LIT-01, status ∈ LIT-02, parentComment ObjectId válido y comentario activo del mismo artículo | ADR-006/ADR-008 | complete |
| SEC-06 | Sanitización de contenido de respuestas de moderación (superficie XSS) | sanitize-html (whitelist estándar, CV-08) aplicado a content antes de persistir; reutilizar backend/src/articles/sanitization.ts | ADR-008; CV-08 | complete |
| SEC-07 | Sin secretos en logs ni repo (CV-16) | no loggear payloads ni tokens; errores RFC 7807 sin stack/queries (CV-09, SEC-06); logs de moderación sin contenido de comentario | AGENTS.md; ADR-09 | complete |
| SEC-08 | Soft delete de comentario preserva el hilo (INV-07) | eliminar = isActive:false; el hilo (parentComment de respuestas) se preserva; respuestas a comentario inactivo rechazadas (US-04-04-AC-03) | BC-04 INV-07; LIT-24 | complete |
| SEC-09 | Cambio de rol/estado con valores fuera del enum rechazado (US-02-01-AC-04) | DTOs con enum LIT-01/LIT-02; cuenta inexistente → 404 en español | LIT-01, LIT-02; ADR-006 | complete |
| SEC-10 | Cuenta Inactive no puede iniciar sesión (BR-02 de US-02-01-BE) | login ya valida status (S2); desactivación solo cambia status a Inactive (soft delete, integridad referencial preservada) | LIT-02; BC-01 INV-03 | complete (login ya existente) |

<!-- WFF-SECTION:security_assessment:complete -->

## patterns_conventions

| convention | rule | source (file:lines) |
|---|---|---|
| estructura de módulo | controller + service + dto/ + schemas/ + *.spec.ts por módulo | backend/src/taxonomies/, backend/src/articles/, backend/src/comments/ |
| @Roles por handler | @Roles('Reader') interacción propia; @Roles('Author') moderación; @Roles('Admin') administración; jerarquía inclusiva LIT-01 | backend/src/comments/comments.controller.ts, backend/src/users/users.controller.ts |
| eventos in-process | @OnEvent(COMMENT_CREATED_EVENT) handler idempotente; fallo capturado y logueado (pino) sin propagar (US-05-04-AC-04) | backend/src/comments/comments.service.ts (COMMENT_CREATED_EVENT, línea 34) |
| soft delete | isActive=false en comentarios (INV-07); status='Inactive' en cuentas (LIT-02) | backend/src/comments/schemas/comment.schema.ts, backend/src/users/schemas/ |
| errores controlados | BD caída → InternalServerErrorException genérico en español (lazyConnection, US-xx-AC-04/05) | backend/src/taxonomies/taxonomies.service.ts |
| serialización explícita | función serialize() por controlador, sin exponer documentos crudos ni passwordHash | backend/src/taxonomies/taxonomies.controller.ts, backend/src/users/users.controller.ts |
| sanitización centralizada | sanitizeArticleContent en backend/src/articles/sanitization.ts; reutilizable para respuestas de moderación | backend/src/articles/sanitization.ts |
| índices de consulta | índice {recipient, isRead} en notifications; índice {article, isActive, createdAt} ya existente en comments | backend/src/comments/schemas/comment.schema.ts (línea 45) |
| ESM + Jest | NODE_OPTIONS=--experimental-vm-modules; e2e vía NestFactory directo | AGENTS.md |
| validación de comandos | npx tsc --noEmit; npx jest --ci (NODE_OPTIONS ESM); npx eslint . | context-pack/validation-tools.md |
| comentarios de cabecera | JSDoc en español citando CV/ADR/US en cada archivo | todos los módulos backend/src |

<!-- WFF-SECTION:patterns_conventions:complete -->

## acceptance_criteria

| story | ac_id | type | criterion | test_case_id |
|---|---|---|---|---|
| US-05-04-BE | US-05-04-AC-01 | happy_path | dado un Author, Editor o Admin | cuando se crea un comentario en un artículo | entonces se genera una notificación interna para el autor del artículo y los editores/admins, con mensaje descriptivo en español (FR-15-AC-01, INV-08) | [derived] TC-BE-NOTIF-01 |
| US-05-04-BE | US-05-04-AC-02 | happy_path | dado un usuario con notificaciones | cuando consulta sus notificaciones vía API | entonces obtiene el contador de no leídas y puede marcarlas como leídas (isRead) (FR-15-AC-02) | [derived] TC-BE-NOTIF-02 |
| US-05-04-BE | US-05-04-AC-03 | auth_unauthorized | dada una petición de notificaciones sin sesión válida | cuando se procesa | entonces es denegada por la capa de Guards; cada usuario solo accede a sus propias notificaciones | [derived] TC-BE-NOTIF-03 |
| US-05-04-BE | US-05-04-AC-04 | system_failure | dada una BD que no responde al crearse un comentario | cuando se intenta generar la notificación | entonces el comentario se publica y el fallo de notificación se gestiona sin bloquear la creación del comentario | [derived] TC-BE-NOTIF-04 |
| US-04-04-BE | US-04-04-AC-01 | happy_path | dado un Author, Editor o Admin | cuando modera comentarios (responder o eliminar) en cualquier artículo | entonces puede responder o eliminar (soft delete) comentarios en cualquier artículo (FR-14-AC-01, INV-07) | [derived] TC-BE-MOD-01 |
| US-04-04-BE | US-04-04-AC-02 | auth_unauthorized | dado un usuario Reader o sin sesión válida | cuando intenta responder o eliminar un comentario de un artículo ajeno | entonces la operación es denegada por el Guard de roles | [derived] TC-BE-MOD-02 |
| US-04-04-BE | US-04-04-AC-03 | validation_error | dada una respuesta con contenido vacío o sobre un comentario inexistente/inactivo | cuando se procesa la petición | entonces la validación la rechaza con un error claro | [derived] TC-BE-MOD-02 |
| US-04-04-BE | US-04-04-AC-04 | system_failure | dada una BD que no responde | cuando se intenta responder o eliminar un comentario | entonces la petición falla con error controlado sin dejar el comentario en estado inconsistente | [derived] TC-BE-MOD-03 |
| US-02-01-BE | US-02-01-AC-01 | happy_path | dado un usuario Admin autenticado | cuando accede a la administración de usuarios vía API | entonces obtiene el listado de todos los usuarios registrados con búsqueda y filtro por rol/estado (FR-05-AC-01) | [derived] TC-BE-ADM-01 |
| US-02-01-BE | US-02-01-AC-02 | happy_path | dado un usuario Admin | cuando cambia el rol de una cuenta entre Reader, Author, Editor y Admin | entonces el nuevo rol se aplica y persiste (FR-05-AC-02) | [derived] TC-BE-ADM-02 |
| US-02-01-BE | US-02-01-AC-03 | auth_unauthorized | dado un usuario autenticado sin rol Admin | cuando intenta listar usuarios, cambiar un rol o cambiar el estado de una cuenta | entonces la operación es denegada por el Guard de roles | [derived] TC-BE-ADM-03 |
| US-02-01-BE | US-02-01-AC-04 | validation_error | dado un cambio de rol o estado con un valor fuera del enum permitido o sobre una cuenta inexistente | cuando se procesa la petición | entonces la validación estricta de DTOs la rechaza con un error claro | [derived] TC-BE-ADM-03 |
| US-02-01-BE | US-02-01-AC-05 | system_failure | dada una BD que no responde | cuando se intenta listar o modificar un usuario | entonces la petición falla con error controlado sin dejar la cuenta en estado inconsistente | [derived] TC-BE-ADM-04 |

<!-- WFF-SECTION:acceptance_criteria:complete -->

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---|---|---|---|---|---|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | medium | high | mitigación cerrada en este slice: notificaciones inmediatas (US-05-04-BE) + moderación posterior (US-04-04-BE); sanitización XSS ya en S5 | complete (mitigación en este slice) |
| RSK-S6-01 [derived] | Handler de notificaciones degrada la creación de comentarios (fallo de BD en notificación bloquea el comentario) | low | high | handler captura errores y los registra con pino sin propagar; el comentario ya está persistido (US-05-04-AC-04, ADR-004) | complete |
| RSK-S6-02 [derived] | Admin se desactiva a sí mismo dejando la plataforma sin administración | low | medium | rechazar auto-desactivación y auto-cambio de rol del propio Admin (validación en servicio); decisión exacta en planificación | complete |
| RSK-S6-03 [derived] | Moderador responde a un comentario inactivo/eliminado rompiendo el hilo | low | low | validación: parentComment debe ser comentario activo (isActive=true) del mismo artículo (US-04-04-AC-03, INV-07) | complete |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | out of scope (mitigado en S4, US-03-02-BE); respuestas de moderación sanitizadas en este slice (SEC-06) | deferred |
| RSK-03 | Credenciales admin semilla conocidas | high | high | out of scope (S2 entregó seed real argon2id) | deferred |

<!-- WFF-SECTION:risks:complete -->

## assumptions

| asm_id | description | impact_if_wrong | status |
|---|---|---|---|
| ASM-01 | Nivel de competencia técnica de usuarios no especificado; interfaz con complejidad estándar de backoffice | no afecta a este slice BE | active (OQ-ec8cab4e) |
| ASM-S6-01 [derived] | Los destinatarios de la notificación son: autor del artículo + todas las cuentas con rol Editor o Admin activas, excluyendo al autor del comentario (evita auto-notificación); la exclusión del autor del comentario es una decisión de planificación | destinatarios duplicados o auto-notificación del comentarista | assumption |
| ASM-S6-02 [derived] | El campo type de Notification (LIT-25) toma el valor 'comment' para notificaciones de comentario; el enum exacto se fija en planificación | FE futuro (campanita US-05-04-FE) podría esperar otros valores de type | assumption |
| ASM-S6-03 [derived] | "Marcar como leídas" opera por notificación individual (PUT con id) o masiva (todas); la decisión exacta se toma en planificación | shape del endpoint PUT /api/v1/notifications | assumption |
| ASM-S6-04 [derived] | La moderación "responder" crea un comentario normal con parentComment (mismo agregado Comment, INV-06), no una entidad ModerationAction persistida separada; ModerationAction de BC-03 es la operación, no un agregado persistido | modelo de datos de respuestas de moderación | assumption |
| ASM-S6-05 [derived] | El listado admin de usuarios devuelve cuentas sin passwordHash (serialización explícita) con paginación por query string (patrón ADR-006) | exposición de datos sensibles (CV-16) | assumption |

<!-- WFF-SECTION:assumptions:complete -->

## file_specifications

### core_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/src/notifications/schemas/notification.schema.ts | NotificationSchema (LIT-25): recipient (ref Account), type, referenceId, message (español), isRead; índice {recipient, isRead} (INV-04/INV-09) | US-05-04-BE | pending |
| backend/src/notifications/dto/*.ts | DTOs class-validator estrictos para marcar leídas (isRead) | US-05-04-BE | pending |
| backend/src/notifications/notifications.service.ts | handler @OnEvent(COMMENT_CREATED_EVENT) idempotente y no bloqueante (US-05-04-AC-04): resuelve autor del artículo (colección articles) + editores/admins activos, excluye al autor del comentario, crea Notification con mensaje en español; métodos getUnreadCount(recipient) y markAsRead(recipient, id) | US-05-04-BE | pending (módulo esqueleto existe) |
| backend/src/notifications/notifications.controller.ts | /api/v1/notifications (GET contador de no leídas, PUT marcar leídas); @Roles('Reader'); queries siempre filtradas por recipient = usuario autenticado (US-05-04-AC-03) | US-05-04-BE | pending |
| backend/src/notifications/notifications.module.ts | registra NotificationSchema; MongooseModule forFeature; sin imports de otros módulos de negocio (CV-19b); inyección de modelos Article/Account desacoplada | US-05-04-BE | pending (esqueleto existe, vacío) |
| backend/src/comments/dto/moderate-comment.dto.ts | DTOs de moderación: respuesta (content no vacío) y eliminación | US-04-04-BE | pending |
| backend/src/comments/moderation.controller.ts | /api/v1/moderation: responder (POST con parentComment, reutiliza validación de hilo de createComment) y eliminar (soft delete isActive, INV-07) en cualquier artículo; @Roles('Author'); sanitización de contenido (SEC-06) | US-04-04-BE | pending |
| backend/src/comments/comments.service.ts | ampliar con métodos de moderación: replyAsModerator (crea respuesta con parentComment válido + sanitización + evento CommentCreated) y softDelete (isActive=false preservando el hilo) | US-04-04-BE | pending (extensión) |
| backend/src/users/dto/admin-user.dto.ts | DTOs de administración: UpdateUserRoleDto (role ∈ LIT-01), UpdateUserStatusDto (status ∈ LIT-02), query de listado (search, role, status, paginación) | US-02-01-BE | pending |
| backend/src/users/users.service.ts | ampliar con: listUsers (búsqueda + filtro por rol/estado + paginación), updateRole (enum LIT-01), updateStatus (LIT-02, soft delete); protección de auto-desactivación/auto-cambio de rol propio (RSK-S6-02) | US-02-01-BE | pending (extensión) |
| backend/src/users/users.controller.ts | /api/v1/admin/users: GET listado con búsqueda/filtro, PUT rol, PUT estado; @Roles('Admin') en todos; errores en español; serialización sin passwordHash | US-02-01-BE | pending (extensión) |

### supporting_files

| file_path | purpose | story | status |
|---|---|---|---|
| backend/src/app.module.ts | sin cambios previstos (EventEmitterModule ya configurado en S5) | — | no change expected |

### test_files

| file_path | purpose | story | test_case_ids |
|---|---|---|---|
| backend/src/notifications/notifications.service.spec.ts | unit: handler CommentCreated (destinatarios, mensaje español, exclusión del autor del comentario, fallo no bloqueante), contador, marcar leídas, acceso solo propio | US-05-04-BE | TC-BE-NOTIF-01..04 |
| backend/src/comments/moderation.spec.ts (o comments.service.spec.ts ampliado) | unit: responder (parentComment válido/inactivo), soft delete preserva hilo, sanitización, permisos | US-04-04-BE | TC-BE-MOD-01..03 |
| backend/src/users/users.service.spec.ts (ampliado) | unit: listado con búsqueda/filtro, cambio de rol (enum), desactivación/reactivación, auto-desactivación rechazada, errores BD | US-02-01-BE | TC-BE-ADM-01..04 |
| backend/test/notifications.e2e-spec.ts, backend/test/moderation.e2e-spec.ts, backend/test/admin-users.e2e-spec.ts (patrón NestFactory) | e2e: Guards fail-closed por rol, flujos completos de notificación/moderación/admin | todas | [derived] |

<!-- WFF-SECTION:file_specifications:complete -->

## test_strategy

| level | scope | tooling | coverage_target |
|---|---|---|---|
| unit | NotificationsService (handler CommentCreated: destinatarios, mensaje, exclusión, fallo no bloqueante; contador; marcar leídas), moderación (responder, soft delete, sanitización), UsersService admin (listado, rol, estado, auto-protección) | Jest (NODE_OPTIONS=--experimental-vm-modules), mocks de Model y EventEmitter2 | todas las ramas de servicio |
| integration/e2e | Guards fail-closed por rol (Reader vs Author vs Admin) + flujos completos vía NestFactory directo | supertest contra app real | ACs de cada US |
| security | verificación de Guards sin sesión y con rol insuficiente en las 3 familias de rutas; acceso a notificaciones ajenas denegado; vectores XSS en respuestas de moderación | pruebas automatizadas (CV-08) | 100% rutas nuevas con @Roles; 100% contenido sanitizado |

Comandos (validation-tools.md): `npx tsc --noEmit` (backend/), `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/), `npx eslint .` (backend/). Sin FTCs upstream (OQ-93452b0f): test_case_id [derived].

<!-- WFF-SECTION:test_strategy:complete -->

## sources

| # | source | path | load |
|---|---|---|---|
| 1 | custom_message (scope) | capability prompt | loaded |
| 2 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | loaded (traced sections: FR-05/14/15, LIT-01/02/11/21/22/24/25, RSK-01) |
| 3 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | manifest-level (EPIC-02/04/05 ownership) |
| 4 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-05.md, epic-04.md, epic-02.md | loaded full |
| 5 | Architecture | artifacts/outputs/software-architecture/target-architecture/services/svc-04-user-interactions.md, svc-03-editorial-curation.md, svc-01-identity-access.md | loaded full |
| 6 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-*.md (catalog) | loaded (catalog) |
| 7 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/contexts/bc-04-user-interactions.md, bc-03-editorial-curation.md, bc-01-identity-access.md | loaded (invariants + events) |
| 8 | Source | backend/src (comments S5, notifications esqueleto, users S3, articles S4, common guards, package.json, app.module) | loaded (selective) |
| 9 | Context pack | context-pack/decisions.md, validation-tools.md; AGENTS.md | loaded |
| 10 | Test Cases | artifacts/outputs/quality-engineering-design/test-cases | missing (OQ-93452b0f) |

<!-- WFF-SECTION:sources:complete -->

## validations

| check | result |
|---|---|
| fr_coverage | PASS — FR-05/14/15 en requirements_traceability; FR-11/12/13 marcados complete (S5) |
| nfr_id_preservation | PASS — NFR-05 con ID original; NFR-04 fuera de alcance (FE) |
| jtbd_coverage | PASS — JTBD-02/03/04/05 |
| kpi_coverage | PASS — ningún KPI traza a EPIC-02/04/05 (verificado en EPICS-SPEC) |
| rsk_carry_forward | PASS — RSK-01 (+RSK-S6-01/02/03 derivados) en risks; RSK-02/RSK-03 deferred con motivo |
| asm_carry_forward | PASS — ASM-01 + 5 derivadas [ASM-S6-01..05] |
| persona_coverage | PASS — P-01..P-04 en executive_metrics |
| technology_fidelity | PASS — @nestjs/event-emitter 12.0.3, NestJS 12.6.3, mongoose ^9, class-validator 0.15.1, sanitize-html 2.17.5 verificados en backend/package.json |
| api_path_fidelity | PASS — /api/v1/notifications, /api/v1/moderation, /api/v1/admin/users según SVC-04-BE/SVC-03-BE/SVC-01-BE (ADR-006) |
| upstream_gap_surfacing | PASS — OQ-93452b0f (FTCs), destinatarios de notificación, shape de marcar leídas, auto-desactivación Admin → open_questions |
| story_count | PASS — 3 stories in scope |
| anti_fade | PASS — secciones primera/última con densidad comparable |
| adr_cross_reference | PASS — ADR-001..009 citados con rol |
| section_completeness | PASS — 19 secciones |
| cross_section_consistency | PASS — session_id/language/scope uniformes |
| id_uniqueness | PASS |
| source_tags | PASS — cada fila completa cita source |
| bias_detection | PASS — complejidades tomadas de epic-02/04/05.md; versiones de package.json/ADR |
| artifact_fidelity | PASS — LIT-01/02/22/24/25, campos Notification (recipient, type, referenceId, message, isRead), INV-01..09, rutas SVC-04-BE/SVC-03-BE/SVC-01-BE preservados verbatim |
| contract_mode_detection | PASS — PRD/Epics partial, Stories structured-sin-hash (ver context_inventory) |
| structured_cross_check | PASS — IDs de stories cruzados contra PRD (LIT/FR/NFR verificados por grep) |
| hash_forward_verification | PASS — sin hashes SHA-256 declarados upstream; verificación por IDs (forward) |
| requirement_to_file_linkage | PASS — SEC-01..10 y NFR-05 mapeados a file_specifications/dependencies |

<!-- WFF-SECTION:validations:complete -->

## open_questions

| id | question | kind | subject | why_it_matters | blocking | assumption_if_unanswered | audience | traces_to |
|---|---|---|---|---|---|---|---|---|
| PI-S6-01 | ¿Los destinatarios de la notificación de comentario son exactamente: autor del artículo + todas las cuentas activas con rol Editor o Admin, excluyendo al autor del comentario (sin auto-notificación)? | question | US-05-04-BE destinatarios | BR-01 de US-05-04-BE dice "para el autor del artículo y los editores/admins" sin precisar exclusión del comentarista ni estado de cuenta; afecta INV-08 y el volumen de notificaciones | false | autor del artículo + cuentas Editor/Admin activas, excluyendo al autor del comentario (evita auto-notificación); deduplicación por recipient | architect | US-05-04-BE |
| PI-S6-02 | ¿"Marcar como leídas" (isRead) opera por notificación individual (PUT /api/v1/notifications/:id) o masiva (PUT /api/v1/notifications marcando todas)? | question | US-05-04-BE API shape | FR-15-AC-02 dice "puede marcarlas como leídas (isRead)" sin precisar granularidad; define el shape del endpoint y del FE campanita (US-05-04-FE) | false | ambas operaciones: PUT /api/v1/notifications/:id (individual) y PUT /api/v1/notifications/read-all (masiva); el FE elige | product_owner | US-05-04-BE |
| PI-S6-03 | ¿El campo type de Notification (LIT-25) toma el valor 'comment' o un enum más rico (p. ej. 'comment_reply', 'moderation')? | question | US-05-04-BE data model | LIT-25 define el campo pero no sus valores; afecta al filtrado del FE campanita y a la extensibilidad futura | false | type = 'comment' para toda notificación generada por CommentCreated | architect | US-05-04-BE |
| PI-S6-04 | ¿Puede un Admin desactivar o degradar su propia cuenta (auto-desactivación/auto-cambio de rol), o se rechaza para evitar dejar la plataforma sin administración? | question | US-02-01-BE business rule | BR-01/BR-02 de US-02-01-BE no contemplan el caso; un Admin auto-desactivado no podría reactivarse (no puede iniciar sesión) | false | se rechaza la auto-desactivación y el auto-cambio de rol del propio Admin (BadRequestException en español) | architect | US-02-01-BE |
| PI-S6-05 | ¿La respuesta de moderación (US-04-04-BE) genera notificación al autor del comentario original además de al autor del artículo/editores? | question | US-04-04-BE ↔ US-05-04-BE interacción | la respuesta de moderación es un comentario (emite CommentCreated); INV-08 notifica a autor del artículo y editores/admins, pero no menciona al autor del comentario respondido | false | la respuesta de moderación emite CommentCreated y genera notificación solo según INV-08 (autor del artículo + editores/admins); notificar al autor del comentario respondido se decide en planificación | product_owner | US-04-04-BE, US-05-04-BE |
| PI-S6-06 | ¿El listado GET /api/v1/admin/users incluye paginación y qué campos exactos expone por usuario (¿bio, avatarUrl, favorites)? | question | US-02-01-BE response shape | FR-05-AC-01 pide listado con búsqueda y filtro; LIT-22 define campos de User pero no el shape de respuesta del listado admin | false | listado paginado (page/limit por query string, ADR-006) con campos email, firstName, lastName, role, status, createdAt; sin passwordHash, bio ni avatarUrl | product_owner | US-02-01-BE |

<!-- WFF-SECTION:open_questions:complete -->
