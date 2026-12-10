# Project 01 - Blog - Code Task Planning Spec
version: 1.0.0
session: proj-01-slice-07-frontend-auth-admin
scope: FULL_SDLC
task_id: N/A
task_type: N/A
mode: BUILD
date: 2026-12-10T12:20:00Z
language: es
tdad_mode: false
research_session: proj-01-slice-07-frontend-auth-admin
research_source: artifacts/outputs/code-development/slice-07-frontend-auth-admin/research-output/RESEARCH-SPEC-proj-01-slice-07-frontend-auth-admin.md
research_fingerprint: sha256:ee9e7c9828ea1616d72b9a1fd8ed3df825cfc2222b95f5a3988c211f2e82d13a
plan_status: CONDITIONAL
validation_status: PASS
quality_score: 0
status: draft

## required_artifacts
| path | purpose | phases_using |
|------|---------|--------------|
| artifacts/outputs/product-delivery/user-stories/epics/epic-01.md | ACs verbatim de US-01-04-FE y US-01-06-FE | phase_1, phase_2 |
| artifacts/outputs/product-delivery/user-stories/epics/epic-02.md | ACs verbatim de US-02-02-FE | phase_3 |
| context-pack/validation-tools.md | comandos de validación FE (typecheck, jest) | all |
| AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed) | all |

## canonical_values
| id | name | value | type | phases_using | notes |
|----|------|-------|------|--------------|-------|
| CV-01 | api_prefix | /api/v1 | route_prefix | all | único prefijo API (ADR-006); el proxy reescribe /api/v1/* → http://backend:3000/api/v1/* |
| CV-02 | roles | Reader, Author, Editor, Admin | enum | phase_1, phase_3 | LIT-01; jerarquía inclusiva Reader < Author < Editor < Admin; selects y gating Admin |
| CV-03 | account_statuses | Active, Inactive | enum | phase_3 | LIT-02; filtro y badge de estado en vista admin |
| CV-04 | session_cookies | access_token, refresh_token | cookie_name | all | LIT-20; HTTP-only, emitidas por backend; FE nunca las lee por JS (REQ-SEC-02) |
| CV-05 | password_policy_regex | length >= 8 && /[!@#\-_áéíóúñÑ?¿]/ | validation_rule | phase_1, phase_2 | réplica exacta de validatePasswordPolicy (backend/src/users/users.service.ts:32) |
| CV-06 | password_policy_message | La contraseña debe tener al menos 8 caracteres y un símbolo permitido (! @ # - _ á é í ó ú ñ Ñ ? ¿) | ui_message | phase_1, phase_2 | mensaje exacto del backend (users.service.ts:52); usado en guía visible FR-02-AC-02 |
| CV-07 | image_max_bytes | 2097152 | validation_range | phase_2 | 2 MB (LIT-08); validación cliente file.size antes del POST (FR-21-AC-01) |
| CV-08 | image_upload_field | file | form_field | phase_2 | campo multipart de POST /api/v1/images (FileInterceptor 'file') |
| CV-09 | image_upload_response | {url, mimetype, size} | response_shape | phase_2 | url devuelta se envía como avatarUrl en PUT /users/profile |
| CV-10 | avatar_removal_value | '' (cadena vacía) | literal | phase_2 | eliminar foto = avatarUrl:'' en PUT /users/profile (OQ-6292f98a) |
| CV-11 | login_error_messages | 'Credenciales inválidas' (401), 'La cuenta se encuentra inactiva' (401) | error_message | phase_1 | backend auth.service.ts:54-64; FE muestra el `message` tal cual |
| CV-12 | admin_list_response | {items:[{email, firstName, lastName, role, status, createdAt}], total, page, limit} | response_shape | phase_3 | OQ-314ad372; sin passwordHash/bio/avatarUrl |
| CV-13 | admin_list_query | search, role, status, page, limit | query_params | phase_3 | ListUsersQueryDto; page/limit numéricos |
| CV-14 | register_response | {email, role, status, profile:{firstName, lastName}} | response_shape | phase_1 | POST /api/v1/users (users.controller.ts:59-67) |
| CV-15 | profile_response | {firstName, lastName, bio, avatarUrl} | response_shape | phase_2 | GET/PUT /api/v1/users/profile (serializeProfile) |
| CV-16 | fe_routes | /login, /registro, /perfil, /admin/usuarios | route | all | rutas App Router en español (FR-25, RES-ASM-02) |
| CV-17 | proxy_targets | /api/v1/* y /images/* → http://backend:3000 | rewrite_rule | all | same-origin para cookies HTTP-only (ARCH-RSK-01); host backend = nombre de servicio compose |
| CV-18 | image_mime_whitelist | image/jpeg, image/png, image/webp, image/gif | enum | phase_2 | whitelist MIME (OQ-168e5421); validación opcional en cliente además del tamaño |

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
| SEC-01 | auth failure mode | fail-closed: ante 401/403 el FE redirige a /login y limpia el estado de sesión; nunca concede acceso ante sesión desconocida | deny (redirigir a /login) | REQ-SEC-03, SEC-04, ADR-008 |
| SEC-02 | token storage | JWT solo en cookies HTTP-only (LIT-20); prohibido localStorage/sessionStorage (REQ-SEC-02); FE usa fetch con credentials:'include' y nunca lee tokens por JS | n/a (cookies emitidas por backend) | ADR-007, backend/src/auth/auth.controller.ts |
| SEC-03 | session/cookie flags | cookies HTTP-only con SameSite=Lax (CV-07) gestionadas íntegramente por el backend; FE no emite ni modifica cookies | n/a | CV-07, LIT-20 |
| SEC-04 | privileged endpoint protection | vista /admin/usuarios con gating en cliente vía GET /api/v1/auth/session (rol Admin); el backend aplica fail-closed @Roles('Admin') (SEC-04) igualmente | deny (mensaje de acceso denegado en español) | US-02-02-AC-04, RES-ASM-03 |
| SEC-05 | credential handling | FE no loguea payloads de login ni contraseñas (CV-16); mensajes de error sin enumeración de cuentas (SEC-D05, OQ-48535a51); validación de política de contraseñas en cliente ANTES de enviar (FR-02, SEC-RSK-03) | n/a | CV-16, CV-09, users.service.ts:32-52 |

## plan_overview
- plan_status: CONDITIONAL
- fr_count: 7
- story_count: 3
- phase_count: 3
- complexity: MEDIUM
- risk_level: MEDIUM
- evidence_refs: [REF-01..REF-12 del RESEARCH-SPEC; KF-01..KF-06; REC-01..REC-07]

## blocker_resolution
- blockers_from_open_questions: []
- critical_assumptions: [ASM-01, ASM-02, ASM-03, ASM-04]
- plan_status_impact: CONDITIONAL — los 2 pending inputs (PI-01 servido de imágenes, PI-02 sin design specs) tienen fallback_behavior determinista y no bloquean la implementabilidad; ninguna fase consume un símbolo no definido en su fase o anterior

## current_state
- build_context: BROWNFIELD
- summary: esqueleto Next.js 16.4.6 App Router (3 archivos en src/app, lang="es") + API backend completa S1-S6 bajo /api/v1; sin rutas de negocio FE, sin proxy same-origin, sin lib de sesión

### brownfield_details
| component | state | gap |
|-----------|-------|-----|
| frontend/src/app/{layout.tsx,page.tsx,globals.css} | working | esqueleto mínimo; sin rutas de negocio ni navegación con sesión |
| frontend/next.config.ts | missing | sin rewrites: cookies HTTP-only no viajan cross-origin (3001→3000), backend sin enableCors (ARCH-RSK-01) |
| frontend/src/lib/ | missing | sin fetch wrapper, sin política de contraseñas cliente, sin contexto de sesión |
| frontend/src/components/ | missing | sin componentes UI compartidos |
| API auth (login/logout/refresh/session) | working | backend/src/auth/auth.controller.ts:44-122; cookies access_token 15m + refresh_token |
| API registro público | working | POST /api/v1/users → {email, role, status, profile} |
| API perfil propio | working | GET/PUT /api/v1/users/profile, PUT /api/v1/users/profile/password (OQ-45a92e6f, OQ-3fc8b66c) |
| API admin usuarios | working | GET/PUT /api/v1/admin/users* con @Roles('Admin') (S6) |
| POST /api/v1/images | working | 201 {url, mimetype, size}; >2MB → 413; MIME inválido → 400 |
| Servido GET de /images/* | missing | las urls devueltas no son descargables: sin handler GET estático en backend ni proxy FE (ARCH-RSK-02, EG-02, PI-08) |
| Tests FE | missing | sin jest configurado en frontend/ (validation-tools.md: npx jest --ci --passWithNoTests) |

## desired_end_state
- summary: 3 vistas FE en español (login/registro, Mi Perfil, admin usuarios) sobre capa transversal propia (proxy same-origin, api-client con refresh automático, contexto de sesión, componentes UI), consumiendo la API real sin mocks; validación con typecheck + unit tests FE + visual_qa manual

### phase_summary
| phase_id | target_capability | change_required |
|----------|-------------------|-----------------|
| phase_1 | capa transversal (proxy, api-client, password-policy, sesión) + vistas login y registro funcionales con cookies HTTP-only | create + modify |
| phase_2 | vista Mi Perfil: datos, avatar en 2 pasos con validación 2 MB en cliente, cambio de contraseña | create |
| phase_3 | vista admin usuarios: listado con buscador/filtros/paginación, cambio de rol, activar/desactivar, gating Admin | create |

## implementation_strategy
- phasing_approach: sequential
- total_phases: 3

### phase_summary
| phase_id | name | stories | files_touched | complexity |
|----------|------|---------|---------------|------------|
| phase_1 | Capa transversal + login/registro | 1 (US-01-04-FE) | 9 | MEDIUM |
| phase_2 | Mi Perfil (datos, avatar, contraseña) | 1 (US-01-06-FE) | 3 | MEDIUM |
| phase_3 | Administración de usuarios (Admin) | 1 (US-02-02-FE) | 3 | MEDIUM |

Orden impuesto por custom_message: US-01-04-FE → US-01-06-FE → US-02-02-FE; coincide con las dependencias cross_layer del STORIES-MANIFEST.

## phases

### phase_1: Capa transversal + login/registro (US-01-04-FE)
- goal: proxy same-origin operativo y vistas de inicio de sesión y registro funcionales con cookies HTTP-only, validación de política en cliente y mensajes en español
- story_ids: [US-01-04-FE]
- prerequisites: [backend S2 (auth real) y S3/S6 desplegados vía compose; esqueleto frontend/ existente]
- canonical_values_used: [CV-01, CV-02, CV-04, CV-05, CV-06, CV-11, CV-14, CV-16, CV-17]
- evidence_refs: [REC-01, REC-02, REC-03, KF-04, ARCH-RSK-01, AV-01, AV-02]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/next.config.ts | rewrites same-origin: /api/v1/* y /images/* → http://backend:3000 (CV-17); habilita cookies HTTP-only (ARCH-RSK-01) | convención Next.js rewrites |
| frontend/src/lib/api-client.ts | fetch wrapper: credentials:'include', refresh automático ante 401 (POST /api/v1/auth/refresh), extracción de `message` del cuerpo de error RFC 7807-style | patrón fetch wrapper (REC-01) |
| frontend/src/lib/password-policy.ts | réplica exacta de validatePasswordPolicy (CV-05) + mensaje CV-06 | backend/src/users/users.service.ts:32-52 |
| frontend/src/lib/session-context.tsx | SessionProvider + useSession: rol, estado, refresh, logout vía GET /api/v1/auth/session y POST /api/v1/auth/logout | patrón React Context |
| frontend/src/components/ui/input.tsx | campo de formulario con label y error en español | convención FE |
| frontend/src/components/ui/password-guide.tsx | guía visible de requisitos de contraseña (FR-02-AC-02) con texto CV-06 | convención FE |
| frontend/src/components/ui/alert.tsx | banner de error/éxito en español | convención FE |
| frontend/src/app/(auth)/login/page.tsx | vista de inicio de sesión (POST /api/v1/auth/login) | 'use client' + Mobile-First |
| frontend/src/app/(auth)/registro/page.tsx | vista de registro (POST /api/v1/users) con guía de política visible | 'use client' + Mobile-First |
| frontend/jest.config.mjs | configuración Jest FE (next/jest) para tests unitarios | validation-tools.md |
| frontend/src/lib/password-policy.spec.ts | tests de la política LIT-04/LIT-05 en cliente | *.spec.ts junto al módulo |
| frontend/src/lib/api-client.spec.ts | tests de refresh ante 401 y manejo de errores RFC 7807 | *.spec.ts junto al módulo |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/layout.tsx | barra de navegación con estado de sesión (SessionProvider) y enlaces Mi Perfil / Admin según rol; mantener lang="es" | App Router layout |
| frontend/src/app/page.tsx | redirección/enlaces según sesión (login → plataforma) | App Router page |
| frontend/package.json | añadir jest + next/jest como devDependencies con versiones fijadas (solo si los tests FE lo requieren) | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| apiFetch(url, init?) | url relativa bajo /api/v1; fetch options | Promise<Response-parseado>; reintentos con POST /api/v1/auth/refresh ante 401 | extrae `message` del cuerpo RFC 7807-style; lanza ApiError{status, message} |
| validatePasswordPolicy(password) | string | {valid: boolean, message: CV-06} | réplica exacta de CV-05; sin llamadas de red |
| SessionProvider / useSession() | GET /api/v1/auth/session | {user: {email, role, status} \| null, refresh, logout} | 401 → sesión null; logout → POST /api/v1/auth/logout + redirect /login |
| POST /api/v1/auth/login | {email, password} | 200 + cookies HTTP-only (CV-04) | 401 → mostrar CV-11 tal cual; sin pérdida de datos del formulario |
| POST /api/v1/users | {email, password, firstName, lastName} | 201 CV-14 | 400 → mostrar `message` del backend; contraseña inválida validada en cliente antes (CV-05) |

#### implementation_steps
1. Crear frontend/next.config.ts con rewrites: source '/api/v1/:path*' → destination 'http://backend:3000/api/v1/:path*' y source '/images/:path*' → 'http://backend:3000/images/:path*' (CV-17). En dev local fuera de compose usar http://localhost:3000 vía variable de entorno (p. ej. API_INTERNAL_URL, con default http://127.0.0.1:3000).
2. Crear frontend/src/lib/api-client.ts: wrapper fetch con credentials:'include', un único reintento con POST /api/v1/auth/refresh ante 401 (CV-05/CV-06 del backend, ARCH-RSK-03), extracción de `message` del cuerpo de error y tipo ApiError{status, message}.
3. Crear frontend/src/lib/password-policy.ts con validatePasswordPolicy: length >= 8 && /[!@#\-_áéíóúñÑ?¿]/ (CV-05) y mensaje CV-06 exacto.
4. Crear frontend/src/lib/session-context.tsx: SessionProvider cliente que consulta GET /api/v1/auth/session al montar; expone {user, refresh, logout}; logout llama POST /api/v1/auth/logout y redirige a /login.
5. Crear componentes UI compartidos (input, password-guide, alert) con textos en español y clases Tailwind Mobile-First.
6. Crear vista /login: formulario email+password, POST /api/v1/auth/login, estados en español (CV-11), redirección a /perfil tras login exitoso.
7. Crear vista /registro: formulario email, password, firstName, lastName, POST /api/v1/users, guía de política visible (CV-06), validación cliente antes de enviar (US-01-04-AC-04).
8. Modificar layout.tsx: barra de navegación con estado de sesión y enlaces condicionales por rol (Mi Perfil siempre autenticado; Admin usuarios solo rol Admin).
9. Configurar Jest FE: añadir devDependencies (jest, next/jest, jest-environment-jsdom) con versiones fijadas, crear frontend/jest.config.mjs, escribir password-policy.spec.ts y api-client.spec.ts.
10. [VERIFY] npx tsc --noEmit en frontend/ — expected: PASS. [VERIFY] npx jest --ci --passWithNoTests en frontend/ — expected: PASS.

#### constraints
- Sin dependencias nuevas salvo las de test (jest, next/jest, jest-environment-jsdom) con versiones fijadas (custom_message).
- Nunca localStorage/sessionStorage para tokens (REQ-SEC-02, SEC-02).
- FE no modifica el backend en esta fase (REC-06).
- Rutas en español (CV-16); toda la UI en español (FR-25).
- 'use client' en páginas con formularios; Mobile-First Tailwind.

#### edge_cases
- 401 en login → mostrar CV-11 tal cual sin perder datos del formulario (US-01-04-AC-02/03).
- Cuenta inactiva → 'La cuenta se encuentra inactiva' (CV-11).
- Error de red → mensaje claro en español sin perder datos (US-01-04-AC-03).
- Contraseña <8 chars o sin símbolo permitido → rechazada en cliente antes de enviar (US-01-04-AC-04, CV-05).
- 401 en navegación con access_token expirado → refresh automático único; si falla, redirigir a /login (SEC-01).

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| frontend/src/lib/password-policy.spec.ts | política LIT-04/LIT-05: válida con 8+ chars y símbolo; inválida <8; inválida sin símbolo; mensaje exacto CV-06 | unit | [derived] |
| frontend/src/lib/api-client.spec.ts | refresh ante 401 (un reintento), extracción de `message` de error, propagación de ApiError | unit | [derived] |

#### success_criteria
- automated:
  - npx tsc --noEmit en frontend/ — PASS
  - npx jest --ci --passWithNoTests en frontend/ — PASS (tests de password-policy y api-client en verde)
- manual:
  - login end-to-end en compose: credenciales válidas acceden a la plataforma (US-01-04-AC-01); cookies HTTP-only fluyen same-origin (AV-01)
  - estados visuales en español para contraseña inválida, credenciales inválidas y cuenta inactiva (US-01-04-AC-02)

#### out_of_scope
- Vista Mi Perfil (phase_2) y vista admin (phase_3).
- Servido GET de /images/* en backend (PI-01; se decide en phase_2).

### phase_2: Mi Perfil — datos, avatar y contraseña (US-01-06-FE)
- goal: vista /perfil funcional con edición de datos, avatar en 2 pasos con validación 2 MB en cliente y cambio de contraseña
- story_ids: [US-01-06-FE]
- prerequisites: [phase_1 (api-client, session, componentes UI), backend S3 (perfil) y S3 storage desplegados]
- canonical_values_used: [CV-05, CV-06, CV-07, CV-08, CV-09, CV-10, CV-15, CV-17, CV-18]
- evidence_refs: [REC-04, REC-06, KPI-02, NFR-06, ARCH-RSK-02, PI-08]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/perfil/page.tsx | vista Mi Perfil: datos (GET/PUT /users/profile), avatar (POST /images + avatarUrl), contraseña (PUT /users/profile/password) | 'use client' + Mobile-First |
| frontend/src/lib/password-policy.spec.ts | (ya en phase_1) — sin cambios | — |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/layout.tsx | (ya modificado en phase_1) — sin cambios adicionales previstos | — |
| backend/src/storage/images.controller.ts | AJUSTE MÍNIMO (solo si se confirma PI-01): servir GET estático de /images/* para que las urls devueltas sean descargables; justificar en IMPL-STATE | ADR-012 LocalStorageProvider |
| frontend/next.config.ts | (ya creado en phase_1) — el rewrite /images/* ya está en CV-17 | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| GET /api/v1/users/profile | cookies de sesión | 200 CV-15 {firstName, lastName, bio, avatarUrl} | 401 → redirigir a /login (SEC-01) |
| PUT /api/v1/users/profile | {firstName, lastName, bio, avatarUrl} | 200 CV-15 | 400 → mostrar `message`; sin pérdida de datos |
| PUT /api/v1/users/profile/password | {currentPassword, newPassword} | 200 | 400 → mensaje genérico en español sin enumeración de cuentas (OQ-48535a51) |
| POST /api/v1/images | multipart campo `file` (CV-08) | 201 CV-09 | 413 → mensaje de tamaño en español; 400 → mensaje MIME en español |
| validateImageSize(file) | File | {valid, message} | file.size > 2097152 (CV-07) → rechazar antes del POST (FR-21-AC-01) |

#### implementation_steps
1. Crear frontend/src/app/perfil/page.tsx: cargar GET /api/v1/users/profile al montar; formulario firstName, lastName, bio; PUT /api/v1/users/profile; confirmación de éxito en español (US-01-06-AC-01).
2. Avatar en 2 pasos (REC-04): validar file.size <= 2097152 (CV-07) en cliente ANTES de subir; POST /api/v1/images con FormData campo `file` (CV-08); usar response.url como avatarUrl en PUT /api/v1/users/profile (CV-09); eliminar foto = avatarUrl:'' (CV-10).
3. Cambio de contraseña: PUT /api/v1/users/profile/password con {currentPassword, newPassword}; validar newPassword contra CV-05 en cliente antes de enviar; 400 → mostrar `message` del backend (OQ-48535a51: mensaje genérico sin enumeración).
4. Mostrar avatar actual usando avatarUrl (ruta /images/...); si PI-01 no se confirma, documentar en IMPL-STATE que la imagen se guarda pero no se visualiza (fallback EG-02).
5. [VERIFY] npx tsc --noEmit y npx jest --ci --passWithNoTests en frontend/ — expected: PASS.

#### constraints
- Flujo avatar en 2 pasos obligatorio: upload → PUT profile con url devuelta (backend valida avatarUrl contra StoredImage activa, users.service.ts:200-220).
- Validación de tamaño en cliente ANTES del POST (FR-21-AC-01, KPI-02, NFR-06).
- Sin dependencias nuevas.
- UI en español; Mobile-First.

#### edge_cases
- Foto >2 MB → error en español antes de subir (US-01-06-AC-04, CV-07).
- Error de red/API → mensaje claro sin perder datos del formulario (US-01-06-AC-03).
- currentPassword incorrecta → 400 con mensaje genérico en español (OQ-48535a51).
- avatarUrl vacío ('') → mostrar placeholder sin imagen (CV-10).

#### success_criteria
- automated:
  - npx tsc --noEmit en frontend/ — PASS
  - npx jest --ci --passWithNoTests en frontend/ — PASS
- manual:
  - edición de nombre, apellido, descripción o foto aplicada y confirmada (US-01-06-AC-01)
  - requisitos de contraseña, error de tamaño y confirmación de éxito en español (US-01-06-AC-02)
  - foto >2 MB informada y validada antes de subir (US-01-06-AC-04)

#### out_of_scope
- Vista admin usuarios (phase_3).
- Renderizado de HTML de usuario (fuera de alcance FE; RSK-02).

### phase_3: Administración de usuarios (US-02-02-FE)
- goal: vista /admin/usuarios con listado, buscador, filtros, paginación, cambio de rol y activar/desactivar, con gating Admin en cliente
- story_ids: [US-02-02-FE]
- prerequisites: [phase_1 (session context con rol), backend S6 (admin endpoints) desplegado]
- canonical_values_used: [CV-02, CV-03, CV-12, CV-13, CV-16, CV-17]
- evidence_refs: [REC-05, RES-ASM-03, AV-03, AV-04, SEC-04]

#### files_to_create
| file_path | purpose | pattern_ref |
|-----------|---------|-------------|
| frontend/src/app/admin/usuarios/page.tsx | listado con buscador/filtros/paginación, cambio de rol, activar/desactivar | 'use client' + Mobile-First |
| frontend/src/lib/session-context.spec.tsx | test de gating de rol Admin (US-02-02-AC-04) | *.spec.tsx junto al módulo |

#### files_to_modify
| file_path | changes | pattern_ref |
|-----------|---------|-------------|
| frontend/src/lib/session-context.tsx | (ya creado en phase_1) — sin cambios previstos | — |
| frontend/src/app/layout.tsx | (ya modificado en phase_1) — sin cambios adicionales previstos | — |

#### interface_contracts
| symbol | inputs | outputs | error_handling |
|--------|--------|---------|----------------|
| GET /api/v1/admin/users | query CV-13 (search, role, status, page, limit) | 200 CV-12 | 403 → mensaje de acceso denegado en español (US-02-02-AC-04) |
| PUT /api/v1/admin/users/:id/role | {role: CV-02} | 200 usuario actualizado | 400/403 → mostrar `message`; mantener estado del listado |
| PUT /api/v1/admin/users/:id/status | {status: Active\|Inactive} | 200 usuario actualizado | 400/403 → mostrar `message`; mantener estado del listado |
| gating Admin (cliente) | GET /api/v1/auth/session | rol === 'Admin' → render; si no → mensaje de denegación en español | fail-closed: sin sesión o rol insuficiente → denegar (SEC-04) |

#### implementation_steps
1. Crear frontend/src/app/admin/usuarios/page 'use client' con gating: GET /api/v1/auth/session al montar; rol ≠ Admin → mensaje de acceso denegado en español (US-02-02-AC-04, SEC-04).
2. Listado: GET /api/v1/admin/users con query CV-13; tabla con email, firstName, lastName, role, status, createdAt (CV-12); paginación page/limit (AV-04).
3. Buscador y filtros: input search, select role (CV-02), select status (CV-03); disparar re-consulta con query string.
4. Cambio de rol: select por fila → PUT /api/v1/admin/users/:id/role; confirmación en español (US-02-02-AC-02).
5. Activar/desactivar: botón por fila → PUT /api/v1/admin/users/:id/status; confirmación y badge de estado (CV-03) en español.
6. Estado vacío y errores: mensaje en español manteniendo el estado del listado (US-02-02-AC-03).
7. [VERIFY] npx tsc --noEmit y npx jest --ci --passWithNoTests en frontend/ — expected: PASS.

#### constraints
- Gating en cliente vía GET /api/v1/auth/session (RES-ASM-03); el backend aplica fail-closed igualmente (SEC-04).
- Sin dependencias nuevas.
- UI en español; Mobile-First; estados vacíos y confirmaciones en español (FR-25).

#### edge_cases
- Acceso de no-Admin → mensaje de denegación claro (US-02-02-AC-04); backend deniega con 403 igualmente.
- Error de red/API → error claro manteniendo el estado del listado (US-02-02-AC-03).
- Listado vacío → estado vacío en español (US-02-02-AC-02).
- Auto-desactivación/auto-cambio de rol del propio Admin → el backend lo rechaza con 400 (OQ-16f0b30f); FE muestra el `message` del backend.

#### testing_strategy
| test_file | test_cases | type | test_case_id |
|-----------|------------|------|--------------|
| frontend/src/lib/session-context.spec.tsx | gating de rol Admin: rol Admin renderiza vista; rol Reader deniega con mensaje en español | unit | [derived] |

#### success_criteria
- automated:
  - npx tsc --noEmit en frontend/ — PASS
  - npx jest --ci --passWithNoTests en frontend/ — PASS
- manual:
  - Admin ve listado con buscador y filtro por rol/estado (US-02-02-AC-01)
  - cambio de rol, desactivación/reactivación, confirmación y estado vacío en español (US-02-02-AC-02)
  - acceso denegado a no-Admin con mensaje claro (US-02-02-AC-04)

#### out_of_scope
- Creación/eliminación de usuarios (no existe endpoint; solo rol/estado).
- Otras vistas FE (artículos, comentarios) de slices futuros.

## cross_phase

### dependencies
| source_phase | target_phase | dependency | type |
|--------------|--------------|------------|------|
| phase_1 | phase_2 | api-client, session-context y componentes UI reutilizados por /perfil | blocking |
| phase_1 | phase_3 | session-context (rol) y layout con navegación reutilizados por /admin/usuarios | blocking |
| phase_2 | phase_3 | ninguna dependencia directa; ambas consumen la capa transversal de phase_1 | soft |

### sequence_constraints
1. phase_1 ANTES de phase_2 y phase_3: el proxy same-origin (next.config.ts) y el api-client son prerrequisito de todas las vistas (REC-01).
2. Orden de historias impuesto: US-01-04-FE → US-01-06-FE → US-02-02-FE (custom_message; coincide con STORIES-MANIFEST).
3. El ajuste mínimo del backend (servido GET /images/*) solo se ejecuta en phase_2 y solo si se confirma PI-01; justificarlo en IMPL-STATE (REC-06).

### cross_cutting_concerns
| concern | affected_phases | mitigation |
|---------|-----------------|------------|
| Cookies HTTP-only same-origin | phase_1, phase_2, phase_3 | rewrites de next.config.ts (CV-17); fetch con credentials:'include'; nunca localStorage (SEC-02) |
| UI completamente en español (FR-25) | phase_1, phase_2, phase_3 | textos, mensajes de error, estados vacíos y confirmaciones en español; revisión visual de las 4 rutas |
| Mobile-First + accesibilidad básica (NFR-04) | phase_1, phase_2, phase_3 | Tailwind breakpoints móviles primero; labels y roles ARIA básicos en formularios |
| Refresh silencioso de sesión (CV-05 backend) | phase_1, phase_2, phase_3 | api-client reintenta con POST /api/v1/auth/refresh ante 401 (ARCH-RSK-03) |
| Validación de política de contraseñas doble capa (FR-02) | phase_1, phase_2 | password-policy.ts réplica exacta de CV-05/CV-06; guía visible en registro y perfil |

## risks

### prd_risks
| risk_id | description | likelihood | impact | mitigation | phase_mapping |
|---------|-------------|------------|--------|------------|---------------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado | medium | high | fuera de alcance FE de este slice (moderación S6); sin acción | N/A |
| RSK-02 | Contenido malicioso (XSS) vía editor enriquecido | medium | high | fuera de alcance FE (sanitización S4); FE no renderiza HTML de usuario en este slice | N/A |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | high | high | Mi Perfil permite al Admin cambiar la contraseña (FR-16); flujo FE de este slice | phase_2 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | low | medium | fuera de alcance FE (StorageService S3); sin acción | N/A |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | high | medium | fuera de alcance (brief §4.1); Admin reactiva cuentas desde vista admin | phase_3 |

### planning_risks
| risk_id | description | likelihood | impact | mitigation |
|---------|-------------|------------|--------|------------|
| PRISK-01 | Cookies HTTP-only no viajan si el proxy same-origin falla (ARCH-RSK-01) | medium | high | rewrites en next.config.ts antes de las vistas (REC-01); prueba de login en compose (AV-01) |
| PRISK-02 | Imágenes subidas no visibles sin servido GET (ARCH-RSK-02, PI-01) | medium | medium | rewrites /images/* en FE + ajuste mínimo backend si se confirma; fallback: documentar limitación en IMPL-STATE |
| PRISK-03 | Divergencia FE/BE en política de contraseñas | low | medium | réplica exacta de CV-05/CV-06 con tests unitarios FE (REC-03) |
| PRISK-04 | Expiración de access_token (15 min) interrumpe formularios | medium | low | refresh automático único en api-client (ARCH-RSK-03) |
| PRISK-05 | Sin framework e2e decidido (OQ-ec774682): validación FE queda en typecheck + unit + visual_qa manual | high | low | visual_qa manual del DoD FE; jest unit en frontend/ |

## deployment

### env_vars
| var | purpose | phase |
|-----|---------|-------|
| API_INTERNAL_URL | host interno del backend para rewrites de next.config.ts (default http://127.0.0.1:3000; en compose http://backend:3000) | phase_1 |

### deployment_sequence
1. docker-compose up --build (KPI-03): mongodb → seed → backend → frontend; healthchecks compose intactos (REC-07).
2. Verificar login end-to-end: /login → POST /api/v1/auth/login → cookies HTTP-only same-origin → /perfil.
3. Verificar que el build Docker del frontend copia next.config.ts y los nuevos directorios src (REC-07).

## acceptance_criteria

### functional_criteria
| id | criterion | verification | phase |
|----|-----------|--------------|-------|
| FAC-01 | Registro/login con credenciales válidas accede a la plataforma (US-01-04-AC-01, FR-01-AC-01, FR-03-AC-01) | prueba manual en compose: registro → login → /perfil | phase_1 |
| FAC-02 | Estados en español para contraseña inválida, credenciales inválidas y cuenta inactiva (US-01-04-AC-02) | visual_qa: mensajes CV-11 y CV-06 visibles | phase_1 |
| FAC-03 | Error de red/API claro sin perder datos del formulario (US-01-04-AC-03) | prueba manual: detener backend y enviar formulario | phase_1 |
| FAC-04 | Contraseña <8 chars o sin símbolo permitido rechazada en cliente antes de enviar (US-01-04-AC-04, FR-02-AC-01) | test unitario password-policy.spec.ts + prueba manual | phase_1 |
| FAC-05 | Edición de nombre, apellido, descripción o foto aplicada y confirmada (US-01-06-AC-01) | prueba manual en compose: editar y guardar perfil | phase_2 |
| FAC-06 | Requisitos de contraseña, error de tamaño y confirmación de éxito en español (US-01-06-AC-02) | visual_qa de /perfil | phase_2 |
| FAC-07 | Error de red/API sin perder datos (US-01-06-AC-03) | prueba manual: detener backend y guardar perfil | phase_2 |
| FAC-08 | Foto >2 MB informada y validada antes de subir (US-01-06-AC-04, FR-21-AC-01, NFR-06) | prueba manual: seleccionar imagen >2 MB y verificar rechazo previo al POST | phase_2 |
| FAC-09 | Admin ve listado con buscador y filtro por rol/estado (US-02-02-AC-01, FR-05-AC-01) | prueba manual en compose con usuario Admin | phase_3 |
| FAC-10 | Cambio de rol, desactivación/reactivación, confirmación y estado vacío en español (US-02-02-AC-02) | prueba manual: cambiar rol y estado de un usuario | phase_3 |
| FAC-11 | Error claro manteniendo estado del listado (US-02-02-AC-03) | prueba manual: detener backend y operar el listado | phase_3 |
| FAC-12 | Acceso denegado a no-Admin con mensaje claro (US-02-02-AC-04) | prueba manual: iniciar sesión con usuario Reader y navegar a /admin/usuarios | phase_3 |

### nfr_criteria
| id | criterion | target | verification |
|----|-----------|--------|--------------|
| NFR-04 | Usabilidad y accesibilidad de la interfaz | Mobile-First, UI en español, labels/roles ARIA básicos (WCAG 2.1 AA orientativo, OQ-e9c34972) | visual_qa manual del DoD FE |
| NFR-06 | Límite de tamaño de imágenes | 2 MB (2097152 bytes) validado en cliente antes de subir (FR-21-AC-01) | prueba manual + validación file.size en código |

### go_no_go_gate
- preconditions:
  - KPI-02: validación de subida de imágenes en cliente (avatar) implementada
  - KPI-03: arranque compose intacto (docker-compose up --build)
- success_criteria:
  - las 3 historias con sus ACs en verde
  - npx tsc --noEmit en frontend/ en verde
  - npx jest --ci --passWithNoTests en frontend/ en verde
- gherkin:
  - given: el stack compose levantado con backend S1-S6 y frontend del slice
    when: se ejecutan las validaciones de validation-tools.md sobre frontend/
    then: las 3 historias cumplen sus ACs, la UI está en español y las cookies HTTP-only fluyen same-origin

## validation_summary
- validation_status: PASS
- quality_score: 100
- blocking_validation_failures: []
- audit_ref: PLAN-AUDIT-proj-01-slice-07-frontend-auth-admin.md#spec_validation_results

## open_questions

### pending_inputs
| id | phase_ref | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|-----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | phase_2 | missing_data | files_to_modify | backend/src/storage/images.controller.ts | servido GET /images/* | MEDIUM | ¿Se confirma el ajuste mínimo del backend para servir GET estático de /images/* (ARCH-RSK-02, EG-02)? | rewrites /images/* ya en next.config.ts (CV-17); si el backend no sirve estático, el avatar se guarda pero no se visualiza — documentar limitación en IMPL-STATE | backend/src/storage/providers/local-storage.provider.ts:34; backend/src/main.ts |
| PI-02 | all | ambiguity | file_specifications | core_files | design_ref | LOW | ¿Existen mockups/design specs para las 3 vistas? (OQ-ec774682) | implementar desde la prosa de las stories (Mobile-First, español) + convenciones Tailwind; visual_qa manual del DoD FE | stories ACs [visual_states] |

### implementation_gaps
| id | phase_ref | type | item_id | description | source_ref |
|----|-----------|------|---------|-------------|------------|
| IG-01 | phase_2 | untested_path | perfil/page.tsx | el flujo avatar en 2 pasos (upload → PUT profile) no tiene test unitario FE (requiere FormData/multipart); verificación manual en compose | REC-04, KPI-02 |

### assumptions_to_validate
| id | phase_ref | assumption | item_id | impact_if_wrong | validation_method | source_ref |
|----|-----------|------------|---------|-----------------|-------------------|------------|
| ASM-01 | all | consumo same-origin vía rewrites de Next.js, sin CORS en backend (RES-ASM-01, AV-01) | next.config.ts | cookies no viajan; ninguna vista funciona | prueba de login en compose | backend/src/main.ts (sin enableCors) |
| ASM-02 | all | rutas FE en español /login, /registro, /perfil, /admin/usuarios (RES-ASM-02, AV-02) | CV-16 | URLs distintas a las esperadas | revisión de navegación | PRD:FR-25 |
| ASM-03 | phase_3 | gating Admin en cliente vía GET /api/v1/auth/session (RES-ASM-03, AV-03) | admin/usuarios/page.tsx | vista admin visible para no-Admin (backend igualmente deniega con 403) | prueba con usuario Reader | backend/src/auth/auth.controller.ts:120-122 |
| ASM-04 | phase_3 | paginación clásica page/limit en el listado admin (RES-ASM-04, AV-04) | admin/usuarios/page.tsx | UX distinta | visual_qa | backend ListUsersQueryDto |

### summary
- total_phases: 3
- pending_inputs: 2
- implementation_gaps: 1
- assumptions: 4
- status: CONDITIONAL
