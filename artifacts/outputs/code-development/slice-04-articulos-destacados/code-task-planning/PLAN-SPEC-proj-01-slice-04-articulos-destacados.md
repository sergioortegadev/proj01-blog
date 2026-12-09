# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-04-articulos-destacados
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-09
language: es
tdad_mode: true
research_session: proj-01-slice-04-articulos-destacados
research_source: ./artifacts/outputs/code-development/slice-04-articulos-destacados/research-output
research_fingerprint: sha256:d24455ee7a5942abcd522cfa5dced4f454d2de5b8ce5a272da3e087b01f718fb
plan_status: PROCEED
validation_status: PASS
quality_score: 0
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| backend/src/taxonomies/taxonomies.service.ts | patrón de referencia: normalizeSlug, índice único parcial, 11000→409, errores controlados en español | phase_1, phase_2, phase_3 |
| backend/src/taxonomies/taxonomies.controller.ts | patrón de referencia: @Roles por handler, serialize() explícito, soft delete @HttpCode(200) | phase_1, phase_3 |
| backend/src/taxonomies/schemas/category.schema.ts | patrón de referencia: @Schema + índice único parcial partialFilterExpression | phase_1 |
| backend/src/common/guards/jwt-auth.guard.ts, backend/src/common/guards/roles.guard.ts | Guards existentes reutilizables sin cambios (S2 JWT real) | phase_1, phase_2, phase_3 |
| backend/src/common/decorators/roles.decorator.ts | decorador @Roles + jerarquía inclusiva LIT-01 | phase_1, phase_2, phase_3 |
| backend/src/auth/jwt.strategy.ts | AuthenticatedUser {id, role, status} para alcance por rol | phase_1, phase_3 |
| context-pack/validation-tools.md | comandos de validación (tsc/jest/eslint) | all |
| AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed, RFC 7807) | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | prefijo único (CV-01, ADR-006); controllers registran rutas relativas |
| CV-02 | article_status_enum | ['Draft', 'Published', 'Archived'] | enum | phase_1, phase_2, phase_3 | LIT-03; transiciones libres según permisos (FR-06) |
| CV-03 | featured_position_enum | [1, 2, 3] | enum | phase_1, phase_3 | LIT-21; featuredPosition 1/2/3/null |
| CV-04 | featured_positions_count | 3 | invariant | phase_3 | exactamente 3 destacados por asignación (FR-09-AC-01) |
| CV-05 | slug_conflict_error | 'El slug ya existe' | error_message | phase_1 | 409 ConflictException en español (CV-09); patrón taxonomies |
| CV-06 | internal_error_message | 'Ha ocurrido un error interno. Inténtelo de nuevo más tarde.' | error_message | phase_1, phase_2, phase_3 | BD caída → 500 genérico sin stack (CV-09, SEC-06) |
| CV-07 | foreign_article_error | 'No tiene permisos para modificar este artículo' | error_message | phase_1 | 403 Forbidden artículo ajeno (PI-S4-02/OQ-5e92ff83) |
| CV-08 | sanitize_whitelist | sanitize-html defaults (ALLOWED_TAGS estándar: p, br, strong, em, u, a[href], ul, ol, li, img[src,alt], h1-h6, blockquote, code, pre) | config | phase_2 | whitelist estándar (OQ-289a868f, OQ-52dc6792); sincronización con editor WYSIWYG validada con pruebas de regresión |
| CV-09 | soft_delete_response | { mensaje: 'Artículo eliminado' } | response_shape | phase_1 | DELETE → isActive=false, @HttpCode(200), patrón taxonomies |
| CV-10 | role_min_article_write | 'Author' | role | phase_1, phase_2 | @Roles('Author') escritura artículos; jerarquía inclusiva permite Editor/Admin |
| CV-11 | role_min_featured | 'Editor' | role | phase_3 | @Roles('Editor') destacados; jerarquía inclusiva permite Admin (US-04-03-AC-03) |
| CV-12 | role_min_read | 'Reader' | role | phase_1, phase_3 | lectura GET requiere sesión válida (SEC-04, patrón taxonomies) |
| CV-13 | article_collection | 'articles' | collection_name | phase_1, phase_3 | colección por contexto (ADR-005) |
| CV-14 | sanitize_dep_version | sanitize-html ^1.7.0 (fijar exacta al instalar) + @types/sanitize-html devDep | dependency | phase_2 | única dependencia nueva del slice (ADR-008, unit-03 SPEC-03-03) |
| CV-15 | ownership_filter | { author: user.id } | query_filter | phase_1 | alcance por rol FR-08: Author filtra lo propio; Editor/Admin sin filtro |
| CV-16 | featured_endpoint | PUT /api/v1/featured | route | phase_3 | reemplazo del conjunto completo de 3 posiciones (OQ-d1662275, ASM-S4-02) |
| CV-17 | state_change_clears_featured | true | invariant | phase_1, phase_3 | al pasar fuera de Published o soft delete → featuredPosition=null (OQ-bcf16179, LIT-21) |
| CV-18 | pagination_defaults | page=1, limit=10, máximo 100 | validation_range | phase_1 | paginación de lista de gestión |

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
| SEC-01 | sanitización XSS antes de persistir | sanitize-html whitelist estándar en ArticlesService.create/update; el contenido nunca se persiste sin sanitizar; fallo de sanitización → error controlado sin persistir (US-03-02-AC-03) | fail closed: el guardado falla, nunca se persiste sin sanitizar | ADR-008; unit-03 SPEC-03-03; KPI-01; RSK-02 |
| SEC-02 | Guards de roles fail-closed en 100% de rutas | @Roles() en cada handler de ArticlesController/FeaturedController; handler sin @Roles deniega por defecto (SEC-04); Guards existentes reutilizados sin cambios | deny | ADR-008; common/guards (S2) |
| SEC-03 | alcance por rol (FR-08) | Author: queries con filtro author=usuario autenticado (CV-15); Editor/Admin: sin filtro; edición de artículo ajeno → 403 Forbidden (CV-07) | deny | FR-08-AC-01/02; OQ-5e92ff83 |
| SEC-04 | validación estricta de DTOs | class-validator con whitelist + forbidNonWhitelisted vía ValidationPipe global ya configurado en main.ts | reject request | ADR-006; ADR-008 |
| SEC-05 | sin secretos ni payloads en logs (CV-16) | no loggear payloads de artículos ni tokens; errores RFC 7807 en español sin stack/queries (CV-09, SEC-06) | n/a | AGENTS.md |
| SEC-06 | destacados solo Editor/Admin | @Roles('Editor') en PUT /api/v1/featured; jerarquía inclusiva LIT-01 permite Admin | deny | US-04-03-AC-03; epic-04.md |

## plan_overview
- plan_status: PROCEED
- fr_count: 5 (FR-06, FR-07, FR-08, FR-09, FR-23)
- story_count: 3 (US-03-01-BE, US-03-02-BE, US-04-03-BE)
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [RESEARCH-SPEC-proj-01-slice-04-articulos-destacados.md#implementation_sequencing, epic-03.md, epic-04.md, ADR-006, ADR-008]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-S4-01, ASM-S4-02]
- plan_status_impact: PROCEED — los 4 pending inputs (PI-01..PI-04) son no-bloqueantes con fallback determinista; las decisiones ya asentadas OQ-d1662275 (reemplazo conjunto completo), OQ-5e92ff83 (403), OQ-abbd105a (gestión ve todos los estados) y OQ-bcf16179 (limpieza featuredPosition) se aplican como restricciones normativas, no como preguntas.

## current_state
- build_context: BROWNFIELD
- summary: backend NestJS 12.6.3 ESM con esqueleto ArticlesModule vacío; auth JWT real, guards de roles, taxonomías y storage ya entregados en S1-S3.

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| backend/src/articles/articles.module.ts | partial (esqueleto sin controllers/providers) | falta ArticleSchema, ArticlesService, ArticlesController, FeaturedController, DTOs, sanitización |
| backend/src/common/guards (jwt-auth, roles) | working | reutilizar sin cambios |
| backend/src/common/roles.constants.ts | working | jerarquía inclusiva LIT-01 lista para @Roles('Author')/@Roles('Editor') |
| backend/src/auth/jwt.strategy.ts | working | AuthenticatedUser {id, role, status} disponible para alcance por rol |
| backend/src/taxonomies | working | patrón de referencia (slug parcial único, soft delete, errores en español) |
| backend/src/storage | working | coverImageUrl guarda URL de POST /api/v1/images; ArticlesModule NO importa StorageModule (CV-19b) |
| backend/package.json | working | falta sanitize-html + @types/sanitize-html (CV-14) |
| taxonomies (Category/Tag schemas) | working | articles referencian category/tags por id (S3) |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | CRUD de artículos con ciclo de vida y alcance por rol | US-03-01-BE | 7 | LOW-MEDIUM |
| phase_2 | Sanitización XSS en pipeline de guardado | US-03-02-BE | 4 | MEDIUM |
| phase_3 | API de destacados (BC-03) | US-04-03-BE | 4 | MEDIUM |

## phases

### phase_1: CRUD de artículos con ciclo de vida y alcance por rol (US-03-01-BE)
- goal: CRUD /api/v1/articles con estados Draft/Published/Archived (transiciones libres según permisos), slug autogenerado y editable con colisión 409, soft delete isActive, alcance por rol (Author solo lo propio; Editor/Admin todo) e invariante de limpieza de featuredPosition (CV-17).
- story_ids: [US-03-01-BE]
- prerequisites: [S1 esqueleto NestJS, S2 auth JWT real, S3 taxonomías]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-05, CV-06, CV-07, CV-09, CV-10, CV-12, CV-13, CV-15, CV-17, CV-18]
- evidence_refs: [epic-03.md US-03-01-BE, FR-06, FR-08, LIT-03, LIT-21, OQ-abbd105a, OQ-5e92ff83, OQ-bcf16179]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/articles/schemas/article.schema.ts | ArticleSchema: title, slug (único parcial {slug, isActive:true}), excerpt, content, coverImageUrl, author (ref Account), category (ref Category), tags (ref Tag[]), status enum Draft/Published/Archived (LIT-03), isActive, featuredPosition enum 1/2/3/null (LIT-21), likes, publishedAt, createdAt, updatedAt (LIT-23) | backend/src/taxonomies/schemas/category.schema.ts |
| backend/src/articles/dto/create-article.dto.ts | CreateArticleDto class-validator estricto (title, excerpt, content, coverImageUrl?, category?, tags?, slug?, status?) | backend/src/taxonomies/dto/create-taxonomy.dto.ts |
| backend/src/articles/dto/update-article.dto.ts | UpdateArticleDto = PartialType(CreateArticleDto) | backend/src/taxonomies/dto/update-taxonomy.dto.ts |
| backend/src/articles/articles.service.ts | CRUD con slug autogenerado (title→slug) y editable, colisión 409, transiciones de estado libres según permisos, alcance por rol, soft delete, limpieza featuredPosition (CV-17) | backend/src/taxonomies/taxonomies.service.ts |
| backend/src/articles/articles.controller.ts | /api/v1/articles CRUD con @Roles por handler y serialize() explícito | backend/src/taxonomies/taxonomies.controller.ts |
| backend/src/articles/articles.service.spec.ts | unit tests RED-GREEN-REFACTOR (TC-BE-ART-01..04) | backend/src/taxonomies/taxonomies.service.spec.ts |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/articles/articles.module.ts | registrar ArticleSchema en MongooseModule.forFeature y declarar ArticlesController + ArticlesService; sin imports de otros módulos de negocio (CV-19b) | backend/src/taxonomies/taxonomies.module.ts |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/articles | CreateArticleDto {title, excerpt, content, coverImageUrl?, category?, tags?, slug?, status?} | 201 + artículo serializado (sin documento crudo) | DTO inválido → 400 (ValidationPipe); slug duplicado → 409 'El slug ya existe' (CV-05); BD caída → 500 genérico (CV-06) |
| GET /api/v1/articles?page&limit | query page (default 1), limit (default 10, máx 100 — CV-18) | lista paginada de artículos según alcance por rol (CV-15); gestión ve todos los estados propios (Author) o totales (Editor/Admin) — OQ-abbd105a | BD caída → 500 genérico (CV-06) |
| GET /api/v1/articles/:id | id del artículo | artículo serializado; Author solo si es propio | no existe o no propio → 404 'Artículo no encontrado' |
| PATCH /api/v1/articles/:id | UpdateArticleDto (PartialType) | 200 + artículo actualizado | artículo ajeno (Author) → 403 'No tiene permisos para modificar este artículo' (CV-07, OQ-5e92ff83); slug duplicado → 409 (CV-05) |
| DELETE /api/v1/articles/:id | id | 200 { mensaje: 'Artículo eliminado' } (CV-09) | artículo ajeno → 403 (CV-07); soft delete isActive=false + featuredPosition=null (CV-17) |
| ArticlesService.create(user, dto) | AuthenticatedUser + CreateArticleDto | ArticleDocument | 11000 → ConflictException; error BD → InternalServerErrorException (CV-06) |
| ArticlesService.update(user, id, dto) | AuthenticatedUser + id + UpdateArticleDto | ArticleDocument | ownership check → ForbiddenException (CV-07); estado fuera de Published → featuredPosition=null (CV-17) |
| ArticlesService.softDelete(user, id) | AuthenticatedUser + id | { mensaje } | ownership check → ForbiddenException; isActive=false, featuredPosition=null |

#### implementation_steps
1. [RED] Crear backend/src/articles/articles.service.spec.ts con tests TC-BE-ART-01..04 (mocks de Model, patrón taxonomies.service.spec.ts): creación con slug autogenerado, colisión 409, transición de estado, alcance por rol, soft delete, limpieza featuredPosition, BD caída → 500. Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — expected: FAIL (módulo no existe).
2. [GREEN] Crear schemas/article.schema.ts con @Schema({collection: 'articles', timestamps: true}) y todos los campos de file_specifications; índice único parcial {slug:1} con partialFilterExpression {isActive:true} (patrón OQ-9b776452).
3. [GREEN] Crear dto/create-article.dto.ts (class-validator: title/excerpt/content requeridos, coverImageUrl/category/tags/slug/status opcionales, status @IsIn(['Draft','Published','Archived'])) y dto/update-article.dto.ts (PartialType).
4. [GREEN] Crear articles.service.ts: normalizeSlug (minúsculas+trim), create con slug autogenerado desde title si no viene, catch 11000 → ConflictException(CV-05), error genérico → InternalServerErrorException(CV-06); findAll con filtro de alcance por rol (role==='Author' → {author: user.id}, CV-15) + paginación CV-18; findOne con ownership check; update con ownership check (ForbiddenException CV-07) y limpieza featuredPosition si status pasa fuera de 'Published' (CV-17); softDelete con isActive=false + featuredPosition=null.
5. [GREEN] Crear articles.controller.ts: @Controller('articles') con @Roles('Author') en POST/PATCH/DELETE, @Roles('Reader') en GET lista/detalle; serialize() explícito sin exponer documentos crudos; DELETE con @HttpCode(200) y CV-09; inyectar usuario autenticado para alcance por rol.
6. [GREEN] Modificar articles.module.ts: MongooseModule.forFeature([ArticleSchema]) + controllers [ArticlesController] + providers [ArticlesService]; sin imports de otros módulos de negocio (CV-19b).
7. [REFACTOR] Extraer helpers comunes (normalización slug, ownership check) manteniendo tests verdes.
8. [VERIFY] Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — expected: PASS; `npx tsc --noEmit` — expected: PASS; `npx eslint .` — expected: PASS.

#### constraints
- Prefijo /api/v1 global (CV-01); controllers registran rutas relativas ('articles').
- Fail-closed (SEC-04): todo handler lleva @Roles; sin @Roles deniega.
- @Roles('Author') en escritura de artículos (CV-10): jerarquía inclusiva LIT-01 permite Editor/Admin.
- Transiciones de estado libres entre Draft/Published/Archived según permisos (FR-06-AC-01, CV-02).
- Author filtra author=id en queries (CV-15, FR-08-AC-01); Editor/Admin sin filtro (FR-08-AC-02).
- Gestión ve todos los estados (OQ-abbd105a): la restricción Published solo aplica a vistas públicas (LIT-16).
- Artículo ajeno → 403 Forbidden con CV-07 (OQ-5e92ff83), no 404.
- Soft delete universal (ADR-005): DELETE → isActive=false, nunca borrado físico.
- Al cambiar estado fuera de Published o soft delete → featuredPosition=null (CV-17, OQ-bcf16179, LIT-21).
- Sin secretos ni payloads en logs (CV-16, SEC-05); errores RFC 7807 en español sin stack (CV-09, SEC-06).
- JSDoc de cabecera en español citando CV/ADR/US en cada archivo nuevo.
- ESM: tests con NODE_OPTIONS=--experimental-vm-modules (AGENTS.md).

#### edge_cases
- slug duplicado activo → 409 (CV-05); slug de artículo desactivado reutilizable (índice parcial, OQ-9b776452).
- slug no proporcionado → autogenerado desde title (normalizado minúsculas+trim).
- Author consulta artículo ajeno por id → 404 (no revela existencia en lectura); Author modifica artículo ajeno → 403 (CV-07).
- BD no responde (lazyConnection) → InternalServerErrorException genérico (CV-06, US-03-01-AC-04).
- Artículo destacado pasa a Draft/Archived → featuredPosition=null (CV-17) para que la portada no referencie no-publicados.
- limit > 100 → se acota a 100 (CV-18); page/limit no numéricos → 400 por DTO/query validation.

#### success_criteria
- automated:
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — todos los tests TC-BE-ART-01..04 en verde.
  - `npx tsc --noEmit` (backend/) — sin errores.
  - `npx eslint .` (backend/) — sin errores.
- manual:
  - Verificar que GET /api/v1/articles con rol Author devuelve solo artículos propios (inspección de query filter en tests).

#### rollback
1. Revertir commits de la fase: git revert de los archivos backend/src/articles/* creados; articles.module.ts vuelve al esqueleto vacío.

#### out_of_scope
- Sanitización XSS del contenido (phase_2, US-03-02-BE).
- API de destacados (phase_3, US-04-03-BE).
- Vistas públicas FE y render de portada (EPIC-06, FR-06-AC-02, FR-09-AC-02).

### phase_2: Sanitización XSS en pipeline de guardado (US-03-02-BE)
- goal: sanitize-html whitelist estándar aplicado obligatoriamente en ArticlesService.create/update antes de persistir; el contenido nunca toca el store sin sanitizar (KPI-01, RSK-02, NFR-05).
- story_ids: [US-03-02-BE]
- prerequisites: [phase_1 (pipeline create/update de ArticlesService)]
- canonical_values_used: [CV-06, CV-08, CV-10, CV-14]
- evidence_refs: [epic-03.md US-03-02-BE, FR-07, FR-23, NFR-05, KPI-01, ADR-008, unit-03 SPEC-03-03, OQ-289a868f, OQ-52dc6792]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/articles/sanitization.ts | wrapper sanitize-html con whitelist estándar (CV-08); fallo de sanitización → error controlado sin persistir (US-03-02-AC-03) | helper de módulo (función exportada, patrón normalizeSlug en taxonomies.service.ts) |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/package.json | añadir sanitize-html (versión exacta fijada al instalar, base ^1.7.0 — CV-14) + @types/sanitize-html devDep | — |
| backend/src/articles/articles.service.ts | llamar al wrapper de sanitización en create y update sobre dto.content ANTES de model.create / findOneAndUpdate; nunca se persiste sin sanitizar (PAT-03-04) | — |
| backend/src/articles/articles.service.spec.ts | añadir tests TC-BE-SAN-01..03: contenido legítimo preserva formato (regresión EA-04), vectores XSS sanitizados (<script>, onerror=, javascript:, iframes), fallo de sanitización → error controlado sin persistir | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| sanitizeArticleContent(content: string): string | HTML del editor enriquecido | HTML sanitizado con whitelist CV-08 | si sanitize-html lanza/excepción → InternalServerErrorException (CV-06) SIN persistir (US-03-02-AC-03, fail closed SEC-01) |
| ArticlesService.create/update (modificado) | dto.content | content sanitizado persistido | el guardado falla controlado si la sanitización no está disponible |

#### implementation_steps
1. [RED] Añadir a articles.service.spec.ts los tests TC-BE-SAN-01..03: (a) contenido legítimo con negrita/enlace/lista/imagen se persiste preservando formato (US-03-02-AC-01); (b) vectores XSS `<script>alert(1)</script>`, `<img onerror=...>`, `javascript:` en href, `<iframe>` quedan neutralizados en el documento persistido (US-03-02-AC-02, KPI-01); (c) mock de sanitize-html que lanza → el guardado falla con error controlado y NO se llama a model.create/findOneAndUpdate (US-03-02-AC-03). Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — expected: FAIL.
2. [GREEN] Instalar dependencias: `npm install sanitize-html` (fijar versión exacta en package.json, base ^1.7.0 — CV-14) y `npm install -D @types/sanitize-html`.
3. [GREEN] Crear backend/src/articles/sanitization.ts: función sanitizeArticleContent(content: string): string que aplica sanitize-html con whitelist estándar (CV-08); envolver en try/catch y propagar error controlado.
4. [GREEN] Modificar articles.service.ts: en create y update, sanitizar dto.content con sanitizeArticleContent ANTES de model.create / findOneAndUpdate; el valor sanitizado es el único que llega al store.
5. [REFACTOR] Verificar que la sanitización es única vía del pipeline (sin rutas de guardado alternativas que omitan el wrapper).
6. [VERIFY] Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — expected: PASS (TC-BE-SAN-01..03 + TC-BE-ART-01..04); `npx tsc --noEmit` — expected: PASS; `npx eslint .` — expected: PASS.

#### constraints
- sanitize-html es la única dependencia nueva del slice (CV-14); sin @nestjs/jwt, passport, multer u otras diferidas (AGENTS.md).
- Whitelist estándar (CV-08, OQ-289a868f/OQ-52dc6792): sincronización con el editor WYSIWYG (US-03-03-FE, aún inexistente) validada con pruebas de regresión de formato (EA-04, ASM-S4-01).
- 100% del contenido sanitizado antes de persistir (KPI-01, NFR-05): medido con pruebas automatizadas.
- Fallo de sanitización → guardado falla controlado sin persistir sin sanitizar (US-03-02-AC-03, SEC-01 fail closed).
- Sin secretos ni payloads en logs (CV-16, SEC-05).

#### edge_cases
- `<script>alert(1)</script>` → eliminado por completo.
- `<img src=x onerror=alert(1)>` → atributo onerror eliminado, img[src,alt] permitido.
- `<a href="javascript:alert(1)">` → href javascript: eliminado.
- `<iframe>` → eliminado.
- Contenido legítimo (negrita, enlace, lista, imagen) → preservado (regresión de formato, RSK-02-01).
- Sanitización no disponible (dependencia corrupta) → InternalServerErrorException (CV-06) sin persistir.

#### success_criteria
- automated:
- `NODE_OPTIONS=--experimental-vm-modules npx jest --ci articles` — TC-BE-SAN-01..03 en verde junto a TC-BE-ART-01..04.
- `npx tsc --noEmit` (backend/) — sin errores.
- `npx eslint .` (backend/) — sin errores.
- manual:
- Inspeccionar el documento persistido en los tests XSS: ningún vector sobrevive (KPI-01).

#### rollback
1. Revertir: git revert de sanitization.ts, cambios en articles.service.ts y package.json (npm install para restaurar lockfile).

#### out_of_scope
- Subida de imágenes (US-07-01-BE, entregada en S3); validación MIME/2MB fuera de alcance (NFR-05 fila deferred).
- Editor WYSIWYG FE (US-03-03-FE, EPIC-03 FE).

### phase_3: API de destacados (US-04-03-BE, BC-03)
- goal: PUT /api/v1/featured asigna exactamente 3 artículos Published a posiciones 1/2/3 como reemplazo atómico del conjunto completo; rechaza no-Published, posición fuera de 1/2/3 o duplicada (FR-09, OQ-d1662275).
- story_ids: [US-04-03-BE]
- prerequisites: [phase_1 (colección articles + estados + featuredPosition en schema)]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-04, CV-06, CV-11, CV-12, CV-13, CV-16, CV-17]
- evidence_refs: [epic-04.md US-04-03-BE, FR-09, LIT-21, ADR-006 BC-03, OQ-d1662275, ASM-S4-02]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/articles/dto/assign-featured.dto.ts | AssignFeaturedDto: array de exactamente 3 pares {articleId, position 1/2/3}, sin duplicados de posición ni de artículo | dto/create-article.dto.ts (class-validator estricto) |
| backend/src/articles/featured.service.ts | lógica de asignación: valida Published + unicidad de posiciones + unicidad de artículos antes de persistir; reemplazo del conjunto completo (OQ-d1662275, ASM-S4-02) | articles.service.ts |
| backend/src/articles/featured.controller.ts | PUT /api/v1/featured con @Roles('Editor') (CV-11); serialize() explícito; delega en FeaturedService.assign | backend/src/taxonomies/taxonomies.controller.ts |
| backend/src/articles/featured.service.spec.ts | unit tests RED-GREEN-REFACTOR (TC-BE-FEA-01..04) | articles.service.spec.ts |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| backend/src/articles/articles.module.ts | declarar FeaturedController + FeaturedService | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| PUT /api/v1/featured | { assignments: [{articleId, position}] } — exactamente 3 pares (CV-04) | 200 + conjunto asignado serializado | no-Published → 400/409 con mensaje en español; posición fuera de 1/2/3 → 400; posición duplicada → 400; artículo duplicado → 400; sin rol Editor/Admin → 403 Guard (CV-11); BD caída → 500 genérico (CV-06) sin posiciones inconsistentes (US-04-03-AC-04) |
| FeaturedService.assign(user, dto) | AssignFeaturedDto | resultado de reemplazo | valida: 3 pares (CV-04), posiciones 1/2/3 únicas (CV-03), artículos existen + isActive + status='Published'; cualquier fallo → sin cambios parciales (atomicidad, US-04-03-AC-04) |

#### implementation_steps
1. [RED] Crear featured.service.spec.ts con tests TC-BE-FEA-01..04 (mocks de Model): (a) asignación válida de 3 Published a posiciones 1/2/3 (US-04-03-AC-01); (b) rechazo de artículo no-Published, posición fuera de 1/2/3 y posición/artículo duplicado (US-04-03-AC-02); (c) Guard deniega sin rol Editor/Admin (US-04-03-AC-03, cubierto en e2e); (d) BD caída → error controlado sin posiciones inconsistentes (US-04-03-AC-04). Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci featured` — expected: FAIL.
2. [GREEN] Crear dto/assign-featured.dto.ts: class AssignFeaturedDto con @ValidateNested + @ArraySize(3,3) sobre assignments: [{articleId: string @IsMongoId, position: number @IsIn([1,2,3])}]; validación de unicidad de posiciones y artículos en el servicio (o @ArrayUnique).
3. [GREEN] Crear featured.service.ts: método assign que en una sola operación valida (3 pares, posiciones únicas, artículos Published y activos) y luego persiste el reemplazo: limpiar featuredPosition de los artículos que lo tenían y asignar los nuevos (updates encadenados con filtro de estado, o transacción si el driver lo soporta); cualquier fallo de validación o BD → sin cambios parciales (US-04-03-AC-04).
4. [GREEN] Crear featured.controller.ts: @Controller('featured') con @Roles('Editor') (CV-11) en PUT; serialize() explícito; delega en FeaturedService.assign.
5. [GREEN] Modificar articles.module.ts: registrar FeaturedController + FeaturedService.
6. [REFACTOR] Extraer validación de invariantes (3 pares, unicidad) a helpers si procede, manteniendo tests verdes.
7. [VERIFY] Ejecutar `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — expected: PASS (todas las suites); `npx tsc --noEmit` — expected: PASS; `npx eslint .` — expected: PASS.

#### constraints
- @Roles('Editor') en PUT /api/v1/featured (CV-11, US-04-03-AC-03); jerarquía inclusiva LIT-01 permite Admin.
- featuredPosition se persiste en el propio documento Article (LIT-21: 1/2/3/null — ASM-S4-02).
- Operación de reemplazo del conjunto completo (CV-16, OQ-d1662275): PUT con 3 pares {articleId, position}, validando Published + unicidad antes de persistir.
- Exactamente 3 posiciones (CV-04, FR-09-AC-01); rechazo de no-Published, posición fuera de 1/2/3 o duplicada (US-04-03-AC-02).
- Sin posiciones inconsistentes ante fallo de BD (US-04-03-AC-04): validación previa + updates encadenados con filtro de estado, o transacción.
- Sin secretos ni payloads en logs (CV-16, SEC-05); errores RFC 7807 en español (CV-09, SEC-06).
- JSDoc de cabecera en español citando CV/ADR/US.

#### edge_cases
- Artículo no-Published (Draft/Archived) en la asignación → rechazo (US-04-03-AC-02).
- Posición 0, 4 o no numérica → 400 (CV-03).
- Dos pares con la misma posición → 400; mismo artículo en dos posiciones → 400.
- Artículo inexistente o desactivado (isActive=false) → rechazo.
- BD caída a mitad de reemplazo → error controlado; la validación previa minimiza la ventana de inconsistencia (US-04-03-AC-04).
- Artículo previamente destacado que deja de estarlo → featuredPosition=null (CV-17).

#### success_criteria
- automated:
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — todas las suites backend en verde (TC-BE-FEA-01..04 incluidas).
  - `npx tsc --noEmit` (backend/) — sin errores.
  - `npx eslint .` (backend/) — sin errores.
- manual:
  - Verificar en tests que tras un rechazo no queda ninguna posición modificada (atomicidad, US-04-03-AC-04).

#### rollback
1. Revertir: git revert de featured.controller.ts, featured.service.ts, dto/assign-featured.dto.ts y articles.module.ts.

#### out_of_scope
- Render de portada 70/15/15 (FR-09-AC-02, EPIC-06 FE).
- Moderación de comentarios (US-04-04-BE, slice posterior).

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | phase_2 sanitiza en el pipeline create/update que phase_1 crea | blocking |
| phase_1 | phase_3 | phase_3 asigna featuredPosition sobre la colección articles y estados que phase_1 define | blocking |

### sequence_constraints
1. phase_1 → phase_2 → phase_3 en orden estricto (custom_message: US-03-01-BE → US-03-02-BE → US-04-03-BE).
2. phase_2 y phase_3 modifican archivos creados en phase_1; ninguna fase consume un símbolo introducido en una fase posterior (SV-11).

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Guards fail-closed en 100% de rutas (SEC-02) | phase_1, phase_2, phase_3 | @Roles en cada handler; Guards existentes reutilizados sin cambios |
| Errores RFC 7807 en español sin stack (CV-09, SEC-06) | phase_1, phase_2, phase_3 | mensajes CV-05/CV-06/CV-07; filtro global existente |
| Sin secretos/payloads en logs (CV-16, SEC-05) | phase_1, phase_2, phase_3 | no loggear payloads de artículos ni tokens |
| Invariante featuredPosition (CV-17) | phase_1, phase_3 | limpieza a null en cambio de estado fuera de Published y soft delete (OQ-bcf16179) |
| ESM + Jest NODE_OPTIONS | phase_1, phase_2, phase_3 | NODE_OPTIONS=--experimental-vm-modules en todos los comandos jest (AGENTS.md) |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | MEDIUM | HIGH | sanitización obligatoria sanitize-html en pipeline antes de persistir (KPI-01) + DTOs estrictos | phase_2 |
| RSK-02-01 | Whitelist sanitize-html desincronizada con el editor WYSIWYG | MEDIUM | MEDIUM | pruebas de regresión de formato (TC-BE-SAN-01); sincronización validada en implementación (OQ-52dc6792, ASM-S4-01) | phase_2 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | featuredPosition queda huérfano si un artículo destacado pasa a Draft/Archived | MEDIUM | MEDIUM | invariante CV-17 en phase_1 (limpieza en update/softDelete) + tests TC-BE-ART (OQ-bcf16179) |
| PRISK-02 | Reemplazo de destacados deja posiciones inconsistentes ante fallo de BD | LOW | HIGH | validación previa completa + updates encadenados con filtro de estado o transacción (US-04-03-AC-04, OQ-d1662275) |
| PRISK-03 | sanitize-html versión ^1.7.0 con API distinta a la esperada al fijar versión exacta | LOW | MEDIUM | fijar versión exacta al instalar (CV-14) y ejecutar suite de sanitización inmediatamente (TC-BE-SAN-01..03) |

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| US-03-01-AC-01 | Author/Editor/Admin crea y cambia estado entre Draft/Published/Archived en cualquier dirección según permisos (FR-06-AC-01) | TC-BE-ART-01: unit test de transiciones libres | phase_1 |
| US-03-01-AC-02 | Author no gestiona artículo ajeno (403 CV-07); Editor/Admin sí (FR-08-AC-01/02) | TC-BE-ART-02: unit test ownership check + e2e Guard | phase_1 |
| US-03-01-AC-03 | slug duplicado, campos ausentes o tipos incorrectos → rechazo con error claro (DTOs estrictos) | TC-BE-ART-03: unit test 409 + 400 ValidationPipe | phase_1 |
| US-03-01-AC-04 | BD no responde → error controlado sin estado inconsistente | TC-BE-ART-04: unit test InternalServerErrorException (CV-06) | phase_1 |
| US-03-02-AC-01 | contenido legítimo se persiste preservando formato enriquecido esperado (FR-07-AC-02) | TC-BE-SAN-01: unit test regresión de formato | phase_2 |
| US-03-02-AC-02 | HTML malicioso (script, atributos evento, javascript:) → sanitizado antes de persistir (FR-23-AC-01, KPI-01) | TC-BE-SAN-02: unit test vectores XSS | phase_2 |
| US-03-02-AC-03 | sanitización no disponible → guardado falla controlado sin persistir sin sanitizar | TC-BE-SAN-03: unit test fallo controlado | phase_2 |
| US-04-03-AC-01 | Editor/Admin asigna exactamente 3 artículos Published a posiciones 1/2/3 (FR-09-AC-01) | TC-BE-FEA-01: unit test asignación válida | phase_3 |
| US-04-03-AC-02 | rechaza artículo no Published, posición fuera de 1/2/3 o duplicada | TC-BE-FEA-02: unit tests de rechazo | phase_3 |
| US-04-03-AC-03 | sin rol Editor/Admin → denegado por Guard | TC-BE-FEA-03: e2e Guard fail-closed | phase_3 |
| US-04-03-AC-04 | BD no responde → error controlado sin posiciones inconsistentes | TC-BE-FEA-04: unit test atomicidad | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | 100% del contenido del editor sanitizado contra XSS antes de persistir | 100% | TC-BE-SAN-01..03 (KPI-01) |
| NFR-05 | 100% de rutas protegidas cubiertas por Guards de roles | 100% de handlers con @Roles | revisión de controllers + e2e |
| NFR-05 | Validación estricta de DTOs en todos los endpoints | whitelist + forbidNonWhitelisted | TC-BE-ART-03 |
| KPI-01 | Cobertura de seguridad de contenido: 100% sanitizado antes de persistir, medido con pruebas automatizadas | 100% | suite de sanitización (vectores XSS) |

### go_no_go_gate
- preconditions:
  - phase_1, phase_2 y phase_3 completas en orden.
  - Dependencia sanitize-html instalada con versión exacta fijada (CV-14).
- success_criteria:
  - `NODE_OPTIONS=--experimental-vm-modules npx jest --ci` — todas las suites backend en verde.
  - `npx tsc --noEmit` (backend/) — sin errores.
  - `npx eslint .` (backend/) — sin errores.
  - Ningún vector XSS persistido (KPI-01); Guards fail-closed verificados.
- gherkin:
  - given: un Editor autenticado con 3 artículos Published
    when: PUT /api/v1/featured con 3 pares {articleId, position 1/2/3} válidos
    then: 200 y los 3 artículos quedan con featuredPosition asignado (US-04-03-AC-01)
  - given: un Author autenticado
    when: intenta PATCH de un artículo ajeno
    then: 403 Forbidden con CV-07 (US-03-01-AC-02, OQ-5e92ff83)
  - given: contenido con `<script>` en el editor
    when: se guarda el artículo
    then: el documento persistido no contiene el vector (US-03-02-AC-02, KPI-01)

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-04-articulos-destacados.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | phase_1 | ambiguity | phases.phase_1 | US-03-01-BE | ownership error code | LOW | ¿403 o 404 para artículo ajeno en modificación? | 403 Forbidden con CV-07 (decisión asentada OQ-5e92ff83; aplicada como restricción normativa) | RESEARCH-SPEC#open_questions PI-S4-02 |
| PI-02 | phase_1 | ambiguity | phases.phase_1 | US-03-01-BE | list state filter | LOW | ¿la lista de gestión incluye todos los estados? | sí: Author ve todos los estados propios; Editor/Admin todos (OQ-abbd105a; aplicada como restricción normativa) | RESEARCH-SPEC#open_questions PI-S4-03 |
| PI-03 | phase_1, phase_3 | ambiguity | phases.phase_1, phase_3 | US-03-01-BE/US-04-03-BE | featuredPosition cleanup | LOW | ¿limpiar featuredPosition al salir de Published? | sí: limpieza a null en update fuera de Published y soft delete (OQ-bcf16179; aplicada como restricción normativa) | RESEARCH-SPEC#open_questions PI-S4-04 |
| PI-04 | phase_3 | ambiguity | phases.phase_3 | US-04-03-BE | featured contract | LOW | ¿reemplazo del conjunto completo o asignación posición a posición? | reemplazo del conjunto completo: PUT /api/v1/featured con 3 pares (OQ-d1662275; aplicada como restricción normativa) | RESEARCH-SPEC#open_questions PI-S4-01 |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_2 | missing_detail | US-03-02-BE | La versión exacta de sanitize-html se fija al instalar (base ^1.7.0, CV-14); el executor debe registrar la versión fijada en package.json y verificar la API con la suite TC-BE-SAN | ADR-008; CV-14 |
| IG-02 | phase_3 | missing_detail | US-04-03-BE | La estrategia de atomicidad exacta (transacción MongoDB vs updates encadenados con filtro de estado) se decide en implementación según soporte del driver mongoose ^9; el plan exige el resultado (sin cambios parciales), no el mecanismo | RESEARCH-SPEC#complexity_assessment |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | phase_2 | La whitelist estándar de sanitize-html (CV-08) es base suficiente hasta que exista el editor WYSIWYG (US-03-03-FE) | US-03-02-BE | posible degradación de formato legítimo cuando llegue el editor | pruebas de regresión de formato TC-BE-SAN-01 (EA-04) | OQ-289a868f, OQ-52dc6792 |
| ASM-02 | phase_1, phase_3 | featuredPosition se persiste en el propio documento Article (LIT-21) y la asignación es reemplazo atómico del conjunto | US-04-03-BE | semántica de asignación parcial vs total podría diferir del FE futuro | revisión del contrato PUT /api/v1/featured con product_owner (PI-04) | ASM-S4-02 del research |

### summary
- total_phases: 3
- pending_inputs: 4
- implementation_gaps: 2
- assumptions: 2
- status: PROCEED
