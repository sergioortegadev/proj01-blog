# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: PLAN-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-04T12:15:00Z
language: es
tdad_mode: false
research_session: RESEARCH-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204
research_source: artifacts/outputs/code-development/slice-03-storage-taxonomias-perfil/research-output
research_fingerprint: sha256:0556d81dcda7aa948f6aea9d87ed691e421ff28b282ebc5a66c5792f920e03a4
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 0
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| backend/src/common/roles.constants.ts | jerarquía de roles LIT-01 (Reader < Author < Editor < Admin, inclusiva) para @Roles en rutas nuevas | all |
| backend/src/common/argon2.constants.ts | parámetros OWASP argon2id (m=19MiB, t=2, p=1) reutilizados en changePassword | phase_3 |
| backend/src/common/filters/http-exception.filter.ts | filtro global RFC 7807 en español (CV-09); referencia para el mapeo 400/413 | phase_1, phase_3 |
| backend/src/common/guards/roles.guard.ts | RolesGuard fail-closed (SEC-04) reutilizado sin cambios | all |
| backend/src/users/schemas/profile.schema.ts | Profile schema existente (firstName, lastName, bio, avatarUrl) que extiende phase_3 | phase_3 |
| backend/jest.config.js | preset ESM ts-jest; tests con NODE_OPTIONS=--experimental-vm-modules | all |
| AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed, CV-*) | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-P01 | api_prefix | /api/v1 | route_prefix | all | prefijo único CV-01/ADR-006; no inventar otras rutas |
| CV-P02 | upload_endpoint | POST /api/v1/images | endpoint | phase_1, phase_3 | multipart/form-data, campo `file`, un solo archivo por petición (OQ-ac49ebfd) |
| CV-P03 | storage_path_pattern | /images/YYYY/MM/DD/<uuid>.<ext> | path_literal | phase_1, phase_3 | LIT-10; uuid generado por el servidor (crypto.randomUUID), nunca el nombre del cliente |
| CV-P04 | max_image_bytes | 2097152 | size_limit | phase_1, phase_3 | 2 MB (LIT-08); multer limits.fileSize |
| CV-P05 | mime_whitelist | image/jpeg, image/png, image/webp, image/gif | enum | phase_1, phase_3 | whitelist estándar ADR-008 (OQ-168e5421) |
| CV-P06 | size_error_code | 413 Payload Too Large | error_code | phase_1 | exceso de tamaño → PayloadTooLargeException (OQ-83b6b797) |
| CV-P07 | mime_error_code | 400 Bad Request | error_code | phase_1 | MIME inválido → BadRequestException (OQ-83b6b797) |
| CV-P08 | taxonomy_write_roles | Editor, Admin | role_list | phase_2 | jerarquía inclusiva LIT-01; @Roles('Editor') basta (Admin hereda) |
| CV-P09 | taxonomy_routes | /api/v1/taxonomies/categories, /api/v1/taxonomies/tags | endpoint | phase_2 | CRUD bajo agrupación ADR-006 |
| CV-P10 | taxonomy_fields | name, slug (único), description, isActive | schema_fields | phase_2 | LIT-26; soft delete universal ADR-005 |
| CV-P11 | slug_unique_index | índice único parcial {slug: 1} con partialFilterExpression {isActive: true} | db_index | phase_2 | política slug+soft delete (OQ-9b776452) |
| CV-P12 | profile_endpoints | GET/PUT /api/v1/users/profile, PUT /api/v1/users/profile/password | endpoint | phase_3 | agrupación BC-01 de ADR-006 (OQ-45a92e6f) |
| CV-P13 | profile_fields | firstName, lastName, bio, avatarUrl | dto_fields | phase_3 | LIT-22 |
| CV-P14 | password_policy | ≥8 chars + al menos un símbolo de ! @ # - _ á é í ó ú ñ Ñ ? ¿ | validation_rule | phase_3 | FR-02/LIT-04/05 (CV-10); reutilizar validatePasswordPolicy de users.service.ts |
| CV-P15 | multer_version | multer 2.5.0 / @types/multer 2.3.0 (fijadas, sin ^) | dependency | phase_1 | custom_message: versiones fijadas; compatibilidad ESM asumida (OQ-da762bcb) |
| CV-P16 | avatar_upload_flow | avatar se sube vía POST /api/v1/images; perfil guarda solo avatarUrl | integration_contract | phase_3 | UsersModule importa StorageModule como OHS (OQ-6292f98a, ADR-012, BD-04) |
| CV-P17 | current_password_required | changePassword exige currentPassword | validation_rule | phase_3 | OQ-3fc8b66c |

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
| SEC-D01 | auth failure mode | fail-closed: toda ruta nueva sin @Public deniega por defecto (RolesGuard existente, SEC-04); sin sesión → 401, rol insuficiente → 403 | deny | backend/src/common/guards/roles.guard.ts; AGENTS.md SEC-04 |
| SEC-D02 | subida de archivos | validación en 100% de subidas: multer fileFilter con whitelist MIME (CV-P05) + limits.fileSize 2 MB (CV-P04) + verificación de magic bytes; rechazo antes de escribir disco (NFR-05, KPI-02) | reject | RESEARCH-SPEC §security_controls; ADR-008 |
| SEC-D03 | path traversal | nombre de archivo generado por el servidor (crypto.randomUUID + extensión de la whitelist); el nombre del cliente nunca toca el filesystem | deny | RESEARCH-SPEC SEC-RSK-02; LIT-10 |
| SEC-D04 | credenciales en logs | no loguear contraseñas ni tokens (CV-16); changePassword no registra valores de contraseñas | n/a | AGENTS.md CV-16 |
| SEC-D05 | enumeración de usuarios | mensajes de error genéricos en español sin revelar existencia de cuentas (CV-09) | n/a | RESEARCH-SPEC SEC-RSK-03 |
| SEC-D06 | escritura de archivos | escritura atómica temp+rename; registro en colección images solo tras éxito; sin archivos parciales (US-07-01-AC-04) | n/a | RESEARCH-SPEC hotspot subida atómica |

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 4
- story_count: 3
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [RESEARCH-SPEC §build_scope, §fr_component_matrix, §implementation_sequencing, §file_specifications, §test_strategy]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-01, ASM-02, ASM-03]
- plan_status_impact: CONDITIONAL — los 3 pending inputs (PI-01..PI-03) tienen fallback_behavior determinista y no bloquean la implementación; las decisiones upstream ya asentadas (OQ-9b776452 slug parcial, OQ-83b6b797 400/413, OQ-45a92e6f ruta perfil, OQ-168e5421 whitelist MIME, OQ-ac49ebfd un archivo, OQ-3fc8b66c contraseña actual, OQ-6292f98a avatar vía OHS, OQ-da762bcb multer 2.x) se aplican como valores canónicos CV-P01..CV-P17

## current_state
- build_context: BROWNFIELD
- summary: backend NestJS 12.6.3 ESM con 7 módulos esqueleto + seguridad transversal completa (slices 1-2); este slice implementa storage, taxonomies y perfil propio

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| StorageModule (backend/src/storage/storage.module.ts) | partial | esqueleto vacío: sin StorageService, sin controlador, sin multer, sin validación MIME/2MB |
| TaxonomiesModule (backend/src/taxonomies/taxonomies.module.ts) | partial | esqueleto vacío: sin schemas Category/Tag, sin controller/service/DTOs |
| UsersModule (backend/src/users/) | partial | registro público completo (slice-02); faltan endpoints de perfil propio y cambio de contraseña |
| AuthModule (backend/src/auth/) | working | JWT real con cookies HTTP-only; sin cambios en este slice |
| Guards fail-closed (backend/src/common/guards/) | working | reutilizar tal cual (SEC-04, LIT-01) |
| Filtro global RFC 7807 (backend/src/common/filters/) | working | reutilizar; ya mapea 413 en tituloPorEstado |
| Volumen /images (docker-compose.yml:35,65) | working | montado en backend; verificar antes de implementar (REC-02) |
| Mongoose lazyConnection (backend/src/mongoose.config.ts) | working | reutilizar (US-08-02-AC-02) |

## desired_end_state
- summary: POST /api/v1/images almacena imágenes ≤2 MB con MIME de la whitelist en /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService (adaptador local, escritura atómica); CRUD de Categorías y Tags con slug único parcial y soft delete protegido por @Roles('Editor'); perfil propio GET/PUT /api/v1/users/profile y cambio de contraseña argon2id con política FR-02; todo fail-closed con errores RFC 7807 en español

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | Subida de imágenes validada (multer + MIME/2MB + StorageService local) | create |
| phase_2 | API de taxonomías Categorías/Tags con slug único y soft delete | create |
| phase_3 | Gestión de perfil propio (datos, avatar, cambio de contraseña) | modify |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | StorageService + subida de imágenes (US-07-01-BE) | 1 | 8 | MEDIUM |
| phase_2 | Taxonomías Categorías/Tags con soft delete (US-04-01-BE) | 1 | 7 | MEDIUM |
| phase_3 | Perfil propio + cambio de contraseña (US-01-05-BE) | 1 | 6 | MEDIUM |

## phases

### phase_1: StorageService + subida de imágenes (US-07-01-BE, BC-06)
- goal: POST /api/v1/images valida y almacena imágenes ≤2 MB con MIME de la whitelist en /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService (adaptador local, escritura atómica), fail-closed
- story_ids: [US-07-01-BE]
- prerequisites: [volumen /images montado en docker-compose.yml (verificado en docker-compose.yml:35,65)]
- canonical_values_used: [CV-P01, CV-P02, CV-P03, CV-P04, CV-P05, CV-P06, CV-P07, CV-P15]
- evidence_refs: [RESEARCH-SPEC §file_specifications core_files storage, §security_controls, §hotspots, US-07-01-BE ACs]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/storage/storage.service.ts | interfaz StorageService (Adapter/Strategy, ADR-012): saveImage(buffer, mimetype) → ruta pública; token de abstracción preparado para S3 (FR-21) | — |
| backend/src/storage/providers/local-storage.provider.ts | adaptador filesystem local: escribe /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) con escritura atómica temp+rename (REC-05) | — |
| backend/src/storage/images.controller.ts | POST /api/v1/images (multipart, campo `file`) con Guards de roles; devuelve la ruta servida | — |
| backend/src/storage/schemas/stored-image.schema.ts | colección images (ADR-005/SVC-06-BE): ruta, mimetype, tamaño, fecha, subidoPor, isActive | — |
| backend/src/storage/dto/upload-image.dto.ts | DTO de subida (metadatos validados con class-validator) | — |
| backend/src/storage/storage.service.spec.ts | unit: ruta YYYY/MM/DD/uuid.ext, escritura atómica, rechazo MIME | — |
| backend/src/storage/images.controller.spec.ts | unit: validación MIME/2MB, códigos 400/413 (LIT-09) | — |
| backend/test/images.e2e-spec.ts | integration: subida válida/inválida, 400/413, auth (KPI-02) | — |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/storage/storage.module.ts | registrar StorageService, LocalStorageProvider, ImagesController, MongooseModule.forFeature([StoredImage]) | — | none |
| backend/package.json | añadir multer 2.5.0 y @types/multer 2.3.0 fijadas sin ^ (CV-P15) | — | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| StorageService.saveImage | (buffer: Buffer, mimetype: string) → Promise<{ url: string }> | ruta pública /images/YYYY/MM/DD/<uuid>.<ext> | BadRequestException si mimetype fuera de whitelist; error de volumen → InternalServerErrorException sin archivos parciales |
| ImagesController.uploadImage | POST /api/v1/images, multipart campo `file` (FileInterceptor('file', { limits: { fileSize: 2097152 }, fileFilter: whitelist CV-P05 })) | 201 { url, mimetype, size } | >2MB → PayloadTooLargeException 413 (CV-P06); MIME inválido → BadRequestException 400 (CV-P07); sin sesión → 401; rol insuficiente → 403 |
| LocalStorageProvider.save | (buffer, extension) → escribe temp + rename atómico en /images/YYYY/MM/DD/ | ruta absoluta del archivo | fallo de escritura → excepción controlada, se elimina el temp |

#### implementation_steps
1. Añadir a backend/package.json las dependencias fijadas: `"multer": "2.5.0"` y (devDependencies) `"@types/multer": "2.3.0"` (CV-P15); ejecutar npm install en backend/.
2. Crear backend/src/storage/schemas/stored-image.schema.ts: @Schema({ collection: 'images', timestamps: true }) con props url (required, index), mimetype, size, uploadedBy, isActive (default true, soft delete ADR-005).
3. Crear backend/src/storage/providers/local-storage.provider.ts: genera ruta /images/YYYY/MM/DD/<uuid>.<ext> con crypto.randomUUID() y fecha del servidor; extensión derivada del mimetype de la whitelist (CV-P05); escritura atómica: escribir a <dest>.tmp y fs.rename al destino (SEC-D06); nunca usa el nombre del cliente (SEC-D03).
4. Crear backend/src/storage/storage.service.ts: clase @Injectable() con método saveImage(buffer, mimetype) que delega en LocalStorageProvider y devuelve la ruta pública; valida mimetype contra CV-P05 antes de escribir (rechazo con BadRequestException, CV-P07).
5. Crear backend/src/storage/images.controller.ts: @Controller('images') con @Post() y @Roles('Reader') (cualquier rol autenticado puede subir, jerarquía inclusiva LIT-01); FileInterceptor('file') con multer limits.fileSize = 2097152 (CV-P04) y fileFilter que rechaza MIME fuera de whitelist con BadRequestException (CV-P07); mapear error LIMIT_FILE_SIZE de multer a PayloadTooLargeException 413 (CV-P06, OQ-83b6b797); llama a StorageService.saveImage y persiste registro en colección images solo tras éxito (SEC-D06).
6. Verificar magic bytes del buffer (firmas JPEG FF D8 FF, PNG 89 50 4E 47, GIF 47 49 46 38, WEBP RIFF....WEBP) además del mimetype declarado (FR-23-AC-03, REC-04); rechazo con BadRequestException (CV-P07).
7. Actualizar backend/src/storage/storage.module.ts: providers [StorageService, LocalStorageProvider], controllers [ImagesController], imports [MongooseModule.forFeature([{ name: StoredImage.name, schema: StoredImageSchema }])]; mantener sin imports de otros módulos de negocio (CV-19b).
8. RED: crear backend/src/storage/storage.service.spec.ts con casos: ruta generada cumple /images/YYYY/MM/DD/<uuid>.<ext>; escritura atómica (temp eliminado); mimetype fuera de whitelist rechazado; magic bytes inconsistentes rechazados.
9. GREEN: implementar el mínimo para pasar los tests del paso 8.
10. RED: crear backend/src/storage/images.controller.spec.ts con casos: subida válida ≤2MB → 201; >2MB → 413 (CV-P06); MIME inválido → 400 (CV-P07); sin sesión → 401; rol insuficiente → 403.
11. GREEN: completar controlador/filtro para pasar los tests del paso 10.
12. RED: crear backend/test/images.e2e-spec.ts (arranque vía NestFactory directo, no @nestjs/testing desde Jest CJS — convención AGENTS.md) con casos TC-IMG-01..TC-IMG-05 (subida válida, rechazo >2MB 413, MIME inválido 400, fallo de volumen sin archivos parciales, sin sesión/rol denegada).
13. GREEN: ajustar hasta pasar; REFACTOR: extraer constantes de whitelist y límite a un módulo compartido si se duplican.
14. Verificar con npx tsc --noEmit y NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/.

#### constraints
- Prefijo único /api/v1 (CV-P01); el controlador declara @Controller('images') bajo setGlobalPrefix('api/v1') existente en main.ts.
- multer limits.fileSize = 2097152 bytes exactos (CV-P04); rechazo con 413 (CV-P06) y MIME inválido con 400 (CV-P07) según LIT-09 (OQ-83b6b797).
- Un solo archivo por petición, campo multipart `file` (OQ-ac49ebfd).
- Escritura atómica temp+rename; sin archivos parciales ante fallo (US-07-01-AC-04, SEC-D06).
- Nombre de archivo siempre generado por el servidor (SEC-D03); sin secretos en logs (CV-16).
- Errores RFC 7807 en español vía filtro global existente (CV-09); no duplicar manejo de errores.
- sanitize-html NO se instala en este slice (sigue diferido hasta EPIC-03).

#### edge_cases
- Archivo >2 MB: multer aborta con MulterError code LIMIT_FILE_SIZE → mapear a 413 Payload Too Large (CV-P06).
- Mimetype declarado distinto de los magic bytes (archivo disfrazado): rechazar con 400 (SEC-RSK-01, FR-23-AC-03).
- Fallo de escritura a mitad: eliminar el archivo .tmp y propagar error controlado sin registro en BD (AC-04).
- Directorio de fecha inexistente: crear recursivamente (fs.mkdir recursive) antes de escribir.
- Petición sin archivo o con campo distinto de `file`: 400 con mensaje en español.

#### success_criteria
- automated:
  - NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/ en verde (incluye storage.service.spec.ts, images.controller.spec.ts, images.e2e-spec.ts)
  - npx tsc --noEmit en backend/ sin errores
  - npx eslint . en backend/ sin errores
- manual:
  - verificar montaje del volumen /images en docker-compose.yml (ya presente en líneas 35 y 65)

#### out_of_scope
- Subida múltiple de archivos por petición (OQ-ac49ebfd: un solo archivo, campo `file`)
- Servir las imágenes vía HTTP estático (solo se devuelve la ruta; el serving llega con el FE)
- Sanitización XSS sanitize-html (EPIC-03)
- Adaptador AWS S3 (FR-21 scope out; solo la abstracción StorageService)

### phase_2: Taxonomías Categorías/Tags con soft delete (US-04-01-BE, BC-03)
- goal: CRUD de Categorías y Tags en /api/v1/taxonomies/{categories,tags} con slug único parcial y soft delete, escritura solo Editor/Admin fail-closed
- story_ids: [US-04-01-BE]
- prerequisites: [ninguna externa a phase_1; módulo taxonomies esqueleto ya existe]
- canonical_values_used: [CV-P01, CV-P08, CV-P09, CV-P10, CV-P11]
- evidence_refs: [RESEARCH-SPEC §file_specifications core_files taxonomies, §design_decisions, US-04-01-BE ACs, LIT-26, ADR-005]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/taxonomies/schemas/category.schema.ts | colección categories: name, slug único parcial, description, isActive (LIT-26, ADR-005) | — |
| backend/src/taxonomies/schemas/tag.schema.ts | colección tags: mismas props que categories (LIT-26) | — |
| backend/src/taxonomies/dto/create-taxonomy.dto.ts | DTO creación con class-validator (name requerido, slug formato, description opcional) | — |
| backend/src/taxonomies/dto/update-taxonomy.dto.ts | DTO actualización (PartialType de create) | — |
| backend/src/taxonomies/taxonomies.service.ts | lógica CRUD + soft delete (isActive) + validación slug único | — |
| backend/src/taxonomies/taxonomies.controller.ts | CRUD /api/v1/taxonomies/categories y /api/v1/taxonomies/tags con @Roles('Editor') en escritura | — |
| backend/src/taxonomies/taxonomies.service.spec.ts | unit: CRUD, slug único, soft delete | — |
| backend/test/taxonomies.e2e-spec.ts | integration: CRUD taxonomías con Guards de roles (fail-closed) | — |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/taxonomies/taxonomies.module.ts | registrar Category/Tag schemas (MongooseModule.forFeature), TaxonomiesController, TaxonomiesService | — | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| TaxonomiesController (categories) | POST/GET/GET-by-id/PATCH/DELETE /api/v1/taxonomies/categories | 201/200 con { id, name, slug, description, isActive } | slug duplicado activo → ConflictException 409; campos inválidos → 400 (ValidationPipe global); rol insuficiente → 403 |
| TaxonomiesController (tags) | mismas rutas bajo /api/v1/taxonomies/tags | idéntico a categories | idéntico |
| TaxonomiesService.create | (tipo: 'category'\|'tag', dto) → documento creado | slug normalizado (minúsculas, guiones) | duplicado activo → ConflictException 'El slug ya existe' |
| TaxonomiesService.softDelete | (tipo, id) → isActive=false | documento actualizado | no encontrado → NotFoundException 404 |
| TaxonomiesService.update | (tipo, id, dto) → documento actualizado | campos name/description/slug | slug duplicado activo → ConflictException |

#### implementation_steps
1. Crear backend/src/taxonomies/schemas/category.schema.ts: @Schema({ collection: 'categories', timestamps: true }) con name (required, trim), slug (required), description (default ''), isActive (default true, soft delete ADR-005/TERM-08).
2. Índice único parcial en el schema: slug indexado con unique: true y partialFilterExpression { isActive: true } (CV-P11, OQ-9b776452) — permite reutilizar el slug de una taxonomía desactivada.
3. Crear backend/src/taxonomies/schemas/tag.schema.ts con la misma estructura (colección tags).
4. Crear backend/src/taxonomies/dto/create-taxonomy.dto.ts: name (IsString, IsNotEmpty, MaxLength 100), slug (IsString, Matches /^[a-z0-9]+(?:-[a-z0-9]+)*$/), description (IsOptional, IsString, MaxLength 500).
5. Crear backend/src/taxonomies/dto/update-taxonomy.dto.ts: PartialType(CreateTaxonomyDto).
6. Crear backend/src/taxonomies/taxonomies.service.ts: métodos create/update/findAll/findById/softDelete parametrizados por tipo ('category'|'tag'); normalizar slug a minúsculas; capturar error 11000 del índice único → ConflictException('El slug ya existe') (CV-09); softDelete establece isActive=false (no borrado físico).
7. Crear backend/src/taxonomies/taxonomies.controller.ts: @Controller('taxonomies') con sub-rutas @Controller('taxonomies/categories') y @Controller('taxonomies/tags'); lectura GET sin @Roles adicional pero fail-closed (requiere sesión válida, SEC-04); escritura POST/PATCH/DELETE con @Roles('Editor') (CV-P08: Admin hereda por jerarquía inclusiva LIT-01); DELETE = soft delete (isActive=false), no borrado físico.
8. Actualizar backend/src/taxonomies/taxonomies.module.ts: imports [MongooseModule.forFeature([Category, Tag])], controllers [TaxonomiesController], providers [TaxonomiesService]; sin imports de otros módulos de negocio (CV-19b).
9. RED: crear backend/src/taxonomies/taxonomies.service.spec.ts con casos TC-TAX-01..04: CRUD feliz; slug duplicado activo rechazado (ConflictException); slug reutilizable tras soft delete (índice parcial); rol insuficiente denegado (a nivel guard, test e2e); fallo BD controlado.
10. GREEN: implementar el mínimo para pasar.
11. RED: crear backend/test/taxonomies.e2e-spec.ts (NestFactory directo) con casos: CRUD feliz como Editor; creación como Reader → 403; sin sesión → 401; slug duplicado → 409; soft delete y reutilización de slug.
12. GREEN: ajustar hasta pasar; REFACTOR: extraer esquema base compartido si hay duplicación Category/Tag.
13. Verificar con npx tsc --noEmit y NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/.

#### constraints
- Rutas exactas /api/v1/taxonomies/categories y /api/v1/taxonomies/tags (CV-P09, ADR-006).
- Campos LIT-26: name, slug (único), description, isActive (CV-P10).
- Escritura solo Editor/Admin (US-04-01-AC-03, CV-P08); fail-closed SEC-04.
- Soft delete universal: DELETE lógico con isActive=false (ADR-005, TERM-08).
- Errores RFC 7807 en español (CV-09); sin stack ni queries.

#### edge_cases
- Slug duplicado con taxonomía activa: ConflictException 409 (índice parcial CV-P11).
- Slug de taxonomía desactivada (isActive=false): reutilizable al crear una nueva (índice parcial, OQ-9b776452).
- Campos ausentes o tipos incorrectos: rechazados por ValidationPipe global con DTOs (400).
- Fallo de BD: error controlado por filtro global (lazyConnection → 503 controlado), sin estado inconsistente (US-04-01-AC-04).

#### success_criteria
- automated:
- NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/ en verde (incluye taxonomies.service.spec.ts, taxonomies.e2e-spec.ts)
- npx tsc --noEmit en backend/ sin errores

#### out_of_scope
- Lectura pública de taxonomías sin sesión (las rutas públicas llegan con el sitio público)
- Moderación de comentarios (EPIC-04-moderación, fuera de alcance)
- Merge de taxonomías o reordenación

### phase_3: Perfil propio + cambio de contraseña (US-01-05-BE, BC-01)
- goal: usuario autenticado edita su perfil (firstName, lastName, bio, avatarUrl) y cambia su contraseña con política FR-02 y argon2id OWASP, solo sobre su propio perfil
- story_ids: [US-01-05-BE]
- prerequisites: [phase_1 (StorageService para avatar vía OHS, CV-P16)]
- canonical_values_used: [CV-P01, CV-P04, CV-P12, CV-P13, CV-P14, CV-P16, CV-P17]
- evidence_refs: [RESEARCH-SPEC §file_specifications core_files users, §security_requirements REQ-SEC-03, US-01-05-BE ACs, ADR-007, ADR-012]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| backend/src/users/dto/update-profile.dto.ts | DTO edición de perfil: firstName, lastName, bio, avatarUrl (LIT-22, CV-P13) | — |
| backend/src/users/dto/change-password.dto.ts | DTO cambio de contraseña: currentPassword + newPassword con política FR-02 (CV-P14, CV-P17) | — |

#### files_to_modify
| file_path | changes | pattern_ref | pre_applied |
|-----------|---------|-------------|-------------|
| backend/src/users/users.controller.ts | añadir GET /api/v1/users/profile, PUT /api/v1/users/profile, PUT /api/v1/users/profile/password (CV-P12); sin @Public (fail-closed) | — | none |
| backend/src/users/users.service.ts | añadir getProfile(accountId), updateProfile(accountId, dto), changePassword(accountId, currentPassword, newPassword) con argon2id (ARGON2_PARAMS de common/argon2.constants.ts) | — | none |
| backend/src/users/users.module.ts | importar StorageModule (OHS, CV-P16) para inyectar StorageService en updateAvatar | — | none |
| backend/src/users/users.service.spec.ts | añadir casos unit: updateProfile, changePassword (política FR-02, argon2id, contraseña actual incorrecta) | — | none |
| backend/test/profile.e2e-spec.ts (NUEVO) | integration: edición de perfil, cambio de contraseña, auth fail-closed | — | none |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| UsersController.getProfile | GET /api/v1/users/profile (request.user.sub del JWT, claims CV-15) | 200 { firstName, lastName, bio, avatarUrl } | sin sesión → 401 |
| UsersController.updateProfile | PUT /api/v1/users/profile con UpdateProfileDto | 200 perfil actualizado | campos inválidos → 400; sin sesión → 401 |
| UsersController.changePassword | PUT /api/v1/users/profile/password con ChangePasswordDto | 200 { message } | contraseña actual incorrecta → 401/400 genérico sin enumeración (SEC-D05); política FR-02 incumplida → 400 (CV-P14); sin sesión → 401 |
| UsersService.changePassword | (accountId, currentPassword, newPassword) | void | verifica hash argon2id de currentPassword; valida política CV-P14; re-hashea con ARGON2_PARAMS (OQ-f7962195) |

#### implementation_steps
1. Crear backend/src/users/dto/update-profile.dto.ts: firstName (IsString, IsNotEmpty, MaxLength 100), lastName (IsString, IsNotEmpty, MaxLength 100), bio (IsOptional, IsString, MaxLength 1000), avatarUrl (IsOptional, IsString) — campos LIT-22 (CV-P13).
2. Crear backend/src/users/dto/change-password.dto.ts: currentPassword (IsString), newPassword (IsString, MinLength 8); la política completa (símbolo permitido CV-P14) se valida en UsersService reutilizando validatePasswordPolicy existente (CV-P14, FR-02).
3. Extender backend/src/users/users.service.ts: getProfile(accountId) lee Profile por accountId; updateProfile(accountId, dto) actualiza solo campos de CV-P13; changePassword(accountId, currentPassword, newPassword): verifica currentPassword con argon2.verify contra passwordHash (CV-P17), valida política CV-P14, re-hashea con argon2.hash(newPassword, ARGON2_PARAMS) (OQ-f7962195); nunca loguea contraseñas (SEC-D04).
4. Añadir updateAvatar(accountId, avatarUrl): valida que avatarUrl apunte a una imagen registrada en colección images (subida previa vía POST /api/v1/images, CV-P16) y actualiza Profile.avatarUrl; eliminar foto = avatarUrl: '' (US-01-05-AC-01).
5. Extender backend/src/users/users.controller.ts: GET /api/v1/users/profile y PUT /api/v1/users/profile con @Roles('Reader') (cualquier rol autenticado, jerarquía inclusiva); PUT /api/v1/users/profile/password; todas fail-closed sin @Public (SEC-D01); cada usuario edita SOLO su propio perfil (request.user.sub, US-01-05-AC-03).
6. Actualizar backend/src/users/users.module.ts: imports añade StorageModule (OHS, ADR-012/BD-04, OQ-6292f98a); el perfil guarda solo avatarUrl, no gestiona archivos (CV-P16).
7. RED: extender backend/src/users/users.service.spec.ts: updateProfile actualiza campos; changePassword con contraseña actual incorrecta → error genérico; changePassword con política inválida → BadRequestException; changePassword válido re-hashea con argon2id.
8. GREEN: implementar el mínimo para pasar.
9. RED: crear backend/test/profile.e2e-spec.ts (NestFactory directo) con casos TC-PRF-01..TC-PRF-04: edición de perfil; contraseña inválida/válida (FR-02); sin sesión denegada (401); fallo BD sin estado inconsistente.
10. GREEN: ajustar hasta pasar; REFACTOR: extraer validación de política si se duplica.
11. Verificar con npx tsc --noEmit y NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/.

#### constraints
- Rutas CV-P12: GET/PUT /api/v1/users/profile + PUT /api/v1/users/profile/password (OQ-45a92e6f, agrupación BC-01 de ADR-006).
- Cambio de contraseña exige currentPassword (CV-P17, OQ-3fc8b66c) y valida política FR-02 (CV-P14) reutilizando validatePasswordPolicy de users.service.ts (no duplicar).
- Re-hasheo con argon2id parámetros OWASP de backend/src/common/argon2.constants.ts (OQ-f7962195).
- El avatar se sube vía POST /api/v1/images; el perfil guarda solo avatarUrl (CV-P16, OQ-6292f98a); UsersModule importa StorageModule como OHS (ADR-012, BD-04).
- Cada usuario edita solo su propio perfil (request.user.sub); sin @Public en ninguna ruta nueva (SEC-D01).
- Errores RFC 7807 en español, sin enumeración de cuentas (SEC-D05, CV-09).

#### edge_cases
- Contraseña actual incorrecta: error genérico 400/401 sin revelar si la cuenta existe (SEC-D05).
- Contraseña nueva que no cumple política FR-02: rechazada con 400 y mensaje LIT-04/05 (CV-P14).
- BD no responde: error controlado sin perfil inconsistente (US-01-05-AC-04); lazyConnection gestiona la conexión.
- avatarUrl que no corresponde a una imagen registrada: rechazado con 400 (integridad con colección images).
- Edición de otro perfil: no existe endpoint por accountId; solo perfil propio (US-01-05-AC-03).

#### success_criteria
- automated:
- NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests en backend/ en verde (incluye users.service.spec.ts ampliado y profile.e2e-spec.ts)
- npx tsc --noEmit en backend/ sin errores

#### out_of_scope
- Recuperación de contraseña (RSK-05, otro slice)
- Edición de perfiles ajenos (Admin) — llega con gestión de usuarios (EPIC-05)
- Subida directa de avatar multipart al endpoint de perfil (el avatar pasa por POST /api/v1/images, CV-P16)

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_3 | UsersModule importa StorageModule (OHS) para el avatar (CV-P16, ADR-012, BD-04) | blocking |
| phase_2 | — | independiente de phase_1 y phase_3 (orden por coherencia del roadmap, OQ-5fa313b6) | soft |

### sequence_constraints
1. phase_1 (US-07-01-BE) se implementa primero (custom_message; OQ-5fa313b6: EPIC-07 precede al editor).
2. phase_2 (US-04-01-BE) es independiente de phase_1 pero se ejecuta en segunda posición por coherencia del roadmap.
3. phase_3 (US-01-05-BE) depende de phase_1: el avatar consume StorageService vía OHS (CV-P16).

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Guards fail-closed SEC-04 en todas las rutas nuevas | phase_1, phase_2, phase_3 | reutilizar RolesGuard/JwtAuthGuard globales existentes sin cambios |
| Errores RFC 7807 en español (CV-09) | phase_1, phase_2, phase_3 | filtro global existente; excepciones NestJS con mensajes en español |
| Validación DTO estricta (CV-08) | phase_1, phase_2, phase_3 | ValidationPipe global whitelist+forbidNonWhitelisted ya configurado en main.ts |
| Sin secretos en logs (CV-16) | all | no loguear contraseñas ni tokens; SEC-D04 |
| ESM-only + tests con NODE_OPTIONS=--experimental-vm-modules | all | convención AGENTS.md; e2e vía NestFactory directo |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | high | high | el Admin cambia la contraseña desde el perfil propio (FR-16) — phase_3 implementa ese cambio con argon2id | phase_3 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | low | medium | volúmenes persistentes Docker (ya en compose, OQ-832db930) + abstracción StorageService (Adapter/Strategy) para migrar a S3 | phase_1 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | Volumen /images no montado en el contenedor backend → pérdida de archivos al reiniciar (ARCH-RSK-01) | low | medium | verificar montaje antes de implementar (docker-compose.yml:35,65 ya lo confirman) | 
| PRISK-02 | Colisión slug único entre taxonomía activa e inactiva (ARCH-RSK-02) | medium | low | índice único parcial {slug, isActive: true} (CV-P11, OQ-9b776452) |
| PRISK-03 | multer 2.x incompatible con NestJS 12 ESM bajo Node 22 (OQ-da762bcb) | low | high | versión fijada 2.5.0 (CV-P15); smoke test de instalación en phase_1 paso 1; fallback: fijar versión compatible documentada |
| PRISK-04 | Archivo disfrazado de imagen (mimetype falsificado, SEC-RSK-01) | medium | high | verificación magic bytes + whitelist MIME + límite 2 MB (SEC-D02) |

## deployment

### migrations
| migration | phase | type | rollback |
|-----------|-------|------|----------|
| ninguna: Mongoose crea colecciones images/categories/tags al primer uso (ADR-005, FR-04) | — | schema | n/a |

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| IMAGES_DIR | ruta base de almacenamiento si se externaliza (opcional; default /images) | phase_1 |

### deployment_sequence
1. Sin despliegue en este slice: trabajo local backend/; el smoke de compose (./scripts/compose-smoke.sh) es validación opcional si Docker está disponible.

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | Imagen ≤2MB con MIME permitido se almacena en /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService (US-07-01-AC-01) | test e2e subida válida → 201 y archivo en ruta LIT-10 | phase_1 |
| FAC-02 | Imagen >2MB rechazada con 413 Payload Too Large (LIT-09, OQ-83b6b797) | test unitario/e2e con archivo >2MB → 413 | phase_1 |
| FAC-03 | MIME no permitido rechazado con 400 (CV-P05, CV-P07) | test con mimetype fuera de whitelist → 400 | phase_1 |
| FAC-04 | Fallo de volumen → error controlado sin archivos parciales (US-07-01-AC-04) | test con fallo de escritura: sin .tmp residual ni registro en BD | phase_1 |
| FAC-05 | Sin sesión/rol → subida denegada por Guards (US-07-01-AC-05) | test e2e sin cookie → 401; Reader en ruta @Roles('Editor') → 403 | phase_1 |
| FAC-06 | CRUD de Categorías y Tags con name, slug único, description y soft delete (US-04-01-AC-01) | test e2e CRUD feliz como Editor → 201/200 | phase_2 |
| FAC-07 | Slug duplicado activo rechazado; slug de desactivada reutilizable (US-04-01-AC-02, OQ-9b776452) | test: 409 en duplicado activo; creación con slug de inactiva → 201 | phase_2 |
| FAC-08 | Rol sin Editor/Admin denegado por Guard (US-04-01-AC-03) | test e2e Reader → 403 | phase_2 |
| FAC-09 | Fallo de BD → error controlado sin estado inconsistente (US-04-01-AC-04) | test e2e con BD caída (patrón db-down.e2e-spec.ts) | phase_2 |
| FAC-10 | Usuario autenticado edita nombre, apellido, descripción y foto (≤2MB) y elimina la foto (US-01-05-AC-01) | test e2e PUT /api/v1/users/profile → 200 con campos actualizados | phase_3 |
| FAC-11 | Contraseña que no cumple política FR-02 rechazada; válida almacenada con argon2id OWASP (US-01-05-AC-02) | test unit changePassword: política inválida → 400; válida → hash argon2id verificado | phase_3 |
| FAC-12 | Edición sin sesión válida denegada por Guards (US-01-05-AC-03) | test e2e sin cookie → 401 | phase_3 |
| FAC-13 | BD no responde → error controlado sin perfil inconsistente (US-01-05-AC-04) | test e2e patrón db-down.e2e-spec.ts | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-05 | Seguridad de aplicación: validación MIME/tamaño en 100% de subidas | 100% de subidas validadas (KPI-02) | tests de images.controller.spec.ts + images.e2e-spec.ts |
| NFR-06 | Límite de tamaño de imágenes 2 MB validado en backend | 2097152 bytes (LIT-08) | test >2MB → 413 (CV-P06) |

### go_no_go_gate
- preconditions:
  - KPI-02: 100% de subidas validadas en tamaño (2 MB) y MIME en backend
- success_criteria:
  - todas las ACs de US-07-01-BE, US-04-01-BE y US-01-05-BE en verde
  - tests unitarios+integración pasando con NODE_OPTIONS=--experimental-vm-modules
- gherkin:
  - given: los endpoints /api/v1/images, /api/v1/taxonomies y /api/v1/users/profile implementados
    when: se ejecutan las pruebas unitarias y de integración del slice (KPI-02)
    then: 100% de las subidas validadas en MIME y 2 MB, taxonomías con slug único y soft delete, y perfil propio con cambio de contraseña argon2id pasan todas sus ACs

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-PLAN-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | phase_1 | ambiguity | phases.phase_1 | ImagesController | magic bytes | LOW | ¿Se exige verificación de magic bytes en el slice o basta el mimetype declarado de multer? | implementar verificación de magic bytes (firmas JPEG/PNG/GIF/WEBP) además del mimetype; es la interpretación más estricta de FR-23-AC-03 | RESEARCH-SPEC §hotspots, FR-23-AC-03 |
| PI-02 | phase_1 | ambiguity | phases.phase_1 | ImagesController | roles de subida | LOW | ¿Qué rol mínimo requiere POST /api/v1/images: Reader (cualquier autenticado) o Author? | @Roles('Reader') — cualquier rol autenticado puede subir (jerarquía inclusiva LIT-01); el perfil Reader sube avatar (US-01-05-AC-01) | US-07-01-AC-05, LIT-01 |
| PI-03 | phase_3 | ambiguity | phases.phase_3 | UsersController.changePassword | código de error contraseña actual | LOW | ¿400 o 401 cuando currentPassword es incorrecta? | 400 BadRequestException con mensaje genérico en español (sin enumeración, SEC-D05) | RESEARCH-SPEC SEC-RSK-03 |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_1 | missing_detail | ImagesController | el PRD no define el mecanismo de serving de imágenes estáticas; este slice solo devuelve la ruta | LIT-10 |
| IG-02 | phase_3 | unclear_requirement | updateAvatar | la validación de avatarUrl contra la colección images es una decisión de integridad de este plan (el PRD no la exige); fallback: validar existencia del registro | CV-P16 |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | phase_1 | multer 2.5.0 es compatible con NestJS 12 ESM bajo Node 22 (OQ-da762bcb) | CV-P15 | fallo de instalación bloquearía phase_1 | npm install + smoke test en phase_1 paso 1 | ADR-008 |
| ASM-02 | phase_1 | la whitelist MIME image/jpeg, image/png, image/webp, image/gif es la correcta (OQ-168e5421) | CV-P05 | imagen legítima rechazada o formato no deseado aceptado | validar con product owner / pruebas de regresión (OQ-52dc6792) | ADR-008 |
| ASM-03 | phase_3 | el avatar se sube vía POST /api/v1/images y el perfil guarda solo avatarUrl (OQ-6292f98a) | CV-P16 | acoplamiento incorrecto entre módulos | revisión del plan; UsersModule importa StorageModule como OHS | ADR-012, BD-04 |

### summary
- total_phases: 3
- pending_inputs: 3
- implementation_gaps: 2
- assumptions: 3
- status: CONDITIONAL
