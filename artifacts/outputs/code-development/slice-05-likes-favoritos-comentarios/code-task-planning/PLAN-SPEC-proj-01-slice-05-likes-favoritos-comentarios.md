# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-05-likes-favoritos-comentarios
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-09
language: es
tdad_mode: true
research_session: proj-01-slice-05-likes-favoritos-comentarios
research_source: ./artifacts/outputs/code-development/slice-05-likes-favoritos-comentarios/research-output
research_fingerprint: sha256:697784f61194f12e32b6dd9c6d1f7798f80fd0653aa6fcd12351d14c47b4c25e
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 0
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| artifacts/outputs/product-delivery/user-stories/epics/epic-05.md | ACs autoritativos de US-05-01-BE/02/03-BE | all |
| backend/src/articles/sanitization.ts | sanitizeArticleContent reutilizable para comentarios (CV-08, ADR-008) | phase_3 |
| backend/src/common/roles.constants.ts | jerarquía inclusiva LIT-01 (Reader < Author < Editor < Admin) | all |
| context-pack/validation-tools.md | comandos de validación canónicos | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | ADR-006; única ruta permitida (CV-01) |
| CV-02 | article_published_status | 'Published' | enum_literal | all | LIT-03; interacciones solo sobre artículos Published (INV-02) |
| CV-03 | like_unique_index | { user: 1, article: 1 }, { unique: true } | index_spec | phase_1, phase_2 | ASM-04 (OQ-2367b845); INV-01; E11000 → 409 |
| CV-04 | like_count_shape | likeCount derivado por count de la colección likes en la respuesta (sin campo persistido en Article) | response_shape | phase_1 | OQ-b24f21e4 (assumption in force) |
| CV-05 | not_published_error | 404 NotFoundException para artículo inexistente; 400 BadRequestException mensaje genérico en español para no Published | error_semantics | phase_1, phase_2, phase_3 | OQ-752816d7 (assumption in force) |
| CV-06 | comment_read_shape | lista plana ordenada por createdAt asc con parentComment incluido; solo isActive=true; el árbol lo compone el FE | read_model | phase_3 | OQ-cc1afaa9 (assumption in force) |
| CV-07 | favorites_read_shape | artículos completos (populate Article con status Published + isActive) con paginación por query string (page, limit) | read_model | phase_2 | OQ-f309278c (assumption in force) |
| CV-08 | comment_created_event | CommentCreated | event_name | phase_3 | ADR-004; OQ-673eb53e (assumption in force: se emite en US-05-03-BE) |
| CV-09 | roles_reader | @Roles('Reader') en 100% de handlers de interacción | guard_rule | all | LIT-01 jerarquía inclusiva; fail-closed SEC-04 |
| CV-10 | error_language | mensajes de error RFC 7807 en español, sin stack/queries | error_convention | all | CV-09 del proyecto; FR-25 |
| CV-11 | soft_delete_field | isActive (boolean, default true) | schema_field | phase_2, phase_3 | ADR-005; INV-07 para comentarios |
| CV-12 | sanitize_whitelist | sanitize-html whitelist estándar (misma de sanitizeArticleContent) | sanitization | phase_3 | CV-08; ADR-008; OQ-289a868f |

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
| SEC-01 | auth failure mode | Guards jwt-auth + roles fail-closed en 100% de rutas de interacción; @Roles('Reader') mínimo; handler sin @Roles deniega | deny | ADR-008; US-05-01-AC-03/02-AC-03/03-AC-03 |
| SEC-02 | interacciones solo sobre artículos Published | validación en servicio: artículo debe existir, isActive=true y status='Published'; 404 inexistente / 400 no Published (mensaje genérico en español) | deny (rechazar operación) | BC-04 INV-02; OQ-752816d7 |
| SEC-03 | sanitización XSS de contenido de comentario | sanitizeArticleContent (backend/src/articles/sanitization.ts) aplicado a content antes de persistir | n/a | ADR-008; CV-08 |
| SEC-04 | validación estricta de DTOs | class-validator whitelist + forbidNonWhitelisted vía ValidationPipe global; parentComment ObjectId válido y comentario activo del mismo artículo | deny (400) | ADR-006/ADR-008 |
| SEC-05 | sin secretos ni payloads en logs | no loggear payloads de comentarios ni tokens; errores sin stack/queries | n/a | CV-16; AGENTS.md |
| SEC-06 | like/favorito duplicado no corrompe contador | índice único {user, article} + manejo E11000 → respuesta idempotente o 409; likeCount derivado por count (sin campo persistido) | n/a | ADR-005; INV-01; OQ-b24f21e4 |

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 4 (FR-11, FR-12, FR-13, FR-15-deferred)
- story_count: 3 (US-05-01-BE, US-05-02-BE, US-05-03-BE)
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [RESEARCH-SPEC-proj-01-slice-05-likes-favoritos-comentarios.md, epic-05.md, svc-04-user-interactions.md, bc-04-user-interactions.md, ADR-004/005/006/008]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-S5-01 (OQ-b24f21e4), ASM-S5-02 (OQ-673eb53e), ASM-S5-02b, PI-S5-03 (OQ-752816d7), PI-S5-04 (OQ-cc1afaa9), PI-S5-05 (OQ-f309278c)]
- plan_status_impact: CONDITIONAL — todas las preguntas abiertas del slice (OQ-b24f21e4, OQ-f309278c, OQ-673eb53e, OQ-752816d7, OQ-cc1afaa9) tienen assumption in force con fallback determinista; ninguna es implementability-gating.

## current_state
- build_context: BROWNFIELD
- summary: backend NestJS 12.6.3 ESM con 7 módulos LIT-19 + ArticlesModule (S4) operativos; CommentsModule existe como esqueleto vacío; Guards JWT reales (S2), sanitize-html instalado (S4).

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| backend/src/comments/comments.module.ts | esqueleto vacío (sin controllers/providers) | falta toda la lógica de likes/favoritos/comentarios |
| backend/src/articles (S4) | working | provee patrón de schemas/DTOs/sanitización y validación de estado Published |
| backend/src/common/guards + decorators | working | reutilizar sin cambios (jwt-auth.guard, roles.guard, @Roles) |
| backend/src/auth/jwt.strategy.ts | working | AuthenticatedUser {id, role, status} disponible |
| @nestjs/event-emitter | missing | instalar en phase_3 (versión exacta fijada al instalar) |
| backend/src/app.module.ts | working | añadir EventEmitterModule.forRoot() en phase_3 |

## desired_end_state
- summary: CommentsModule (BC-04) con API completa de likes (1 por usuario, contador derivado), favoritos (filtrado por estado Published) y comentarios inmediatos con hilos (parentComment) + evento CommentCreated in-process; 100% rutas con @Roles('Reader') fail-closed; errores RFC 7807 en español.

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | API de likes sobre artículos Published (1 por usuario, likeCount derivado) | create |
| phase_2 | API de favoritos con filtrado automático por estado (INV-03) | create |
| phase_3 | API de comentarios inmediatos con hilos + evento CommentCreated | create |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | Likes API (US-05-01-BE) | US-05-01-BE | 4 | MEDIUM |
| phase_2 | Favoritos API (US-05-02-BE) | US-05-02-BE | 3 | MEDIUM |
| phase_3 | Comentarios API + evento (US-05-03-BE) | US-05-03-BE | 6 | MEDIUM |

## phases

### phase_1: Likes API (US-05-01-BE)
- goal: API de likes sobre artículos Published con garantía 1 like por usuario (colección intermedia + índice único {user, article}) y contador likeCount derivado
- story_ids: [US-05-01-BE]
- prerequisites: [S1 esqueleto, S2 auth JWT real, S4 ArticlesModule con estados]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-04, CV-05, CV-09, CV-10, CV-11]
- evidence_refs: [RESEARCH-SPEC#file_specifications, epic-05.md#US-05-01-BE, bc-04-user-interactions.md#INV-01/INV-02]

#### files_to_create
| file_path | purpose | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/schemas/like.schema.ts | LikeSchema: user (ref Account), article (ref Article), createdAt; índice único {user, article} (CV-03) | backend/src/articles/schemas/article.schema.ts | none |
| backend/src/comments/comments.service.ts | addLike/removeLike con validación Published + índice único + likeCount derivado | backend/src/taxonomies/taxonomies.service.ts | none |
| backend/src/comments/comments.controller.ts | POST/DELETE /api/v1/articles/{id}/likes con @Roles('Reader') | backend/src/articles/articles.controller.ts | none |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/comments.module.ts | registrar LikeSchema en imports MongooseModule.forFeature + CommentsService/CommentsController | backend/src/articles/articles.module.ts | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/articles/:id/likes | JWT cookie (AuthenticatedUser {id, role, status}); :id = articleId | 201 { likeCount: number } | 404 artículo inexistente; 400 no Published (CV-05); 409 E11000 like duplicado (CV-03); 500 genérico español si BD cae |
| DELETE /api/v1/articles/:id/likes | JWT cookie; :id = articleId | 200 { likeCount: number } | 404 si no existe el like del usuario; 500 genérico |

#### implementation_steps
1. [RED] Crear backend/src/comments/comments.service.spec.ts con tests TC-BE-LIKE-01..04: like a artículo Published incrementa likeCount; 2º like mismo usuario → ConflictException 409; artículo inexistente → NotFoundException 404; no Published → BadRequestException 400; BD caída → InternalServerErrorException genérico español. Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci comments.service.spec` — expected: FAIL (módulo no existe).
2. [GREEN] Crear like.schema.ts con @Prop user (ref Account), article (ref Article), createdAt; índice único compuesto {user, article} (CV-03).
3. [GREEN] Implementar CommentsService.addLike(userId, articleId): validar artículo (findOne {_id, isActive: true, status: 'Published'}) → 404/400 (CV-05); insertar like; capturar E11000 → ConflictException('Ya has dado like a este artículo'); devolver likeCount = countDocuments({article}).
4. [GREEN] Implementar removeLike(userId, articleId): deleteOne({user, article}); si deletedCount=0 → NotFoundException('No has dado like a este artículo'); devolver likeCount derivado.
5. [GREEN] Crear comments.controller.ts con POST/DELETE /api/v1/articles/:id/likes, @Roles('Reader') (CV-09), serialización explícita serialize() (sin exponer documentos crudos).
6. [GREEN] Actualizar comments.module.ts: MongooseModule.forFeature([LikeSchema]) + providers [CommentsService] + controllers [CommentsController].
7. [REFACTOR] Extraer helper privado assertArticlePublished(articleId) reutilizable por phase_2/phase_3; mantener tests en verde.
8. [VERIFY] `NODE_OPTIONS=--experimental-vm-modules npx jest --ci comments.service.spec` — expected: PASS; `npx tsc --noEmit` — expected: PASS.

#### constraints
- Índice único {user, article} en LikeSchema (CV-03) — garantía de 1 like por usuario (INV-01, ASM-04/OQ-2367b845).
- likeCount SIEMPRE derivado por countDocuments en la respuesta; NUNCA campo persistido en Article (CV-04, OQ-b24f21e4).
- Validación de artículo: findOne({_id, isActive: true, status: 'Published'}) → 404 si no existe, 400 BadRequestException genérico en español si no Published (CV-05, OQ-752816d7).
- @Roles('Reader') en cada handler (CV-09); fail-closed: handler sin @Roles deniega (SEC-01).
- Errores RFC 7807 en español sin stack/queries (CV-10).
- JSDoc en español citando CV/ADR/US en cada archivo nuevo.

#### edge_cases
- Like duplicado simultáneo: E11000 del índice único → ConflictException 409 en español (RSK-05-01).
- BD no responde (lazyConnection): InternalServerErrorException genérico en español, sin contador parcial (US-05-01-AC-05).
- Artículo inexistente vs no Published: 404 vs 400 respectivamente (CV-05) — no revelar estados internos.

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| colección intermedia con índice único + E11000 → 409 | ADR-005 | backend/src/taxonomies/taxonomies.service.ts (normalizeSlug) |
| @Roles por handler + serialización explícita | ADR-008 | backend/src/articles/articles.controller.ts |
| soft delete isActive | ADR-005 | backend/src/articles/schemas/article.schema.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/comments/comments.service.spec.ts | TC-BE-LIKE-01 (like + contador), TC-BE-LIKE-02 (quitar like), TC-BE-LIKE-04 (no Published 400 / inexistente 404), TC-BE-LIKE-05 (BD cae → error controlado) | unit | [derived] |
| backend/test/comments.e2e-spec.ts | TC-BE-LIKE-03 (sin sesión → 401/403 fail-closed) | e2e | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (backend/) — PASS
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/) — PASS
  - `npx eslint .` (backend/) — PASS
- manual:
  - ninguno

#### out_of_scope
- Notificaciones por like (no existen en FR-11); contador persistido en Article (CV-04 lo excluye).

### phase_2: Favoritos API (US-05-02-BE)
- goal: API de favoritos sobre artículos Published con listado que filtra automáticamente por estado (solo Published + isActive visibles, INV-03)
- story_ids: [US-05-02-BE]
- prerequisites: [phase_1 (patrón de colección intermedia + assertArticlePublished)]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-05, CV-07, CV-09, CV-10, CV-11]
- evidence_refs: [RESEARCH-SPEC#file_specifications, epic-05.md#US-05-02-BE, bc-04-user-interactions.md#INV-03]

#### files_to_create
| file_path | purpose | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/schemas/favorite.schema.ts | FavoriteSchema: user (ref Account), article (ref Article), createdAt; índice único {user, article} (CV-03) | backend/src/comments/schemas/like.schema.ts | none |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/comments.service.ts | añadir addFavorite/removeFavorite/listFavorites (filtrado por estado INV-03, paginación CV-07) | backend/src/comments/comments.service.ts (phase_1) | none |
| backend/src/comments/comments.controller.ts | añadir GET/POST/DELETE /api/v1/favorites con @Roles('Reader') | backend/src/comments/comments.controller.ts (phase_1) | none |
| backend/src/comments/comments.module.ts | registrar FavoriteSchema en MongooseModule.forFeature | backend/src/comments/comments.module.ts (phase_1) | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/favorites | JWT cookie; body { articleId: ObjectId } | 201 { favorito creado } | 404 artículo inexistente; 400 no Published (CV-05); 409 E11000 duplicado |
| DELETE /api/v1/favorites/:articleId | JWT cookie; :articleId | 200 {} | 404 si no existe el favorito |
| GET /api/v1/favorites | JWT cookie; query page, limit | 200 { items: Article[] (populate, solo Published+isActive), total, page, limit } (CV-07) | 500 genérico español si BD cae |

#### implementation_steps
1. [RED] Añadir a comments.service.spec.ts tests TC-BE-FAV-01..04: guardar/quitar favorito; favorito con artículo Archived no aparece en listado (INV-03); sin sesión denegado (e2e); BD cae → error controlado. Ejecutar jest — expected: FAIL.
2. [GREEN] Crear favorite.schema.ts (mismo patrón que like.schema.ts, índice único {user, article} CV-03).
3. [GREEN] Implementar addFavorite(userId, articleId): assertArticlePublished (helper de phase_1) → 404/400; insertar; E11000 → ConflictException('Ya está en tus favoritos').
4. [GREEN] Implementar removeFavorite(userId, articleId): deleteOne; deletedCount=0 → NotFoundException('No está en tus favoritos').
5. [GREEN] Implementar listFavorites(userId, page, limit): aggregate/find de favorites por user con populate de Article filtrando status='Published' + isActive=true en la query (INV-03); paginación por query string (CV-07, patrón ADR-006).
6. [GREEN] Añadir handlers GET/POST/DELETE /api/v1/favorites al controller con @Roles('Reader') (CV-09).
7. [REFACTOR] Extraer paginación compartida si el patrón se repite; mantener tests en verde.
8. [VERIFY] jest comments.service.spec — PASS; `npx tsc --noEmit` — PASS.

#### constraints
- Filtrado por estado evaluado en CADA lectura: la query de listFavorites filtra status='Published' + isActive=true (INV-03, ARCH-09) — no cachear visibilidad.
- Paginación por query string page/limit con defaults del patrón ADR-006 (CV-07, OQ-f309278c).
- @Roles('Reader') en los 3 handlers (CV-09); fail-closed.
- Errores en español RFC 7807 (CV-10).

#### edge_cases
- Favorito cuyo artículo pasa a Archived: deja de mostrarse en la lista mientras permanezca en ese estado, pero el documento favorito persiste (FR-12-AC-02, INV-03).
- Favorito duplicado: E11000 → 409 en español.
- BD no responde: InternalServerErrorException genérico (US-05-02-AC-04).

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| colección intermedia + índice único | ADR-005 | backend/src/comments/schemas/like.schema.ts (phase_1) |
| paginación por query string | ADR-006 | backend/src/articles/articles.controller.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/comments/comments.service.spec.ts | TC-BE-FAV-01 (guardar/quitar), TC-BE-FAV-02 (Archived no aparece, INV-03), TC-BE-FAV-04 (BD cae) | unit | [derived] |
| backend/test/comments.e2e-spec.ts | TC-BE-FAV-03 (sin sesión → denegado) | e2e | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (backend/) — PASS
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/) — PASS
  - `npx eslint .` (backend/) — PASS
- manual:
  - ninguno

#### out_of_scope
- US-05-02-FE (render de tarjetas de favoritos); notificaciones de favoritos (no existen en FR-12).

### phase_3: Comentarios API + evento CommentCreated (US-05-03-BE)
- goal: API de comentarios inmediatos sin aprobación previa sobre artículos Published, con respuestas vía parentComment, sanitización XSS y emisión del evento in-process CommentCreated (ADR-004)
- story_ids: [US-05-03-BE]
- prerequisites: [phase_1 (assertArticlePublished), @nestjs/event-emitter instalado]
- canonical_values_used: [CV-01, CV-02, CV-05, CV-06, CV-08, CV-09, CV-10, CV-11, CV-12]
- evidence_refs: [RESEARCH-SPEC#file_specifications, epic-05.md#US-05-03-BE, bc-04-user-interactions.md#INV-05/INV-06/INV-07, ADR-004]

#### files_to_create
| file_path | purpose | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/schemas/comment.schema.ts | CommentSchema (LIT-24): article (ref Article), author (ref Account), content (sanitizado), parentComment (ref Comment, nullable), isActive (soft delete INV-07), createdAt/updatedAt | backend/src/articles/schemas/article.schema.ts | none |
| backend/src/comments/dto/create-comment.dto.ts | CreateCommentDto class-validator estricto: content (string no vacío), parentComment? (ObjectId válido) | backend/src/articles/dto/create-article.dto.ts | none |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/comments/comments.service.ts | añadir createComment (sanitización + parentComment válido + evento CommentCreated) y listComments (solo isActive=true, orden createdAt, shape plano CV-06) | backend/src/comments/comments.service.ts (phase_2) | none |
| backend/src/comments/comments.controller.ts | añadir POST /api/v1/comments y GET /api/v1/articles/:id/comments con @Roles('Reader') | backend/src/comments/comments.controller.ts (phase_2) | none |
| backend/src/comments/comments.module.ts | registrar CommentSchema | backend/src/comments/comments.module.ts (phase_2) | none |
| backend/package.json | añadir @nestjs/event-emitter (versión exacta fijada al instalar; verificar compatibilidad NestJS 12) | — | none |
| backend/src/app.module.ts | añadir EventEmitterModule.forRoot() | backend/src/app.module.ts | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/comments | JWT cookie; body { articleId: ObjectId, content: string, parentComment?: ObjectId } | 201 { comentario serializado con author, content sanitizado, parentComment } | 400 contenido vacío o no Published (CV-05); 404 artículo inexistente o parentComment inexistente; 500 genérico |
| GET /api/v1/articles/:id/comments | JWT cookie; :id = articleId | 200 { items: Comment[] plano ordenado por createdAt, solo isActive=true, parentComment incluido } (CV-06) | 500 genérico |
| CommentCreated (evento) | payload { commentId, articleId, authorId } | emitido in-process vía EventEmitter2 (CV-08) | handler de notificaciones llega en US-05-04-BE (fuera de alcance) |

#### implementation_steps
1. [RED] Añadir a comments.service.spec.ts tests TC-BE-COM-01..05: comentario inmediato sin aprobación; respuesta con parentComment válido; parentComment de otro artículo → error; content con <script> → persistido sanitizado; contenido vacío → 400; artículo no Published → 400; BD cae → error controlado; evento CommentCreated emitido. Ejecutar jest — expected: FAIL.
2. [GREEN] Instalar @nestjs/event-emitter fijando versión exacta (verificar compatibilidad NestJS 12 ESM) y registrar EventEmitterModule.forRoot() en app.module.ts (CV-08, ASM-S5-02/OQ-673eb53e).
3. [GREEN] Crear comment.schema.ts (LIT-24: article, author, content, parentComment nullable, isActive default true, timestamps).
4. [GREEN] Crear create-comment.dto.ts: content (IsString, IsNotEmpty, longitud máxima según LIT-24), parentComment? (IsOptional, IsMongoId).
5. [GREEN] Implementar createComment(userId, dto): assertArticlePublished → 404/400; si parentComment presente → validar que existe, isActive=true y pertenece al mismo artículo (ASM-S5-02b) → 400 si no; sanitizar content con sanitizeArticleContent (backend/src/articles/sanitization.ts, CV-12); persistir; emitir eventEmitter.emit('CommentCreated', {commentId, articleId, authorId}).
6. [GREEN] Implementar listComments(articleId): find({article, isActive: true}).sort({createdAt: 1}) — lista plana con parentComment incluido (CV-06, OQ-cc1afaa9).
7. [GREEN] Añadir handlers POST /api/v1/comments y GET /api/v1/articles/:id/comments al controller con @Roles('Reader') (CV-09).
8. [REFACTOR] Verificar que sanitizeArticleContent es reutilizable sin acoplamiento a ArticlesModule (CV-19b: CommentsModule NO importa ArticlesModule); si la función vive en articles/, importarla como utilidad pura (archivo de funciones, no servicio inyectado).
9. [VERIFY] jest comments.service.spec — PASS; `npx tsc --noEmit` — PASS; `npx eslint .` — PASS.

#### constraints
- Publicación inmediata sin aprobación previa (FR-13-AC-01, INV-05) — RSK-01 mitigación diferida a US-04-04-BE/US-05-04-BE.
- Sanitización XSS OBLIGATORIA de content antes de persistir (SEC-03, CV-12, ADR-008): reutilizar sanitizeArticleContent como función pura importada, NO importando ArticlesModule (CV-19b).
- parentComment: solo comentarios activos (isActive=true) del mismo artículo (ASM-S5-02b); validación en servicio.
- Evento CommentCreated in-process (CV-08, ADR-004, OQ-673eb53e): se emite en US-05-03-BE aunque el consumidor (notificaciones) llegue en US-05-04-BE.
- Lectura: lista plana ordenada por createdAt con parentComment incluido; solo isActive=true (CV-06, OQ-cc1afaa9).
- @Roles('Reader') en cada handler (CV-09); fail-closed.
- No loggear payloads de comentarios (SEC-05, CV-16).

#### edge_cases
- parentComment inexistente, inactivo o de otro artículo → BadRequestException 400 en español (INV-06).
- Contenido vacío o solo espacios → 400 por DTO (US-05-03-AC-04).
- Comentario con <script>, onerror=, javascript: → persistido sanitizado (RSK-01-01, CV-08).
- BD no responde → InternalServerErrorException genérico, sin comentarios parciales (US-05-03-AC-05).
- Moderación futura (US-04-04-BE) eliminará comentarios con isActive=false preservando el hilo (INV-07) — el schema ya lo soporta.

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| sanitización centralizada | ADR-008 | backend/src/articles/sanitization.ts (sanitizeArticleContent) |
| evento in-process EventEmitter2 | ADR-004 | (nuevo en este slice; handler en US-05-04-BE) |
| DTO class-validator estricto | ADR-006 | backend/src/articles/dto/create-article.dto.ts |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| backend/src/comments/comments.service.spec.ts | TC-BE-COM-01 (inmediato sin aprobación), TC-BE-COM-02 (hilo parentComment), TC-BE-COM-04 (vacío 400 / no Published 400), TC-BE-COM-05 (BD cae), sanitización XSS (<script>, onerror=, javascript:), evento CommentCreated emitido | unit | [derived] |
| backend/test/comments.e2e-spec.ts | TC-BE-COM-03 (sin sesión → denegado), flujo completo like→favorito→comentario | e2e | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (backend/) — PASS
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` (backend/) — PASS
  - `npx eslint .` (backend/) — PASS
  - Vectores XSS (<script>, onerror=, javascript:) no persistidos en crudo — verificado por test de sanitización
- manual:
  - ninguno

#### rollback
1. Revertir instalación de @nestjs/event-emitter y EventEmitterModule.forRoot() en app.module.ts si rompe el arranque ESM (PRISK-01); el resto del módulo funciona sin el evento.

#### out_of_scope
- US-05-04-BE (handler de notificaciones NotificationCreated, campanita); US-04-04-BE (moderación); US-05-03-FE/US-05-04-FE.

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | patrón de colección intermedia + validación de artículo Published compartida | soft |
| phase_1 | phase_3 | validación de artículo Published compartida (mismo helper en CommentsService) | soft |

### sequence_constraints
1. US-05-01-BE → US-05-02-BE → US-05-03-BE (custom_message: implementar en este orden).
2. phase_3 instala @nestjs/event-emitter y registra EventEmitterModule.forRoot() en app.module.ts.

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Guards fail-closed NFR-05 | phase_1, phase_2, phase_3 | @Roles('Reader') en cada handler; test de denegación sin sesión por endpoint |
| Errores RFC 7807 en español | phase_1, phase_2, phase_3 | mensajes genéricos en español; sin stack/queries (CV-10) |
| Sanitización XSS | phase_3 | sanitizeArticleContent antes de persistir content |
| Índice único {user, article} | phase_1, phase_2 | E11000 → ConflictException 409 en español (patrón taxonomies) |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | medium | high | publicación inmediata es requisito (FR-13-AC-01); mitigación diferida a US-04-04-BE/US-05-04-BE; sanitización XSS en phase_3 | phase_3 |
| RSK-01-01 | XSS vía contenido de comentario | medium | medium | sanitize-html de content antes de persistir (SEC-03) | phase_3 |
| RSK-05-01 | Condición de carrera en like simultáneo duplica contador | low | medium | índice único {user, article} + manejo E11000; likeCount derivado por count | phase_1 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | @nestjs/event-emitter versión incompatible con NestJS 12 ESM | low | medium | fijar versión exacta al instalar y verificar `npx tsc --noEmit` + suite jest en verde |
| PRISK-02 | Shape de respuesta (likeCount/favoritos/comentarios) difiere de lo que espere el FE futuro | medium | low | assumptions registradas (CV-04/07/08); contrato documentado en interface_contracts |

## deployment

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| (ninguna) | este slice no añade variables de entorno | N/A |

### deployment_sequence
1. Sin despliegue externo: validación local con `npx tsc --noEmit`, `NODE_OPTIONS=--experimental-vm-modules npx jest --ci`, `npx eslint .` en backend/.

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | US-05-01-AC-01: usuario autenticado da like a artículo Published → like registrado y contador incrementado; 2º like del mismo usuario rechazado (FR-11-AC-01, INV-01) | unit + integration test | phase_1 |
| FAC-02 | US-05-01-AC-02: quitar like → eliminado y contador decrementado (FR-11-AC-02) | unit test | phase_1 |
| FAC-03 | US-05-01-AC-03: visitante sin sesión → denegado por Guards | e2e test | phase_1 |
| FAC-04 | US-05-01-AC-04: like sobre artículo no Published o inexistente → error claro (404/400 según CV-05) | unit test | phase_1 |
| FAC-05 | US-05-01-AC-05: BD no responde → error controlado sin contador inconsistente (likeCount derivado) | unit test | phase_1 |
| FAC-06 | US-05-02-AC-01: guardar/quitar favorito sobre artículo Published → aparece/desaparece de la lista (FR-12-AC-01) | unit + integration test | phase_2 |
| FAC-07 | US-05-02-AC-02: favorito pasa a Archived o se elimina → deja de mostrarse (FR-12-AC-02, INV-03) | unit test | phase_2 |
| FAC-08 | US-05-02-AC-03: visitante sin sesión → denegado por Guards | e2e test | phase_2 |
| FAC-09 | US-05-02-AC-04: BD no responde → error controlado sin lista inconsistente | unit test | phase_2 |
| FAC-10 | US-05-03-AC-01: comentario publicado de forma inmediata sin aprobación previa (FR-13-AC-01, INV-05) | unit test | phase_3 |
| FAC-11 | US-05-03-AC-02: respuesta vinculada vía parentComment y visible en el hilo (FR-13-AC-02, INV-06) | unit test | phase_3 |
| FAC-12 | US-05-03-AC-03: visitante sin sesión → denegado por Guards | e2e test | phase_3 |
| FAC-13 | US-05-03-AC-04: contenido vacío o artículo no Published → rechazo con error claro (INV-02) | unit test | phase_3 |
| FAC-14 | US-05-03-AC-05: BD no responde → error controlado sin comentarios parciales | unit test | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | Guards en 100% de rutas de interacción + DTOs estrictos | 100% handlers con @Roles('Reader'); whitelist+forbidNonWhitelisted | revisión de código + tests de denegación |
| NFR-05 (SVC-04) | p99 < 200ms en interacciones | derived-default | índice único {user, article} en likes/favorites; queries por articleId/recipient indexados |

### go_no_go_gate
- preconditions:
  - S1-S4 entregados (esqueleto, JWT real, articles con estados, sanitize-html)
- success_criteria:
  - 100% ACs de US-05-01/02/03-BE verificados por tests
  - `npx tsc --noEmit`, `NODE_OPTIONS=--experimental-vm-modules npx jest --ci`, `npx eslint .` en verde
- gherkin:
  - given: usuario autenticado (Reader) y artículo Published
    when: POST /api/v1/articles/{id}/likes
    then: 201 con likeCount=1; segundo POST del mismo usuario → 409 o idempotente (INV-01)
  - given: artículo favorito que pasa a Archived
    when: GET /api/v1/favorites
    then: el artículo no aparece (INV-03)
  - given: comentario con <script> en content
    when: POST /api/v1/comments
    then: contenido persistido sanitizado (sin <script>)

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-05-likes-favoritos-comentarios.md#validation-results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | phase_1 | ambiguity | canonical_values | OQ-b24f21e4 | likeCount shape | LOW | ¿likeCount derivado o campo persistido? | likeCount derivado por countDocuments en la respuesta (sin campo persistido); consistencia por índice único | RESEARCH-SPEC#open_questions PI-S5-01 |
| PI-02 | phase_2 | ambiguity | canonical_values | OQ-f309278c | favorites response shape | LOW | ¿lista de artículos completos o solo referencias? | artículos completos (populate Published + isActive) con paginación page/limit | RESEARCH-SPEC#open_questions PI-S5-05 |
| PI-03 | phase_3 | ambiguity | canonical_values | OQ-673eb53e | CommentCreated timing | LOW | ¿emitir evento en este slice o diferirlo? | se emite en US-05-03-BE con @nestjs/event-emitter; handler en US-05-04-BE | RESEARCH-SPEC#open_questions PI-S5-02 |
| PI-04 | phase_1, phase_3 | ambiguity | canonical_values | OQ-752816d7 | error semantics | LOW | ¿código exacto para artículo no Published/inexistente? | 404 inexistente; 400 BadRequestException genérico español para no Published | RESEARCH-SPEC#open_questions PI-S5-03 |
| PI-05 | phase_3 | ambiguity | canonical_values | OQ-cc1afaa9 | comments read shape | LOW | ¿lista plana o árbol anidado? | lista plana ordenada por createdAt con parentComment incluido; solo isActive=true | RESEARCH-SPEC#open_questions PI-S5-04 |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_3 | missing_detail | LIT-24 | longitud máxima exacta de content no está en el research; el DTO usará IsNotEmpty + IsString y longitud máxima razonable documentada en el DTO | RESEARCH-SPEC#file_specifications |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | all | sanitizeArticleContent es utilizable como función pura importada sin acoplar CommentsModule a ArticlesModule (CV-19b) | phase_3 step 8 | acoplamiento de módulos viola CV-19b | verificar que sanitization.ts exporta función pura sin dependencias de Nest | RESEARCH-SPEC#patterns_conventions |
| ASM-02 | phase_3 | @nestjs/event-emitter ^2.x es compatible con NestJS 12 ESM | PRISK-01 | arranque ESM roto | fijar versión exacta al instalar; `npx tsc --noEmit` + suite jest en verde | RESEARCH-SPEC#dependencies |

### summary
- total_phases: 3
- pending_inputs: 5
- implementation_gaps: 1
- assumptions: 2
- status: CONDITIONAL
