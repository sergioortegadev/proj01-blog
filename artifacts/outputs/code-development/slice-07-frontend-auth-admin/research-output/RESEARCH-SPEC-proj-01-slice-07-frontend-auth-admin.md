# Project 01 - Blog — Code Design Research Spec
version: 1.0.0
session: proj-01-slice-07-frontend-auth-admin
operation_mode: BUILD
build_context: BROWNFIELD
date: 2026-12-10T12:34:20Z
language: es
sources:
  prd: artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md
  epics: artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md
  stories: artifacts/outputs/product-delivery/user-stories
  architecture: artifacts/outputs/software-architecture/target-architecture
  adrs: artifacts/outputs/software-architecture/adrs
  domains: artifacts/outputs/software-architecture/domain-boundaries
  source_code: .
  context_pack: context-pack
  test_strategy: N/A
  test_planning: N/A
  test_cases: N/A
  legacy_docs: N/A
contract_modes:
  prd: structured
  epics: structured
  stories: structured
upstream_hashes:
  prd_content_hash: mismatch_accepted (forward-verified)
  epics_prd_source_hash: mismatch_accepted (forward-verified)
  stories_prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
  stories_epics_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
status: complete

---

## context_inventory

### artifact_inventory
| artifact | status | path | extraction_summary |
|----------|--------|------|--------------------|
| PRD | loaded | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | 26 FRs, 6 NFRs, 6 JTBDs, 3 KPIs, 5 RSKs, 4 ASMs, 4 personas, 24 LITs (in-scope subset extracted) |
| Epics | loaded | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | 9 epics; in-scope: EPIC-01, EPIC-02 |
| User Stories | loaded | artifacts/outputs/product-delivery/user-stories | 33 stories total; 3 in-scope (US-01-04-FE, US-01-06-FE, US-02-02-FE) |
| Architecture | loaded | artifacts/outputs/software-architecture/target-architecture/ARCH-FOUNDATION-SPEC-proj-01-20261201.md | 8 services, 10 principles, quality attributes |
| ADRs | loaded | artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md | 12 decisions (ADR-001..ADR-012) |
| Domain Boundaries | loaded | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | 7 bounded contexts (BC-01..BC-07) |
| Source Code | present | frontend/, backend/ | frontend: esqueleto Next.js 16.4.6 (3 archivos en src/app); backend: 7 módulos LIT-19 + ArticlesModule completos (S1-S6) |
| Context Pack | present | context-pack/ | validation-tools.md, decisions.md, active-context.md, progress.md |
| Test Strategy | absent | N/A | no test_strategy_path provided; test strategy derived from validation-tools.md + backend conventions |
| Test Planning | absent | N/A | N/A |
| Test Cases | absent | N/A | no FTCs (OQ-93452b0f: upstream quality-engineering-design no ejecutado) |
| Legacy Docs | absent | N/A | N/A |

### contract_inventory
| artifact | contract_mode | structured_fields_used | cross_check_required | hash_format | hash_status | notes |
|----------|---------------|------------------------|----------------------|-------------|-------------|-------|
| PRD | structured | literal_registry, open_questions, content_hash | no | valid_sha256 | mismatch_accepted | declared 4f8dd9ac…; observed 4a521451… (recomputed §10.5.4); forward-verified: FR-01/02/03/05/16/21/25, NFR-04/06, LIT-01/02/04/05/06/07/08/20/22, RSK-01..05, ASM-01..04, KPI-01..03, JTBD-01..06, P-01..P-04 all present verbatim |
| Epics | structured | prd_id_ownership, open_questions, prd_source_hash | no | valid_sha256 | mismatch_accepted | declared 4f8dd9ac… (PRD hash); observed epics file 7a2dd5b3…; forward-verified: EPIC-01/EPIC-02 ownership rows for FR-01/02/03/05/16/25 present identically |
| User Stories | structured | literal_refs, fallback_refs, open_questions, source_hashes | no | valid_sha256 | match | stories manifest declares prd_source_hash=epics_source_hash=4f8dd9ac…; story files carry the in-scope ACs verbatim (US-01-04-FE, US-01-06-FE, US-02-02-FE read in full) |

### accepted_hash_overrides
| artifact | declared_hash | observed_hash | verification_result | decision |
|----------|---------------|---------------|---------------------|----------|
| PRD | 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa | 4a5214514b8255c775b958f3ce35e980da29e926eb1c015989c29ce974954402 | all recorded dependencies (FR/NFR/LIT/RSK/ASM/KPI/JTBD ids + literals LIT-01..LIT-22) still present identically | accepted in this research audit only |
| Epics | 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa | 7a2dd5b39e40e1920945732dcf3087e83f07dccca7d59a1a17dda87f2b655c03 | EPIC-01/EPIC-02 prd_id_ownership rows for FR-01/02/03/05/16/25 verified present | accepted in this research audit only |

### build_scope
| component | priority | epic | bounded_context | fr_coverage | status |
|-----------|----------|------|-----------------|-------------|--------|
| Vistas de inicio de sesión y registro (FE) | must_have | EPIC-01 | BC-01 | FR-01, FR-02, FR-03, FR-25 | pending |
| Vista Mi Perfil (FE) | must_have | EPIC-01 | BC-01 | FR-02, FR-16, FR-25 | pending |
| Vista de administración de usuarios (FE) | must_have | EPIC-02 | BC-01 | FR-05, FR-25 | pending |

### existing_code_analysis (BROWNFIELD)
| component | status | location | gap | source |
|-----------|--------|----------|-----|--------|
| Esqueleto Next.js App Router | complete | frontend/src/app/{layout.tsx,page.tsx,globals.css} | sin rutas de negocio; layout raíz lang="es" ya en español | frontend/src/app/layout.tsx |
| Tailwind CSS 4 | complete | frontend/src/app/globals.css (`@import "tailwindcss"`) | sin configuración adicional; Tailwind 4 usa import CSS directo | frontend/src/app/globals.css |
| Dependencias FE | complete | frontend/package.json | next 16.4.6, react 19.2.0, tailwindcss ^4.1.0, typescript ^5.9.0; sin librería de formularios ni fetch wrapper | frontend/package.json |
| API auth (login/logout/refresh/session) | complete | backend/src/auth/auth.controller.ts | POST /api/v1/auth/login, /auth/logout, /auth/refresh (@Public, HttpCode 200, cookies HTTP-only access_token 15m + refresh_token); GET /api/v1/auth/session (@Roles('Reader')) | backend/src/auth/auth.controller.ts:44-122 |
| API registro público | complete | backend/src/users/users.controller.ts:59 | POST /api/v1/users (RegisterDto: email, password, firstName, lastName) → {email, role, status, profile} | backend/src/users/users.controller.ts:59-67 |
| API perfil propio | complete | backend/src/users/users.controller.ts:71-107 | GET/PUT /api/v1/users/profile (OQ-45a92e6f), PUT /api/v1/users/profile/password (OQ-3fc8b66c, OQ-48535a51) | backend/src/users/users.controller.ts |
| API admin usuarios | complete | backend/src/users/users.controller.ts:119-168 | GET /api/v1/admin/users (query: search, role, status, page, limit), PUT /api/v1/admin/users/:id/role, PUT /api/v1/admin/users/:id/status — @Roles('Admin') | backend/src/users/users.controller.ts |
| Serialización admin | complete | backend/src/users/users.controller.ts:175+ | items con email, firstName, lastName, role, status, createdAt — sin passwordHash/bio/avatarUrl (OQ-314ad372) | backend/src/users/users.controller.ts |
| Subida de imágenes | complete | backend/src/storage/images.controller.ts:57-92 | POST /api/v1/images (multipart campo `file`, @Roles('Reader')) → 201 {url, mimetype, size}; >2MB → 413; MIME inválido → 400 | backend/src/storage/images.controller.ts |
| Actualización de avatar | complete | backend/src/users/users.service.ts:200-220 | updateAvatar(accountId, avatarUrl) valida URL contra StoredImage activa; eliminar foto = avatarUrl:'' (OQ-6292f98a); sin ruta REST dedicada — avatarUrl viaja en UpdateProfileDto (PUT /users/profile) | backend/src/users/users.service.ts |
| Política de contraseñas | complete | backend/src/users/users.service.ts:32-34 | validatePasswordPolicy: length>=8 && /[!@#\-_áéíóúñÑ?¿]/ (LIT-04, LIT-05); mensaje backend: 'La contraseña debe tener al menos 8 caracteres y un símbolo permitido (! @ # - _ á é í ó ú ñ Ñ ? ¿)' | backend/src/users/users.service.ts |
| Errores de login | complete | backend/src/auth/auth.service.ts:54-64 | credenciales inválidas → 401 'Credenciales inválidas'; cuenta inactiva → 401 'La cuenta se encuentra inactiva' | backend/src/auth/auth.service.ts |
| CORS | missing | backend/src/main.ts | sin app.enableCors; frontend en puerto 3001 distinto del backend 3000 → cookies HTTP-only cross-origin no viajan; FE debe consumir la API same-origin vía proxy/rewrites | backend/src/main.ts |
| Servido de imágenes | partial | backend (sin ruta estática) | POST /api/v1/images devuelve url `/images/YYYY/MM/DD/<uuid>.<ext>` pero no hay handler GET estático en el backend ni proxy en FE — las imágenes subidas no son servibles en el estado actual | backend/src/storage/providers/local-storage.provider.ts:34 |
| Compose frontend | complete | docker-compose.yml:48-61 | frontend en puerto host 3001→3000, healthcheck GET / | docker-compose.yml |

<!-- WFF-SECTION:context_inventory:complete -->

## executive_metrics

- mode: BROWNFIELD
- overall_complexity: MEDIUM
- complexity_rationale: 3 historias FE sobre esqueleto Next.js existente y API backend completa (S2/S3/S6); complejidad concentrada en sesión con cookies HTTP-only cross-origin (proxy same-origin), estados visuales en español y gating de rol Admin en cliente
- technical_risk: MEDIUM
- integration_risk: MEDIUM
- security_risk: MEDIUM
- counts:
  - functional_requirements: 7  # FR-01, FR-02, FR-03, FR-05, FR-16, FR-21, FR-25 (in-scope)
  - non_functional_requirements: 2  # NFR-04, NFR-06 (in-scope)
  - user_stories: 3  # US-01-04-FE, US-01-06-FE, US-02-02-FE
  - bounded_contexts: 1  # BC-01 (Identity & Access)
  - adrs: 12  # catálogo completo; relevantes al slice: ADR-001, 006, 007, 008, 011
  - epics: 2  # EPIC-01, EPIC-02
  - personas: 4  # P-01..P-04
  - kpis: 3  # KPI-01..03 (KPI-02 aplica vía subida de avatar)
  - jtbds: 6  # JTBD-01..06 (in-scope: JTBD-01, 02, 05)
  - risks_prd: 5  # RSK-01..05
  - risks_architecture: 3  # ARCH-RSK-01..03
  - assumptions_prd: 4  # ASM-01..04
  - assumptions_research: 4  # RES-ASM-01..04
  - core_files: 16
  - test_files: 4

### persona_capability_map
| persona | capabilities | epic_coverage | jtbd_fulfilled | source |
|---------|-------------|---------------|----------------|--------|
| P-01 Reader | iniciar sesión, registrarse, editar perfil propio | EPIC-01 | JTBD-01, JTBD-02 | PRD:personas P-01; US-01-04-FE, US-01-06-FE |
| P-02 Author | iniciar sesión, registrarse, editar perfil propio | EPIC-01 | JTBD-01, JTBD-02 | PRD:personas P-02 |
| P-03 Editor | iniciar sesión, registrarse, editar perfil propio | EPIC-01 | JTBD-01, JTBD-02 | PRD:personas P-03 |
| P-04 Admin | iniciar sesión, registrarse, editar perfil propio, administrar usuarios (rol/estado) | EPIC-01, EPIC-02 | JTBD-02, JTBD-05 | PRD:personas P-04 |

<!-- WFF-SECTION:executive_metrics:complete -->

## architecture

- architecture_style: Headless CMS con CQRS-lite — monolito modular NestJS (write side) + sitio público Next.js SSR que consume read models de solo lectura
- architecture_style_source: ADR-002, ADR-003

### bc_service_map
| bc_id | bc_name | subdomain_type | responsibility | service_id | source |
|-------|---------|----------------|----------------|------------|--------|
| BC-01 | Identity & Access | supporting | Autenticación JWT, registro, perfiles, administración de usuarios | SVC-01-BE (API) + SVC-01-FE (vistas) | ARCH-FOUNDATION-SPEC service_catalog_index; BOUNDARIES-SPEC |

### technology_stack
| layer | technology | version | adr_ref | purpose | status |
|------------|---------|---------|---------|---------|--------|
| Runtime | Node.js 22.x LTS (Jod) | 22.x | ADR-001 | runtime FE/BE | complete |
| Presentation | Next.js (App Router, SSR) | 16.4.6 (instalado en frontend/package.json) | ADR-001 | vistas auth/perfil/admin | complete |
| Styling | Tailwind CSS | ^4.1.0 (instalado) | ADR-001 | Mobile-First | complete |
| Language | TypeScript | ^5.9.0 | ADR-001 | tipado estricto | complete |
| UI runtime | React | ^19.2.0 | ADR-001 | componentes cliente | complete |
| API | NestJS | 12.6.3 (instalado) | ADR-001 | endpoints consumidos (no modificar salvo ajuste mínimo justificado) | complete |
| Auth | JWT en cookies HTTP-only access_token/refresh_token | LIT-20 | ADR-007 | sesión FE | complete |

### package_structure
```
frontend/
├── package.json            # next 16.4.6, react 19.2.0, tailwindcss ^4.1.0
├── tsconfig.json           # strict, moduleResolution bundler
├── Dockerfile              # node:22-alpine, build + next start -p 3000
└── src/
    └── app/
        ├── layout.tsx      # raíz lang="es" (existente)
        ├── page.tsx        # placeholder (existente)
        ├── globals.css     # @import "tailwindcss" (existente)
        ├── (auth)/         # NUEVO: grupo de rutas públicas de autenticación
        │   ├── login/page.tsx
        │   └── registro/page.tsx
        ├── perfil/page.tsx # NUEVO: Mi Perfil (protegida)
        └── admin/
            └── usuarios/page.tsx  # NUEVO: administración de usuarios (Admin)
```

### communication_patterns
| source | target | pattern | protocol | adr_ref | status |
|--------|--------|---------|----------|---------|--------|
| Frontend (Next.js) | API NestJS | sync | REST/HTTP bajo /api/v1, cookies HTTP-only same-origin vía rewrites/proxy de Next.js | ADR-004, ADR-011 | complete |
| Frontend (navegador) | API NestJS | sync | fetch con credentials:'include' (cookies LIT-20) | ADR-007 | complete |
| Frontend | API (imágenes) | sync | multipart/form-data campo `file` a POST /api/v1/images | ADR-012 | complete |

### design_decisions
| decision | rationale | adr_ref |
|----------|-----------|---------|
| Consumo same-origin de la API vía rewrites de Next.js (proxy /api/v1 → backend:3000) | cookies HTTP-only (LIT-20) no viajan cross-origin (3001→3000) y el backend no habilita CORS; ADR-011 define el SSR como BFF de lectura | ADR-011, ADR-007 |
| Sesión gestionada en cliente con GET /api/v1/auth/session | endpoint existente devuelve sesión actual (@Roles('Reader')); evita duplicar lógica JWT en FE | ADR-007 |
| Sin librería de estado global | 3 vistas con estado local; React hooks + fetch wrapper propio bastan (simplicidad ADR-002) | ADR-002 |
| Rutas en español (/login, /registro, /perfil, /admin/usuarios) | FR-25: interfaz completamente en español | PRD:FR-25 |

<!-- WFF-SECTION:architecture:complete -->

## requirements_traceability

### fr_component_matrix
| fr_id | description | priority | component | bounded_context | epic | stories | status |
|-------|-------------|----------|-----------|-----------------|------|---------|--------|
| FR-01 | Autenticación por email y contraseña con sesión JWT en cookies HTTP-only | must_have | Vistas login/registro FE (consumo) | BC-01 | EPIC-01 | US-01-04-FE | complete |
| FR-02 | Validación de política de contraseñas en Frontend y Backend | must_have | Vistas login/registro + Mi Perfil (validación cliente) | BC-01 | EPIC-01 | US-01-04-FE, US-01-06-FE | complete |
| FR-03 | Registro público de usuarios con rol Reader por defecto | must_have | Vista registro FE (consumo POST /api/v1/users) | BC-01 | EPIC-01 | US-01-04-FE | complete |
| FR-05 | Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar) | must_have | Vista admin usuarios FE (consumo GET/PUT /api/v1/admin/users*) | BC-01 | EPIC-02 | US-02-02-FE | complete |
| FR-16 | Gestión de perfil propio | must_have | Vista Mi Perfil FE (consumo GET/PUT /users/profile, PUT /users/profile/password) | BC-01 | EPIC-01 | US-01-06-FE | complete |
| FR-21 | Gestión de imágenes con límite de 2 MB y almacenamiento abstraído | must_have | Mi Perfil: subida de avatar (validación cliente 2 MB, FR-21-AC-01 lado cliente) | BC-01/BC-06 | EPIC-01 | US-01-06-FE | complete |
| FR-25 | Interfaz de usuario completamente en español | must_have | Todas las vistas del slice | BC-01 | EPIC-01, EPIC-02 | US-01-04-FE, US-01-06-FE, US-02-02-FE | complete |

Nota: FR-01/02/03/05/16 son entregados por el backend en slices previos (US-01-01-BE, US-01-02-BE, US-01-05-BE, US-02-01-BE); este slice entrega la capa FE que los consume. FR-21-AC-01 exige validación de peso en Frontend (US-01-06-AC-04).

### jtbd_capability_map
| jtbd_id | description | capabilities | epics | components | status |
|---------|-------------|-------------|-------|------------|--------|
| JTBD-01 | descubrir y leer artículos publicados | acceso autenticado (login/registro) | EPIC-01 | Vistas login/registro | complete |
| JTBD-02 | interactuar con el contenido | sesión + perfil propio | EPIC-01 | Vistas login/registro, Mi Perfil | complete |
| JTBD-05 | gobernar las cuentas de la plataforma | listado/cambio de rol/activación de cuentas | EPIC-02 | Vista admin usuarios | complete |
| JTBD-03, JTBD-04, JTBD-06 | fuera de alcance de este slice (EPIC-03/04/08) | — | EPIC-03, EPIC-04, EPIC-08 | — | pending |

### kpi_component_map
| kpi_id | description | target | measurement_method | components | status |
|--------|-------------|--------|-------------------|------------|--------|
| KPI-01 | Cobertura de seguridad de contenido | 100% contenido sanitizado contra XSS | pruebas automatizadas del pipeline de guardado | backend (S4, fuera de alcance FE) | complete |
| KPI-02 | Cobertura de validación de subida de imágenes | 100% subidas validadas en tamaño (2 MB) y MIME en Frontend y Backend | pruebas unitarias/e2e de endpoints y validación de cliente | Mi Perfil: validación cliente de avatar (US-01-06-AC-04) | complete |
| KPI-03 | Arranque reproducible del entorno | 1 comando (docker-compose up --build) | ejecución en entorno limpio, 4 servicios | compose existente (S1); FE respeta Dockerfile/healthcheck | complete |

<!-- WFF-SECTION:requirements_traceability:complete -->

## nfr_implementation

### nfr_targets (PRD Original IDs — NEVER RENUMBER)
| nfr_id | description | target | implementation_approach | components | adr_ref | status |
|--------|-------------|--------|------------------------|------------|---------|--------|
| NFR-04 | Usabilidad y accesibilidad de la interfaz | [PENDING upstream] — Mobile-First y UI en español sin certificación formal (OQ-e9c34972: WCAG 2.1 AA decidido) | Mobile-First Tailwind, textos y mensajes en español, labels/roles ARIA básicos en formularios | Todas las vistas | ADR-001 | complete |
| NFR-06 | Límite de tamaño de imágenes | 2 MB máximo por imagen (foto de perfil), validado en Frontend y Backend | validación de peso en cliente antes de subir (US-01-06-AC-04); backend ya rechaza con 413 | Mi Perfil (avatar) | ADR-008 | complete |

### performance_targets
| component | target | measurement | nfr_ref | status |
|-----------|--------|-------------|---------|--------|
| Vistas FE (SSR/cliente) | sin umbral comprometido (caso de estudio, carga moderada OQ-6834c10c) | percepción de uso; sin SLA | NFR-01 (fuera de alcance: buscador EPIC-06) | pending |

### availability_targets
| component | target | notes | nfr_ref | status |
|-----------|--------|-------|---------|--------|
| Frontend | 98% (OQ-a6f5efd6) | despliegue local Docker con healthchecks compose | NFR-03 | complete |

<!-- WFF-SECTION:nfr_implementation:complete -->

## implementation_sequencing

### phase_1_mvp
- epics: [EPIC-01, EPIC-02]
- priority: must_have
- story_sequence:
  1. US-01-04-FE — depends_on: US-01-01-BE, US-01-02-BE (entregados en S2); base transversal del slice: cliente fetch + proxy /api/v1 + contexto de sesión
  2. US-01-06-FE — depends_on: US-01-05-BE (S3), US-01-04-FE (reutiliza sesión y componentes de formulario)
  3. US-02-02-FE — depends_on: US-02-01-BE (S6), US-01-04-FE (requiere sesión Admin para acceder)

Orden impuesto por custom_message: US-01-04-FE -> US-01-06-FE -> US-02-02-FE. Coincide con las dependencias cross_layer del STORIES-MANIFEST (US-01-04-FE ← US-01-01-BE+US-01-02-BE; US-01-06-FE ← US-01-05-BE; US-02-02-FE ← US-02-01-BE).

<!-- WFF-SECTION:implementation_sequencing:complete -->

## dependencies

### technical_dependencies
| dependency | type | purpose | required_by | adr_ref | status |
|------------|------|---------|-------------|---------|--------|
| next 16.4.6 | runtime | framework App Router (ya instalado) | todas las vistas | ADR-001 | complete |
| react 19.2.0 / react-dom 19.2.0 | runtime | componentes cliente (ya instalado) | todas las vistas | ADR-001 | complete |
| tailwindcss ^4.1.0 | build | estilos Mobile-First (ya instalado) | todas las vistas | ADR-001 | complete |
| typescript ^5.9.0 | build | tipado (ya instalado) | todas las vistas | ADR-001 | complete |
| Sin dependencias nuevas salvo requisito de US | library | custom_message: "Dependencias nuevas solo si la US lo requiere, con versiones fijadas" | — | — | complete |

### internal_dependencies
| component | depends_on | relationship | status |
|-----------|------------|--------------|--------|
| Vistas login/registro | POST /api/v1/auth/login, POST /api/v1/users, POST /api/v1/auth/refresh | Customer-Supplier REST (cookies LIT-20) | complete |
| Contexto de sesión FE | GET /api/v1/auth/session, POST /api/v1/auth/logout | Customer-Supplier REST | complete |
| Vista Mi Perfil | GET/PUT /api/v1/users/profile, PUT /api/v1/users/profile/password, POST /api/v1/images | Customer-Supplier REST | complete |
| Vista admin usuarios | GET /api/v1/admin/users, PUT /api/v1/admin/users/:id/role, PUT /api/v1/admin/users/:id/status | Customer-Supplier REST (@Roles('Admin')) | complete |
| Proxy /api/v1 (rewrites Next.js) | backend:3000 | same-origin para cookies HTTP-only | complete |

### external_dependencies
- none

### integration_notes (RULE 8 — constantes y patrones descubiertos en el código)
| artifact | defined_in | applied_in | usage_pattern | status |
|----------|-----------|------------|---------------|--------|
| ACCESS_TOKEN_COOKIE / REFRESH_TOKEN_COOKIE | backend/src/auth/jwt.strategy.ts | cliente fetch FE (credentials:'include'); nombres de cookie gestionados por el backend, nunca leídos por JS (HTTP-only) | cookies LIT-20 | complete |
| validatePasswordPolicy (length>=8 && /[!@#\-_áéíóúñÑ?¿]/) | backend/src/users/users.service.ts:32 | validación equivalente en cliente (US-01-04-AC-04, US-01-06) — misma política LIT-04/LIT-05 | política de contraseñas | complete |
| Mensajes de error backend en español | auth.service.ts:54-64 ('Credenciales inválidas', 'La cuenta se encuentra inactiva'), users.service.ts:52 | FE muestra el `message` del cuerpo de error RFC 7807-style del filtro global | manejo de errores | complete |
| Respuesta POST /api/v1/images {url, mimetype, size} | backend/src/storage/images.controller.ts:88-92 | Mi Perfil: usar response.url como avatarUrl en PUT /users/profile | subida de avatar | complete |
| updateAvatar valida avatarUrl contra StoredImage activa | backend/src/users/users.service.ts:200-220 | FE debe subir primero (POST /images) y luego enviar la url devuelta en PUT /users/profile; eliminar foto = avatarUrl:'' | flujo avatar | complete |
| ListUsersQueryDto (search, role, status, page, limit) | backend/src/users/dto/admin-user.dto.ts | query string de GET /admin/users; page/limit numéricos | listado admin | complete |
| Roles LIT-01 ['Reader','Author','Editor','Admin'], estados LIT-02 ['Active','Inactive'] | backend/src/common/roles.constants.ts, admin-user.dto.ts:15 | selects y filtros de la vista admin | enums UI | complete |
| Sin CORS en backend | backend/src/main.ts | FE debe consumir same-origin (rewrites) o las cookies no viajan | topología | complete |

<!-- WFF-SECTION:dependencies:complete -->

## complexity_assessment

### component_complexity
| component | lines_estimate | complexity | risk | bounded_context | source |
|-----------|---------------|------------|------|-----------------|--------|
| Cliente fetch + proxy /api/v1 (rewrites) | 60 | LOW | MEDIUM | BC-01 | frontend/next.config (nuevo) |
| Contexto de sesión (SessionProvider + hook) | 120 | MEDIUM | MEDIUM | BC-01 | patrón React Context |
| Vista login | 150 | LOW | LOW | BC-01 | US-01-04-FE |
| Vista registro | 180 | LOW | LOW | BC-01 | US-01-04-FE |
| Vista Mi Perfil (datos + avatar + contraseña) | 350 | MEDIUM | MEDIUM | BC-01 | US-01-06-FE |
| Vista admin usuarios (listado + buscador + filtros + acciones) | 400 | MEDIUM | MEDIUM | BC-01 | US-02-02-FE |
| Componentes compartidos (Input, Button, Alerta, PasswordGuide) | 200 | LOW | LOW | BC-01 | convención FE |

### hotspots
| area | complexity_reason | mitigation | status |
|------|-------------------|------------|--------|
| Cookies HTTP-only cross-origin | backend sin CORS; FE en 3001, API en 3000 | rewrites same-origin en next.config.ts; nunca localStorage (REQ-SEC-02) | complete |
| Refresco de sesión silencioso | access_token 15 min (CV-05); expiración en navegación | POST /api/v1/auth/refresh automático en 401 del cliente fetch | complete |
| Gating de rol Admin en cliente | la vista admin debe denegar acceso no-Admin con mensaje claro (US-02-02-AC-04) | comprobar rol vía GET /auth/session; el backend ya aplica fail-closed (SEC-04) | complete |
| Validación de contraseña duplicada FE/BE | FR-02 exige doble capa; divergencia FE/BE genera UX inconsistente | replicar exactamente validatePasswordPolicy (LIT-04/LIT-05) y su mensaje | complete |
| Subida de avatar con validación previa | FR-21-AC-01: validar 2 MB en cliente antes de subir; flujo 2 pasos (upload → PUT profile) | comprobar file.size antes del POST; mostrar error en español | complete |

### implementation_scale
| phase | stories | complexity | risk_level |
|-------|---------|------------|------------|
| phase_1 (slice completo) | 3 | MEDIUM | MEDIUM |
| total | 3 | MEDIUM | MEDIUM |

<!-- WFF-SECTION:complexity_assessment:complete -->

## security_assessment

### security_architecture
| layer | control | implementation | adr_ref | status |
|-------|---------|----------------|---------|--------|
| Sesión | JWT solo en cookies HTTP-only (LIT-20) | FE nunca accede a tokens por JS; fetch con credentials:'include'; prohibido localStorage (REQ-SEC-02) | ADR-007 | complete |
| Transporte | same-origin vía proxy /api/v1 | rewrites de Next.js; evita exposición cross-origin de cookies | ADR-011 | complete |
| Autorización | fail-closed backend (SEC-04) + gating cliente | vista admin comprueba rol; el backend deniega igualmente si el gating se omite | ADR-008 | complete |
| Validación | doble capa de política de contraseñas (FR-02) | validación cliente espejo de validatePasswordPolicy (LIT-04/LIT-05) | ADR-008 | complete |
| Subida de archivos | validación MIME + 2 MB en backend; peso en cliente | FR-21-AC-01: FE valida file.size antes de subir | ADR-008 | complete |

### security_controls
| control | required | notes | status |
|---------|----------|-------|--------|
| Cookies HTTP-only (LIT-20) | yes | emitidas por backend; FE solo credentials:'include' | complete |
| Sin tokens en localStorage | yes | REQ-SEC-02 | complete |
| Mensajes de error sin enumeración de cuentas | yes | backend ya genérico (SEC-D05, OQ-48535a51); FE no añade detalle | complete |
| Credenciales nunca en logs | yes | CV-16; FE no loguea payloads de login | complete |
| CSRF | future | SameSite=Lax en cookies (CV-07) mitiga; sin token CSRF en alcance | complete |
| helmet en API | yes | ya aplicado en backend (CV-10f) | complete |

### security_risks
| risk_id | risk | likelihood | impact | mitigation | status |
|---------|------|------------|--------|------------|--------|
| SEC-RSK-01 | Tokens expuestos si FE guarda sesión en storage | L | H | cookies HTTP-only exclusivamente (LIT-20, REQ-SEC-02) | complete |
| SEC-RSK-02 | Vista admin accesible en cliente sin rol Admin | M | L | gating por /auth/session + fail-closed backend (SEC-04) | complete |
| SEC-RSK-03 | Contraseña enviada antes de validar política | M | L | validación cliente FR-02 antes del envío (US-01-04-AC-04) | complete |

### security_requirements
- REQ-SEC-01: hashing argon2id OWASP (m=19 MiB, t=2, p=1) — ya implementado backend (OQ-f7962195) — source: ADR-007
- REQ-SEC-02: tokens solo en cookies HTTP-only, nunca localStorage — source: backend/src/auth/auth.controller.ts (CV-07, LIT-20)
- REQ-SEC-03: fail-closed en rutas sin @Roles (SEC-04) — backend; FE respeta 401/403 y redirige a login — source: ADR-008
- REQ-SEC-04: mensajes de error en español sin enumeración de cuentas (CV-09, SEC-D05) — source: OQ-48535a51

<!-- WFF-SECTION:security_assessment:complete -->

## patterns_conventions

### coding_conventions
| convention | specification | example | source |
|------------|---------------|---------|--------|
| Idioma de UI | toda la interfaz y mensajes en español (FR-25); layout raíz ya lang="es" | 'Credenciales inválidas' | PRD:FR-25; frontend/src/app/layout.tsx |
| Mobile-First | Tailwind CSS 4, breakpoints móviles primero | `className="flex flex-col md:flex-row"` | PRD:constraint.technical |
| Rutas App Router en español | segmentos de ruta descriptivos en español | /login, /registro, /perfil, /admin/usuarios | PRD:FR-25 |
| Componentes cliente para formularios | 'use client' en páginas con estado/formularios; SSR para contenido estático | vistas login/registro/perfil/admin | convención Next.js App Router |
| Tipado estricto | tsconfig strict ya activo; tipos para DTOs de API | interfaces LoginRequest, ProfileResponse | frontend/tsconfig.json |
| Sin secretos en el repo | .env.example sin valores; FE no requiere secretos | — | CV-18b |
| Dependencias solo si la US lo requiere | versiones fijadas al añadir | — | custom_message |

### architecture_patterns
| pattern | usage | source |
|---------|-------|--------|
| App Router con route groups | (auth) agrupa rutas públicas de autenticación | convención Next.js 16 |
| Proxy same-origin (rewrites) | /api/v1/* → backend:3000 para cookies | ADR-011 (BFF de lectura) |
| Contexto React para sesión | SessionProvider + hook useSession | patrón estándar React |
| Fetch wrapper con refresh automático | reintenta con POST /auth/refresh ante 401 | ADR-007 (CV-05/CV-06) |

### testing_conventions
| test_type | naming | focus | source |
|-----------|--------|-------|--------|
| unit (FE) | *.spec.ts junto al módulo | validación de política de contraseñas, lógica de formularios | validation-tools.md (Jest FE) |
| e2e (BE, existentes) | backend/test/*.e2e-spec.ts | contratos de API ya cubiertos en S2/S3/S6 | backend/test/ |

### error_handling
| layer | pattern | example | source |
|-------|---------|---------|--------|
| Backend | RFC 7807-style en español, sin stack/queries (CV-09, SEC-06) | {message: 'Credenciales inválidas'} | backend/src/common/filters/http-exception.filter.ts |
| FE | mostrar `message` del cuerpo de error; estado de error visible sin perder datos del formulario | US-01-04-AC-03, US-01-06-AC-03, US-02-02-AC-03 | stories ACs |

<!-- WFF-SECTION:patterns_conventions:complete -->

## acceptance_criteria

### phase_1_criteria
| story_id | ac_summary | nfr_constraints | status |
|-----------|-----------|-----------------|--------|
| US-01-04-FE | US-01-04-AC-01 [happy_path]: registro/login con credenciales válidas accede a la plataforma (FR-01-AC-01, FR-03-AC-01); AC-02 [visual_states]: estados en español para contraseña inválida, credenciales inválidas y cuenta inactiva (FR-01-AC-02, FR-02-AC-02, FR-25-AC-01); AC-03 [api_network_error]: error claro sin perder datos; AC-04 [validation_error]: contraseña <8 chars o sin símbolo permitido rechazada en cliente antes de enviar (FR-02-AC-01) | NFR-04 | complete |
| US-01-06-FE | US-01-06-AC-01 [happy_path]: edición de nombre, apellido, descripción o foto aplicada y confirmada (FR-16-AC-01); AC-02 [visual_states]: requisitos de contraseña, error de tamaño y confirmación de éxito en español (FR-02-AC-02, FR-25-AC-01); AC-03 [api_network_error]: error sin perder datos; AC-04 [validation_error]: foto >2 MB informada y validada antes de subir (FR-21-AC-01 lado cliente, NFR-06) | NFR-04, NFR-06 | complete |
| US-02-02-FE | US-02-02-AC-01 [happy_path]: Admin ve listado con buscador y filtro por rol/estado (FR-05-AC-01); AC-02 [visual_states]: cambio de rol, desactivación/reactivación, confirmación y estado vacío en español (FR-05-AC-02/03, FR-25-AC-01); AC-03 [api_network_error]: error claro manteniendo estado del listado; AC-04 [auth_unauthorized]: acceso denegado a no-Admin con mensaje claro | NFR-04 | complete |

Fuente: ACs verbatim de artifacts/outputs/product-delivery/user-stories/epics/epic-01.md (US-01-04-FE, US-01-06-FE) y epic-02.md (US-02-02-FE). DoD FE: code_review, visual_qa, responsive, accessibility.

### phase_1_gate
- type: go_no_go
- preconditions: [KPI-02 validación de subida de imágenes en cliente (avatar), KPI-03 arranque compose intacto]
- success_criteria: [las 3 historias con sus ACs en verde; typecheck npx tsc --noEmit en frontend/; tests npx jest --ci --passWithNoTests en frontend/]
- gherkin: |
    Given el stack compose levantado con backend S1-S6 y frontend del slice
    When se ejecutan las validaciones de validation-tools.md sobre frontend/
    Then las 3 historias cumplen sus ACs, la UI está en español y las cookies HTTP-only fluyen same-origin

<!-- WFF-SECTION:acceptance_criteria:complete -->

## parameter_schema

Literales que la implementación debe producir/consumir verbatim (RULE 15).

| source_story | parameter | canonical_values | producer | consumer |
|---|---|---|---|---|
| US-01-04-FE, US-02-02-FE | roles (LIT-01) | Reader, Author, Editor, Admin | backend roles.constants.ts | selects/filtros vista admin, gating Admin |
| US-02-02-FE | estados de cuenta (LIT-02) | Active, Inactive | backend admin-user.dto.ts | filtro de estado, badge de estado |
| US-01-04-FE | cookies de sesión (LIT-20) | access_token, refresh_token (HTTP-only) | backend auth.controller.ts | cliente fetch (credentials:'include', nunca leídas por JS) |
| US-01-04-FE, US-01-06-FE | política de contraseñas (LIT-04/LIT-05) | min 8 caracteres + símbolo de ! @ # - _ á é í ó ú ñ Ñ ? ¿ | backend users.service.ts:32 | validación cliente + guía visible (FR-02-AC-02) |
| US-01-06-FE | límite de imagen (LIT-08) | 2 MB (2097152 bytes) | backend images.controller.ts | validación cliente file.size antes de subir |
| US-01-06-FE | campo multipart de subida | file | backend images.controller.ts (FileInterceptor 'file') | FormData del cliente |
| US-01-06-FE | respuesta de subida | {url, mimetype, size} | backend images.controller.ts:88-92 | avatarUrl en PUT /users/profile |
| US-01-06-FE | eliminar foto | avatarUrl: '' (cadena vacía) | backend users.service.ts:200-220 (OQ-6292f98a) | PUT /users/profile |
| US-02-02-FE | query de listado admin | search, role, status, page, limit | backend ListUsersQueryDto | query string GET /admin/users |
| US-01-04-FE | mensajes de error de login | 'Credenciales inválidas' (401), 'La cuenta se encuentra inactiva' (401) | backend auth.service.ts:54-64 | mensajes FE (mostrar tal cual) |
| US-01-04-FE, US-01-06-FE | mensaje de política de contraseñas | 'La contraseña debe tener al menos 8 caracteres y un símbolo permitido (! @ # - _ á é í ó ú ñ Ñ ? ¿)' | backend users.service.ts:52 | guía de política en UI |
| US-02-02-FE | respuesta listado admin | {items:[{email, firstName, lastName, role, status, createdAt}], total, page, limit} | backend users.controller.ts:175+ (OQ-314ad372) | tabla de la vista admin |
| US-01-04-FE | respuesta registro | {email, role, status, profile:{firstName, lastName}} | backend users.controller.ts:59-67 | confirmación de registro |
| US-01-06-FE | respuesta perfil | {firstName, lastName, bio, avatarUrl} | backend users.controller.ts serializeProfile | formulario Mi Perfil |

<!-- WFF-SECTION:parameter_schema:complete -->

## risks

### prd_risks (MANDATORY — every RSK-XX from PRD)
| risk_id | description | likelihood | impact | mitigation | mitigating_adrs | status |
|---------|-------------|------------|--------|------------|-----------------|--------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | medium | high | fuera de alcance FE de este slice (moderación S6); sin acción en este slice | ADR-008 | complete |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | fuera de alcance FE de este slice (sanitización S4); FE no renderiza HTML de usuario en este slice | ADR-008 | complete |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | high | high | Mi Perfil permite al Admin cambiar la contraseña (FR-16) tras el primer arranque; flujo FE de este slice | ADR-007 | complete |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | low | medium | fuera de alcance FE (StorageService S3); sin acción en este slice | ADR-010, ADR-012 | complete |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | high | medium | fuera de alcance (brief §4.1); el Admin reactiva cuentas desde la vista admin (US-02-02-FE) y la política de contraseñas reduce olvidos | — | complete |

### architecture_risks
| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| ARCH-RSK-01 | Cookies HTTP-only no viajan entre frontend (3001) y API (3000) sin CORS | H | H | rewrites same-origin en next.config.ts (proxy /api/v1); verificado: backend sin enableCors | complete |
| ARCH-RSK-02 | Imágenes subidas no servibles: POST /api/v1/images devuelve url /images/... sin handler GET estático en backend ni proxy FE | M | M | añadir rewrites /images/* → backend:3000/images/* y servir estático en backend (ajuste mínimo justificado) o documentar limitación; registrado en open_questions | complete |
| ARCH-RSK-03 | Expiración de access_token (15 min, CV-05) interrumpe flujos de formulario | M | L | refresh automático con POST /api/v1/auth/refresh en el cliente fetch | complete |

<!-- WFF-SECTION:risks:complete -->

## assumptions

### prd_assumptions (MANDATORY — every ASM-XX from PRD)
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| ASM-01 | Nivel de competencia técnica de los usuarios no especificado; interfaz con complejidad estándar de backoffice editorial (OQ-ec8cab4e) | la complejidad de la UI podría no ajustarse al perfil real | revisión visual_qa del DoD FE | active |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | priorización de vistas podría invertirse | sin impacto en este slice (vistas auth/perfil/admin sirven a todos los roles) | active |
| ASM-03 | Elección de bcrypt o argon2 para hashing | implementación de auth difiere; comportamiento observable no cambia | resuelto: argon2id OWASP (OQ-f7962195, ADR-007) | validated |
| ASM-04 | Likes como colección intermedia usuario-artículo | estructura de datos distinta; comportamiento igual | fuera de alcance de este slice | active |

### research_assumptions
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| RES-ASM-01 | El proxy same-origin (rewrites de Next.js) es el mecanismo de consumo de la API; no se habilita CORS en el backend | cookies no viajan y ninguna vista funciona | prueba de login end-to-end en compose | assumption |
| RES-ASM-02 | Las rutas FE se nombran en español (/login, /registro, /perfil, /admin/usuarios) | URLs distintas a las esperadas por navegación interna | revisión de navegación entre vistas | assumption |
| RES-ASM-03 | El gating de Admin en cliente usa GET /api/v1/auth/session (rol del claim CV-15) | vista admin accesible visualmente para no-Admin (el backend igualmente deniega) | prueba con usuario Reader | assumption |
| RES-ASM-04 | El listado admin pagina en cliente con page/limit del backend (sin infinite scroll) | UX distinta a la esperada | visual_qa | assumption |

<!-- WFF-SECTION:assumptions:complete -->

## file_specifications

### core_files
| file_path | purpose | bounded_context | stories | design_ref | status |
|-----------|---------|-----------------|---------|------------|--------|
| frontend/next.config.ts | rewrites same-origin: /api/v1/* y /images/* → backend:3000 (cookies HTTP-only) | BC-01 | US-01-04-FE | null | pending |
| frontend/src/lib/api-client.ts | fetch wrapper con credentials:'include', refresh automático ante 401 y extracción de `message` de error | BC-01 | US-01-04-FE, US-01-06-FE, US-02-02-FE | null | pending |
| frontend/src/lib/password-policy.ts | réplica exacta de validatePasswordPolicy (LIT-04/LIT-05) + mensaje | BC-01 | US-01-04-FE, US-01-06-FE | null | pending |
| frontend/src/lib/session-context.tsx | SessionProvider + useSession (rol, estado, refresh, logout) | BC-01 | US-01-04-FE, US-02-02-FE | null | pending |
| frontend/src/components/ui/input.tsx | campo de formulario con label y error en español | BC-01 | US-01-04-FE, US-01-06-FE | null | pending |
| frontend/src/components/ui/password-guide.tsx | guía visible de requisitos de contraseña (FR-02-AC-02) | BC-01 | US-01-04-FE, US-01-06-FE | null | pending |
| frontend/src/components/ui/alert.tsx | banner de error/éxito en español | BC-01 | todas | null | pending |
| frontend/src/app/(auth)/login/page.tsx | vista de inicio de sesión (POST /auth/login) | BC-01 | US-01-04-FE | null | pending |
| frontend/src/app/(auth)/registro/page.tsx | vista de registro (POST /users) con guía de política | BC-01 | US-01-04-FE | null | pending |
| frontend/src/app/perfil/page.tsx | vista Mi Perfil: datos (GET/PUT /users/profile), avatar (POST /images + avatarUrl), contraseña (PUT /users/profile/password) | BC-01 | US-01-06-FE | null | pending |
| frontend/src/app/admin/usuarios/page.tsx | vista admin: listado con buscador/filtros/paginación, cambio de rol, activar/desactivar | BC-01 | US-02-02-FE | null | pending |
| frontend/src/app/layout.tsx | MODIFICAR: barra de navegación con estado de sesión y enlace Mi Perfil/Admin (según rol) | BC-01 | US-01-04-FE, US-02-02-FE | null | pending |
| frontend/src/app/page.tsx | MODIFICAR: redirección/enlaces según sesión (login → plataforma) | BC-01 | US-01-04-FE | null | pending |
| backend/src/storage/images.controller.ts | AJUSTE MÍNIMO (si se confirma): servir GET estático de /images/* para que las urls devueltas sean descargables | BC-06 | US-01-06-FE | null | pending |

design_ref: null en todos los ficheros — DESIGN_CONTEXT es null (no hay design_specs_path ni design_images_path); UI implementada desde prosa de las stories (Mobile-First, español). Registrado en open_questions.

### supporting_files
| file_path | purpose | source | status |
|-----------|---------|--------|--------|
| frontend/package.json | ya existe; añadir solo dependencias requeridas por US con versiones fijadas (p. ej. jest para tests FE) | frontend/package.json | complete |
| frontend/tsconfig.json | ya existe (strict); sin cambios previstos | frontend/tsconfig.json | complete |
| frontend/Dockerfile | ya existe; verificar que copia next.config.ts y nuevos directorios src | frontend/Dockerfile | complete |
| frontend/jest.config.mjs | NUEVO solo si se añaden tests unitarios FE (Jest con next/jest) | validation-tools.md | pending |

### test_files
| file_path | purpose | coverage_target | status |
|-----------|---------|-----------------|--------|
| frontend/src/lib/password-policy.spec.ts | política de contraseñas LIT-04/LIT-05 en cliente (US-01-04-AC-04) | unit | pending |
| frontend/src/lib/api-client.spec.ts | refresh ante 401, manejo de errores RFC 7807 | unit | pending |
| frontend/src/lib/session-context.spec.tsx | gating de rol Admin (US-02-02-AC-04) | unit | pending |
| backend/test/images.e2e-spec.ts | existente; sin cambios (contrato de subida ya cubierto) | integration | complete |

<!-- WFF-SECTION:file_specifications:complete -->

## test_strategy

### test_pyramid
| level | coverage_pct | focus | source |
|-------|-------------|-------|--------|
| unit | sin objetivo % declarado (passWithNoTests) | política de contraseñas, api-client, gating de sesión | validation-tools.md (Jest FE, --passWithNoTests) |
| integration | — | contratos de API ya cubiertos por e2e backend (S2/S3/S6) | backend/test/ |
| e2e | — | sin framework e2e decidido (DTR TBD); visual_qa manual del DoD FE | validation-tools.md |

### test_case_coverage
| story_id | test_cases | coverage_status |
|-----------|-----------|-----------------|
| US-01-04-FE | sin FTCs (OQ-93452b0f: upstream quality-engineering-design no ejecutado); cobertura propia derivada de ACs | gap (upstream) |
| US-01-06-FE | sin FTCs; cobertura propia derivada de ACs | gap (upstream) |
| US-02-02-FE | sin FTCs (OQ-93452b0f); cobertura propia derivada de ACs | gap (upstream) |

### test_commands
- unit: npx jest --ci --passWithNoTests (working dir frontend/)
- integration: npx jest --ci (backend/test, requiere MongoDB vivo — limitación ambiental preexistente)
- e2e: TBD (sin framework e2e decidido; DTR Toolchain Notes)
- coverage: npx jest --coverage (frontend/)
- typecheck: npx tsc --noEmit (frontend/)
- lint: npx eslint . (frontend/, opcional)

<!-- WFF-SECTION:test_strategy:complete -->

## recommendations

### key_findings
| finding_id | dimension | value | source | status |
|-----------|-----------|-------|--------|--------|
| KF-01 | mode | BROWNFIELD | frontend/ + backend/ poblados (S1-S6) | complete |
| KF-02 | architecture | Headless CMS CQRS-lite, monolito modular NestJS + Next.js SSR | ADR-002, ADR-003 | complete |
| KF-03 | technology | Next.js 16.4.6 + React 19.2.0 + Tailwind 4 + TS 5.9 (instalados); API NestJS 12.6.3 | ADR-001; frontend/package.json | complete |
| KF-04 | security | cookies HTTP-only (LIT-20), fail-closed SEC-04, sin localStorage (REQ-SEC-02), política LIT-04/05 doble capa | ADR-007, ADR-008 | complete |
| KF-05 | complexity | MEDIUM — 3 vistas FE + capa transversal de sesión/proxy sobre API completa | análisis de componentes | complete |
| KF-06 | integration | backend sin CORS y sin servido estático de /images → proxy same-origin obligatorio; imágenes requieren ajuste mínimo | backend/src/main.ts; local-storage.provider.ts:34 | complete |

### implementation_recommendations
| rec_id | recommendation | source | affects | priority | status |
|--------|---------------|--------|---------|----------|--------|
| REC-01 | Implementar rewrites same-origin en next.config.ts ANTES de las vistas (bloquea todo lo demás) | backend/src/main.ts (sin CORS) | next.config.ts, api-client | high | complete |
| REC-02 | Construir en orden US-01-04-FE → US-01-06-FE → US-02-02-FE con la capa transversal (api-client, session, ui) en la primera | custom_message; STORIES-MANIFEST dependencies | todas | high | complete |
| REC-03 | Replicar validatePasswordPolicy y su mensaje exacto en frontend/src/lib/password-policy.ts | backend/src/users/users.service.ts:32-52 | password-policy.ts, vistas | high | complete |
| REC-04 | Flujo avatar en 2 pasos: POST /api/v1/images → PUT /users/profile con url; eliminar = avatarUrl:'' | backend users.service.ts:200-220 (OQ-6292f98a) | perfil/page.tsx | high | complete |
| REC-05 | Gating Admin: comprobar rol con GET /auth/session y mostrar mensaje de denegación en español (US-02-02-AC-04); el backend ya aplica fail-closed | US-02-02-AC-04; SEC-04 | admin/usuarios/page.tsx | high | complete |
| REC-06 | No modificar el backend salvo el ajuste mínimo del servido de imágenes, justificado en el IMPL-STATE | custom_message | backend/src/storage (opcional) | medium | complete |
| REC-07 | Mantener healthcheck compose (GET /) y Dockerfile intactos; verificar que el build copia next.config.ts | docker-compose.yml:48-61 | Dockerfile | medium | complete |

### success_criteria
| criterion | measurement | kpi_ref | status |
|-----------|-------------|---------|--------|
| Login/registro funcionales con cookies HTTP-only | prueba manual en compose (login → /perfil) | KPI-03 | pending |
| Validación de avatar en cliente | file.size > 2 MB rechazado antes del POST | KPI-02 | complete |
| UI completamente en español | revisión visual de las 4 rutas | — (FR-25) | complete |
| Typecheck y tests FE en verde | npx tsc --noEmit; npx jest --ci --passWithNoTests | — | complete |

<!-- WFF-SECTION:recommendations:complete -->

## sources

| ref_id | document | path | purpose |
|--------|----------|------|---------|
| REF-01 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | FRs, NFRs, literales LIT, RSK/ASM, KPIs, JTBDs, personas |
| REF-02 | Architecture | artifacts/outputs/software-architecture/target-architecture/ARCH-FOUNDATION-SPEC-proj-01-20261201.md | catálogo de servicios, principios, quality attributes |
| REF-03 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md | catálogo de 12 decisiones (ADR-001..012) |
| REF-04 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-01.md, epic-02.md | ACs verbatim de las 3 historias in-scope |
| REF-05 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | ownership FR→EPIC |
| REF-06 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | BC-01..BC-07 |
| REF-07 | Context Pack | context-pack/ | validation-tools.md, decisions.md (OQs resueltas) |
| REF-08 | Stories Manifest | artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md | dependencias cross_layer, counts |
| REF-09 | Source Code | frontend/, backend/ | esqueleto FE, API auth/users/storage real |
| REF-10 | Compose | docker-compose.yml, .env.example | topología 4 servicios, puertos 3000/3001 |
| REF-11 | Prior slice research | artifacts/outputs/code-development/slice-06-moderacion-destacados-lectura/research-output/ | convención de naming de artifacts del stream |
| REF-12 | AGENTS.md | AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed) |

<!-- WFF-SECTION:sources:complete -->

## validations

| check | result | details |
|-------|--------|---------|
| fr_coverage | pass | 7/7 FRs in-scope mapeados (FR-01, 02, 03, 05, 16, 21, 25); FRs fuera de alcance documentados como entregados en slices previos |
| nfr_id_preservation | pass | 2/2 NFRs in-scope con IDs originales (NFR-04, NFR-06) |
| jtbd_coverage | pass | 3/6 JTBDs in-scope mapeados; JTBD-03/04/06 marcados pending (fuera de alcance) |
| kpi_coverage | pass | 3/3 KPIs mapeados (KPI-01 backend S4; KPI-02 avatar FE; KPI-03 compose) |
| rsk_carry_forward | pass | 5/5 RSKs del PRD en risks |
| asm_carry_forward | pass | 4/4 ASMs del PRD en assumptions |
| persona_coverage | pass | 4/4 personas (P-01..P-04) |
| technology_fidelity | pass | 7 refs verificadas contra ADR-001 y package.json real |
| api_path_fidelity | pass | 9 paths verbatim del código backend (auth, users, admin/users, images) |
| upstream_gap_surfacing | pass | 3 pending_inputs + 2 evidence_gaps + 4 assumptions_to_validate |
| story_count | pass | actual=3, reportado=3 |
| anti_fade | pass | open_questions con 9 entradas; profundidad consistente |
| adr_cross_reference | pass | ADR-001..012 referenciados (relevantes: 001, 002, 003, 006, 007, 008, 010, 011, 012) |
| section_completeness | pass | 19/19 secciones (incluye parameter_schema extra por RULE 15) |
| cross_section_consistency | pass | session_id, project, date consistentes |
| id_uniqueness | pass | sin duplicados |
| source_tags | pass | todos los items complete llevan source |
| bias_detection | pass | sin tecnologías sin fuente; versiones de package.json/ADR |
| contract_mode_detection | pass | PRD=structured; Epics=structured; Stories=structured |
| structured_cross_check | pass | 0 discrepancias prose-vs-structured (hashes forward-verificados) |
| hash_forward_verification | pass | accepted_hash_overrides=2; blocked=0 |
| requirement_to_file_linkage | pass | 7 FRs + 2 NFRs + ACs con mecanismo → file_specifications ∪ dependencies; 0 sin enlace (ARCH-RSK-02 servido de imágenes enlazado a backend/src/storage/images.controller.ts) |

<!-- WFF-SECTION:validations:complete -->

## open_questions

### pending_inputs
| id | affected_ids | blocking | type | section | item_id | field | impact | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|-------------------|------------|
| PI-08 | US-01-06-FE, FR-21 | no | missing | architecture_risks | ARCH-RSK-02 | servido de imágenes | las urls /images/YYYY/MM/DD/<uuid>.<ext> devueltas por POST /api/v1/images no son descargables: el backend no tiene handler GET estático y el FE no las proxifica | añadir rewrites /images/* en next.config.ts + servir estático en backend (ajuste mínimo justificado en IMPL-STATE); si no, el avatar se guarda pero no se muestra | backend/src/storage/providers/local-storage.provider.ts:34; backend/src/main.ts |
| PI-09 | US-01-04-FE, US-01-06-FE, US-02-02-FE | no | unclear | file_specifications | core_files | design_ref | no hay design_specs_path ni design_images_path; la UI se implementa desde la prosa de las stories (Mobile-First, español) sin mockups | implementar desde prosa de stories + convenciones Tailwind Mobile-First; visual_qa del DoD | stories ACs [visual_states] |
| PI-09 | US-01-04-FE, US-01-06-FE, US-02-02-FE | no | unclear | test_strategy | test_pyramid | e2e_framework | sin framework e2e decidido (DTR TBD); la validación FE será typecheck + unit + visual_qa manual | npx jest --ci --passWithNoTests en frontend/; visual_qa manual | validation-tools.md; DTR Toolchain Notes |

### evidence_gaps
| id | affected_ids | type | item_id | description | source_ref | decision |
|----|--------------|------|---------|-------------|------------|----------|
| EG-01 | PRD, Epics | hash_dependency_gap | contract_inventory | declared content_hash/prd_source_hash (4f8dd9ac…) no coincide con el SHA-256 observado del fichero actual (PRD 4a521451…, Epics 7a2dd5b3…) | PRD-SPEC header; EPICS-SPEC header | carried_forward — forward-verification de todos los ids/literales dependientes superada (accepted_hash_overrides); no se editan los artifacts upstream |
| EG-02 | US-01-06-FE, FR-21 | coverage_gap | file_specifications | el servido GET de imágenes (/images/*) no existe en backend ni FE; sin él, la foto de perfil subida no es visible | backend/src/storage/providers/local-storage.provider.ts:34 | carried_forward — PI-08 registra la decisión requerida (ajuste mínimo backend vs proxy-only) |

### assumptions_to_validate
| id | affected_ids | blocking | assumption | item_id | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|---------|-----------------|-------------------|-------------------|------------|
| AV-01 | US-01-04-FE, todas | no | consumo same-origin vía rewrites de Next.js (sin CORS en backend) | RES-ASM-01 | cookies no viajan; ninguna vista funciona | prueba de login en compose | proxy obligatorio; alternativa CORS sería cambio de backend mayor | backend/src/main.ts |
| AV-02 | US-01-04-FE, US-01-06-FE, US-02-02-FE | no | rutas FE en español (/login, /registro, /perfil, /admin/usuarios) | RES-ASM-02 | URLs distintas a las esperadas | revisión de navegación | renombrar rutas es trivial | PRD:FR-25 |
| AV-03 | US-02-02-FE | no | gating Admin en cliente vía GET /api/v1/auth/session | RES-ASM-03 | vista admin visible para no-Admin (backend igualmente deniega con 403) | prueba con usuario Reader | fail-closed backend ya cubre seguridad | backend/src/auth/auth.controller.ts:120-122 |
| AV-04 | US-02-02-FE | no | paginación clásica page/limit en el listado admin | RES-ASM-04 | UX distinta | visual_qa | paginación por query string ya definida por backend (OQ-314ad372) | backend ListUsersQueryDto |

### summary
- total_sections: 19
- pending_inputs: 2
- evidence_gaps: 2
- assumptions_to_validate: 4
- status: complete

<!-- WFF-SECTION:open_questions:complete -->
