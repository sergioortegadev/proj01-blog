# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-08-frontend-editor-gestion
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-11T10:45:00Z
language: es
tdad_mode: true
research_session: proj-01-slice-08-frontend-editor-gestion
research_source: artifacts/outputs/code-development/slice-08-frontend-editor-gestion/research-output
research_fingerprint: sha256:dfdd736bcf18961ea57e41e1a25bfe33df17455432a3c11904cbd4b421fa3b43
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 100
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| frontend/src/app/admin/usuarios/page.tsx | patrón de referencia: gating por rol, listado paginado URLSearchParams, networkErrorMessage(), estados de error sin perder listado | all |
| frontend/src/lib/api-client.ts | apiFetch + ApiError (S7): único punto de acceso a la API, credentials:'include', refresh 401 único | all |
| frontend/src/lib/session-context.tsx | useSession: {user, refresh, logout}; role union 'Reader' \| 'Author' \| 'Editor' \| 'Admin' (LIT-01) | all |
| frontend/src/components/ui/alert.tsx, frontend/src/components/ui/input.tsx | componentes UI reutilizables para estados de error/éxito y campos | all |
| backend/src/articles/dto/create-article.dto.ts | límites literales de campos de artículo (title ≤ 200, excerpt ≤ 300, content IsNotEmpty, slug) | phase_2, phase_3 |
| backend/src/taxonomies/dto/create-taxonomy.dto.ts | slug kebab-case ^[a-z0-9]+(?:-[a-z0-9]+)*$, name ≤ 100, description ≤ 500 | phase_1, phase_2 |
| backend/src/storage/images.controller.ts | contrato POST /api/v1/images (multipart campo `file`, respuesta {url, mimetype, size}) | phase_2 |
| AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed, español en errores) | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | prefijo único (ADR-006); nunca inventar otras rutas |
| CV-02 | article_status_values | 'Draft' \| 'Published' \| 'Archived' | enum | phase_2, phase_3 | LIT-03; literales exactos en formulario y acciones |
| CV-03 | taxonomy_slug_regex | ^[a-z0-9]+(?:-[a-z0-9]+)*$ | validation_regex | phase_1, phase_2 | kebab-case; replicado del CreateTaxonomyDto (backend/src/taxonomies/dto/create-taxonomy.dto.ts:23) |
| CV-04 | image_max_bytes | 2 * 1024 * 1024 | runtime_constant | phase_2 | 2 MB (LIT-08, NFR-06, FR-21-AC-01 lado cliente) |
| CV-05 | image_mime_whitelist | image/jpeg, image/png, image/webp, image/gif | mime_list | phase_2 | whitelist en cliente antes de subir (OQ-168e5421) |
| CV-06 | image_upload_field | file | multipart_field | phase_2 | campo FileInterceptor del ImagesController |
| CV-07 | image_upload_response | {url, mimetype, size} | response_shape | phase_2 | POST /api/v1/images; url → coverImageUrl |
| CV-08 | taxonomy_field_limits | name ≤ 100, description ≤ 500 | validation_range | phase_1 | CreateTaxonomyDto |
| CV-09 | article_field_limits | title ≤ 200, excerpt ≤ 300, content requerido | validation_range | phase_2 | CreateArticleDto |
| CV-10 | role_hierarchy | Reader < Author < Editor < Admin (inclusiva) | role_model | all | backend/src/common/roles.constants.ts; gating FE: taxonomías exige Editor/Admin; consola visible a Author+ |
| CV-11 | network_error_message | 'Error de red. Compruebe su conexión e inténtelo de nuevo.' | ui_literal | all | fallback de networkErrorMessage() (patrón S7) |
| CV-12 | editor_library | @tiptap/react 3.35.2 + @tiptap/starter-kit 3.35.2 + @tiptap/extension-image 3.35.2 + @tiptap/extension-link 3.35.2 + @tiptap/pm 3.35.2 | dependency_pin | phase_2 | versión exacta fijada en plan (RES-ASM-01, custom_message); peer deps verificadas: react ^19.0.0 soportado |
| CV-13 | pagination_params | page, limit (query string; limit máx 100 backend) | query_params | phase_1, phase_3 | ADR-006; articles.service.ts aplica safeLimit ≤ 100 |
| CV-14 | taxonomy_types | categories, tags | route_segment | phase_1 | /api/v1/taxonomies/{categories,tags} |
| CV-15 | article_list_response | {items, total, page, limit} | response_shape | phase_3 | GET /api/v1/articles (articles.service.ts findAll) |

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
| SEC-01 | auth failure mode (gating FE) | fail-closed: user null o rol sin permiso → mensaje de denegación en español; el gating FE es UX, el backend mantiene @Roles fail-closed (SEC-04) | deny | RESEARCH-SPEC security_assessment; ADR-008 |
| SEC-02 | token handling | nunca leer tokens por JS; sesión solo vía cookies HTTP-only (access_token/refresh_token) viajando same-origin por rewrites; toda llamada vía apiFetch credentials:'include' | deny | ADR-007, CV-04, REQ-SEC-01/02 |
| SEC-03 | XSS / contenido del editor | el FE NO sanitiza en cliente; envía HTML del editor tal cual; la sanitización es pipeline obligatorio de guardado en backend (KPI-01, OQ-289a868f) | n/a (control backend ya entregado S4) | ADR-008, SEC-RSK-01 |
| SEC-04 | subida de imágenes | validación en cliente (2 MB + MIME whitelist CV-05) es UX; el backend valida MIME/tamaño real (LIT-08/LIT-09, KPI-02) | reject | FR-21-AC-01, NFR-06, SEC-RSK-03 |
| SEC-05 | secretos | sin secretos ni credenciales en logs ni repo (CV-16); mensajes de error sin stack/queries (CV-09) | n/a | AGENTS.md |

<!-- WFF-SECTION:security_decisions:complete -->

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 5 (FR-06, FR-07, FR-08, FR-10, FR-21 lado cliente; FR-25 transversal)
- story_count: 3 (US-04-02-FE, US-03-03-FE, US-03-04-FE)
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [RESEARCH-SPEC-proj-01-slice-08-frontend-editor-gestion.md, REF-01..REF-12 del research]

## blocker_resolution
- blockers_from_open_questions: [] (ningún pending input es implementability-gating; PI-01 y PI-02 tienen fallback determinista)
- critical_assumptions: [ASM-01, ASM-02, ASM-03]
- plan_status_impact: CONDITIONAL — PI-01 (sin design specs) se resuelve con fallback determinista (prosa de ACs + patrón S7 + Tailwind Mobile-First, per OQ-1f346a7f); PI-02 (librería WYSIWYG) quedó resuelto en este plan con versión exacta fijada (CV-12), eliminando el pending upstream RES-ASM-01/PI-02

## current_state
- build_context: BROWNFIELD
- summary: frontend Next.js 16.4.6 App Router con capa transversal S7 completa (api-client con refresh 401, session-context, rewrites same-origin, 19 tests FE en verde) y APIs backend de artículos/taxonomías/imágenes ya entregadas (S3/S4/S6); faltan las 3 vistas FE de gestión

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| Capa transversal FE (api-client.ts, session-context.tsx, next.config.ts rewrites) | working | ninguno — reutilizar sin modificar (ARCH-RSK-03) |
| Vista admin/usuarios (patrón de referencia) | working | replicar patrón de gating/listado/error en las 3 vistas nuevas |
| Componentes ui/ (alert, input, password-guide) | working | ampliables con componentes de formulario/editor |
| Vistas admin/taxonomias, articulos (consola, nuevo, editar) | missing | este slice las crea |
| Librería editor WYSIWYG | missing | fijada en este plan: @tiptap/react 3.35.2 (CV-12) |
| API articles/taxonomies/images | working | consumir tal cual; backend sin cambios (RES-ASM-02) |

## desired_end_state
- summary: 3 vistas FE nuevas (gestión de taxonomías con gating Editor/Admin, formulario de artículo con editor WYSIWYG Tiptap y subida de portada validada en cliente, consola de gestión de artículos con alcance por rol), UI en español Mobile-First, reutilizando la capa transversal S7 sin modificarla; typecheck + jest FE en verde sin regresiones S7

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | CRUD de Categorías y Tags en UI con gating Editor/Admin (US-04-02-FE, FR-10) | create |
| phase_2 | Formulario de redacción/edición con editor WYSIWYG y subida de portada 2 MB (US-03-03-FE) | create |
| phase_3 | Consola de gestión de artículos con alcance por rol y acciones rápidas (US-03-04-FE) | create |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | Vistas de gestión de taxonomías (US-04-02-FE) | 1 | 4 | MEDIUM |
| phase_2 | Editor de artículos con WYSIWYG y portada (US-03-03-FE) | 1 | 6 | HIGH |
| phase_3 | Consola de gestión de artículos (US-03-04-FE) | 1 | 3 | MEDIUM |

<!-- WFF-SECTION:implementation_strategy:complete -->

## phases

### phase_1: Vistas de gestión de taxonomías (US-04-02-FE)
- goal: CRUD de Categorías y Tags desde la UI con gating Editor/Admin, soft delete confirmado y estados en español (FR-10)
- story_ids: [US-04-02-FE]
- prerequisites: [US-04-01-BE (entregado S6), capa transversal S7]
- canonical_values_used: [CV-01, CV-03, CV-08, CV-10, CV-11, CV-13, CV-14]
- evidence_refs: [RESEARCH-SPEC acceptance_criteria US-04-02-FE AC-01..04, backend/src/taxonomies/taxonomies.controller.ts]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/admin/taxonomias/page.tsx | vista de gestión: pestañas/selección Categorías vs Tags, listado paginado, alta/edición/soft delete, gating Editor/Admin | frontend/src/app/admin/usuarios/page.tsx |
| frontend/src/components/taxonomies/taxonomy-form.tsx | formulario name/slug/description con validación kebab-case en cliente | frontend/src/components/ui/input.tsx |
| frontend/src/lib/taxonomy-form.ts | helpers: validateTaxonomySlug (CV-03), validateTaxonomyFields (CV-08), mapeo de errores a español | frontend/src/lib/password-policy.ts |
| frontend/src/lib/taxonomy-form.spec.ts | unit: slug kebab-case válido/inválido, campos obligatorios, límites CV-08 | — |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| (ninguno — la capa transversal S7 no se modifica; ARCH-RSK-03) | — | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| GET /api/v1/taxonomies/categories, /api/v1/taxonomies/tags | query page, limit (CV-13) | listado paginado de taxonomías | ApiError → mensaje en español; listado mantiene estado anterior |
| POST /api/v1/taxonomies/{categories\|tags} | {name, slug, description} | taxonomía creada | 400 validación → mensajes del DTO en español; slug duplicado → error mostrado sin perder formulario |
| PATCH /api/v1/taxonomies/{categories\|tags}/:id | {name, slug, description} | taxonomía actualizada | igual que POST |
| DELETE /api/v1/taxonomies/{categories\|tags}/:id | — | soft delete (isActive=false) | confirmación previa en UI; listado refrescado tras la acción |
| validateTaxonomySlug(slug: string) | string | boolean | — |
| validateTaxonomyFields({name, slug, description}) | objeto formulario | {valid: boolean, errors: Record<string,string>} en español | — |

#### implementation_steps
1. [RED] Crear frontend/src/lib/taxonomy-form.spec.ts con casos: slug 'mi-categoria' válido; 'Mi Categoria'/'mi categoria'/'mi_categoria' inválidos (CV-03); name vacío o > 100 inválido; description > 500 inválido (CV-08). Ejecutar `npx jest --ci --passWithNoTests` (frontend/) — expected: FAIL.
2. [GREEN] Implementar frontend/src/lib/taxonomy-form.ts con validateTaxonomySlug y validateTaxonomyFields replicando CV-03/CV-08; mensajes de error en español (FR-25).
3. [REFACTOR] Extraer literales de mensajes a constantes si se repiten; tests en verde.
4. [RED] Crear frontend/src/components/taxonomies/taxonomy-form.spec.tsx: render del formulario, error de slug inválido mostrado en español, envío con campos válidos llama onSubmit. Ejecutar jest — expected: FAIL.
5. [GREEN] Implementar taxonomy-form.tsx (client component 'use client', componentes ui/input, alert).
6. [RED] Crear test de la vista admin/taxonomias (co-ubicado o en taxonomy-form.spec.tsx): gating — user null o role 'Reader'/'Author' → mensaje de denegación en español y sin listado; 'Editor'/'Admin' → listado visible (CV-10).
7. [GREEN] Implementar frontend/src/app/admin/taxonomias/page.tsx replicando el patrón admin/usuarios: useSession, apiFetch con URLSearchParams page/limit (CV-13), networkErrorMessage() (CV-11), confirmación de soft delete con window.confirm, estado vacío en español, listado que se refresca tras crear/editar/eliminar.
8. [VERIFY] `npx tsc --noEmit` y `npx jest --ci --passWithNoTests` (frontend/) — expected: PASS, incluidos los 19 tests S7 sin regresión (ARCH-RSK-05).

#### constraints
- Gating: solo 'Editor' y 'Admin' acceden (CV-10); denegación fail-closed con mensaje claro en español (US-04-02-AC-04, SEC-01).
- Toda llamada a la API vía apiFetch (REQ-SEC-02); nunca fetch directo.
- Rutas exactas: /api/v1/taxonomies/categories y /api/v1/taxonomies/tags (CV-01, CV-14); sin inventar rutas.
- UI completamente en español (FR-25); código/comentarios en inglés.
- Tailwind Mobile-First: clases base móvil, sm:/md: desktop; contenedor max-w-5xl (patrón S7).
- Soft delete reflejado en UI: confirmación previa y refresco del listado (BR-01).

#### edge_cases
- Slug duplicado (400 del backend): mostrar el mensaje del cuerpo RFC 7807-style sin perder los datos del formulario (US-04-02-AC-03).
- Campo vacío o fuera de límites: validación en cliente antes del POST/PATCH con mensajes en español.
- Error de red: CV-11 sin perder el listado ni el formulario.
- Estado vacío: mensaje en español cuando no hay categorías/tags.

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Gating condicional por rol + listado paginado | ADR-008 | frontend/src/app/admin/usuarios/page.tsx:45-91 |
| apiFetch + ApiError | ADR-006 | frontend/src/lib/api-client.ts:73 |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| frontend/src/lib/taxonomy-form.spec.ts | slug kebab-case, límites name/description, campos obligatorios | unit | [derived] |
| frontend/src/components/taxonomies/taxonomy-form.spec.tsx | render, validación en español, envío válido | unit | [derived] |
| (co-ubicado) gating de la vista | Editor/Admin ven listado; Reader/Author denegados | unit | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (frontend/) — PASS
  - `npx jest --ci --passWithNoTests` (frontend/) — PASS incluidos 19 tests S7
  - `npx eslint .` (frontend/) — PASS
- manual:
  - Prueba en compose: crear/editar/soft delete de Categoría y Tag con rol Editor; Reader recibe denegación (US-04-02-AC-01/02/04)

#### out_of_scope
- featuredPosition y curación de destacados (ARCH-RSK-07; API PUT /api/v1/featured existe para slice futuro)

### phase_2: Editor de artículos con WYSIWYG y portada (US-03-03-FE)
- goal: formulario de creación/edición de artículo con editor WYSIWYG Tiptap, slug autogenerado/editable y subida de portada validada en cliente (FR-07, FR-21)
- story_ids: [US-03-03-FE]
- prerequisites: [US-03-01-BE, US-03-02-BE, US-07-01-BE (S3/S4), phase_1 completado (orden custom_message)]
- canonical_values_used: [CV-01, CV-02, CV-03, CV-04, CV-05, CV-06, CV-07, CV-09, CV-11, CV-12, CV-14]
- evidence_refs: [RESEARCH-SPEC acceptance_criteria US-03-03-FE AC-01..04, backend/src/articles/articles.controller.ts:68-150, backend/src/storage/images.controller.ts:64-118]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/src/lib/article-form.ts | helpers: generateSlugFromTitle(título), validateCoverImage(file) (CV-04 + CV-05), mapeo de errores a español | frontend/src/lib/password-policy.ts |
| frontend/src/lib/article-form.spec.ts | unit: slug autogenerado desde título, rechazo > 2 MB, MIME fuera de whitelist, mapeo de errores | — |
| frontend/src/components/articles/cover-image-upload.tsx | selector de portada: validación 2 MB/MIME en cliente → POST /api/v1/images (FormData campo `file`, CV-06) → {url} (CV-07) → preview vía GET /images/* | patrón avatar 2 pasos de S7 (perfil) |
| frontend/src/components/articles/article-form.tsx | formulario compartido creación/edición: título, bajada, editor Tiptap, portada, categoría, tags, slug, estado (CV-02) | frontend/src/app/admin/usuarios/page.tsx |
| frontend/src/components/articles/article-form.spec.tsx | unit: render, errores en español, conservación de contenido ante error (US-03-03-AC-03) | — |
| frontend/src/app/articulos/nuevo/page.tsx | página de creación: monta ArticleForm en modo creación | admin/usuarios/page.tsx |
| frontend/src/app/articulos/[id]/editar/page.tsx | página de edición: carga GET /api/v1/articles/:id y reutiliza ArticleForm | admin/usuarios/page.tsx |
| frontend/src/components/articles/rich-text-editor.tsx | wrapper 'use client' de Tiptap (dynamic import sin SSR): toolbar negrita/cursiva/encabezados/listas/enlace/imagen | — |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| frontend/package.json | añadir dependencias exactas de CV-12 (@tiptap/react, @tiptap/starter-kit, @tiptap/extension-image, @tiptap/extension-link, @tiptap/pm — todas 3.35.2) | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| POST /api/v1/articles | {title, slug, excerpt, content, coverImageUrl, category, tags, status} | artículo creado | 400 validación → mensajes DTO en español; slug duplicado → error sin perder contenido (US-03-03-AC-03) |
| PATCH /api/v1/articles/:id | mismo payload parcial | artículo actualizado | igual que POST |
| GET /api/v1/articles/:id | — | artículo (para precargar edición) | 404 → mensaje en español |
| GET /api/v1/taxonomies/categories, /api/v1/taxonomies/tags | — | listados para selectors | error → mensaje en español, selector deshabilitado |
| POST /api/v1/images | FormData campo `file` (CV-06) | {url, mimetype, size} (CV-07) | 400/413 → mensaje en español (LIT-09) |
| generateSlugFromTitle(title: string) | string | slug kebab-case (CV-03) | — |
| validateCoverImage(file: File) | File | {valid, error?} — size ≤ CV-04 y MIME ∈ CV-05 | mensaje en español antes de cualquier POST |

#### implementation_steps
1. [RED] Crear frontend/src/lib/article-form.spec.ts: generateSlugFromTitle('Mi Primer Artículo') → 'mi-primer-articulo'; validateCoverImage rechaza file.size > 2*1024*1024 (CV-04) y MIME fuera de CV-05 antes de cualquier POST; acepta image/jpeg dentro del límite. Ejecutar jest — expected: FAIL.
2. [GREEN] Implementar frontend/src/lib/article-form.ts. Ejecutar jest — expected: PASS.
3. Añadir dependencias CV-12 a frontend/package.json con versiones exactas 3.35.2 y ejecutar `npm install` (frontend/).
4. [RED] Crear frontend/src/components/articles/article-form.spec.tsx: render del formulario con campos título/bajada/contenido/portada/categoría/tags/slug/estado; error de validación en español; al error de API el contenido redactado se conserva (US-03-03-AC-03). Ejecutar jest — expected: FAIL.
5. [GREEN] Implementar rich-text-editor.tsx (Tiptap con StarterKit + Link + Image, dynamic import con ssr:false, 'use client'), cover-image-upload.tsx (validación CV-04/CV-05 → FormData CV-06 → apiFetch POST /api/v1/images → coverImageUrl CV-07 + preview GET /images/*) y article-form.tsx (slug autogenerado desde título editable, selector de estado CV-02, categoría y tags desde taxonomías).
6. [GREEN] Implementar articulos/nuevo/page.tsx (POST) y articulos/[id]/editar/page.tsx (GET + PATCH reutilizando ArticleForm).
7. Prueba de regresión de formato (EA-04, OQ-52dc792, ARCH-RSK-01): verificar que el HTML que produce Tiptap (p, h1-h3, strong, em, ul/ol/li, a, blockquote) persiste vía POST /api/v1/articles sin degradación — el backend sanitiza con whitelist estándar sanitize-html; cubrir con test unitario del mapeo editor→payload.
8. [VERIFY] `npx tsc --noEmit` y `npx jest --ci --passWithNoTests` (frontend/) — expected: PASS sin regresiones S7.

#### constraints
- El FE NO sanitiza en cliente (SEC-03); envía el HTML del editor tal cual.
- Validación de portada en cliente ANTES del POST (US-03-03-AC-04, NFR-06): tamaño CV-04 y MIME CV-05.
- Subida en 2 pasos (REC-04): validar → POST /api/v1/images → coverImageUrl en el payload del artículo.
- Slug autogenerado desde título y editable (FR-07); validación kebab-case CV-03; error de slug duplicado en español.
- Límites CV-09 validados en cliente con mensajes en español (title ≤ 200, excerpt ≤ 300, content requerido).
- Editor con dynamic import sin SSR ('use client') por compatibilidad React 19/Next 16 (ARCH-RSK-02).
- Sin modificar la capa transversal S7 (ARCH-RSK-03, ARCH-RSK-05).

#### edge_cases
- Imagen > 2 MB o MIME no permitido: rechazo en cliente con mensaje en español antes de la petición (KPI-02).
- Error de API al guardar: mensaje claro sin perder el contenido redactado (US-03-03-AC-03).
- Slug duplicado: error del backend mostrado en español, formulario intacto.
- Error de red durante la subida de portada: mensaje en español; el usuario puede reintentar sin perder el resto del formulario.

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Subida de archivo en 2 pasos con validación en cliente | ADR-008, ADR-012 | patrón avatar 2 pasos de /perfil (S7) |
| Formulario client component con estados de error/éxito | ADR-008 | frontend/src/app/admin/usuarios/page.tsx |
| Proxy same-origin /images/* | ADR-011, ADR-012 | frontend/next.config.ts:14-25 |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| frontend/src/lib/article-form.spec.ts | slug autogenerado, validación 2 MB/MIME, mapeo de errores | unit | [derived] |
| frontend/src/components/articles/article-form.spec.tsx | render, estados de error/éxito en español, conservación de contenido | unit | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (frontend/) — PASS
  - `npx jest --ci --passWithNoTests` (frontend/) — PASS incluidos 19 tests S7
- manual:
  - Prueba en compose: crear artículo con contenido enriquecido y portada < 2 MB; imagen > 2 MB rechazada en cliente; edición precarga y guarda cambios (US-03-03-AC-01/02/04)

#### rollback
1. Revertir frontend/package.json (dependencias Tiptap) y los ficheros nuevos de la fase; la capa transversal S7 no se toca.

#### out_of_scope
- featuredPosition en el formulario (fuera de alcance por custom_message)
- Sanitización en cliente (SEC-03: exclusiva del backend)

### phase_3: Consola de gestión de artículos (US-03-04-FE)
- goal: consola de artículos con alcance por rol (Author lo propio; Editor/Admin la totalidad) y acciones rápidas de estado, edición y soft delete (FR-06, FR-08)
- story_ids: [US-03-04-FE]
- prerequisites: [US-03-01-BE (S4), phase_2 (reutiliza rutas de edición y patrón de listado)]
- canonical_values_used: [CV-01, CV-02, CV-10, CV-11, CV-13, CV-15]
- evidence_refs: [RESEARCH-SPEC acceptance_criteria US-03-04-FE AC-01..04, backend/src/articles/articles.service.ts:89]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/articulos/page.tsx | consola: listado paginado GET /api/v1/articles?page&limit (CV-13, CV-15), acciones rápidas (cambiar estado CV-02, editar → /articulos/[id]/editar, soft delete confirmado), gating por rol | frontend/src/app/admin/usuarios/page.tsx |
| frontend/src/app/articulos/page.spec.tsx | unit: gating (Author ve lo propio; Editor/Admin todo), acciones visibles solo sobre artículos propios para Author, estado vacío en español | — |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| (ninguno — la vista consola es nueva; el backend ya filtra por author) | — | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| GET /api/v1/articles | query page, limit (CV-13) | {items, total, page, limit} (CV-15); backend filtra por author si role='Author' (articles.service.ts:89) | ApiError → mensaje en español; listado mantiene estado anterior (US-03-04-AC-03) |
| PATCH /api/v1/articles/:id | {status: 'Draft' \| 'Published' \| 'Archived'} (CV-02) | artículo actualizado | 403 sobre artículo ajeno → mensaje en español (US-03-04-AC-04) |
| DELETE /api/v1/articles/:id | — | soft delete | confirmación previa; listado refrescado (BR-01) |

#### implementation_steps
1. [RED] Crear frontend/src/app/articulos/page.spec.tsx: mock de useSession — role 'Author' → acciones (estado/eliminar) solo sobre artículos propios; 'Editor'/'Admin' → acciones sobre todos; estado vacío en español; error de listado mantiene datos anteriores (US-03-04-AC-03). Ejecutar jest — expected: FAIL.
2. [GREEN] Implementar frontend/src/app/articulos/page.tsx: useSession + apiFetch con URLSearchParams page/limit; render de acciones según user.role y propiedad del artículo (author.id === user.id para Author); confirmación de soft delete; cambio de estado con PATCH {status} (CV-02); enlace a /articulos/nuevo y /articulos/[id]/editar.
3. [REFACTOR] Extraer networkErrorMessage() y tipos compartidos si se duplican con phase_1/phase_2; tests en verde.
4. [VERIFY] `npx tsc --noEmit` y `npx jest --ci --passWithNoTests` (frontend/) — PASS; `npx eslint .` — PASS.

#### constraints
- El backend ya filtra por author (articles.service.ts:89); la UI solo oculta acciones sobre artículos ajenos a Author y muestra el 403 en español si ocurre (US-03-04-AC-04, ARCH-RSK-04).
- Acceso a la consola: Author+ (CV-10); Reader → denegación en español.
- Estados de artículo con literales exactos CV-02 (LIT-03).
- Paginación page/limit (CV-13); listado ordenado por createdAt desc (comportamiento backend existente).
- Sin modificar la capa transversal S7.

#### edge_cases
- Acción sobre artículo ajeno como Author: botón no renderizado; si el backend responde 403, mensaje en español (US-03-04-AC-04).
- Error de API en acción rápida: mensaje claro y listado sin cambios (US-03-04-AC-03).
- Estado vacío: mensaje en español cuando no hay artículos.
- Confirmación de desactivación (soft delete) antes de DELETE.

#### pattern_reference
| pattern | adr_ref | example_location |
|---------|---------|------------------|
| Listado paginado + filtros URLSearchParams | ADR-006 | frontend/src/app/admin/usuarios/page.tsx:59-84 |
| Gating por rol + denegación fail-closed | ADR-008 | frontend/src/app/admin/usuarios/page.tsx:57 |
| Error sin perder estado del listado | — | frontend/src/app/admin/usuarios/page.tsx:76-79 |

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| frontend/src/app/articulos/page.spec.tsx | gating por rol, ocultación de acciones ajenas, estado vacío, error mantiene listado | unit | [derived] |

#### success_criteria
- automated:
  - `npx tsc --noEmit` (frontend/) — PASS
  - `npx jest --ci --passWithNoTests` (frontend/) — PASS incluidos 19 tests S7
- manual:
  - Prueba en compose: Author ve solo lo propio; Editor/Admin la totalidad; cambio de estado y soft delete funcionan (US-03-04-AC-01/02)

#### out_of_scope
- UI de destacados (featuredPosition) — ARCH-RSK-07

<!-- WFF-SECTION:phases:complete -->

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | article-form consume GET /api/v1/taxonomies/{categories,tags} para los selectors (ya operativa desde S6; phase_1 no produce símbolos que phase_2 consuma salvo convenciones) | soft |
| phase_2 | phase_3 | la consola enlaza a /articulos/[id]/editar creado en phase_2 | blocking |

### sequence_constraints
1. Orden impuesto por custom_message: phase_1 (US-04-02-FE) → phase_2 (US-03-03-FE) → phase_3 (US-03-04-FE); no reordenar.
2. La capa transversal S7 (api-client.ts, session-context.tsx, next.config.ts) no se modifica en ninguna fase (ARCH-RSK-03/05).
3. Las dependencias CV-12 (@tiptap/* 3.35.2) se instalan solo en phase_2, cuando la US las requiere (custom_message).

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| UI en español (FR-25) | phase_1, phase_2, phase_3 | mensajes, errores, confirmaciones y estados vacíos en español; revisión visual del DoD |
| Reutilización capa transversal S7 | phase_1, phase_2, phase_3 | apiFetch + useSession sin copias (ARCH-RSK-03); jest completo tras cada fase |
| Gating fail-closed | phase_1, phase_2, phase_3 | patrón admin/usuarios S7; backend mantiene @Roles (SEC-04) |
| Tailwind Mobile-First | phase_1, phase_2, phase_3 | clases base móvil, sm:/md: desktop; max-w-5xl |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | medium | high | fuera de alcance FE de este slice (S6 ya entregó moderación) | n/a |
| RSK-02 | Contenido malicioso (XSS) vía editor enriquecido | medium | high | sanitización obligatoria en backend (S4, KPI-01); el FE no sanitiza en cliente (SEC-03) | phase_2 |
| RSK-03 | Credenciales de admin semilla conocidas | high | high | fuera de alcance (S7 ya entregó cambio de contraseña) | n/a |
| RSK-04 | Pérdida de imágenes por volumen local | low | medium | el FE solo consume urls devueltas por POST /api/v1/images | phase_2 |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | high | medium | fuera de alcance (brief §4.1) | n/a |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | Tiptap 3.35.2 produce HTML fuera de la whitelist sanitize-html del backend (degradación de formato) | M | M | prueba de regresión de formato en phase_2 paso 7 (EA-04, OQ-52dc6792); whitelist estándar cubre p/h1-h3/strong/em/ul/ol/li/a/blockquote |
| PRISK-02 | Incompatibilidad Tiptap con React 19/Next 16 App Router | M | M | peer deps verificadas en plan (react ^19.0.0 soportado); dynamic import ssr:false + 'use client' (ARCH-RSK-02) |
| PRISK-03 | Regresión en los 19 tests FE de S7 | L | M | jest FE completo tras cada fase; capa transversal sin modificar (ARCH-RSK-05) |
| PRISK-04 | La consola no refleja el alcance por rol del backend | M | M | backend ya filtra (articles.service.ts:89); test unitario de gating en phase_3 (ARCH-RSK-04) |
| PRISK-05 | featuredPosition sin UI deja la curación de destacados sin interfaz | M | L | fuera de alcance por custom_message (ARCH-RSK-07); API PUT /api/v1/featured disponible para slice futuro |

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | Editor/Admin crea, edita y elimina (soft delete) Categorías y Tags desde la UI; el listado lo refleja (US-04-02-AC-01, FR-10-AC-01) | prueba en compose + tests unitarios de la vista | phase_1 |
| FAC-02 | Errores de validación (slug duplicado, campo vacío), confirmación de eliminación y estado vacío en español (US-04-02-AC-02) | tests unitarios + revisión visual | phase_1 |
| FAC-03 | Error de API/red claro en español sin perder datos del formulario (US-04-02-AC-03) | test unitario taxonomy-form | phase_1 |
| FAC-04 | Acceso denegado con mensaje claro para roles sin Editor/Admin (US-04-02-AC-04) | test unitario de gating | phase_1 |
| FAC-05 | Formulario con editor WYSIWYG define título, bajada, contenido enriquecido, portada, categoría, tags, slug y estado (US-03-03-AC-01, FR-07-AC-01) | prueba en compose + tests article-form | phase_2 |
| FAC-06 | Errores de validación, límite de imagen y confirmación de éxito en español (US-03-03-AC-02) | tests unitarios + revisión visual | phase_2 |
| FAC-07 | Error de API sin perder el contenido redactado (US-03-03-AC-03) | test unitario article-form.spec.tsx | phase_2 |
| FAC-08 | Imagen de portada > 2 MB informada y validada en cliente antes de subir (US-03-03-AC-04, FR-21-AC-01, NFR-06) | test unitario validateCoverImage (CV-04/CV-05) | phase_2 |
| FAC-09 | Author ve y gestiona solo lo propio; Editor/Admin la totalidad; acciones rápidas de estado, edición y soft delete (US-03-04-AC-01, FR-08-AC-01/02/03) | prueba en compose + tests de gating | phase_3 |
| FAC-10 | Cambio de estado, confirmación de desactivación y estado vacío en español (US-03-04-AC-02) | tests unitarios + revisión visual | phase_3 |
| FAC-11 | Error claro y el listado mantiene su estado anterior (US-03-04-AC-03) | test unitario articulos/page.spec.tsx | phase_3 |
| FAC-12 | Acción sobre artículo ajeno no disponible en UI y denegada por el backend (US-03-04-AC-04) | test de ocultación de acciones + 403 en español | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-04 | Usabilidad y accesibilidad: Mobile-First + UI en español, WCAG 2.1 AA (OQ-e9c34972) | estados visuales accesibles en las 3 vistas | revisión visual (visual_qa del DoD) |
| NFR-05 | Seguridad: sin tokens por JS, gating fail-closed, sin sanitización en cliente | 100% llamadas vía apiFetch; 0 lecturas de token por JS | revisión de código + tests |
| NFR-06 | Límite de imágenes 2 MB validado en Frontend y Backend | rechazo en cliente antes del POST | test unitario validateCoverImage (KPI-02) |

### go_no_go_gate
- preconditions:
  - Capa transversal S7 y APIs de artículos, taxonomías e imágenes operativas (S3/S4/S6)
  - KPI-02: validación 2 MB/MIME en cliente implementada (phase_2)
  - FR-25: UI en español; NFR-04: Mobile-First
- success_criteria:
  - US-04-02-AC-01..04, US-03-03-AC-01..04, US-03-04-AC-01..04 verdes
  - `npx tsc --noEmit` y `npx jest --ci --passWithNoTests` (frontend/) en verde, incluidos los 19 tests S7 sin regresión
- gherkin:
  - given: la capa transversal S7 y las APIs de artículos, taxonomías e imágenes operativas
    when: se implementan y validan las 3 vistas FE en el orden US-04-02-FE → US-03-03-FE → US-03-04-FE
    then: los ACs de las 3 historias pasan, la UI está en español con Mobile-First, y typecheck/jest/lint FE no introducen regresiones

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-08-frontend-editor-gestion.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | all | missing_data | file_specifications | core_files | design_ref | LOW | ¿Fidelidad visual de las 3 vistas sin design_specs_path ni design_images_path (DESIGN_CONTEXT null)? | implementar desde la prosa de los ACs upstream con convenciones Tailwind Mobile-First, español (FR-25) y el patrón admin/usuarios de S7; validación por visual_qa del DoD — per OQ-1f346a7f | stories ACs [visual_states]; RES-ASM-03 |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_2 | untested_path | rich-text-editor.tsx | el wrapper de Tiptap se prueba indirectamente vía article-form.spec.tsx (render del formulario); la toolbar del editor no tiene test unitario propio (jsdom no ejecuta contenteditable de Tiptap de forma fiable) | convención S7 (tests unit FE) |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | phase_2 | @tiptap/react 3.35.2 y paquetes asociados (CV-12) son compatibles con React 19.2/Next 16 App Router con dynamic import ssr:false | CV-12 | el editor no renderiza o rompe el build → sustituir por alternativa evaluada en implementación y registrar en IMPL-STATE | `npm install` + render en dev + jest FE en verde | npm view @tiptap/react peerDependencies (react ^19.0.0) |
| ASM-02 | all | el backend no requiere cambios para las 3 vistas (RES-ASM-02); contratos verificados contra el código real en plan (articles.controller.ts:73-141, taxonomies.controller.ts:45-124, images.controller.ts:79-105) | RES-ASM-02 | un endpoint faltante obligaría a tocar el backend | verificación de contratos realizada en plan; cualquier ajuste mínimo y justificado en IMPL-STATE | backend/src/articles, backend/src/taxonomies, backend/src/storage |
| ASM-03 | phase_2 | el HTML que produce Tiptap (p, h1-h3, strong, em, ul/ol/li, a, blockquote) es compatible con la whitelist estándar de sanitize-html del backend | CV-12 | degradación de formato legítimo (ARCH-RSK-01) | prueba de regresión de formato en phase_2 paso 7 (EA-04, OQ-52dc6792) | OQ-289a868f, OQ-52dc6792 |

### summary
- total_phases: 3
- pending_inputs: 1
- implementation_gaps: 1
- assumptions: 3
- status: CONDITIONAL
