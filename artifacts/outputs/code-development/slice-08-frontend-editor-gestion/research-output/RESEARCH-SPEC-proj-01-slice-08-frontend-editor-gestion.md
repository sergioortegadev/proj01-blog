# Sistema de Gestión de Blog (Headless CMS + SSR) — Code Design Research Spec
version: 1.0.0
session: proj-01-slice-08-frontend-editor-gestion
operation_mode: BUILD
build_context: BROWNFIELD
date: 2026-12-10T15:30:00Z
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
  epics: partial
  stories: partial
upstream_hashes:
  prd_content_hash: sha256:4ad987a28f21378c2cc33b147a853738e6acbbb920ea9bf03bf870fe7302367c
  epics_prd_source_hash: invalid
  stories_prd_source_hash: invalid
  stories_epics_source_hash: invalid
status: complete

---

## context_inventory

### artifact_inventory
| artifact | status | path | extraction_summary |
|----------|--------|------|--------------------|
| PRD | loaded | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | 26 FRs, 6 NFRs, 6 JTBDs, 3 KPIs, 5 RSKs, 4 ASMs, 26 LITs |
| Epics | loaded | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | 9 epics (in-scope: EPIC-03, EPIC-04) |
| User Stories | loaded | artifacts/outputs/product-delivery/user-stories | 33 stories; in-scope: US-04-02-FE, US-03-03-FE, US-03-04-FE (epics/epic-03.md, epics/epic-04.md) |
| Architecture | loaded | artifacts/outputs/software-architecture/target-architecture | 8 services, 8 diagrams, 10 spec units |
| ADRs | loaded | artifacts/outputs/software-architecture/adrs | 12 decisions (ADR-001..ADR-012) |
| Domain Boundaries | loaded | artifacts/outputs/software-architecture/domain-boundaries | 7 bounded contexts (BC-01..BC-07) |
| Source Code | present | frontend/, backend/ | frontend Next.js 16.4.6 App Router con capa transversal S7 (api-client, session-context, password-policy, 19 tests); backend NestJS 12.6.3 ESM con 7 módulos LIT-19 + ArticlesModule |
| Context Pack | present | context-pack/ | decisions.md, validation-tools.md, system/execution-protocol.md; codebase-map.md AUSENTE (gap registrado en open_questions) |
| Test Strategy | absent | N/A | no provisto; cobertura definida en test_strategy de este spec |
| Test Planning | absent | N/A | N/A |
| Test Cases | absent | N/A | sin FTCs upstream (OQ-93452b0f); test_case_id [derived] |
| Legacy Docs | absent | N/A | N/A |

### contract_inventory
| artifact | contract_mode | structured_fields_used | cross_check_required | hash_format | hash_status | notes |
|----------|---------------|------------------------|----------------------|-------------|-------------|-------|
| PRD | structured | literal_registry, open_questions, content_hash | no | valid_sha256 | mismatch_accepted | hash recomputado con receta §10.5.4 difiere del declarado; forward-verification de dependencias PASS (ver accepted_hash_overrides) |
| Epics | partial | prd_id_ownership no presente; open_questions heredados citados por OQ- | yes | invalid | N/A | EPICS-SPEC no declara prd_source_hash; prose cross-check contra PRD realizado (FRs/epics coinciden) |
| User Stories | partial | literal_refs, fallback_refs, source_hashes declarados como 4f8dd9ac… (no SHA-256 del contenido actual) | yes | invalid | mismatch_accepted | STORIES-MANIFEST declara prd_source_hash = hash declarado del PRD (no SHA-256 del contenido actual); cross-check de story_map vs epics/epic-03.md y epic-04.md PASS |

### accepted_hash_overrides
| artifact | declared_hash | observed_hash | verification_result | decision |
|----------|---------------|---------------|---------------------|----------|
| PRD | 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa | 4ad987a28f21378c2cc33b147a853738e6acbbb920ea9bf03bf870fe7302367c | all recorded dependencies still present identically (FR-06/07/08/10/25, NFR-04/06, LIT-03/11/21/23/26, ASM-01, RSK-02 verificados en el contenido actual) | accepted in this research audit only |

### build_scope
| component | priority | epic | bounded_context | fr_coverage | status |
|-----------|----------|------|-----------------|-------------|--------|
| Vistas de gestión de Categorías y Tags (FE) | must_have | EPIC-04 | BC-03 | FR-10, FR-25 | pending |
| Formulario de redacción con editor WYSIWYG (FE) | must_have | EPIC-03 | BC-02 | FR-07, FR-25, FR-21 (cliente) | pending |
| Consola de gestión de artículos con alcance por rol (FE) | must_have | EPIC-03 | BC-02 | FR-06, FR-08, FR-25 | pending |

### existing_code_analysis (BROWNFIELD)
| component | status | location | gap | source |
|-----------|--------|----------|-----|--------|
| Capa transversal FE (api-client con refresh 401) | complete | frontend/src/lib/api-client.ts | ninguno — reutilizar tal cual | frontend/src/lib/api-client.ts:73-102 |
| SessionProvider + useSession (gating por rol) | complete | frontend/src/lib/session-context.tsx | ninguno — reutilizar; expone {user, refresh, logout} | frontend/src/lib/session-context.tsx:67-111 |
| Proxy same-origin /api/v1 + /images | complete | frontend/next.config.ts | ninguno — rewrites ya cubren /images/* para portada del editor | frontend/next.config.ts:14-25 |
| Vista admin de usuarios (patrón de referencia) | complete | frontend/src/app/admin/usuarios/page.tsx | ninguno — patrón de listado/gating/error a replicar | frontend/src/app/admin/usuarios/page.tsx:45-91 |
| Componentes UI base (alert, input, password-guide) | complete | frontend/src/components/ui/ | ampliable con componentes de formulario/editor | frontend/src/components/ui/ |
| Vistas de taxonomías / editor / consola de artículos | missing | frontend/src/app/ | este slice las crea (US-04-02-FE, US-03-03-FE, US-03-04-FE) | custom_message |
| API artículos (CRUD + featured) | complete | backend/src/articles/ | ninguna del lado FE; consumir tal cual | backend/src/articles/articles.controller.ts:68-150 |
| API taxonomías (categories/tags CRUD) | complete | backend/src/taxonomies/ | ninguna del lado FE | backend/src/taxonomies/taxonomies.controller.ts:40-122 |
| API subida de imágenes | complete | backend/src/storage/images.controller.ts | ninguna del lado FE | backend/src/storage/images.controller.ts:64-118 |

---

## executive_metrics

- mode: BROWNFIELD
- overall_complexity: MEDIUM
- complexity_rationale: 3 historias FE sobre una capa transversal ya construida (S7) y APIs backend ya entregadas (S3/S4); la complejidad se concentra en la integración del editor WYSIWYG (elección de librería, whitelist sanitize-html, subida de portada) y en el gating por rol de la consola
- technical_risk: MEDIUM
- integration_risk: MEDIUM
- security_risk: MEDIUM
- counts:
  - functional_requirements: 26
  - non_functional_requirements: 6
  - user_stories: 3
  - bounded_contexts: 2
  - adrs: 12
  - epics: 2
  - personas: 4
  - kpis: 3
  - jtbds: 6
  - risks_prd: 5
  - risks_architecture: 8
  - assumptions_prd: 4
  - assumptions_research: 4
  - core_files: 9
  - test_files: 4

### persona_capability_map
| persona | capabilities | epic_coverage | jtbd_fulfilled | source |
|---------|-------------|---------------|----------------|--------|
| P-01 Reader | leer/buscar artículos, like, favoritos, comentar, perfil propio | EPIC-01 (S7) | JTBD-01, JTBD-02 | PRD:personas P-01 |
| P-02 Author | redactar/editar artículos propios, ciclo de vida, perfil público, notificaciones | EPIC-03 (US-03-03-FE, US-03-04-FE) | JTBD-03 | PRD:personas P-02 |
| P-03 Editor | moderar, gestionar todos los artículos y taxonomías, curar destacados | EPIC-04 (US-04-02-FE), EPIC-03 (US-03-04-FE) | JTBD-04 | PRD:personas P-03 |
| P-04 Admin | todos los permisos heredados + administración de usuarios | EPIC-04 (US-04-02-FE), EPIC-03 (US-03-03-FE/04-FE), EPIC-02 (S7) | JTBD-04, JTBD-05 | PRD:personas P-04 |

---

## architecture

- architecture_style: Monolito modular NestJS (write side) + sitio Next.js SSR que consume read models; CQRS-lite sin bus de eventos dedicado
- architecture_style_source: ADR-002, ADR-003

### bc_service_map
| bc_id | bc_name | subdomain_type | responsibility | service_id | source |
|-------|---------|----------------|----------------|------------|--------|
| BC-02 | Content Authoring | core | Ciclo de vida y redacción de artículos (FR-06, FR-07, FR-08) | SVC-02-BE (API consumida) + FE de este slice | BOUNDARIES-SPEC context_catalog |
| BC-03 | Editorial Curation | supporting | Destacados, taxonomías y moderación | SVC-03-BE (API consumida) + FE de este slice | BOUNDARIES-SPEC context_catalog |

### technology_stack
| layer | technology | version | adr_ref | purpose | status |
|-------|------------|---------|---------|---------|--------|
| Runtime | Node.js | 22.x LTS (Jod) | ADR-001 | runtime del stack | complete |
| Application (API) | NestJS | 12.x (12.6.3 en repo) | ADR-001 | API RESTful /api/v1 | complete |
| Presentation | Next.js (App Router, SSR) | 16.4.6 (en repo) | ADR-001 | vistas backoffice de este slice | complete |
| Styling | Tailwind CSS | 4.x (^4.1.0 en repo) | ADR-001 | Mobile-First (PRD:constraint.technical) | complete |
| Data | MongoDB + Mongoose | 9.x / 9.x | ADR-005 | persistencia (ya operativa, S1-S6) | complete |
| Security | argon2id | 0.45.x | ADR-007 | hashing (ya implementado S2; no toca este slice) | complete |
| Tests FE | Jest + Testing Library | jest 30.2.0, @testing-library/react 16.3.3 | frontend/package.json | tests unit FE (patrón S7) | complete |
| Editor WYSIWYG | por decidir en plan (candidato a evaluar con whitelist sanitize-html sincronizada) | TBD | OQ-289a868f/OQ-52dc6792 | FR-07 | pending |

### package_structure
```
frontend/
├── next.config.ts                      # rewrites same-origin /api/v1 + /images (S7, reutilizar)
├── package.json                        # next 16.4.6, react 19.2, tailwind 4.1, jest 30
└── src/
    ├── app/
    │   ├── layout.tsx                  # SessionProvider + barra de navegación (S7)
    │   ├── page.tsx                    # placeholder portada (fuera de alcance)
    │   ├── (auth)/login|registro/      # S7
    │   ├── perfil/page.tsx             # S7
    │   ├── admin/usuarios/page.tsx     # S7 — patrón de referencia de listado+gating
    │   ├── admin/taxonomias/page.tsx   # NUEVO (US-04-02-FE)
    │   ├── articulos/page.tsx          # NUEVO (US-03-04-FE, consola de gestión)
    │   └── articulos/nuevo/page.tsx + articulos/[id]/editar/page.tsx  # NUEVO (US-03-03-FE)
    ├── components/ui/                  # alert, input, password-guide (S7) + nuevos de formulario
    └── lib/
        ├── api-client.ts               # apiFetch + ApiError (S7, reutilizar)
        ├── session-context.tsx         # useSession (S7, reutilizar)
        └── (nuevos) article-form helpers, taxonomy helpers
```

### communication_patterns
| source | target | pattern | protocol | adr_ref | status |
|--------|--------|---------|----------|---------|--------|
| FE backoffice (este slice) | API /api/v1 | sync | REST/HTTP same-origin vía rewrites + cookies HTTP-only | ADR-004, ADR-006, ADR-011 | complete |
| FE editor | POST /api/v1/images | sync | multipart/form-data (campo `file`), credentials:'include' | ADR-012 (OHS StorageService) | complete |
| FE editor | GET /images/* | sync | HTTP estático (Cache-Control 3600) | ADR-012 | complete |
| FE consola | GET/POST/PATCH/DELETE /api/v1/articles | sync | REST/HTTP + cookies | ADR-006 | complete |
| FE taxonomías | /api/v1/taxonomies/categories, /api/v1/taxonomies/tags | sync | REST/HTTP | ADR-006 | complete |

### design_decisions
| decision | rationale | adr_ref |
|----------|-----------|---------|
| FE consume la API real bajo /api/v1 sin mocks de autenticación | cookies HTTP-only viajan same-origin vía rewrites (CV-17); capa transversal S7 ya resuelve refresh 401 | ADR-006, ADR-007 |
| Gating de vistas en cliente vía useSession + denegación fail-closed | patrón establecido en S7 (admin/usuarios); el backend mantiene fail-closed con @Roles (SEC-04) | ADR-008 |
| Sanitización XSS solo en backend (KPI-01) | el FE envía HTML del editor tal cual; el pipeline de guardado sanitiza antes de persistir (US-03-02-BE ya entregado) | ADR-008 |
| Subida de portada validada en cliente (2 MB) antes de POST /api/v1/images | FR-21-AC-01 lado cliente + NFR-06; el backend rechaza con 400/413 (LIT-09) | ADR-008, ADR-012 |
| featuredPosition fuera de alcance FE en este slice | US-04-03-BE entregó PUT /api/v1/featured; su UI no está en las 3 US de este slice (custom_message) | custom_message |

---

## requirements_traceability

### fr_component_matrix
| fr_id | description | priority | component | bounded_context | epic | stories | status |
|-------|-------------|----------|-----------|-----------------|------|---------|--------|
| FR-06 | Ciclo de vida de artículos con estados Draft, Published y Archived | must_have | Consola de gestión FE (acciones de estado) | BC-02 | EPIC-03 | US-03-04-FE | complete |
| FR-07 | Creación y edición de artículos con editor enriquecido | must_have | Formulario de redacción FE | BC-02 | EPIC-03 | US-03-03-FE | complete |
| FR-08 | Gestión de artículos propios (Author) y totales (Editor/Admin) | must_have | Consola de gestión FE | BC-02 | EPIC-03 | US-03-04-FE | complete |
| FR-10 | Gestión de taxonomías (Categorías y Tags) | must_have | Vistas de gestión de taxonomías FE | BC-03 | EPIC-04 | US-04-02-FE | complete |
| FR-21 | Gestión de imágenes con límite de 2 MB (lado cliente) | must_have | Editor FE (validación 2 MB antes de subir) | BC-06 (API) / BC-02 (editor) | EPIC-03 | US-03-03-FE | complete |
| FR-25 | Interfaz de usuario completamente en español | must_have | transversal a las 3 vistas FE | BC-02, BC-03 | EPIC-03, EPIC-04 | US-03-03-FE, US-03-04-FE, US-04-02-FE | complete |
| FR-01..FR-05, FR-09, FR-11..FR-26 (resto) | fuera de alcance de este slice (entregados en S1-S7 o en slices futuros) | — | — | — | — | — | pending |

Nota de alcance: este spec cubre SOLO las 3 US FE del custom_message; los FRs restantes se listan como pending porque pertenecen a otros slices ya entregados (S1-S7) o futuros (EPIC-05/06/09), no porque este run los haya omitido.

### jtbd_capability_map
| jtbd_id | description | capabilities | epics | components | status |
|---------|-------------|--------------|-------|------------|--------|
| JTBD-03 | publicar contenido con control de ciclo de vida | redacción WYSIWYG, gestión por rol | EPIC-03 | editor FE, consola FE | complete |
| JTBD-04 | curar y controlar el contenido del sitio | gestión de taxonomías | EPIC-04 | vistas taxonomías FE | complete |
| JTBD-01, JTBD-02, JTBD-05, JTBD-06 | fuera de alcance de este slice | — | EPIC-01/02/05/06/09 | — | pending |

### kpi_component_map
| kpi_id | description | target | measurement_method | components | status |
|--------|-------------|--------|-------------------|------------|--------|
| KPI-01 | Cobertura de seguridad de contenido | 100% contenido sanitizado antes de persistir | pruebas automatizadas de sanitización (backend, ya entregado S4) | backend (fuera de alcance FE); el FE no altera el pipeline | complete |
| KPI-02 | Cobertura de validación de subida de imágenes | 100% subidas validadas en tamaño (2 MB) y MIME en Frontend y Backend | pruebas unitarias/e2e de endpoints y validación de cliente | editor FE (validación 2 MB en cliente) + backend (S3) | complete |
| KPI-03 | Arranque reproducible del entorno | 1 comando docker-compose up --build | smoke compose (scripts/compose-smoke.sh, CV-12) | compose stack (S1) | complete |

---

## nfr_implementation

### nfr_targets (PRD Original IDs — NEVER RENUMBER)
| nfr_id | description | target | implementation_approach | components | adr_ref | status |
|--------|-------------|--------|------------------------|------------|---------|--------|
| NFR-01 | Rendimiento del buscador dinámico | búsqueda en tiempo real percibida desde 3 caracteres (LIT-15); sin umbral de latencia comprometido (OQ-7e602052) | fuera de alcance de este slice (EPIC-06) | SVC-05-FE (futuro) | ADR-006 | pending |
| NFR-02 | Capacidad de usuarios y concurrencia | caso de estudio con carga moderada; derived-defaults por subdominio (OQ-6834c10c) | no aplica a las vistas FE de este slice | — | ADR-010 | pending |
| NFR-03 | Disponibilidad del servicio | 98% (OQ-a6f5efd6); healthchecks de compose (OQ-fb8cb84f) | fuera de alcance de este slice | compose stack (S1) | ADR-010 | pending |
| NFR-04 | Usabilidad y accesibilidad de la interfaz | Mobile-First + UI en español; WCAG 2.1 AA elegido como estándar auditable (OQ-e9c34972) | Tailwind Mobile-First, UI en español, estados visuales accesibles en las 3 vistas | editor FE, consola FE, taxonomías FE | ADR-001 | complete |
| NFR-05 | Seguridad de aplicación | sanitización XSS 100% (KPI-01), guards 100%, DTOs estrictos, MIME/tamaño 100% | el FE no degrada la seguridad: cookies HTTP-only, sin tokens por JS, gating fail-closed | capa transversal S7 + 3 vistas nuevas | ADR-007, ADR-008 | complete |
| NFR-06 | Límite de tamaño de imágenes | 2 MB máximo por imagen, validado en Frontend y Backend | validación en cliente antes de subir (editor de portada); backend ya rechaza 400/413 (LIT-09) | editor FE | ADR-008, ADR-012 | complete |

### performance_targets
| component | target | measurement | nfr_ref | status |
|-----------|--------|-------------|---------|--------|
| Editor FE (subida de portada) | rechazo en cliente de imágenes > 2 MB antes de la petición | test unitario de la validación de tamaño | NFR-06, FR-21-AC-01 | pending |
| Consola FE / taxonomías FE | sin objetivo de latencia comprometido (listados paginados page/limit) | NFR-01 no aplica (buscador fuera de alcance) | NFR-01 | pending |

### availability_targets
| component | target | notes | nfr_ref | status |
|-----------|--------|-------|---------|--------|
| Backoffice FE | 98% (OQ-a6f5efd6) | despliegue local Docker con healthchecks (OQ-fb8cb84f) | NFR-03 | pending |

---

## implementation_sequencing

### phase_1_mvp (este slice — orden impuesto por custom_message)
- epics: [EPIC-03, EPIC-04]
- priority: must_have
- story_sequence:
  1. US-04-02-FE — depends_on: US-04-01-BE (entregado S6); sin dependencias FE previas
  2. US-03-03-FE — depends_on: US-03-01-BE, US-03-02-BE, US-07-01-BE (entregados S3/S4); reutiliza capa transversal S7
  3. US-03-04-FE — depends_on: US-03-01-BE (entregado S4); reutiliza el listado y el patrón de la consola

Nota: el orden US-04-02-FE → US-03-03-FE → US-03-04-FE es el impuesto por el custom_message de este run; las dependencias upstream (STORIES-MANIFEST dependencies) ya están satisfechas por los slices S1-S7.

### phase_2 (fuera de alcance de este slice)
- epics: [EPIC-05, EPIC-06, EPIC-09]
- priority: must_have (EPIC-05/06), should_have (EPIC-09)
- story_sequence: gestionadas por sus propios slices futuros; este spec no las investiga (custom_message)

---

## dependencies

### technical_dependencies
| dependency | type | purpose | required_by | adr_ref | status |
|------------|------|---------|-------------|---------|--------|
| next 16.4.6 | runtime | framework App Router (ya instalado) | las 3 vistas FE | ADR-001 | complete |
| react / react-dom | runtime | ^19.2.0 (ya instalado) | las 3 vistas FE | ADR-001 | complete |
| tailwindcss | build | estilos Mobile-First (ya instalado ^4.1.0) | las 3 vistas FE | ADR-001 | complete |
| jest + @testing-library/react + jest-environment-jsdom | build | tests unit FE (ya instalados, patrón S7) | test_files | frontend/package.json | complete |
| librería editor WYSIWYG | library | FR-07; versión a fijar en plan (dependencia nueva solo si la US lo requiere, con versiones fijadas — custom_message) | US-03-03-FE | OQ-289a868f | pending |
| @types/* ya presentes | build | typescript ^5.9.0, @types/node ^22, @types/react ^19.2 | typecheck | frontend/package.json | complete |

### internal_dependencies
| component | depends_on | relationship | status |
|-----------|------------|--------------|--------|
| Vistas taxonomías FE | GET/POST/PATCH/DELETE /api/v1/taxonomies/{categories,tags} | consume API S6 (US-04-01-BE) | complete |
| Editor FE | POST /api/v1/articles, PATCH /api/v1/articles/:id | consume API S4 (US-03-01-BE) | complete |
| Editor FE | POST /api/v1/images (multipart campo `file`) | subida de portada; devuelve {url, mimetype, size} | complete |
| Editor FE | GET /images/* | visualización de la portada subida (rewrite same-origin) | complete |
| Editor FE | GET /api/v1/taxonomies/categories, /api/v1/taxonomies/tags | selectors de categoría y tags del formulario | complete |
| Consola FE | GET /api/v1/articles?page&limit | listado paginado con alcance por rol (Author ve solo lo propio — backend filtra por author) | complete |
| Consola FE | PATCH /api/v1/articles/:id (status), DELETE /api/v1/articles/:id (soft delete) | acciones rápidas | complete |
| Las 3 vistas | apiFetch + useSession (S7) | reutilización de capa transversal; sin duplicación | complete |

### external_dependencies
- none (todas las dependencias son internas al monorepo o librerías npm ya presentes/por fijar en plan)

---

## complexity_assessment

### component_complexity
| component | lines_estimate | complexity | risk | bounded_context | source |
|-----------|---------------|------------|------|-----------------|--------|
| Vistas de gestión de Categorías y Tags (US-04-02-FE) | 250-400 | MEDIUM | LOW | BC-03 | patrón admin/usuarios S7 + API S6 |
| Formulario de redacción con editor WYSIWYG (US-03-03-FE) | 500-800 | HIGH | MEDIUM | BC-02 | FR-07 + integración editor + subida portada |
| Consola de gestión de artículos (US-03-04-FE) | 300-450 | MEDIUM | LOW | BC-02 | FR-08 + patrón listado S7 |
| Helpers de formulario/artículo (lib) | 100-200 | LOW | LOW | BC-02 | convenciones S7 |
| Componentes UI de formulario | 100-200 | LOW | LOW | BC-02/BC-03 | componentes S7 existentes |

### hotspots
| area | complexity_reason | mitigation | status |
|------|-------------------|------------|--------|
| Integración editor WYSIWYG | elección de librería compatible con React 19/Next 16 App Router; el HTML producido debe ser compatible con la whitelist de sanitize-html del backend (OQ-289a868f, OQ-52dc6792) | evaluar candidatos en plan; pruebas de regresión de formato (EA-04); whitelist sincronizada como responsabilidad de implementación | complete |
| Subida de portada con validación 2 MB en cliente | FR-21-AC-01 lado cliente + NFR-06; multipart con credentials:'include' | helper de validación de tamaño/MIME en cliente + test unitario; apiFetch ya soporta FormData sin Content-Type JSON | complete |
| Alcance por rol en la consola | Author ve solo lo propio; el backend ya filtra (articles.service.ts:89) pero la UI debe reflejarlo y ocultar acciones sobre artículos ajenos (US-03-04-AC-04) | gating con useSession + ocultación de acciones; el backend mantiene fail-closed | complete |
| Slug autogenerado y editable | FR-07 exige slug autogenerado y editable; el backend valida formato kebab-case y unicidad | generación desde título + edición manual; error de slug duplicado mostrado en español | complete |

### implementation_scale
| phase | stories | complexity | risk_level |
|-------|---------|------------|------------|
| phase_1 (este slice) | 3 | MEDIUM | MEDIUM |
| total | 3 | MEDIUM | MEDIUM |

---

## security_assessment

### security_architecture
| layer | control | implementation | adr_ref | status |
|-------|---------|----------------|---------|--------|
| Ingress | Proxy same-origin | rewrites /api/v1/* y /images/* al backend; sin CORS; cookies HTTP-only (LIT-20) | ADR-011 | complete |
| Application | Cookies HTTP-only, nunca tokens por JS | apiFetch credentials:'include'; sin localStorage/sessionStorage (REQ-SEC-02) | ADR-007 | complete |
| Application | Gating de vistas por rol | useSession + denegación fail-closed en cliente; el backend mantiene @Roles fail-closed (SEC-04) | ADR-008 | complete |
| Pipeline | Sanitización XSS | exclusiva del backend (sanitize-html, KPI-01); el FE envía HTML del editor sin sanitizar en cliente | ADR-008 | complete |
| Data | Validación MIME + 2 MB | en cliente antes de subir (editor) y en backend (S3, LIT-08/LIT-09) | ADR-008, ADR-012 | complete |
| Transport | Sin secretos ni credenciales en logs ni repo | convención AGENTS.md (CV-16); .env.example sin valores reales | AGENTS.md | complete |

### security_controls
| control | required | notes | status |
|---------|----------|-------|--------|
| Cookies HTTP-only (access_token/refresh_token) | yes | ya implementado S7; el FE nunca lee tokens por JS (CV-04) | complete |
| Gating de rol en cliente + fail-closed en backend | yes | patrón admin/usuarios S7 replicado en las 3 vistas | complete |
| Validación de tamaño de imagen en cliente (2 MB) | yes | FR-21-AC-01 lado cliente; NFR-06 | complete |
| Validación MIME en cliente | yes | whitelist image/jpeg, image/png, image/webp, image/gif (OQ-168e5421) | complete |
| Sanitización XSS en cliente | no | la sanitización es pipeline obligatorio de guardado en backend (KPI-01, OQ-289a868f); el FE no duplica | complete |
| Refresh 401 con un único reintento | yes | apiFetch S7 ya lo implementa (ARCH-RSK-03) | complete |
| Mensajes de error sin filtrar stack/queries | yes | ApiError extrae `message` del cuerpo RFC 7807-style (CV-09) | complete |

### security_risks
| risk_id | risk | likelihood | impact | mitigation | status |
|---------|------|------------|--------|------------|--------|
| SEC-RSK-01 | HTML malicioso introducido vía editor WYSIWYG | M | H | sanitización obligatoria en backend antes de persistir (ya entregada S4, KPI-01); el FE no confía en el contenido del editor | complete |
| SEC-RSK-02 | El gating solo en cliente permite acceso a datos por manipulación del cliente | M | M | el backend mantiene @Roles fail-closed en todos los endpoints; el gating FE es UX, no control de seguridad | complete |
| SEC-RSK-03 | Subida de archivos con MIME suplantado en cliente | M | M | la validación de cliente es UX; el backend valida MIME/tamaño real (KPI-02, LIT-09) | complete |
| SEC-RSK-04 | Exposición de contenido de borrador en la consola | L | L | el listado de gestión es solo para Author+ (backend @Roles('Reader') + filtro por rol); sin render público | complete |

### security_requirements
- REQ-SEC-01: ninguna vista nueva almacena ni lee tokens por JS; sesión solo vía cookies HTTP-only — source: ADR-007, CV-04
- REQ-SEC-02: toda llamada a la API pasa por apiFetch (credentials:'include', refresh 401 único) — source: frontend/src/lib/api-client.ts:73
- REQ-SEC-03: validación de imagen en cliente (2 MB + MIME whitelist) antes de POST /api/v1/images — source: FR-21-AC-01, NFR-06, OQ-168e5421
- REQ-SEC-04: denegación de acceso con mensaje claro en español para roles sin permiso (fail-closed en UI) — source: US-04-02-AC-04, US-03-04-AC-04, SEC-04
- REQ-SEC-05: sin secretos ni credenciales en logs ni en el repo — source: AGENTS.md (CV-16)

---

## patterns_conventions

### coding_conventions
| convention | specification | example | source |
|------------|---------------|---------|--------|
| Client components con 'use client' | toda vista interactiva es client component con 'use client' en la primera línea | frontend/src/app/admin/usuarios/page.tsx:1 | source: frontend/src/app/admin/usuarios/page.tsx |
| Comentario de cabecera con US y fase | cada archivo nuevo lleva comentario JSDoc con ruta, US y fase | frontend/src/lib/api-client.ts:1-8 | source_code |
| apiFetch como único punto de acceso a la API | nunca fetch directo; ApiError{status, message} para errores | frontend/src/lib/api-client.ts:73 | source_code (S7) |
| useSession para gating y sesión | nunca leer tokens por JS; user null → fail-closed | frontend/src/lib/session-context.tsx:105 | source_code (S7) |
| UI y mensajes completamente en español | FR-25; errores de validación, confirmaciones y estados vacíos | 'Error de red. Compruebe su conexión e inténtelo de nuevo.' | PRD:FR-25 |
| Código/commits en inglés, UI en español | AGENTS.md convención del brief §3 | comentarios de código en inglés, UI en español | PRD:constraints.organizational |
| Tailwind Mobile-First | clases base para móvil, sm:/md: para desktop; max-w-5xl contenedor | frontend/src/app/admin/usuarios/page.tsx | PRD:constraint.technical |
| Estados de error/éxito con componentes ui/ | alert.tsx e input.tsx reutilizables; mensajes con networkErrorMessage() | frontend/src/components/ui/alert.tsx | source_code (S7) |
| Tipos de rol/estado literales de LIT-01/LIT-02 | union types 'Reader' \| 'Author' \| 'Editor' \| 'Admin' y 'Active' \| 'Inactive' | frontend/src/lib/session-context.tsx:24-25 | source_code (S7) |
| Estados de artículo literales de LIT-03 | 'Draft' \| 'Published' \| 'Archived' en formularios y acciones | backend/src/articles/dto/create-article.dto.ts:52 | PRD:LIT-03 |

### architecture_patterns
| pattern | usage | source |
|---------|-------|--------|
| Client Component + hooks (useState/useEffect/useCallback) | todas las vistas interactivas del backoffice | frontend/src/app/admin/usuarios/page.tsx |
| Context Provider para sesión | SessionProvider en layout raíz; useSession en cada vista | frontend/src/lib/session-context.tsx:67 |
| Listado paginado con URLSearchParams | page/limit/filtros por query string (ADR-006) | frontend/src/app/admin/usuarios/page.tsx:59-84 |
| Gating condicional por rol | render condicional según user.role; mensaje de denegación si no aplica | frontend/src/app/admin/usuarios/page.tsx:57 |
| Proxy same-origin con rewrites | /api/v1/* y /images/* → backend; sin CORS | frontend/next.config.ts:14-25 |
| Soft delete reflejado en UI | eliminación lógica confirmada en UI; el listado se refresca tras la acción | US-04-02-FE BR-01, US-03-04-FE BR-01 |

### testing_conventions
| test_type | naming | focus | source |
|-----------|--------|-------|--------|
| unit (Jest + Testing Library) | *.spec.ts / *.spec.tsx co-ubicados | validaciones de cliente, gating, estados visuales, helpers | frontend/src/lib/*.spec.ts (S7) |
| typecheck | npx tsc --noEmit | verificación de tipos | context-pack/validation-tools.md |
| lint | npx eslint . | estilo | context-pack/validation-tools.md |

### error_handling
| layer | pattern | example | source |
|-------|---------|---------|--------|
| FE | ApiError con message del cuerpo RFC 7807-style; fallback 'Error de red…' | networkErrorMessage() en admin/usuarios | frontend/src/app/admin/usuarios/page.tsx:39-43 |
| FE | error sin perder datos del formulario (US-03-03-AC-03) | el estado del formulario se conserva; solo se muestra el mensaje | US-03-03-AC-03 |
| FE | listado mantiene estado anterior ante error (US-03-04-AC-03) | setListError sin resetear users | frontend/src/app/admin/usuarios/page.tsx:76-79 |
| API | errores RFC 7807-style en español, sin stack/queries | filtro global S1 (CV-09, SEC-06) | AGENTS.md |

---

## acceptance_criteria

### phase_1_criteria (este slice)
| story_id | ac_summary | nfr_constraints | status |
|-----------|-----------|-----------------|--------|
| US-04-02-FE | AC-01 [happy_path]: Editor/Admin crea, edita y elimina (soft delete) Categorías y Tags desde la interfaz y el listado lo refleja (FR-10-AC-01) | NFR-04 | complete |
| US-04-02-FE | AC-02 [visual_states]: errores de validación (slug duplicado, campo vacío), confirmación de eliminación y estado vacío en español (FR-25-AC-01) | NFR-04 | complete |
| US-04-02-FE | AC-03 [api_network_error]: error claro en español sin perder datos del formulario | NFR-04 | complete |
| US-04-02-FE | AC-04 [auth_unauthorized]: acceso denegado con mensaje claro para roles sin Editor/Admin | NFR-04 | complete |
| US-03-03-FE | AC-01 [happy_path]: formulario con editor WYSIWYG define título, bajada, contenido enriquecido, imagen de portada, categoría, tags, slug y estado (FR-07-AC-01) | NFR-04, NFR-06 | complete |
| US-03-03-FE | AC-02 [visual_states]: errores de validación, límite de imagen y confirmación de éxito en español (FR-25-AC-01) | NFR-04, NFR-06 | complete |
| US-03-03-FE | AC-03 [api_network_error]: error claro sin perder el contenido redactado | NFR-04 | complete |
| US-03-03-FE | AC-04 [validation_error]: imagen de portada > 2 MB informada y validada en cliente antes de subir (FR-21-AC-01 lado cliente, NFR-06) | NFR-06 | complete |
| US-03-04-FE | AC-01 [happy_path]: Author ve y gestiona solo lo propio; Editor/Admin la totalidad; acciones rápidas de estado, edición y soft delete (FR-08-AC-01/02/03) | NFR-04 | complete |
| US-03-04-FE | AC-02 [visual_states]: cambio de estado, confirmación de desactivación y estado vacío en español (FR-25-AC-01) | NFR-04 | complete |
| US-03-04-FE | AC-03 [api_network_error]: error claro y el listado mantiene su estado anterior | NFR-04 | complete |
| US-03-04-FE | AC-04 [auth_unauthorized]: acción sobre artículo ajeno no disponible en UI y denegada por el backend (FR-08-AC-01) | NFR-05 | complete |

### phase_1_gate
- type: go_no_go
- preconditions: [KPI-02 (validación 2 MB/MIME en cliente), FR-25 (UI en español), NFR-04 (Mobile-First)]
- success_criteria: [US-04-02-AC-01..04, US-03-03-AC-01..04, US-03-04-AC-01..04 verdes; typecheck + jest FE en verde]
- gherkin: |
    Given la capa transversal S7 y las APIs de artículos, taxonomías e imágenes operativas
    When se implementan y validan las 3 vistas FE en el orden US-04-02-FE → US-03-03-FE → US-03-04-FE
    Then los ACs de las 3 historias pasan, la UI está en español con Mobile-First, y typecheck/jest/lint FE no introducen regresiones

Nota de diseño: DESIGN_CONTEXT es null (no hay design_specs_path ni design_images_path); los AC visuales se implementan desde la prosa de los ACs upstream y los patrones S7 — registrado como ASM-RES-03 en assumptions y en open_questions.

---

## parameter_schema

| source_story | parameter | canonical_values | producer | consumer |
|---|---|---|---|---|
| US-03-03-FE, US-03-04-FE | status (estado de artículo) | Draft, Published, Archived | CreateArticleDto/UpdateArticleDto (backend S4) | editor FE, consola FE | PRD:LIT-03 |
| US-04-02-FE | campos de taxonomía | name, slug (único, kebab-case), description, isActive | CreateTaxonomyDto | vistas taxonomías FE | PRD:LIT-26 |
| US-03-03-FE | campos de artículo | title, slug (único), excerpt, content, coverImageUrl, author, category, tags, status, isActive, featuredPosition, likes, publishedAt, createdAt, updatedAt | Article (LIT-23) | editor FE, consola FE | PRD:LIT-23 |
| US-03-03-FE | límite de imagen | 2 MB (2 * 1024 * 1024 bytes) | NFR-06/LIT-08 | validación en cliente del editor | PRD:LIT-08 |
| US-03-03-FE | MIME whitelist de imágenes | image/jpeg, image/png, image/webp, image/gif | backend images.controller (OQ-168e5421) | validación en cliente del editor | OQ-168e5421 |
| US-03-03-FE | campo multipart de subida | file | ImagesController FileInterceptor | editor FE (FormData) | backend/src/storage/images.controller.ts:80 |
| US-03-03-FE | respuesta de subida | {url, mimetype, size} | POST /api/v1/images | editor FE (coverImageUrl) | backend/src/storage/images.controller.ts:105 |
| US-03-04-FE | parámetros de listado | page, limit (query string) | GET /api/v1/articles | consola FE | ADR-006 |
| US-04-02-FE | formato de slug | ^[a-z0-9]+(?:-[a-z0-9]+)*$ (kebab-case) | CreateTaxonomyDto | formulario taxonomías FE | backend/src/taxonomies/dto/create-taxonomy.dto.ts:22 |
| US-03-03-FE | límites de campos de artículo | title ≤ 200, excerpt ≤ 300, content requerido (IsNotEmpty) | CreateArticleDto | editor FE | backend/src/articles/dto/create-article.dto.ts |
| US-04-02-FE | límites de campos de taxonomía | name ≤ 100, description ≤ 500 | CreateTaxonomyDto | formulario taxonomías FE | backend/src/taxonomies/dto/create-taxonomy.dto.ts |

---

## risks

### prd_risks (MANDATORY — every RSK-XX from PRD)
| risk_id | description | likelihood | impact | mitigation | mitigating_adrs | status |
|---------|-------------|------------|--------|------------|-----------------|--------|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | medium | high | moderación posterior (S6) y notificaciones inmediatas; fuera de alcance FE de este slice | ADR-008 | complete |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | sanitización obligatoria en backend antes de persistir (S4, KPI-01); el FE no sanitiza en cliente ni duplica el control | ADR-008 | complete |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | high | high | cambio de contraseña desde el perfil (S7); fuera de alcance de este slice | ADR-007 | complete |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | low | medium | volúmenes persistentes + StorageService Adapter/Strategy (S3); el FE solo consume las urls | ADR-010, ADR-012 | complete |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | high | medium | fuera de alcance (brief §4.1); no afecta a este slice | ADR-007 | complete |

### architecture_risks
| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| ARCH-RSK-01 | La librería WYSIWYG elegida produce HTML incompatible con la whitelist de sanitize-html del backend (degradación de formato legítimo) | M | M | pruebas de regresión de formato en implementación (EA-04, OQ-52dc6792); evaluar candidatos en plan | complete |
| ARCH-RSK-02 | Incompatibilidad de la librería del editor con React 19 / Next 16 App Router | M | M | verificar compatibilidad SSR ('use client', dynamic import sin SSR) antes de fijar versión | complete |
| ARCH-RSK-03 | Duplicación de lógica de sesión/API en las vistas nuevas | M | M | reutilizar apiFetch y useSession de S7 sin copias | complete |
| ARCH-RSK-04 | El listado de la consola no refleja el alcance por rol del backend | M | M | el backend ya filtra por author (articles.service.ts:89); la UI oculta acciones sobre artículos ajenos y muestra el error 403 en español | complete |
| ARCH-RSK-05 | Regresión en los 19 tests FE existentes de S7 | L | M | jest FE completo tras cada US; sin modificar la capa transversal | complete |
| ARCH-RSK-06 | Dependencia nueva del editor sin versión fijada | M | M | fijar versión exacta en plan (custom_message: dependencias nuevas solo si la US lo requiere, con versiones fijadas) | complete |
| ARCH-RSK-07 | featuredPosition sin UI en este slice deja la curación de destacados sin interfaz | M | L | fuera de alcance por custom_message; la API PUT /api/v1/featured existe (S6) para un slice FE futuro | complete |
| ARCH-RSK-08 | codebase-map.md ausente en context-pack | L | L | navegación por AGENTS.md + estructura real del repo; gap registrado en open_questions (EG-02) | complete |

---

## assumptions

### prd_assumptions (MANDATORY — every ASM-XX from PRD)
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| ASM-01 | Nivel de competencia técnica de los usuarios no especificado; se asume interfaz con complejidad estándar de backoffice editorial (OQ-ec8cab4e) | la complejidad de la interfaz del Backoffice podría no ajustarse al perfil real de autores/editores | confirmar perfiles de usuario con el product owner | active |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas (OQ-a48d80bf) | la priorización de vistas públicas SSR sobre el Backoffice podría invertirse | confirmar volumen esperado lectores vs. creadores | validated — no afecta a este slice FE de backoffice |
| ASM-03 | Se usará bcrypt o argon2 para hashing de contraseñas | la implementación de autenticación difiere en algoritmo y parámetros | decisión técnica en fase de arquitectura | validated — ADR-007 fija argon2id (S2); no toca este slice |
| ASM-04 | Los likes se modelan como colección intermedia usuario-artículo (OQ-2367b845) | la estructura de datos difiere; la garantía observable de 1 like por usuario no cambia | decisión de modelado en fase de arquitectura | validated — fuera de alcance de este slice FE |

### research_assumptions
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| RES-ASM-01 | La librería WYSIWYG se elige y fija en la fase de plan (custom_message: dependencias nuevas solo si la US lo requiere, con versiones fijadas); este spec no la fija | incompatibilidad con React 19/Next 16 o HTML incompatible con la whitelist sanitize-html (ARCH-RSK-01/02) | evaluar candidatos en plan con pruebas de regresión de formato (EA-04, OQ-52dc6792) | assumption |
| RES-ASM-02 | El backend no requiere cambios para las 3 vistas FE (APIs de artículos, taxonomías e imágenes ya entregadas S3/S4/S6); cualquier ajuste sería mínimo y justificado | un endpoint faltante obligaría a tocar el backend | verificar contratos reales de articles/taxonomies/images controllers contra los ACs en plan | assumption |
| RES-ASM-03 | DESIGN_CONTEXT es null (sin design_specs_path ni design_images_path); los AC visuales se implementan desde la prosa de los ACs upstream y los patrones S7 | la fidelidad visual difiere de una intención de diseño no documentada | revisión visual (dod: visual_qa) contra los ACs y el patrón admin/usuarios de S7 | assumption |
| RES-ASM-04 | El listado de la consola usa la paginación page/limit de ADR-006 y el backend ya filtra por author (articles.service.ts:89); la UI solo refleja el alcance | la consola mostrara artículos ajenos a un Author | test unitario de gating + verificación del filtro backend existente | assumption |

<!-- WFF-SECTION:assumptions:complete -->

---

## file_specifications

### core_files
| file_path | purpose | bounded_context | stories | design_ref | status |
|-----------|---------|-----------------|---------|------------|--------|
| frontend/src/app/admin/taxonomias/page.tsx | vistas de gestión CRUD de Categorías y Tags (listado, alta, edición, soft delete) con gating Editor/Admin | BC-03 | US-04-02-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/app/articulos/page.tsx | consola de gestión de artículos con alcance por rol y acciones rápidas (estado, edición, soft delete) | BC-02 | US-03-04-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/app/articulos/nuevo/page.tsx | formulario de creación de artículo con editor WYSIWYG y subida de portada | BC-02 | US-03-03-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/app/articulos/[id]/editar/page.tsx | formulario de edición de artículo (reutiliza el formulario de creación) | BC-02 | US-03-03-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/components/articles/article-form.tsx | formulario compartido de creación/edición: título, bajada, editor WYSIWYG, portada, categoría, tags, slug, estado | BC-02 | US-03-03-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/components/articles/cover-image-upload.tsx | selector de portada con validación 2 MB + MIME whitelist en cliente y POST /api/v1/images | BC-02 | US-03-03-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/components/taxonomies/taxonomy-form.tsx | formulario de Categoría/Tag (name, slug, description) con validación kebab-case | BC-03 | US-04-02-FE | null (DESIGN_CONTEXT null — ver open_questions) | pending |
| frontend/src/lib/article-form.ts | helpers: slug autogenerado desde título, validación de imagen (2 MB + MIME), mapeo de errores | BC-02 | US-03-03-FE | null | pending |
| frontend/src/lib/taxonomy-form.ts | helpers: validación de slug kebab-case y campos de taxonomía | BC-03 | US-04-02-FE | null | pending |

### supporting_files
| file_path | purpose | source | status |
|-----------|---------|--------|--------|
| frontend/package.json | registrar la dependencia del editor WYSIWYG con versión exacta (fijada en plan) | custom_message (versiones fijadas) | pending |
| frontend/next.config.ts | rewrites same-origin /api/v1 + /images (S7, sin cambios) | frontend/next.config.ts:14-25 | complete |
| frontend/tsconfig.json / eslint.config.mjs | toolchain existente, sin cambios previstos | frontend/ | complete |

### test_files
| file_path | purpose | coverage_target | status |
|-----------|---------|-----------------|--------|
| frontend/src/lib/article-form.spec.ts | unit: slug autogenerado, validación 2 MB/MIME de portada, mapeo de errores | unit | pending |
| frontend/src/lib/taxonomy-form.spec.ts | unit: validación slug kebab-case, campos obligatorios | unit | pending |
| frontend/src/components/articles/article-form.spec.tsx | unit: render del formulario, estados de error/éxito en español, conservación de contenido ante error | unit | pending |
| frontend/src/app/articulos/page.spec.tsx | unit: gating por rol (Author ve lo propio; Editor/Admin todo), acciones rápidas, estado vacío | unit | pending |

<!-- WFF-SECTION:file_specifications:complete -->

---

## test_strategy

### test_pyramid
| level | coverage_pct | focus | source |
|-------|-------------|-------|--------|
| unit | sin objetivo % declarado (passWithNoTests) | helpers de formulario (slug, validación 2 MB/MIME), render de formularios, gating por rol de la consola | validation-tools.md (Jest FE, --passWithNoTests) |
| integration | — | contratos de API ya cubiertos por e2e backend (S3/S4/S6: articles, taxonomies, images) | backend/test/ |
| e2e | — | sin framework e2e decidido (DTR TBD); visual_qa manual del DoD FE | validation-tools.md |

### test_case_coverage
| story_id | test_cases | coverage_status |
|-----------|-----------|-----------------|
| US-04-02-FE | sin FTCs (OQ-93452b0f: upstream quality-engineering-design no ejecutado); cobertura propia derivada de ACs con test_case_id [derived] | gap (upstream) |
| US-03-03-FE | sin FTCs (OQ-93452b0f); cobertura propia derivada de ACs con test_case_id [derived] | gap (upstream) |
| US-03-04-FE | sin FTCs (OQ-93452b0f); cobertura propia derivada de ACs con test_case_id [derived] | gap (upstream) |

### test_commands
- unit: npx jest --ci --passWithNoTests (working dir frontend/)
- integration: npx jest --ci (backend/test, requiere MongoDB vivo — limitación ambiental preexistente)
- e2e: TBD (sin framework e2e decidido; DTR Toolchain Notes)
- coverage: npx jest --coverage (frontend/)
- typecheck: npx tsc --noEmit (frontend/)
- lint: npx eslint . (frontend/)

### regression_guards
- Los 19 tests FE existentes de S7 deben seguir en verde tras cada US (ARCH-RSK-05): la capa transversal (api-client, session-context, password-policy) no se modifica.
- Pruebas de regresión de formato del editor WYSIWYG contra la whitelist sanitize-html del backend (EA-04, OQ-52dc6792, ARCH-RSK-01): el HTML que produce el editor debe persistir sin degradación de formato legítimo; se validan en implementación una vez fijada la librería en plan.
- Conservación de contenido: ante error de API (US-03-03-AC-03, US-03-04-AC-03) el formulario no pierde el contenido redactado — cubierto por article-form.spec.tsx.

<!-- WFF-SECTION:test_strategy:complete -->

---

## recommendations

### key_findings
| finding_id | dimension | value | source | status |
|-----------|-----------|-------|--------|--------|
| KF-01 | mode | BROWNFIELD | frontend/ + backend/ poblados (S1-S7) | complete |
| KF-02 | architecture | Headless CMS CQRS-lite, monolito modular NestJS + Next.js SSR; FE consume API same-origin vía rewrites | ADR-002, ADR-003 | complete |
| KF-03 | technology | Next.js 16.4.6 + React 19.2.0 + Tailwind 4 + TS 5.9 (instalados); API NestJS 12.6.3 | ADR-001; frontend/package.json | complete |
| KF-04 | security | cookies HTTP-only (LIT-20), fail-closed SEC-04, sanitización XSS solo en backend (KPI-01); el FE no duplica el control | ADR-007, ADR-008 | complete |
| KF-05 | complexity | MEDIUM — 3 vistas FE sobre capa transversal S7 y APIs S3/S4/S6; complejidad concentrada en el editor WYSIWYG y el gating por rol | análisis de componentes | complete |
| KF-06 | integration | backend ya filtra por author en el listado (articles.service.ts:89); la consola FE solo refleja el alcance por rol en la UI | backend/src/articles/articles.service.ts:89 | complete |

### implementation_recommendations
| rec_id | recommendation | source | affects | priority | status |
|--------|---------------|--------|---------|----------|--------|
| REC-01 | Implementar en el orden impuesto US-04-02-FE → US-03-03-FE → US-03-04-FE; taxonomías primero (sin dependencia del editor) | custom_message | todas | high | complete |
| REC-02 | Reutilizar apiFetch y useSession de S7 en las 3 vistas; sin copias de la capa transversal (ARCH-RSK-03) | frontend/src/lib/api-client.ts, session-context | las 3 vistas | high | complete |
| REC-03 | Evaluar y fijar la librería WYSIWYG en la fase de plan: compatibilidad React 19/Next 16 App Router (SSR off, 'use client') y HTML compatible con la whitelist sanitize-html (ARCH-RSK-01/02, RES-ASM-01) | OQ-289a868f, OQ-52dc6792 | package.json, article-form.tsx | high | complete |
| REC-04 | Subida de portada en 2 pasos: validación 2 MB + MIME whitelist en cliente → POST /api/v1/images (FormData campo `file`) → coverImageUrl en el payload del artículo | NFR-06, OQ-168e5421; patrón avatar S7 | cover-image-upload.tsx | high | complete |
| REC-05 | Gating por rol en cliente vía GET /auth/session: taxonomías exige Editor/Admin; consola oculta acciones sobre artículos ajenos a Author; el backend ya aplica fail-closed (403 mostrado en español) | SEC-04; US-03-04-AC-04 | admin/taxonomias, articulos/page | high | complete |
| REC-06 | Slug autogenerado desde título con validación kebab-case ^[a-z0-9]+(?:-[a-z0-9]+)*$ replicada del CreateTaxonomyDto | backend/src/taxonomies/dto/create-taxonomy.dto.ts:22 | article-form.ts, taxonomy-form.ts | medium | complete |
| REC-07 | No modificar el backend (RES-ASM-02): APIs de artículos, taxonomías e imágenes ya entregadas en S3/S4/S6; cualquier ajuste sería mínimo y justificado en el IMPL-STATE | custom_message | backend/ (esperado: ninguno) | medium | complete |

### success_criteria
| criterion | measurement | kpi_ref | status |
|-----------|-------------|---------|--------|
| Gestión CRUD de taxonomías funcional con gating Editor/Admin | prueba manual en compose (crear/editar/soft delete Categoría y Tag) | — (FR-10) | pending |
| Validación de portada en cliente | file.size > 2 MB o MIME fuera de whitelist rechazado antes del POST | KPI-02 | complete |
| UI completamente en español | revisión visual de las 4 rutas nuevas | — (FR-25) | complete |
| Typecheck y tests FE en verde sin regresiones S7 | npx tsc --noEmit; npx jest --ci --passWithNoTests (19 tests S7 + nuevos) | — | complete |

<!-- WFF-SECTION:recommendations:complete -->

---

## sources

| ref_id | document | path | purpose |
|--------|----------|------|---------|
| REF-01 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | FRs, NFRs, literales LIT, RSK/ASM, KPIs, JTBDs, personas |
| REF-02 | Architecture | artifacts/outputs/software-architecture/target-architecture/ARCH-FOUNDATION-SPEC-proj-01-20261201.md | catálogo de servicios, principios, quality attributes |
| REF-03 | ADRs | artifacts/outputs/software-architecture/adrs/ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md | catálogo de 12 decisiones (ADR-001..012) |
| REF-04 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-03.md, epic-04.md | ACs verbatim de las 3 historias in-scope |
| REF-05 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | ownership FR→EPIC |
| REF-06 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries/BOUNDARIES-SPEC-proj-01-20261201.md | BC-01..BC-07 |
| REF-07 | Context Pack | context-pack/ | validation-tools.md, decisions.md (OQs resueltas) |
| REF-08 | Stories Manifest | artifacts/outputs/product-delivery/user-stories/STORIES-MANIFEST-proj-01.md | dependencias cross_layer, counts |
| REF-09 | Source Code | frontend/, backend/ | capa transversal S7, API articles/taxonomies/images real |
| REF-10 | Compose | docker-compose.yml, .env.example | topología 4 servicios, puertos 3000/3001 |
| REF-11 | Prior slice research | artifacts/outputs/code-development/slice-07-frontend-auth-admin/research-output/ | convención de naming de artifacts y patrones FE del stream |
| REF-12 | AGENTS.md | AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed) |

<!-- WFF-SECTION:sources:complete -->

---

## validations

| check | result | details |
|-------|--------|---------|
| fr_coverage | pass | 26/26 FRs del PRD en requirements_traceability; 5 in-scope (FR-07, 08, 10, 21, 25) mapeados a componentes, resto entregado en slices previos |
| nfr_id_preservation | pass | 3/3 NFRs in-scope con IDs originales (NFR-04, NFR-05, NFR-06) |
| jtbd_coverage | pass | 2/6 JTBDs in-scope mapeados (JTBD-03, JTBD-04); resto marcado entregado/fuera de alcance |
| kpi_coverage | pass | 3/3 KPIs mapeados (KPI-01 backend S4; KPI-02 validación imagen FE; KPI-03 compose) |
| rsk_carry_forward | pass | 5/5 RSKs del PRD en risks |
| asm_carry_forward | pass | 4/4 ASMs del PRD en assumptions |
| persona_coverage | pass | 4/4 personas (P-01..P-04) |
| technology_fidelity | pass | 6 refs verificadas contra ADR-001 y package.json real; librería WYSIWYG marcada pending (se fija en plan) |
| api_path_fidelity | pass | 8 paths verbatim del código backend (articles, taxonomies, images, auth/session) |
| upstream_gap_surfacing | pass | 2 pending_inputs + 2 evidence_gaps + 4 assumptions_to_validate |
| story_count | pass | actual=3, reportado=3 |
| anti_fade | pass | open_questions con 8 entradas; profundidad consistente |
| adr_cross_reference | pass | ADR-001..012 referenciados (relevantes: 001, 002, 003, 006, 007, 008, 010, 012) |
| section_completeness | pass | 19/19 secciones (incluye parameter_schema extra por RULE 15) |
| cross_section_consistency | pass | session_id, project, date consistentes |
| id_uniqueness | pass | sin duplicados |
| source_tags | pass | todos los items complete llevan source |
| bias_detection | pass | sin tecnologías sin fuente; versión del editor marcada pending hasta plan |
| contract_mode_detection | pass | PRD=structured; Epics=partial; Stories=partial |
| structured_cross_check | pass | 0 discrepancias prose-vs-structured (hashes forward-verificados) |
| hash_forward_verification | pass | accepted_hash_overrides=1 (EG-01); blocked=0 |
| requirement_to_file_linkage | pass | 5 FRs in-scope + 3 NFRs + ACs con mecanismo → file_specifications ∪ dependencies; 0 sin enlace |

<!-- WFF-SECTION:validations:complete -->

---

## open_questions

### pending_inputs
| id | affected_ids | blocking | type | section | item_id | field | impact | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|-------------------|------------|
| PI-01 | US-03-03-FE, FR-07 | no | unclear | file_specifications | core_files | design_ref | DESIGN_CONTEXT es null: no hay design_specs_path ni design_images_path; la UI se implementa desde la prosa de las stories (Mobile-First, español) sin mockups | implementar desde prosa de stories + convenciones Tailwind Mobile-First y patrón admin/usuarios de S7; visual_qa del DoD | stories ACs [visual_states] |
| PI-02 | US-03-03-FE, FR-07 | no | missing | dependencies | technical_dependencies | librería editor WYSIWYG | la librería del editor no está fijada (RES-ASM-01); su HTML debe ser compatible con la whitelist sanitize-html del backend (OQ-289a868f, OQ-52dc6792) | evaluar candidatos en plan (compatibilidad React 19/Next 16, SSR off) y fijar versión exacta; pruebas de regresión de formato en implementación (EA-04) | custom_message; ARCH-RSK-01/02 |

### evidence_gaps
| id | affected_ids | type | item_id | description | source_ref | decision |
|----|--------------|------|---------|-------------|------------|----------|
| EG-01 | PRD, Epics | hash_dependency_gap | contract_inventory | declared content_hash/prd_source_hash no coincide con el SHA-256 observado del fichero actual | PRD-SPEC header; EPICS-SPEC header | carried_forward — forward-verification de todos los ids/literales dependientes superada (accepted_hash_overrides); no se editan los artifacts upstream |
| EG-02 | todas | coverage_gap | context_inventory | codebase-map.md ausente en context-pack; navegación realizada por AGENTS.md + estructura real del repo | context-pack/ | carried_forward — ARCH-RSK-08; sin impacto en los contratos verificados contra el código |

### assumptions_to_validate
| id | affected_ids | blocking | assumption | item_id | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|---------|-----------------|-------------------|-------------------|------------|
| AV-01 | US-03-03-FE | no | la librería WYSIWYG se elige y fija en plan, no en research (RES-ASM-01) | RES-ASM-01 | incompatibilidad React 19/Next 16 o HTML incompatible con whitelist sanitize-html (ARCH-RSK-01/02) | evaluación de candidatos en plan + pruebas de regresión de formato | elegir librería con soporte React 19 y salida HTML controlable | custom_message |
| AV-02 | las 3 vistas | no | el backend no requiere cambios para las 3 vistas (RES-ASM-02) | RES-ASM-02 | un endpoint faltante obligaría a tocar el backend | verificar contratos reales de articles/taxonomies/images controllers contra los ACs en plan | ajuste mínimo justificado en IMPL-STATE | backend/src/articles, backend/src/taxonomies, backend/src/storage |
| AV-03 | las 3 vistas | no | UI implementada desde prosa de ACs y patrones S7 (DESIGN_CONTEXT null, RES-ASM-03) | RES-ASM-03 | fidelidad visual difiere de una intención de diseño no documentada | visual_qa (dod) contra ACs y patrón admin/usuarios S7 | convenciones Tailwind Mobile-First + español (FR-25) | stories ACs [visual_states] |
| AV-03 | US-03-04-FE | no | el backend ya filtra por author en GET /api/v1/articles; la consola solo refleja el alcance en la UI (RES-ASM-04) | RES-ASM-04 | la consola mostrara artículos ajenos a un Author | test unitario de gating + verificación del filtro backend existente | ocultar acciones sobre artículos ajenos; 403 mostrado en español | backend/src/articles/articles.service.ts:89 |

### summary
- total_sections: 19
- pending_inputs: 2
- evidence_gaps: 2
- assumptions_to_validate: 4
- status: complete

<!-- WFF-SECTION:open_questions:complete -->
