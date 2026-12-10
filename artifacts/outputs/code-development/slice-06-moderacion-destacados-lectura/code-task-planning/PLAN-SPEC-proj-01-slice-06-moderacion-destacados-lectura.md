# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-06-moderacion-destacados-lectura
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-09
language: es
tdad_mode: false
research_session: proj-01-slice-06-moderacion-destacados-lectura
research_source: artifacts/outputs/code-development/slice-06-moderacion-destacados-lectura/research-output/RESEARCH-SPEC-proj-01-slice-06-moderacion-destacados-lectura.md
research_fingerprint: sha256:4e81305fc4258f97f172312bf4cb7f58fffe6208b9d2bcaa2928ac4ae813a8d2
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 100
status: complete

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| backend/src/common/roles.constants.ts | jerarquía LIT-01 (Reader < Author < Editor < Admin) — fuente única de @Roles | all |
| backend/src/comments/comments.service.ts | CommentsService existente: createComment (patrón de validación parentComment + sanitización + emisión CommentCreated), COMMENT_CREATED_EVENT | phase_1, phase_2 |
| backend/src/articles/sanitization.ts | sanitizeArticleContent — función pura reutilizable para respuestas de moderación (SEC-06) | phase_2 |
| backend/src/users/schemas/account.schema.ts | Account: role ∈ LIT-01, status ∈ LIT-02, isActive — base de admin de usuarios y destinatarios de notificación | phase_1, phase_3 |
| context-pack/validation-tools.md | comandos de validación (tsc, jest ESM, eslint) | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | prefijo único (ADR-006); los @Controller omiten el prefijo (setGlobalPrefix en main.ts) |
| CV-02 | role_hierarchy | ['Reader','Author','Editor','Admin'] | enum | all | LIT-01; jerarquía inclusiva en roles.constants.ts |
| CV-03 | account_status_enum | ['Active','Inactive'] | enum | phase_1, phase_3 | LIT-02; desactivación = status 'Inactive' (soft delete) |
| CV-04 | notification_type_comment | 'comment' | literal | phase_1 | valor de Notification.type para notificaciones de CommentCreated (OQ-4b4962c6) |
| CV-05 | comment_created_event | 'CommentCreated' | event_name | phase_1, phase_2 | ya exportado como COMMENT_CREATED_EVENT en comments.service.ts |
| CV-06 | generic_error_message | 'Ha ocurrido un error interno. Inténtelo de nuevo más tarde.' | error_message | all | BD no responde (lazyConnection) → 500 genérico en español (CV-09) |
| CV-07 | pagination_defaults | page=1, limit=10, maxLimit=100 | validation_range | phase_1, phase_3 | patrón ADR-006; clamp como listFavorites (CV-18) |
| CV-08 | moderation_roles | @Roles('Author') | guard_config | phase_2 | jerarquía inclusiva: Author/Editor/Admin moderan (US-04-04-AC-02) |
| CV-09 | admin_roles | @Roles('Admin') | guard_config | phase_3 | fail-closed Admin-only (US-02-01-AC-03) |
| CV-10 | notification_routes | GET /api/v1/notifications/unread-count, PUT /api/v1/notifications/:id/read, PUT /api/v1/notifications/read-all | route_set | phase_1 | contador + marcar leídas individual y masiva (OQ-738fc512) |
| CV-11 | moderation_routes | POST /api/v1/moderation/comments/:commentId/reply, DELETE /api/v1/moderation/comments/:commentId | route_set | phase_2 | responder/eliminar en cualquier artículo (SVC-03-BE) |
| CV-12 | admin_user_routes | GET /api/v1/admin/users, PUT /api/v1/admin/users/:id/role, PUT /api/v1/admin/users/:id/status | route_set | phase_3 | listar/cambiar rol/activar-desactivar (SVC-01-BE) |
| CV-13 | notification_message_template | 'Nuevo comentario en "{articleTitle}"' | message_template | phase_1 | mensaje descriptivo en español (FR-15-AC-01) |
| CV-14 | admin_list_fields | email, firstName, lastName, role, status, createdAt | response_shape | phase_3 | sin passwordHash, bio ni avatarUrl (OQ-314ad372) |
| CV-16 | no_secrets_in_logs | sin secretos, tokens ni payloads en logs | security_rule | all | convención AGENTS.md (CV-16) |
| CV-18 | pagination_max_limit | 100 | validation_range | phase_1, phase_3 | límite máximo de paginación (convención AGENTS.md CV-18) |
| CV-19b | module_decoupling | módulos de negocio sin imports entre sí; modelos vía MongooseModule.forFeature | architecture_rule | phase_1, phase_2 | convención AGENTS.md (CV-19b, FR-24-AC-01) |

## plan_status_semantics
| status | execution_meaning |
|--------|-------------------|
| PROCEED | Implement all planned phases normally. |
| CONDITIONAL | Implement using populated fallback_behavior for every non-blocking pending input. |
| BLOCKED | Do not implement; at least one implementability-gating input has no deterministic fallback. |
| VERIFY_ONLY | Do not implement; verify every file row's `pre_applied` evidence and run the cheapest relevant validation. |
| PARTIAL_APPLIED | Verify file rows with populated `pre_applied` evidence, skip those changes, and implement only rows where `pre_applied` is `none`. |

## security_decisions
| id | concern | decision | fallback_when_config_absent | evidence_ref |
|----|---------|----------|-----------------------------|--------------|
| SEC-01 | auth failure mode | fail-closed: handler sin metadata @Roles deniega (SEC-04); Guards jwt-auth + roles reutilizados sin cambios | deny | ADR-008; backend/src/common/guards |
| SEC-02 | notificaciones: acceso solo propio | queries de contador/marcar leídas SIEMPRE filtradas por recipient = request.user.id; nunca aceptar recipient del cliente | deny | US-05-04-AC-03; epic-05.md |
| SEC-03 | moderación: roles | @Roles('Author') (jerarquía inclusiva LIT-01: Author/Editor/Admin); Reader o sin sesión → 403 | deny | US-04-04-AC-02; roles.constants.ts |
| SEC-04 | admin usuarios: privilegiado | @Roles('Admin') en cada handler de /api/v1/admin/users; sin rate limiting (fuera de alcance, despliegue local) | deny | US-02-01-AC-03; ADR-008 |
| SEC-05 | sanitización XSS respuestas de moderación | sanitizeArticleContent (whitelist estándar, CV-08) aplicado a content antes de persistir | n/a | ADR-008; backend/src/articles/sanitization.ts |
| SEC-06 | datos sensibles en logs/respuestas | sin passwordHash en respuestas (serialización explícita CV-14); sin payloads ni tokens en logs (CV-16); logs de moderación sin contenido de comentario (ADR-09) | n/a | AGENTS.md; CV-16 |
| SEC-07 | auto-desactivación de Admin | rechazar auto-desactivación y auto-cambio de rol del propio Admin (BadRequestException en español) — OQ-16f0b30f | deny | RSK-S6-02; epic-02.md |

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 3 (FR-15, FR-14, FR-05)
- story_count: 3
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [RESEARCH-SPEC-proj-01-slice-06-moderacion-destacados-lectura.md#implementation_sequencing, epic-05.md, epic-04.md, epic-02.md]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-S6-01, ASM-S6-02, ASM-S6-03, ASM-S6-04, ASM-S6-05]
- plan_status_impact: CONDITIONAL — las 6 preguntas abiertas de research (PI-S6-01..06) tienen fallback determinista no bloqueante; ninguna es implementability-gating. Las decisiones ya asentadas se aplican citando su id: destinatarios de notificación (OQ-55fc2ccb), marcar leídas individual+masiva (OQ-738fc512), type='comment' (OQ-4b4962c6), rechazo de auto-desactivación Admin (OQ-16f0b30f), respuesta de moderación notifica solo según INV-08 (OQ-64457448), listado admin paginado con campos CV-14 (OQ-314ad372).

## current_state
- build_context: BROWNFIELD
- summary: backend NestJS 12.6.3 ESM con S1-S5 entregados; CommentsService ya emite CommentCreated; NotificationsModule es un esqueleto vacío; UsersModule tiene registro/perfil sin rutas admin.

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| backend/src/notifications/notifications.module.ts | partial (esqueleto vacío: sin providers/controllers) | falta schema Notification, service con handler @OnEvent, controller con rutas CV-10 |
| backend/src/comments/comments.service.ts | working (createComment emite CommentCreated con payload {commentId, articleId, authorId}) | faltan métodos de moderación replyAsModerator y softDelete |
| backend/src/users/users.service.ts | working (register, perfil, password) | faltan listUsers/updateRole/updateStatus con protección de auto-cambio |
| backend/src/common/guards | working (jwt-auth.guard, roles.guard, fail-closed SEC-04) | reutilizar sin cambios |
| @nestjs/event-emitter | working (12.0.3, EventEmitterModule.forRoot() en app.module) | sin dependencias nuevas |

## desired_end_state
- summary: notificaciones internas al crearse un comentario (handler in-process de CommentCreated + endpoints de contador/marcar leídas), moderación de comentarios (responder/eliminar soft delete en cualquier artículo con @Roles('Author')) y administración de usuarios (listado con búsqueda/filtro/paginación, cambio de rol, activación/desactivación con @Roles('Admin')) — todo en /api/v1, errores RFC 7807 en español, sin secretos en logs.

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | Notificaciones internas (US-05-04-BE, FR-15) | create |
| phase_2 | Moderación de comentarios (US-04-04-BE, FR-14) | modify |
| phase_3 | Administración de usuarios (US-02-01-BE, FR-05) | modify |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | Notificaciones internas (handler CommentCreated + API campanita) | 1 (US-05-04-BE) | 6 | MEDIUM |
| phase_2 | Moderación de comentarios (responder + soft delete) | 1 (US-04-04-BE) | 4 | MEDIUM |
| phase_3 | Administración de usuarios (listado, rol, estado) | 1 (US-02-01-BE) | 4 | MEDIUM |

## phases

### phase_1: Notificaciones internas (US-05-04-BE)
- goal: al crearse un comentario, generar notificaciones in-process para autor del artículo y editores/admins activos (sin auto-notificación), con endpoints de contador de no leídas y marcar leídas (individual y masiva) restringidos al destinatario.
- story_ids: [US-05-04-BE]
- prerequisites: [S5 CommentsService emite CommentCreated (COMMENT_CREATED_EVENT, comments.service.ts:34), @nestjs/event-emitter 12.0.3 instalado, EventEmitterModule.forRoot() en app.module.ts, colección articles (S4), colección accounts (S2)]
- canonical_values_used: [CV-01, CV-02, CV-04, CV-05, CV-06, CV-07, CV-10, CV-13]
- evidence_refs: [epic-05.md US-05-04-BE, svc-04-user-interactions.md, bc-04-user-interactions.md INV-08, OQ-55fc2ccb, OQ-738fc512, OQ-4b4962c6]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/notifications/schemas/notification.schema.ts | NotificationSchema (LIT-25): recipient (ref Account, String), type ('comment'), referenceId (commentId), message (español), isRead (default false); índice {recipient: 1, isRead: 1} (NFR-05 SVC-04) | backend/src/comments/schemas/comment.schema.ts |
| backend/src/notifications/dto/mark-read.dto.ts | DTO vacío o con isRead fijo — las rutas de marcar leídas no aceptan body con recipient (SEC-02) | backend/src/comments/dto/add-favorite.dto.ts |
| backend/src/notifications/notifications.service.ts | handler @OnEvent(CV-05) idempotente y no bloqueante + getUnreadCount(recipient) + markAsRead(recipient, id) + markAllAsRead(recipient) | backend/src/comments/comments.service.ts |
| backend/src/notifications/notifications.controller.ts | rutas CV-10 con @Roles('Reader'); queries siempre filtradas por recipient = request.user.id (SEC-02) | backend/src/comments/comments.controller.ts |
| backend/src/notifications/notifications.service.spec.ts | unit: TC-BE-NOTIF-01..04 | backend/src/comments/comments.service.spec.ts |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/notifications/notifications.module.ts | reemplazar esqueleto: MongooseModule.forFeature([Notification, Article, Account]) + providers [NotificationsService] + controllers [NotificationsController]; sin imports de módulos de negocio (CV-19b) | backend/src/comments/comments.module.ts |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| handleCommentCreated (handler de CV-05) | payload {commentId: string, articleId: string, authorId: string} (payload existente de createComment) | void (fire-and-forget) | try/catch total: fallo de BD → logger.error (pino) sin propagar (US-05-04-AC-04); el comentario ya está persistido |
| getUnreadCount(recipient: string) | recipient = request.user.id | { unreadCount: number } vía countDocuments({recipient, isRead: false}) | BD caída → InternalServerErrorException(CV-06) |
| markAsRead(recipient: string, notificationId: string) | recipient = request.user.id; notificationId del path | { marked: true } vía updateOne({_id: notificationId, recipient}, {isRead: true}); matched 0 → NotFoundException('Notificación no encontrada') | BD caída → InternalServerErrorException(CV-06) |
| markAllAsRead(recipient: string) | recipient = request.user.id | { markedCount: number } vía updateMany({recipient, isRead: false}, {isRead: true}) | BD caída → InternalServerErrorException(CV-06) |

#### implementation_steps
1. Crear notification.schema.ts con colección 'notifications', campos LIT-25 (recipient, type, referenceId, message, isRead) e índice {recipient: 1, isRead: 1}; type con enum ['comment'] (CV-04, OQ-4b4962c6).
2. Crear NotificationsService con handler @OnEvent(CV-05): (a) resolver artículo por articleId para obtener author del artículo y title (colección articles vía forFeature, sin importar ArticlesModule — CV-19b); (b) resolver destinatarios: author del artículo + cuentas con role ∈ ['Editor','Admin'] y status 'Active' (colección accounts); (c) excluir al authorId del comentario; (d) deduplicar recipients con Set; (e) crear una Notification por destinatario con message = CV-13 (título del artículo interpolado), type = CV-04, referenceId = commentId, isRead = false.
3. Envolver TODO el cuerpo del handler en try/catch: cualquier error → logger.error sin contenido de payload (CV-16) y return sin propagar (US-05-04-AC-04, RSK-S6-01).
4. Implementar getUnreadCount, markAsRead y markAllAsRead con filtros SIEMPRE por recipient (SEC-02); nunca aceptar recipient del cliente.
5. Crear notifications.controller.ts con rutas CV-10: GET unread-count → 200 {unreadCount}; PUT :id/read → 200 {marked:true}; PUT read-all → 200 {markedCount}; todas @Roles('Reader') y con request.user.id (US-05-04-AC-03).
6. Actualizar notifications.module.ts con forFeature + providers + controllers.
7. Escribir notifications.service.spec.ts (TC-BE-NOTIF-01..04): destinatarios y exclusión del comentarista, mensaje CV-13, contador, marcar leídas individual/masiva, acceso solo propio, handler no bloqueante con modelo que rechaza.

#### constraints
- El handler NUNCA lanza: fallo de notificación no bloquea la creación del comentario (US-05-04-AC-04, ADR-004).
- Sin auto-notificación: el autor del comentario queda excluido aunque sea autor del artículo o Editor/Admin (OQ-55fc2ccb).
- Solo cuentas status 'Active' reciben notificación (OQ-55fc2ccb).
- NotificationsModule sin imports de otros módulos de negocio (CV-19b): Article/Account vía MongooseModule.forFeature directo.
- Sin logs de payloads de comentario (CV-16); mensaje de notificación solo con título del artículo (CV-13).
- No notificar al autor del comentario respondido (OQ-64457448) — el handler es agnóstico al parentComment.

#### edge_cases
- Artículo inexistente/eliminado al procesar el evento → handler registra y retorna sin notificaciones (no lanza).
- Autor del artículo inactivo → no recibe notificación (solo cuentas Active).
- Comentario de un Editor sobre su propio artículo → sin notificación (exclusión del comentarista).
- markAsRead sobre notificación ajena → 404 (filtro por recipient, SEC-02).

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| handler de eventos in-process idempotente | ADR-004 | backend/src/comments/comments.service.ts (emit de CV-05) |
| soft delete + índices de consulta | ADR-005 | backend/src/comments/schemas/comment.schema.ts |
| errores controlados BD caída | ADR-006 | backend/src/taxonomies/taxonomies.service.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/notifications/notifications.service.spec.ts | destinatarios (autor artículo + Editor/Admin activos, exclusión comentarista, dedup), mensaje CV-13, contador, marcar individual/masiva, handler no bloqueante con BD caída | unit | [derived] TC-BE-NOTIF-01..04 |
| backend/test/notifications.e2e-spec.ts | Guards fail-closed (sin sesión 401, Reader accede solo a lo propio), flujo completo comentario→notificación→contador→marcar leídas | e2e (NestFactory directo) | [derived] TC-BE-NOTIF-01..03 |

#### success_criteria
- automated:
  - `npx tsc --noEmit` en backend/ sin errores
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci -- notifications` en verde
  - grep confirma @Roles('Reader') en las 3 rutas de notifications.controller.ts
- manual:
  - ninguna
- performance:
  - índice {recipient, isRead} declarado en notification.schema.ts (NFR-05 SVC-04, derived-default)

#### rollback
1. Revertir notifications.module.ts al esqueleto vacío y eliminar los archivos creados; la colección notifications puede eliminarse con drop (sin datos previos).

#### out_of_scope
- US-05-04-FE (campanita), handler de notificaciones para otros eventos, push/email.

### phase_2: Moderación de comentarios (US-04-04-BE)
- goal: Author/Editor/Admin pueden responder (respuesta = comentario con parentComment) y eliminar (soft delete isActive=false preservando el hilo) comentarios de cualquier artículo vía /api/v1/moderation, con sanitización XSS y emisión de CommentCreated.
- story_ids: [US-04-04-BE]
- prerequisites: [phase_1 (el handler de CommentCreated notifica las respuestas de moderación), CommentsService.createComment como patrón de validación de hilo (comments.service.ts:242-292), sanitizeArticleContent]
- canonical_values_used: [CV-01, CV-02, CV-05, CV-06, CV-08, CV-11]
- evidence_refs: [epic-04.md US-04-04-BE, svc-03-editorial-curation.md, bc-04-user-interactions.md INV-06/INV-07, OQ-64457448, ASM-S6-04]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/comments/dto/moderate-comment.dto.ts | ReplyAsModeratorDto {articleId: string (IsNotEmpty/IsString), content: string (IsNotEmpty/IsString, longitud máxima razonable documentada en el DTO — OQ-21645ea2)} | backend/src/comments/dto/create-comment.dto.ts |
| backend/src/comments/moderation.controller.ts | rutas CV-11 con @Roles('Author') (CV-08); serialize() explícito sin documentos crudos | backend/src/comments/comments.controller.ts |
| backend/src/comments/moderation.spec.ts | unit: TC-BE-MOD-01..03 | backend/src/comments/comments.service.spec.ts |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/comments/comments.service.ts | añadir métodos replyAsModerator(moderatorId, commentId, dto) y softDelete(commentId) reutilizando la validación de hilo de createComment (parentComment activo del mismo artículo, INV-06) y sanitizeArticleContent (SEC-06) | — |
| backend/src/comments/comments.module.ts | registrar ModerationController en controllers | backend/src/comments/comments.module.ts |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| replyAsModerator(moderatorId: string, commentId: string, dto: ReplyAsModeratorDto) | moderatorId = request.user.id; commentId del path; dto {articleId, content} | CommentDocument creado (respuesta con parentComment = commentId) | contenido vacío → 400 'El contenido del comentario no puede estar vacío'; comentario padre inexistente/inactivo/de otro artículo → 400 'El comentario padre no es válido' (INV-06); BD caída → 500 CV-06 |
| softDelete(commentId: string) | commentId del path | { deleted: true } vía updateOne({_id: commentId, isActive: true}, {isActive: false}); matched 0 → NotFoundException('Comentario no encontrado') | BD caída → 500 CV-06; soft delete preserva el hilo (INV-07) |
| POST /api/v1/moderation/comments/:commentId/reply | @Roles('Author'); body ReplyAsModeratorDto | 201 con comentario serializado | ValidationPipe global (whitelist, forbidNonWhitelisted) |
| DELETE /api/v1/moderation/comments/:commentId | @Roles('Author') | 200 {deleted: true} | 404 si inexistente o ya eliminado |

#### implementation_steps
1. Crear ReplyAsModeratorDto con class-validator estricto (articleId, content; longitud máxima documentada en el DTO — OQ-21645ea2).
2. Añadir CommentsService.replyAsModerator: (a) buscar comentario padre por commentId con isActive=true; (b) validar que el dto.articleId coincida con parent.article (INV-06 — patrón createComment:251-257); (c) sanitizar content con sanitizeArticleContent (SEC-06); (d) crear comentario con author = moderatorId, parentComment = commentId, isActive = true; (e) emitir CV-05 con el mismo payload mínimo {commentId, articleId, authorId} — el handler de phase_1 notifica según INV-08 (OQ-64457448).
3. Añadir CommentsService.softDelete: updateOne({_id, isActive: true} → isActive: false); el hilo se preserva (las respuestas mantienen parentComment — INV-07); matched 0 → 404.
4. Crear moderation.controller.ts con rutas CV-11, @Roles('Author') en ambos handlers (CV-08), serialize() explícito.
5. Registrar ModerationController en comments.module.ts.
6. Escribir moderation.spec.ts: respuesta válida (parentComment activo del mismo artículo), respuesta a comentario inactivo → 400, soft delete preserva hilo, sanitización aplicada, emisión de CV-05, BD caída → CV-06.

#### constraints
- Moderación en CUALQUIER artículo sin restricción de propiedad (US-04-04-AC-01) — @Roles('Author') basta (jerarquía inclusiva LIT-01).
- La respuesta de moderación es un comentario normal del agregado Comment (ASM-S6-04): no se crea entidad ModerationAction persistida.
- Soft delete: isActive=false, nunca deleteOne (INV-07); las respuestas a un comentario inactivo se rechazan (US-04-04-AC-03).
- Sanitización XSS obligatoria del content de la respuesta antes de persistir (SEC-06, CV-08/ADR-008).
- Logs de moderación sin contenido del comentario (ADR-09, CV-16).
- La respuesta de moderación no notifica al autor del comentario respondido (OQ-64457448).

#### edge_cases
- Comentario padre ya eliminado (isActive=false) → 400 'El comentario padre no es válido' (US-04-04-AC-03, RSK-S6-03).
- articleId del body distinto al artículo del comentario padre → 400 (INV-06).
- softDelete idempotente en fallo: matched 0 → 404, sin doble eliminación.
- Moderador (Author) responde a su propio comentario → permitido (es un comentario normal).

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| validación de hilo parentComment | ADR-005 (INV-06) | backend/src/comments/comments.service.ts:249-267 |
| sanitización centralizada | ADR-008 | backend/src/articles/sanitization.ts |
| contrato entre BC sin duplicar agregado | BD-03 / ARCH-09 | moderación opera sobre Comment de BC-04 |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/comments/moderation.spec.ts | responder con parentComment válido/inactivo/inexistente, soft delete preserva hilo, sanitización aplicada, emisión CV-05, BD caída → CV-06 | unit | [derived] TC-BE-MOD-01..03 |
| backend/test/moderation.e2e-spec.ts | Guards: Reader 403, sin sesión 401, Author/Editor/Admin 2xx; flujo completo responder→notificación (phase_1) | e2e (NestFactory directo) | [derived] TC-BE-MOD-01..02 |

#### success_criteria
- automated:
  - `npx tsc --noEmit` en backend/ sin errores
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci -- moderation` en verde
  - grep confirma @Roles('Author') en las 2 rutas de moderation.controller.ts
- manual:
  - ninguna
- performance:
  - p99 < 200ms derived-default (SVC-03-BE); sin medición automatizada en despliegue local

#### rollback
1. Eliminar moderation.controller.ts, moderate-comment.dto.ts y los métodos añadidos a comments.service.ts; revertir comments.module.ts.

#### out_of_scope
- Vistas de moderación dedicadas (no definidas; opera desde gestión de artículos), US-04-02-FE, cola de aprobación previa.

### phase_3: Administración de usuarios (US-02-01-BE)
- goal: Admin gestiona cuentas vía /api/v1/admin/users: listado con búsqueda y filtro por rol/estado (paginado), cambio de rol (LIT-01) y activación/desactivación (LIT-02), con rechazo de auto-desactivación/auto-cambio de rol propio.
- story_ids: [US-02-01-BE]
- prerequisites: [S2 auth JWT real (identidad y roles en request.user), UsersModule existente (S3 perfil), Account schema con role/status/isActive]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-06, CV-07, CV-09, CV-12, CV-14]
- evidence_refs: [epic-02.md US-02-01-BE, svc-01-identity-access.md, bc-01-identity-access.md INV-03, OQ-16f0b30f, OQ-314ad372]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/users/dto/admin-user.dto.ts | ListUsersQueryDto {search?, role? ∈ CV-02, status? ∈ CV-03, page?, limit?}; UpdateUserRoleDto {role ∈ CV-02}; UpdateUserStatusDto {status ∈ CV-03} | backend/src/users/dto/register.dto.ts |
| backend/src/users/admin-users.e2e-spec.ts (en backend/test/) | e2e Guards + flujos admin | backend/test/*.e2e-spec.ts existente |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/users/users.service.ts | añadir listUsers({search, role, status, page, limit}), updateRole(id, role), updateStatus(id, status, requesterId) con protección de auto-cambio (SEC-07) | — |
| backend/src/users/users.controller.ts | añadir rutas CV-12 con @Roles('Admin') (CV-09); serializeAdminUser() con campos CV-14 (sin passwordHash — CV-16) | patrón serializeProfile existente |
| backend/src/users/users.service.spec.ts | ampliar con TC-BE-ADM-01..04 | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| listUsers(query: ListUsersQueryDto) | query {search?, role?, status?, page=1, limit=10} | { items: CV-14[], total, page, limit } — búsqueda por email con regex case-insensitive; filtros exactos role/status; clamp CV-07 | BD caída → 500 CV-06 |
| updateRole(id: string, dto: UpdateUserRoleDto, requesterId: string) | id del path; role ∈ LIT-01 | { id, role, status } actualizado | cuenta inexistente → 404 'Cuenta no encontrada'; role fuera de enum → 400 (DTO); auto-cambio de rol propio → 400 BadRequestException en español (SEC-07, OQ-16f0b30f) |
| updateStatus(id: string, dto: UpdateUserStatusDto, requesterId: string) | id del path; status ∈ LIT-02 | { id, role, status } actualizado | cuenta inexistente → 404; status fuera de enum → 400 (DTO); auto-desactivación propia → 400 (SEC-07); BD caída → 500 CV-06 |

#### implementation_steps
1. Crear DTOs admin-user.dto.ts: ListUsersQueryDto (search opcional IsString, role IsIn(CV-02) opcional, status IsIn(CV-03) opcional, page/limit IsNumberString opcional), UpdateUserRoleDto (role IsIn LIT-01), UpdateUserStatusDto (status IsIn LIT-02).
2. Añadir UsersService.listUsers: filtro dinámico {isActive: true} + role/status exactos + search por email (regex case-insensitive, escapado); paginación skip/limit con clamp CV-07; countDocuments paralelo (patrón listFavorites).
3. Añadir UsersService.updateRole: buscar cuenta activa por id (404 si no), rechazar si id === requesterId (SEC-07), actualizar role, devolver serializado.
4. Añadir UsersService.updateStatus: buscar cuenta activa por id (404 si no), rechazar si id === requesterId (SEC-07 — un Admin no se desactiva a sí mismo), actualizar status (CV-03); el login ya valida status (S2, BR-02).
5. Añadir rutas CV-12 en users.controller.ts con @Roles('Admin') en cada handler (CV-09) y serializeAdminUser con campos CV-14 exactos.
6. Ampliar users.service.spec.ts con TC-BE-ADM-01..04: listado con búsqueda/filtro/paginación, cambio de rol, desactivación/reactivación, auto-desactivación rechazada, errores BD.

#### constraints
- @Roles('Admin') en TODOS los handlers de /api/v1/admin/users (CV-09, US-02-01-AC-03, SEC-04).
- Serialización explícita: NUNCA exponer passwordHash (CV-16, ASM-S6-05); campos exactos CV-14 (OQ-314ad372).
- Auto-desactivación y auto-cambio de rol del propio Admin rechazadas con BadRequestException en español (OQ-16f0b30f, RSK-S6-02).
- Desactivación = status 'Inactive' (soft delete, LIT-02); la cuenta Inactive no puede iniciar sesión (login S2 ya lo valida — BR-02).
- role ∈ LIT-01 y status ∈ LIT-02 validados por DTO (SEC-09); valores fuera del enum → 400 por ValidationPipe.
- Búsqueda por email sin exponer datos de perfil sensibles (bio/avatarUrl fuera del shape CV-14 — OQ-314ad372).

#### edge_cases
- Admin intenta cambiar su propio rol o desactivarse → 400 BadRequestException en español (SEC-07).
- Cuenta inexistente o ya desactivada (isActive=false) en PUT role/status → 404 'Cuenta no encontrada'.
- search con caracteres especiales de regex → escapar antes de construir el filtro.
- page/limit no numéricos → 400 (patrón listFavorites del comments.controller.ts).

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| paginación page/limit con clamp | ADR-006 (CV-07) | backend/src/comments/comments.service.ts listFavorites (CV-18) |
| serialización explícita sin passwordHash | ADR-006 | backend/src/users/users.controller.ts serializeProfile |
| fail-closed Admin-only | ADR-008 (SEC-04) | backend/src/common/guards/roles.guard.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/users/users.service.spec.ts (ampliado) | listado con búsqueda/filtro/paginación, cambio de rol (enum LIT-01), desactivación/reactivación, auto-desactivación/auto-cambio rechazados, 404 cuenta inexistente, BD caída | unit | [derived] TC-BE-ADM-01..04 |
| backend/test/admin-users.e2e-spec.ts | Guards: Editor 403, sin sesión 401, Admin 200; flujo completo listar→cambiar rol→desactivar→reactivar | e2e (NestFactory directo) | [derived] TC-BE-ADM-01..03 |

#### success_criteria
- automated:
  - `npx tsc --noEmit` en backend/ sin errores
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` en verde (existentes + nuevos)
  - `npx eslint .` en backend/ sin errores
  - grep confirma @Roles('Admin') en las 3 rutas de users.controller.ts admin
- manual:
  - ninguna
- performance:
  - p99 < 200ms derived-default (SVC-01-BE); sin medición automatizada local

#### rollback
1. Eliminar los métodos admin de users.service.ts, las rutas de users.controller.ts y admin-user.dto.ts; users.service.spec.ts vuelve al estado previo.

#### out_of_scope
- US-02-02-FE (vista admin), creación de usuarios desde admin, eliminación física de cuentas, cambio de email por Admin.

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | la respuesta de moderación emite CommentCreated y genera notificación según INV-08 (OQ-64457448); el handler de phase_1 debe existir antes de probar el flujo completo de moderación | soft |
| phase_1 | phase_3 | el listado admin (phase_3) usa Account/roles.constants.ts ya usados por el resolver de destinatarios de phase_1 | soft |

### sequence_constraints
1. phase_1 → phase_2 → phase_3 (orden custom_message: US-05-04-BE → US-04-04-BE → US-02-01-BE).
2. Ningún phase importa módulos de negocio entre sí (CV-19b): NotificationsModule usa modelos Article/Account vía MongooseModule.forFeature sin importar ArticlesModule/UsersModule.
3. Los Guards y @Roles de backend/src/common se reutilizan sin modificaciones en los 3 phases.

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Errores RFC 7807 en español sin stack/queries (CV-09) | phase_1, phase_2, phase_3 | patrón try/catch → InternalServerErrorException(CV-06) ya establecido en comments.service.ts |
| Fail-closed NFR-05: 100% rutas nuevas con @Roles | phase_1, phase_2, phase_3 | @Roles('Reader')/('Author')/('Admin') por handler; sin @Public en ninguna ruta nueva |
| Sin secretos ni payloads en logs (CV-16) | phase_1, phase_2, phase_3 | eventos con payload mínimo (commentId/articleId/authorId); logs de moderación sin contenido |
| Serialización explícita sin documentos crudos | phase_1, phase_2, phase_3 | función serialize() por controlador (patrón users.controller.ts) |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | medium | high | notificaciones inmediatas (phase_1) + moderación posterior (phase_2) — mitigación cerrada en este slice | phase_1, phase_2 |
| RSK-S6-01 | Handler de notificaciones degrada la creación de comentarios | low | high | handler captura errores de BD y los registra (pino) sin propagar; el comentario ya está persistido (US-05-04-AC-04) | phase_1 |
| RSK-S6-02 | Admin se desactiva a sí mismo dejando la plataforma sin administración | low | medium | rechazar auto-desactivación/auto-cambio de rol propio (SEC-07, OQ-16f0b30f) | phase_3 |
| RSK-S6-03 | Moderador responde a un comentario inactivo rompiendo el hilo | low | low | parentComment debe ser comentario activo del mismo artículo (INV-06/INV-07) | phase_2 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | El payload de CommentCreated no incluye parentComment; notificar al autor del comentario respondido requeriría ampliar el payload | low | low | no se notifica al autor del comentario respondido (OQ-64457448); solo INV-08 — sin cambio de payload |
| PRISK-02 | Duplicados de notificación si el mismo usuario es autor del artículo y Editor/Admin | low | low | deduplicación por recipient en el handler (Set de ids) |

## deployment

### migrations
| migration | phase | type | rollback |
|-----------|-------|------|----------|
| colección notifications + índice {recipient, isRead} | phase_1 | schema | drop collection notifications (sin datos previos) |

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| (ninguna) | sin variables nuevas: MONGO_URI ya configurada; sin secretos nuevos (CV-16) | — |

### deployment_sequence
1. Levantar stack compose existente (docker compose up); la colección notifications se crea por primera escritura con su índice declarado en notification.schema.ts.

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | Comentario creado → notificación para autor del artículo + Editor/Admin activos, excluyendo al autor del comentario, con mensaje CV-13 (US-05-04-AC-01, INV-08) | unit: notifications.service.spec.ts (TC-BE-NOTIF-01) | phase_1 |
| FAC-02 | Usuario consulta contador de no leídas y marca como leídas (individual y masiva) (US-05-04-AC-02) | unit + e2e (TC-BE-NOTIF-02) | phase_1 |
| FAC-03 | Sin sesión válida → denegado; cada usuario solo accede a sus propias notificaciones (US-05-04-AC-03) | e2e Guards (TC-BE-NOTIF-03) | phase_1 |
| FAC-04 | BD caída al notificar → comentario se publica, fallo registrado sin bloquear (US-05-04-AC-04) | unit: handler con modelo que rechaza (TC-BE-NOTIF-04) | phase_1 |
| FAC-05 | Author/Editor/Admin responde o elimina (soft delete) comentarios en cualquier artículo (US-04-04-AC-01, INV-07) | unit + e2e (TC-BE-MOD-01) | phase_2 |
| FAC-06 | Reader o sin sesión → denegado en /api/v1/moderation (US-04-04-AC-02) | e2e Guards (TC-BE-MOD-02) | phase_2 |
| FAC-07 | Respuesta con contenido vacío o sobre comentario inexistente/inactivo → rechazada con error claro (US-04-04-AC-03) | unit (TC-BE-MOD-02) | phase_2 |
| FAC-08 | BD caída en moderación → error controlado sin estado inconsistente (US-04-04-AC-04) | unit (TC-BE-MOD-03) | phase_2 |
| FAC-09 | Admin obtiene listado de usuarios con búsqueda y filtro por rol/estado (US-02-01-AC-01) | unit + e2e (TC-BE-ADM-01) | phase_3 |
| FAC-10 | Admin cambia rol entre Reader/Author/Editor/Admin y persiste (US-02-01-AC-02) | unit + e2e (TC-BE-ADM-02) | phase_3 |
| FAC-11 | No-Admin → denegado en /api/v1/admin/users (US-02-01-AC-03) | e2e Guards (TC-BE-ADM-03) | phase_3 |
| FAC-12 | Rol/estado fuera de enum o cuenta inexistente → rechazado con error claro (US-02-01-AC-04) | unit (TC-BE-ADM-03) | phase_3 |
| FAC-13 | BD caída en admin de usuarios → error controlado sin estado inconsistente (US-02-01-AC-05) | unit (TC-BE-ADM-04) | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | 100% de rutas nuevas protegidas por Guards de roles + DTOs estrictos | 100% handlers con @Roles; whitelist+forbidNonWhitelisted vía ValidationPipe global | grep de @Roles en los 3 controllers nuevos; e2e sin sesión → 401/403 |
| NFR-05 (SVC-04) | p99 < 200ms en notificaciones | índice {recipient, isRead} en notifications | índice declarado en notification.schema.ts |

### go_no_go_gate
- preconditions:
  - `npx tsc --noEmit` en backend/ sin errores
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` en backend/ en verde (existentes 24 + nuevos)
  - `npx eslint .` en backend/ sin errores
- success_criteria:
  - 13 FAC verificados por sus tests; Guards fail-closed en las 3 familias de rutas
- gherkin:
  - given: un comentario creado en un artículo Published
    when: el evento CommentCreated se procesa
    then: existen notificaciones para autor del artículo y editores/admins activos (sin auto-notificación al comentarista) y el comentario permanece publicado

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-06-moderacion-destacados-lectura.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-S6-01 | phase_1 | ambiguity | phases/phase_1 | US-05-04-BE | destinatarios | LOW | ¿Destinatarios exactos de la notificación de comentario? | autor del artículo + cuentas Editor/Admin activas, excluyendo al autor del comentario; deduplicación por recipient (OQ-55fc2ccb) | RESEARCH-SPEC#open_questions |
| PI-S6-02 | phase_1 | ambiguity | phases/phase_1 | US-05-04-BE | api_shape | LOW | ¿Marcar leídas individual, masiva o ambas? | ambas: PUT /api/v1/notifications/:id/read y PUT /api/v1/notifications/read-all (OQ-738fc512) | RESEARCH-SPEC#open_questions |
| PI-S6-03 | phase_1 | ambiguity | phases/phase_1 | US-05-04-BE | data_model | LOW | ¿Valores del campo type de Notification (LIT-25)? | type='comment' para toda notificación de CommentCreated (OQ-4b4962c6) | RESEARCH-SPEC#open_questions |
| PI-S6-04 | phase_3 | ambiguity | phases/phase_3 | US-02-01-BE | business_rule | LOW | ¿Auto-desactivación/auto-cambio de rol del propio Admin? | rechazada con BadRequestException en español (OQ-16f0b30f) | RESEARCH-SPEC#open_questions |
| PI-S6-05 | phase_2 | ambiguity | phases/phase_2 | US-04-04-BE | event_flow | LOW | ¿La respuesta de moderación notifica al autor del comentario respondido? | no: emite CommentCreated y notifica solo según INV-08 (OQ-64457448) | RESEARCH-SPEC#open_questions |
| PI-S6-06 | phase_3 | ambiguity | phases/phase_3 | US-02-01-BE | response_shape | LOW | ¿Paginación y campos del listado admin? | paginado page/limit (CV-07) con campos CV-14: email, firstName, lastName, role, status, createdAt (OQ-314ad372) | RESEARCH-SPEC#open_questions |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_1 | missing_detail | US-05-04-BE | LIT-25 define campos de Notification pero no el nombre de la colección; se usa 'notifications' (convención plural de ADR-005) | RESEARCH-SPEC#file_specifications |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-S6-01 | phase_1 | Destinatarios = autor del artículo + Editor/Admin activos, excluyendo al autor del comentario | US-05-04-BE | destinatarios duplicados o auto-notificación | revisión del test TC-BE-NOTIF-01 contra INV-08 | RESEARCH-SPEC#assumptions |
| ASM-S6-02 | phase_1 | type='comment' para notificaciones de comentario | US-05-04-BE | FE campanita futuro esperaría otros valores | revisión de notification.schema.ts contra LIT-25 | RESEARCH-SPEC#assumptions |
| ASM-S6-03 | phase_1 | Marcar leídas opera individual y masiva | US-05-04-BE | shape del endpoint distinto al esperado por FE | revisión de rutas CV-10 contra FR-15-AC-02 | RESEARCH-SPEC#assumptions |
| ASM-S6-04 | phase_2 | La respuesta de moderación es un comentario normal con parentComment (no entidad ModerationAction persistida) | US-04-04-BE | modelo de datos de respuestas | revisión de comments.service.ts contra INV-06 | RESEARCH-SPEC#assumptions |
| ASM-S6-05 | phase_3 | Listado admin sin passwordHash y paginado (patrón ADR-006) | US-02-01-BE | exposición de datos sensibles (CV-16) | revisión de serialize() en users.controller.ts | RESEARCH-SPEC#assumptions |

### summary
- total_phases: 3
- pending_inputs: 6
- implementation_gaps: 1
- assumptions: 5
- status: CONDITIONAL
