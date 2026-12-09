# Project 01 - Blog — Code Design Research Spec
version: 1.0.0
session: RESEARCH-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204
operation_mode: BUILD
build_context: BROWNFIELD
date: 2026-12-04T13:40:00Z
language: es
sources:
  prd: artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md
  epics: artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md
  stories: artifacts/outputs/product-delivery/user-stories
  architecture: artifacts/outputs/software-architecture/target-architecture
  adrs: artifacts/outputs/software-architecture/adrs
  domains: artifacts/outputs/software-architecture/domain-boundaries
  source_code: ./
  context_pack: ./context-pack
  test_strategy: N/A
  test_planning: N/A
  test_cases: N/A
  legacy_docs: N/A
contract_modes:
  prd: partial
  epics: partial
  stories: structured
upstream_hashes:
  prd_content_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
  epics_prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
  stories_prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
  stories_epics_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
status: complete
loading_strategy: two-tier
scope: slice-03-storage-taxonomias-perfil (US-07-01-BE, US-04-01-BE, US-01-05-BE — EPIC-07, EPIC-04, EPIC-01)

---

## context_inventory

### artifact_inventory
| artifact | status | path | extraction_summary |
|----------|--------|------|--------------------|
| PRD | loaded | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | 25 FRs, 6 NFRs, 6 JTBDs, 3 KPIs, 4 ASMs, 5 RSKs, 4 personas, 30+ literales LIT |
| Epics | loaded | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | 9 epics; en alcance: EPIC-07, EPIC-04, EPIC-01 |
| User Stories | loaded | artifacts/outputs/product-delivery/user-stories | 15 stories en epics 01/04/07; 3 en alcance (US-07-01-BE, US-04-01-BE, US-01-05-BE) |
| Architecture | loaded | artifacts/outputs/software-architecture/target-architecture | 8 servicios (SVC-01..SVC-07), 10 spec units (UNIT-01..UNIT-10) |
| ADRs | loaded | artifacts/outputs/software-architecture/adrs | 12 decisiones (ADR-001..ADR-012) |
| Domain Boundaries | loaded | artifacts/outputs/software-architecture/domain-boundaries | 7 bounded contexts (BC-01..BC-07) (OQ-8cfae686) |
| Source Code | present | ./ | backend/ NestJS 12.6.3 ESM con 7 módulos esqueleto + capa transversal de seguridad (slices 1-2) |
| Context Pack | present | ./context-pack | decisions.md, validation-tools.md, system/execution-protocol.md |
| Test Strategy | absent | N/A | este slice define su propia cobertura en test_strategy (OQ-93452b0f) |
| Test Planning | absent | N/A | N/A |
| Test Cases | absent | N/A | sin FTCs upstream (OQ-93452b0f) |
| Legacy Docs | absent | N/A | N/A |

### contract_inventory
| artifact | contract_mode | structured_fields_used | cross_check_required | hash_format | hash_status | notes |
|----------|---------------|------------------------|----------------------|-------------|-------------|-------|
| PRD | partial | literal_registry, open_questions, content_hash | yes | valid_sha256 | mismatch_accepted | hash declarado ≠ hash del archivo actual; forward-verification de dependencias PASS (ver accepted_hash_overrides) |
| Epics | partial | prd_id_ownership, open_questions, prd_source_hash | yes | valid_sha256 | mismatch_accepted | mismo hash declarado que PRD; forward-verification PASS |
| User Stories | structured | literal_refs, fallback_refs, source_hashes | no | valid_sha256 | match | manifest con hashes SHA-256 válidos; historias in-scope parseadas completas |

### accepted_hash_overrides
| artifact | declared_hash | observed_hash | verification_result | decision |
|----------|---------------|---------------|---------------------|----------|
| PRD | 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa | 4a5214514b8255c775b958f3ce35e980da29e926eb1c015989c29ce974954402 | LIT-08, LIT-09, LIT-10, LIT-22, LIT-26, FR-02, FR-10, FR-16, FR-21, FR-23, NFR-05, NFR-06, KPI-02, RSK-04, ASM-03 presentes idénticos | accepted in this research audit only |

### build_scope
| component | priority | epic | bounded_context | fr_coverage | status |
|-----------|----------|------|-----------------|-------------|--------|
| StorageService + subida de imágenes (multer, validación MIME/2MB, ruta /images/YYYY/MM/DD/<uuid>.<ext>) | must_have | EPIC-07 | BC-06 | FR-21, FR-23 | pending |
| API de taxonomías Categorías/Tags con soft delete | must_have | EPIC-04 | BC-03 | FR-10 | pending |
| Gestión de perfil propio (datos, avatar, cambio de contraseña) | must_have | EPIC-01 | BC-01 | FR-02, FR-16 | pending |

### existing_code_analysis (BROWNFIELD)
| component | status | location | gap | source |
|-----------|--------|----------|-----|--------|
| StorageModule (esqueleto) | partial | backend/src/storage/storage.module.ts | sin StorageService, sin controlador, sin multer, sin validación MIME/2MB | backend/src/storage/storage.module.ts |
| TaxonomiesModule (esqueleto) | partial | backend/src/taxonomies/taxonomies.module.ts | sin schemas Category/Tag, sin controller/service/DTOs | backend/src/taxonomies/taxonomies.module.ts |
| UsersModule (auth+registro) | partial | backend/src/users/ | sin endpoints de perfil propio ni cambio de contraseña; Profile schema sin descripción editable completa | backend/src/users/users.controller.ts |
| AuthModule (JWT real) | complete | backend/src/auth/ | sin cambios requeridos por este slice (login/logout/refresh ya entregados en slice-02) | backend/src/auth/auth.module.ts |
| Guards de roles fail-closed | complete | backend/src/common/guards/ | reutilizar tal cual (SEC-04, LIT-01) | backend/src/common/roles.constants.ts |
| Filtro global de errores RFC 7807 | complete | backend/src/common/filters/ | reutilizar; errores en español sin stack/queries (CV-09) | backend/src/common/filters/ |
| Volumen /images en compose | complete | docker-compose.yml | ya creado en slice-01 (OQ-832db930); verificar montaje en backend | docker-compose.yml |
| Mongoose lazyConnection | complete | backend/src/mongoose.config.ts | reutilizar (US-08-02-AC-02) | backend/src/mongoose.config.ts |

## executive_metrics

- mode: BROWNFIELD
- overall_complexity: MEDIUM
- complexity_rationale: 3 historias BE sobre módulos esqueleto ya existentes (storage, taxonomies, users); la complejidad se concentra en la interfaz StorageService con multer + validación MIME/2MB (ADR-008, ADR-012) y en el soft delete de taxonomías con slug único; sin flujos distribuidos ni sagas (OQ-866e2f2e)
- technical_risk: MEDIUM
- integration_risk: LOW
- security_risk: MEDIUM
- counts:
  - functional_requirements: 4
  - non_functional_requirements: 2
  - user_stories: 3
  - bounded_contexts: 3
  - adrs: 7
  - epics: 3
  - personas: 4
  - kpis: 1
  - jtbds: 4
  - risks_prd: 2
  - risks_architecture: 2
  - assumptions_prd: 1
  - assumptions_research: 3
  - core_files: 16
  - test_files: 6

### persona_capability_map
| persona | capabilities | epic_coverage | jtbd_fulfilled | source |
|---------|-------------|---------------|----------------|--------|
| P-01 Reader (Lector) | editar su propio perfil (datos, avatar, contraseña) | EPIC-01 | JTBD-02 | PRD personas §P-01; US-01-05-BE |
| P-02 Author (Autor) | subir imágenes (portada, contenido, avatar), editar perfil | EPIC-07, EPIC-01 | JTBD-03 | PRD personas §P-02; US-07-01-BE |
| P-03 Editor | gestionar Categorías y Tags (CRUD + soft delete), subir imágenes, editar perfil | EPIC-07, EPIC-04, EPIC-01 | JTBD-04 | PRD personas §P-03; US-04-01-BE |
| P-04 Admin | gestionar taxonomías, editar perfil, subir imágenes | EPIC-07, EPIC-04, EPIC-01 | JTBD-04, JTBD-05 | PRD personas §P-04; US-04-01-BE, US-01-05-BE |

## architecture

- architecture_style: Headless CMS — monolito modular NestJS (write side) + sitio público Next.js SSR que consume read models de solo lectura (CQRS-lite, sin bus de eventos dedicado)
- architecture_style_source: ADR-002

### bc_service_map
| bc_id | bc_name | subdomain_type | responsibility | service_id | source |
|-------|---------|----------------|----------------|------------|--------|
| BC-01 | Identity & Access | Core | cuentas, sesiones, roles y perfiles; hashing argon2id; endpoints de perfil propio | SVC-01-BE | svc-01-identity-access.md |
| BC-03 | Editorial Curation | Supporting | taxonomías (Categorías y Tags) con slug único y soft delete | SVC-03-BE | svc-03-editorial-curation.md |
| BC-06 | Media Storage | Generic | validación MIME/2MB y almacenamiento abstraído tras StorageService (Adapter/Strategy) | SVC-06-BE | svc-06-media-storage.md |

### technology_stack
| layer | technology | version | adr_ref | purpose | status |
|-------|------------|---------|---------|---------|--------|
| Runtime | Node.js | 22.x LTS (Jod) | ADR-001 | runtime del backend | complete |
| Backend Framework | NestJS | 12.6.3 (ESM) | ADR-001 | framework API (instalado en backend/package.json) | complete |
| Data Store | MongoDB + Mongoose | 9.x / ^9.0.0 | ADR-005 | colecciones categories, tags, images; perfiles en users | complete |
| File Upload | multer | 2.x (por instalar, versión fijada en implementación) | ADR-008 | subida multipart /api/v1/images y avatar de perfil | complete |
| Validation | class-validator + class-transformer | 0.15.1 / ^0.5.1 (instalados) | ADR-006, ADR-008 | DTOs estrictos en todos los endpoints | complete |
| Security | helmet | 8.3.0 (instalado) | ADR-008 | cabeceras de seguridad del API | complete |
| Password Hashing | argon2 | 0.45.2 (instalado) | ADR-007 | hashing de cambio de contraseña (parámetros OWASP m=19MiB, t=2, p=1, OQ-f7962195) | complete |
| Logging | nestjs-pino + pino | ^5.3.2 / ^10.0.0 (instalados) | ADR-009 | logs estructurados por request/contexto | complete |
| Storage Adapter | StorageService (Adapter/Strategy, filesystem local) | N/A (código propio) | ADR-012 | abstracción preparada para AWS S3 sin tocar lógica de negocio | complete |
| Deployment | Docker Compose | 5.x | ADR-010 | volumen /images persistente (ya creado en slice-01, OQ-832db930) | complete |

### package_structure
```
backend/src/
├── storage/                          # BC-06 (este slice: implementación real)
│   ├── storage.module.ts             # ya existe; registra StorageService + ImagesController
│   ├── storage.service.ts            # NUEVO — interfaz StorageService (Adapter/Strategy)
│   ├── providers/local-storage.provider.ts  # NUEVO — adaptador filesystem local (LIT-10)
│   ├── images.controller.ts          # NUEVO — POST /api/v1/images (multipart)
│   ├── schemas/stored-image.schema.ts # NUEVO — colección images (registro, ADR-005)
│   └── dto/                          # NUEVO — DTOs de subida
├── taxonomies/                       # BC-03 (este slice: implementación real)
│   ├── taxonomies.module.ts          # ya existe; registra schemas + controller + service
│   ├── taxonomies.controller.ts      # NUEVO — /api/v1/taxonomies (categories, tags)
│   ├── taxonomies.service.ts         # NUEVO — CRUD + soft delete
│   ├── schemas/category.schema.ts    # NUEVO — colección categories, slug único
│   ├── schemas/tag.schema.ts         # NUEVO — colección tags, slug único
│   └── dto/                          # NUEVO — create/update taxonomy DTOs
├── users/                            # BC-01 (extensión)
│   ├── users.controller.ts           # ya existe; añade endpoints de perfil propio
│   ├── users.service.ts              # ya existe; añade updateProfile + changePassword
│   ├── schemas/profile.schema.ts     # ya existe; reutilizar (firstName, lastName, bio, avatarUrl)
│   └── dto/                          # NUEVO — update-profile.dto, change-password.dto
└── common/                           # transversal (reutilizar sin cambios)
    ├── guards/                       # RolesGuard fail-closed (SEC-04)
    ├── decorators/                   # @Roles, @Public
    └── filters/                      # filtro global RFC 7807 en español (CV-09)
```

### communication_patterns
| source | target | pattern | protocol | adr_ref | status |
|--------|--------|---------|----------|---------|--------|
| Cliente (FE/Backoffice) | /api/v1/images | sync | REST multipart/form-data | ADR-006, ADR-011 | complete |
| Cliente (FE/Backoffice) | /api/v1/taxonomies | sync | REST JSON | ADR-006 | complete |
| Cliente (FE/Backoffice) | /api/v1/profile | sync | REST JSON | ADR-006 (BC-01) | complete |
| StorageModule (BC-06) | UsersModule (BC-01) | Open Host Service (consumo de StorageService para avatar) | in-process (import de módulo) | ADR-012, BD-04 | complete |
| StorageModule (BC-06) | ArticlesModule (BC-02, futuro) | Open Host Service | in-process | ADR-012, OQ-5fa313b6 | complete |
| TaxonomiesModule (BC-03) | MongoDB (categories, tags) | sync | Mongoose | ADR-005 | complete |

### design_decisions
| decision | rationale | adr_ref |
|----------|-----------|---------|
| StorageService como interfaz con adaptador local filesystem (OHS) | FR-21 exige abstracción preparada para AWS S3 sin modificar lógica de negocio; BD-04 lo declara Open Host Service hacia BC-01 y BC-02 | ADR-012 |
| Ruta física /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) | ruta nominal del PRD; el adaptador local la respeta; volumen Docker ya provisionado (OQ-832db930) | ADR-012, LIT-10 |
| Validación MIME + 2 MB con multer fileFilter + class-validator | 4ª capa transversal de ADR-008; 100% de subidas validadas (NFR-05, KPI-02) | ADR-008 |
| Colecciones categories y tags separadas con índice único slug | ADR-005 fija colecciones por contexto; slug único nominal en LIT-26 | ADR-005 |
| Soft delete (isActive) en taxonomías | soft delete universal (ADR-005, TERM-08); preserva integridad referencial con artículos | ADR-005 |
| Endpoints de perfil propio bajo /api/v1/users/profile (BC-01) | SVC-01-BE declara /api/v1/profile (GET/PUT propio, cambio de contraseña); ADR-006 agrupa BC-01 bajo /api/v1/users | SVC-01-BE, ADR-006 |
| Cambio de contraseña con argon2id (parámetros OWASP) | reutiliza argon2.constants.ts del slice-02; política FR-02 validada en backend | ADR-007 (OQ-f7962195) |

## requirements_traceability

### fr_component_matrix
| fr_id | description | priority | component | bounded_context | epic | stories | status |
|-------|-------------|----------|-----------|-----------------|------|---------|--------|
| FR-02 | Validación de política de contraseñas en Frontend y Backend | must_have | UsersService.changePassword (validación política en backend) | BC-01 | EPIC-01 | US-01-05-BE | pending |
| FR-10 | Gestión de taxonomías (Categorías y Tags) | must_have | TaxonomiesController + TaxonomiesService | BC-03 | EPIC-04 | US-04-01-BE | pending |
| FR-16 | Gestión de perfil propio | must_have | UsersController (perfil propio) + UsersService | BC-01 | EPIC-01 | US-01-05-BE | pending |
| FR-21 | Gestión de imágenes con límite de 2 MB y almacenamiento abstraído | must_have | StorageService + ImagesController | BC-06 | EPIC-07 | US-07-01-BE | pending |
| FR-23 | Seguridad de contenido y rutas (validación MIME/tamaño en subida) | must_have | multer fileFilter + Guards (solo la parte MIME/tamaño de subida en este slice) | BC-06 | EPIC-07 | US-07-01-BE | pending |

### jtbd_capability_map
| jtbd_id | description | capabilities | epics | components | status |
|---------|-------------|-------------|-------|------------|--------|
| JTBD-02 | interactuar con el contenido | editar perfil propio (datos, avatar, contraseña) | EPIC-01 | UsersController perfil propio | pending |
| JTBD-03 | publicar contenido con control de ciclo de vida | subir imágenes (portada, contenido enriquecido, avatar) | EPIC-07 | StorageService, ImagesController | pending |
| JTBD-04 | curar y controlar el contenido del sitio | gestionar Categorías y Tags (CRUD + soft delete) | EPIC-04 | TaxonomiesController/Service | pending |
| JTBD-05 | gobernar las cuentas de la plataforma | editar perfil propio (Admin también es usuario) | EPIC-01 | UsersController perfil propio | pending |

### kpi_component_map
| kpi_id | description | target | measurement_method | components | status |
|--------|-------------|--------|-------------------|------------|--------|
| KPI-02 | Cobertura de validación de subida de imágenes | 100% de las subidas de imagen validadas en tamaño (2 MB) y MIME en Frontend y Backend | pruebas unitarias/e2e de los endpoints de subida y de la validación de cliente | ImagesController, StorageService, multer fileFilter | pending |

Nota: KPI-01 (sanitización XSS del editor) y KPI-03 (arranque compose) pertenecen a otros slices; fuera del alcance de este spec (custom_message: SOLO US-07-01-BE, US-04-01-BE, US-01-05-BE).

## nfr_implementation

### nfr_targets (PRD Original IDs — NEVER RENUMBER)
| nfr_id | description | target | implementation_approach | components | adr_ref | status |
|--------|-------------|--------|------------------------|------------|---------|--------|
| NFR-05 | Seguridad de aplicación | validación MIME/tamaño en 100% de subidas de archivos | multer fileFilter con whitelist MIME (image/jpeg, image/png, image/webp, image/gif) + límite 2 MB; rechazo antes de escribir disco | ImagesController, StorageService | ADR-008 | pending |
| NFR-06 | Límite de tamaño de imágenes | 2 MB máximo por imagen (portada, contenido enriquecido y foto de perfil), validado en Frontend y Backend | multer limits.fileSize = 2 MB; rechazo con 400 Bad Request / 413 Payload Too Large (LIT-09) | ImagesController, StorageService | ADR-008 | pending |

Nota: NFR-01 (búsqueda), NFR-02 (capacidad), NFR-03 (disponibilidad), NFR-04 (accesibilidad) no son objetivo directo de este slice; los targets de disponibilidad de SVC-01/SVC-03/SVC-06 (99.9%/99.5% derived-default, OQ-6fe32970) se heredan de la infraestructura compose ya entregada.

### performance_targets
| component | target | measurement | nfr_ref | status |
|-----------|--------|-------------|---------|--------|
| ImagesController (subida) | rechazo de >2 MB antes de persistir archivo | pruebas unitarias con archivos de prueba >2MB y ≤2MB | NFR-06 | pending |
| TaxonomiesController | p99 < 200ms (derived-default, OQ-be74517a) | pruebas de integración sobre CRUD | NFR-05 (validación DTO) | pending |

### availability_targets
| component | target | notes | nfr_ref | status |
|-----------|--------|-------|---------|--------|
| SVC-06-BE (images) | 99.5% (derived-default, OQ-6fe32970) | despliegue local Docker; healthchecks compose suficientes (OQ-fb8cb84f) | NFR-03 | pending |
| SVC-03-BE (taxonomies) | 99.9% (derived-default, OQ-6fe32970) | despliegue local Docker | NFR-03 | pending |
| SVC-01-BE (perfil) | 99.9% (derived-default, OQ-6fe32970) | despliegue local Docker | NFR-03 | pending |

## implementation_sequencing

### phase_1_mvp
- epics: [EPIC-07, EPIC-04, EPIC-01]
- priority: must_have
- story_sequence:
  1. US-07-01-BE — depends_on: none (StorageService precede al editor; OQ-5fa313b6; módulo storage esqueleto ya existe)
  2. US-04-01-BE — depends_on: none (módulo taxonomies esqueleto ya existe; independiente de US-07-01-BE)
  3. US-01-05-BE — depends_on: US-07-01-BE (la foto de perfil consume StorageService para el avatar, ADR-012)

Nota de orden: custom_message fija el orden de implementación US-07-01-BE -> US-04-01-BE -> US-01-05-BE; US-04-01-BE es independiente pero se ejecuta en segunda posición por coherencia del roadmap (EPIC-07 posición 3, EPIC-04 posición 5 del topological_order de epics, OQ-5fa313b6).

## dependencies

### technical_dependencies
| dependency | type | purpose | required_by | adr_ref | status |
|------------|------|---------|-------------|---------|--------|
| multer | runtime/library | parseo multipart/form-data y límites de tamaño en subida de imágenes | ImagesController, StorageService | ADR-008 | assumption |
| @types/multer | build | tipos TypeScript de multer (ESM) | ImagesController | ADR-008 | assumption |
| uuid (o crypto.randomUUID de Node) | runtime | generación de <uuid> en la ruta /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) | LocalStorageProvider | ADR-012 | assumption |
| class-validator + class-transformer | runtime | validación estricta de DTOs (ya instalados 0.15.1 / ^0.5.1) | todos los endpoints nuevos | ADR-006 | complete |
| argon2 | runtime | hashing del cambio de contraseña (ya instalado 0.45.2) | UsersService.changePassword | ADR-007 | complete |
| sanitize-html | runtime | NO requerido en este slice (sanitización XSS es del pipeline de artículos, EPIC-03) | — | ADR-008 | pending |

Nota: AGENTS.md declara multer y sanitize-html como dependencias diferidas; multer llega en este slice (US-07-01-BE lo requiere), sanitize-html sigue diferido hasta el editor de artículos (EPIC-03).

### internal_dependencies
| component | depends_on | relationship | status |
|-----------|------------|--------------|--------|
| ImagesController | StorageService | inyección directa dentro de StorageModule | pending |
| UsersModule (perfil/avatar) | StorageModule | Open Host Service — import de StorageModule para subir avatar (BD-04, ADR-012) | pending |
| TaxonomiesModule | MongooseModule (colecciones categories, tags) | persistencia ADR-005 | pending |
| UsersController/Service | Guards de roles existentes (common/guards) | reutilización fail-closed (SEC-04) | complete |
| UsersService.changePassword | argon2.constants.ts (parámetros OWASP) | reutilización slice-02 (OQ-f7962195) | complete |
| Todos los endpoints nuevos | filtro global RFC 7807 (common/filters) | errores en español sin stack/queries (CV-09) | complete |

### external_dependencies
- none (sin servicios externos; almacenamiento local en volumen Docker, S3 fuera de alcance — FR-21 scope out)

## complexity_assessment

### component_complexity
| component | lines_estimate | complexity | risk | bounded_context | source |
|-----------|---------------|------------|------|-----------------|--------|
| StorageService (interfaz + LocalStorageProvider) | 120 | MEDIUM | MEDIUM | BC-06 | ADR-012, FR-21 |
| ImagesController (multer + validación MIME/2MB) | 100 | MEDIUM | MEDIUM | BC-06 | ADR-008, NFR-05/06 |
| StoredImage schema (colección images) | 40 | LOW | LOW | BC-06 | ADR-005, SVC-06-BE |
| TaxonomiesController + Service (CRUD + soft delete) | 180 | MEDIUM | LOW | BC-03 | FR-10, LIT-26 |
| Category/Tag schemas (slug único) | 60 | LOW | LOW | BC-03 | ADR-005, LIT-26 |
| UsersController perfil propio (GET/PUT, avatar, cambio contraseña) | 140 | MEDIUM | MEDIUM | BC-01 | FR-16, FR-02 |
| UpdateProfileDto / ChangePasswordDto | 60 | LOW | LOW | BC-01 | LIT-22, FR-02 |

### hotspots
| area | complexity_reason | mitigation | status |
|------|-------------------|------------|--------|
| Validación MIME real vs declarado | el cliente puede mentir sobre el Content-Type; FR-23-AC-03 exige validación efectiva | verificar magic bytes (firma del archivo) además del mimetype de multer; whitelist estricta | assumption |
| Códigos 400 vs 413 (LIT-09) | multer devuelve PayloadTooLargeError genérico; hay que mapear a 400/413 según LIT-09 | exception filter específico o mapeo en el filtro global RFC 7807 | assumption |
| Subida atómica (AC-04) | fallo a mitad de escritura no debe dejar archivos parciales | escribir a archivo temporal + rename atómico; registro en colección images solo tras éxito | complete |
| Slug único con soft delete | un slug de una taxonomía desactivada (isActive=false) puede colisionar al reactivar/crear | índice único sobre slug; decidir política de reutilización de slug (ver open_questions) | assumption |
| Cambio de contraseña | validar contraseña actual antes de permitir el cambio; política FR-02 en backend | reutilizar validadores del registro (slice-02) + verificación de hash argon2id | complete |

### implementation_scale
| phase | stories | complexity | risk_level |
|-------|---------|------------|------------|
| phase_1 | 3 | MEDIUM | MEDIUM |
| total | 3 | MEDIUM | MEDIUM |

## security_assessment

### security_architecture
| layer | control | implementation | adr_ref | status |
|-------|---------|----------------|---------|--------|
| Transporte | cabeceras de seguridad | helmet 8.3.0 ya configurado en main.ts (slice-01) | ADR-008 | complete |
| Autenticación | sesión JWT en cookies HTTP-only | reutilizada del slice-02 (auth module); sin x-simulated-roles (retirada en US-01-01-BE) | ADR-007 | complete |
| Autorización | Guards de roles jerárquicos fail-closed | RolesGuard existente; rutas nuevas SIN metadata @Roles deniegan por defecto (SEC-04) | ADR-008, SEC-04 | complete |
| Validación de entrada | DTOs estrictos con class-validator | ValidationPipe global ya configurado; DTOs nuevos para taxonomías y perfil | ADR-006 | complete |
| Subida de archivos | validación MIME + tamaño 2 MB en 100% de subidas | multer fileFilter + limits.fileSize + verificación de magic bytes | ADR-008, NFR-05 | pending |
| Hashing | argon2id parámetros OWASP (m=19MiB, t=2, p=1) | reutilizar argon2.constants.ts en cambio de contraseña | ADR-007 (OQ-f7962195) | complete |
| Errores | RFC 7807-style en español, sin stack/queries | filtro global existente (CV-09, SEC-06) | ADR-006 | complete |

### security_controls
| control | required | notes | status |
|---------|----------|-------|--------|
| Guards de roles en rutas de taxonomías | yes | solo Editor/Admin escriben (US-04-01-AC-03); lectura puede ampliarse a rutas públicas futuras | pending |
| Guards de roles en subida de imágenes | yes | sesión válida + rol requerido (US-07-01-AC-05) | pending |
| Guards en perfil propio | yes | cualquier rol autenticado edita SOLO su propio perfil (US-01-05-AC-03) | pending |
| Whitelist MIME | yes | image/jpeg, image/png, image/webp, image/gif (whitelist estándar ADR-008; sincronización con editor validada en implementación, OQ-52dc6792) | pending |
| Límite 2 MB | yes | multer limits.fileSize; 400/413 según LIT-09 | pending |
| Verificación magic bytes | yes | el mimetype declarado no es suficiente (FR-23-AC-03) | pending |
| Sin secretos en logs | yes | no loguear contraseñas ni tokens (CV-16) | complete |
| Sanitización XSS (sanitize-html) | future | pipeline de guardado de artículos (EPIC-03), no en este slice | future |

### security_risks
| risk_id | risk | likelihood | impact | mitigation | status |
|---------|------|------------|--------|------------|--------|
| SEC-RSK-01 | Subida de archivo disfrazado de imagen (mimetype falsificado) | M | H | verificación de magic bytes + whitelist MIME + límite 2 MB (NFR-05) | assumption |
| SEC-RSK-02 | Path traversal en nombre de archivo | L | H | nombre de archivo generado por el servidor (uuid), nunca el nombre del cliente (LIT-10) | complete |
| SEC-RSK-03 | Enumeración de usuarios vía cambio de contraseña | M | L | mensajes de error genéricos en español sin revelar existencia de cuentas (CV-09) | complete |

### security_requirements
- REQ-SEC-01: toda ruta de subida/edición protegida por Guards de roles fail-closed — source: ADR-008, SEC-04
- REQ-SEC-02: validación MIME/tamaño en 100% de subidas (KPI-02) — source: ADR-008, NFR-05
- REQ-SEC-03: cambio de contraseña valida política FR-02 y re-hashea con argon2id OWASP — source: ADR-007 (OQ-f7962195)
- REQ-SEC-04: errores RFC 7807 en español sin stack ni queries — source: CV-09, SEC-06
- REQ-SEC-05: credenciales nunca en logs (CV-16) — source: AGENTS.md

## patterns_conventions

### coding_conventions
| convention | specification | example | source |
|------------|---------------|---------|--------|
| ESM-only | NestJS 12 ESM; tests con NODE_OPTIONS=--experimental-vm-modules bajo Node 20 | backend/package.json "type": "module" | AGENTS.md |
| Prefijo API único | /api/v1 (CV-01, ADR-006); no inventar otras rutas | @Controller('taxonomies') bajo setGlobalPrefix('api/v1') | AGENTS.md, ADR-006 |
| Fail-closed | toda ruta sin metadata @Roles deniega por defecto | rutas nuevas sin @Public | AGENTS.md, SEC-04 |
| Errores RFC 7807 en español | sin stack ni queries en respuestas de error | filtro global common/filters | AGENTS.md, CV-09 |
| Módulos desacoplados | sin imports entre módulos de negocio salvo OHS explícito (StorageModule) | StorageModule sin imports (CV-19b, FR-24-AC-01) | AGENTS.md, ADR-012 |
| Colecciones por contexto | colecciones separadas por BC en store compartido | categories, tags, images (ADR-005) | ADR-005 |
| Soft delete universal | isActive en todas las colecciones | @Prop({ default: true }) isActive | ADR-005 |
| Sin secretos en repo | .env.example sin valores reales; JWT secret ≥ 32 chars | .env.example | AGENTS.md, CV-07 |
| Nombres completos | evitar variables de 1-2 caracteres; funciones verbo, variables sustantivo | updateProfile, changePassword | convención general |

### architecture_patterns
| pattern | usage | source |
|---------|-------|--------|
| Adapter/Strategy | StorageService con LocalStorageProvider hoy, S3 a futuro; la lógica de negocio no cambia | ADR-012, FR-21 |
| Open Host Service | StorageModule expuesto a UsersModule (avatar) y ArticlesModule (futuro) | ADR-012, BD-04 |
| Módulo NestJS por bounded context | 1:1 BC-01..BC-07 (OQ-8cfae686) | ADR-003 |
| CQRS-lite | write side NestJS; read models consumidos vía REST (sin cambios en este slice) | ADR-002 |
| Soft delete universal | isActive en categories, tags (y colecciones existentes) | ADR-005, TERM-08 |
| DTO + class-validator | contratos validados en todos los endpoints | ADR-006 |

### testing_conventions
| test_type | naming | focus | source |
|-----------|--------|-------|--------|
| unit | *.spec.ts junto al archivo probado | lógica de servicio y validadores | convención existente backend/src (auth.service.spec.ts) |
| integration/e2e | arranque vía NestFactory directo (no @nestjs/testing desde Jest CJS) | endpoints con Guards y validación | AGENTS.md (NestJS 12 ESM) |
| comando | npx jest --ci --passWithNoTests con NODE_OPTIONS=--experimental-vm-modules | backend/ | validation-tools.md |

### error_handling
| layer | pattern | example | source |
|-------|---------|---------|--------|
| Controller/Service | excepciones NestJS mapeadas por filtro global | BadRequestException('El slug ya existe') | CV-09, ADR-006 |
| Subida de archivos | mapeo de errores multer a 400/413 (LIT-09) | PayloadTooLargeError → 413 Payload Too Large | LIT-09 |
| Store | errores de conexión gestionados en filtro global (lazyConnection) | 503 con mensaje controlado | AGENTS.md, US-08-02-AC-02 |

## acceptance_criteria

### phase_1_criteria
| story_id | ac_summary | nfr_constraints | status |
|-----------|-----------|-----------------|--------|
| US-07-01-BE | AC-01: imagen ≤2MB con MIME permitido se almacena en /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService; AC-02: >2MB rechazada con 400/413 (LIT-09); AC-03: MIME no permitido rechazado; AC-04: fallo de volumen → error controlado sin archivos parciales; AC-05: sin sesión/rol → denegada por Guards | NFR-05, NFR-06 | pending |
| US-04-01-BE | AC-01: CRUD de Categorías y Tags con name, slug único, description y soft delete (Editor/Admin); AC-02: slug duplicado/campos ausentes/tipos incorrectos rechazados por validación DTO; AC-03: rol sin Editor/Admin denegado por Guard; AC-04: fallo de BD → error controlado sin estado inconsistente | none (validación DTO = NFR-05) | pending |
| US-01-05-BE | AC-01: usuario autenticado edita nombre, apellido, descripción y foto (≤2MB) y elimina la foto; AC-02: contraseña que no cumple política (FR-02) rechazada; válida almacenada con hashing robusto; AC-03: edición sin sesión válida denegada por Guards; AC-04: BD no responde → error controlado sin perfil inconsistente | NFR-06 | pending |

### phase_1_gate
- type: go_no_go
- preconditions: [KPI-02 — 100% de subidas validadas en tamaño (2 MB) y MIME en backend]
- success_criteria: [todas las ACs de US-07-01-BE, US-04-01-BE y US-01-05-BE en verde; tests unitarios+integración pasando con NODE_OPTIONS ESM]
- gherkin: |
    Given los endpoints /api/v1/images, /api/v1/taxonomies y /api/v1/users/profile implementados
    When se ejecutan las pruebas unitarias y de integración del slice (KPI-02)
    Then 100% de las subidas validadas en MIME y 2 MB, taxonomías con slug único y soft delete,
    y perfil propio con cambio de contraseña argon2id pasan todas sus ACs

Nota: los ACs completos en formato Given/When/Then están en los archivos de historia (epics/epic-07.md, epic-04.md, epic-01.md); esta tabla resume y mapea a NFR. Los literales de contrato se registran en ## Parameter Schema.

## Parameter Schema

Literales que la implementación debe producir verbatim (RULE 15 — Schema Literal Preservation):

| source_story | parameter | canonical_values | producer | consumer |
|---|---|---|---|---|
| US-07-01-BE | ruta de almacenamiento | /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) | LocalStorageProvider | ImagesController, editor (futuro), perfil (avatar) |
| US-07-01-BE | límite de tamaño | 2 MB (LIT-08) | multer limits.fileSize | ImagesController, UsersService (avatar) |
| US-07-01-BE | códigos de error por imagen excedida | 400 Bad Request / 413 Payload Too Large (LIT-09) | filtro de subida | cliente |
| US-07-01-BE | endpoint de subida | POST /api/v1/images (multipart/form-data) | ImagesController | FE editor, FE perfil |
| US-04-01-BE | campos de taxonomía | name, slug (único), description, isActive (LIT-26) | Category/Tag schemas | TaxonomiesController |
| US-04-01-BE | roles de escritura | Editor, Admin (jerarquía inclusiva LIT-01) | @Roles decorator | RolesGuard |
| US-01-05-BE | campos de perfil | firstName, lastName, bio, avatarUrl (LIT-22) | UpdateProfileDto | Profile schema |
| US-01-05-BE | política de contraseña | ≥8 caracteres, mayúscula, minúscula, número, símbolo permitido (FR-02) | ChangePasswordDto | UsersService.changePassword |
| US-07-01-BE | whitelist MIME | image/jpeg, image/png, image/webp, image/gif | multer fileFilter | StorageService |

## risks

### prd_risks (MANDATORY — every RSK-XX from PRD)
| risk_id | description | likelihood | impact | mitigation | mitigating_adrs | status |
|---------|-------------|------------|--------|------------|-----------------|--------|
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | high | high | el Admin puede cambiar la contraseña desde el perfil (FR-16) tras el primer arranque — US-01-05-BE implementa ese cambio | ADR-007 | pending |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | low | medium | volúmenes persistentes de Docker (ya en compose, OQ-832db930) y abstracción StorageService (Adapter/Strategy) que permite migrar a AWS S3 sin cambiar la lógica de negocio | ADR-010, ADR-012 | pending |

Nota: RSK-01 (moderación de comentarios), RSK-02 (XSS editor) y RSK-05 (recuperación de contraseña) pertenecen a otros slices (EPIC-03/EPIC-04-moderación/fuera de alcance); se registran como carried_forward en open_questions.evidence_gaps para trazabilidad sin expandir el alcance.

### architecture_risks
| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| ARCH-RSK-01 | Volumen /images no montado correctamente en el contenedor backend → pérdida de archivos al reiniciar | L | M | verificar montaje del volumen en docker-compose.yml (creado en slice-01, OQ-832db930) antes de implementar | assumption |
| ARCH-RSK-02 | Colisión de slug único entre taxonomía activa e inactiva (soft delete) | M | L | índice único slug + política de reutilización decidida en implementación (ver open_questions PI-01) | assumption |

## assumptions

### prd_assumptions (MANDATORY — every ASM-XX from PRD)
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| ASM-03 | Se usará bcrypt o argon2 para hashing de contraseñas | la implementación de autenticación difiere en algoritmo y parámetros; el comportamiento observable no cambia | resuelta por ADR-007: argon2id 0.45.x parámetros OWASP (OQ-f7962195); reutilizada en cambio de contraseña | validated |

Nota: ASM-01 (competencia técnica usuarios), ASM-02 (volumen Reader) y ASM-04 (likes colección intermedia, OQ-2367b845) no afectan a las historias de este slice; carried_forward en open_questions.evidence_gaps.

### research_assumptions
| asm_id | description | risk_if_wrong | validation_method | status |
|--------|-------------|---------------|-------------------|--------|
| RES-ASM-01 | La whitelist MIME de imágenes es image/jpeg, image/png, image/webp, image/gif (el PRD no la enumera; ADR-008 dice "whitelist estándar") | una imagen legítima del editor podría rechazarse o un formato no deseado aceptarse | validar whitelist con el product owner / pruebas de regresión de formato (OQ-52dc6792) | assumption |
| RES-ASM-02 | El endpoint de subida acepta un solo archivo por petición (campo multipart "file"); subidas múltiples fuera de alcance | el editor podría esperar subida múltiple; el contrato difiere | confirmar con US-03-03-FE (editor) cuando se construya | assumption |
| RES-ASM-03 | El cambio de contraseña requiere la contraseña actual (verificación de identidad estándar; el PRD no lo especifica) | flujo de cambio difiere del esperado por el FE (US-01-06-FE) | confirmar con product owner; fallback: exigir contraseña actual | assumption |

## file_specifications

### core_files
| file_path | purpose | bounded_context | stories | design_ref | status |
|-----------|---------|-----------------|---------|------------|--------|
| backend/src/storage/storage.service.ts | interfaz StorageService (Adapter/Strategy): saveImage(buffer, mimetype) → ruta pública | BC-06 | US-07-01-BE | null | pending |
| backend/src/storage/providers/local-storage.provider.ts | adaptador filesystem local: escribe /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10), escritura atómica temp+rename | BC-06 | US-07-01-BE | null | pending |
| backend/src/storage/images.controller.ts | POST /api/v1/images (multipart) con Guards de roles; devuelve la ruta servida | BC-06 | US-07-01-BE | null | pending |
| backend/src/storage/schemas/stored-image.schema.ts | colección images (registro de imágenes, ADR-005/SVC-06-BE): ruta, mimetype, tamaño, fecha, subidoPor | BC-06 | US-07-01-BE | null | pending |
| backend/src/storage/dto/upload-image.dto.ts | DTO de subida (validación de metadatos) | BC-06 | US-07-01-BE | null | pending |
| backend/src/storage/storage.module.ts | MODIFICAR: registrar StorageService, LocalStorageProvider, ImagesController, MongooseModule.forFeature([StoredImage]) | BC-06 | US-07-01-BE | null | pending |
| backend/src/taxonomies/taxonomies.controller.ts | CRUD /api/v1/taxonomies/categories y /api/v1/taxonomies/tags con @Roles(Editor, Admin) en escritura | BC-03 | US-04-01-BE | null | pending |
| backend/src/taxonomies/taxonomies.service.ts | lógica CRUD + soft delete (isActive) + validación slug único | BC-03 | US-04-01-BE | null | pending |
| backend/src/taxonomies/schemas/category.schema.ts | colección categories: name, slug único, description, isActive (LIT-26) | BC-03 | US-04-01-BE | null | pending |
| backend/src/taxonomies/schemas/tag.schema.ts | colección tags: name, slug único, description, isActive (LIT-26) | BC-03 | US-04-01-BE | null | pending |
| backend/src/taxonomies/dto/create-taxonomy.dto.ts | DTO creación con validación class-validator | BC-03 | US-04-01-BE | null | pending |
| backend/src/taxonomies/dto/update-taxonomy.dto.ts | DTO actualización (PartialType) | BC-03 | US-04-01-BE | null | pending |
| backend/src/users/users.controller.ts | MODIFICAR: añadir GET/PUT perfil propio, PUT avatar, PUT contraseña | BC-01 | US-01-05-BE | null | pending |
| backend/src/users/users.service.ts | MODIFICAR: updateProfile, updateAvatar (consume StorageService), changePassword (argon2id + política FR-02) | BC-01 | US-01-05-BE | null | pending |
| backend/src/users/dto/update-profile.dto.ts | DTO edición de perfil: firstName, lastName, bio, avatarUrl (LIT-22) | BC-01 | US-01-05-BE | null | pending |
| backend/src/users/dto/change-password.dto.ts | DTO cambio de contraseña con política FR-02 (≥8, mayúscula, minúscula, número, símbolo) | BC-01 | US-01-05-BE | null | pending |

### supporting_files
| file_path | purpose | source | status |
|-----------|---------|--------|--------|
| backend/package.json | añadir multer + @types/multer con versiones fijadas | ADR-008, custom_message (versiones fijadas) | pending |
| docker-compose.yml | VERIFICAR (no modificar salvo defecto): volumen /images montado en backend | OQ-832db930, LIT-10 | complete |
| .env.example | añadir variable de ruta de almacenamiento si se externaliza (p. ej. IMAGES_DIR) sin valores reales | AGENTS.md, CV-07 | pending |

### test_files
| file_path | purpose | coverage_target | status |
|-----------|---------|-----------------|--------|
| backend/src/storage/storage.service.spec.ts | unit: StorageService (ruta YYYY/MM/DD/uuid.ext, escritura atómica, rechazo MIME) | unit | pending |
| backend/src/storage/images.controller.spec.ts | unit: validación MIME/2MB, códigos 400/413 (LIT-09) | unit | pending |
| backend/src/taxonomies/taxonomies.service.spec.ts | unit: CRUD, slug único, soft delete | unit | pending |
| backend/src/users/users.service.spec.ts | MODIFICAR: unit: updateProfile, changePassword (política FR-02, argon2id) | unit | pending |
| backend/test/taxonomies.e2e-spec.ts | integration: CRUD taxonomías con Guards de roles (fail-closed) | integration | pending |
| backend/test/images.e2e.spec.ts | integration: subida válida/inválida, 400/413, auth (KPI-02) | integration | pending |

## test_strategy

### test_pyramid
| level | coverage_pct | focus | source |
|-------|-------------|-------|--------|
| unit | 70 | servicios (StorageService, TaxonomiesService, UsersService), DTOs, validadores de política | convención slices previos (24 tests backend en slice-01) |
| integration | 20 | endpoints con Guards, validación MIME/2MB, soft delete, errores RFC 7807 | AGENTS.md (e2e vía NestFactory) |
| e2e | 10 | flujo completo subida + taxonomía + perfil contra compose local | validation-tools.md (compose-smoke.sh) |

### test_case_coverage
Sin FTCs upstream (OQ-93452b0f): este slice define su propia cobertura con test_case_id [derived] a partir de las ACs de las historias.

| story_id | test_cases | coverage_status |
|-----------|-----------|-----------------|
| US-07-01-BE | TC-IMG-01 subida válida ≤2MB; TC-IMG-02 rechazo >2MB (400/413, LIT-09); TC-IMG-03 MIME no permitido; TC-IMG-04 fallo de volumen sin archivos parciales; TC-IMG-05 sin sesión/rol denegada | gap (por definir en plan) |
| US-04-01-BE | TC-TAX-01 CRUD feliz; TC-TAX-02 slug duplicado rechazado; TC-TAX-03 rol insuficiente denegado; TC-TAX-04 fallo BD controlado | gap (por definir en plan) |
| US-01-05-BE | TC-PRF-01 edición de perfil; TC-PRF-02 contraseña inválida/válida (FR-02); TC-PRF-03 sin sesión denegada; TC-PRF-04 fallo BD sin estado inconsistente | gap (por definir en plan) |

### test_commands
- unit: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests
- integration: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci --testPathPattern=e2e
- e2e: ./scripts/compose-smoke.sh (raíz, requiere Docker con sesión)
- coverage: cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --coverage

## recommendations

### key_findings
| finding_id | dimension | value | source | status |
|-----------|-----------|-------|--------|--------|
| KF-01 | mode | BROWNFIELD (backend/ NestJS 12.6.3 ESM con 7 módulos esqueleto + seguridad transversal de slices 1-2) | backend/src | complete |
| KF-02 | architecture | Headless CMS monolito modular + Next.js SSR (CQRS-lite) | ADR-002 | complete |
| KF-03 | technology | NestJS 12.6.3 ESM, Mongoose 9, argon2 0.45.2, class-validator 0.15.1, multer (nuevo), Docker Compose 5.x | ADR-001/005/007/008/010, backend/package.json | complete |
| KF-04 | security | 4 capas transversales (ADR-008); este slice implementa la capa MIME/2MB; Guards fail-closed reutilizados | ADR-008, SEC-04 | complete |
| KF-05 | complexity | MEDIUM — 3 historias BE sobre esqueletos existentes; hotspot en validación MIME real y mapeo 400/413 | análisis de complejidad | complete |

### implementation_recommendations
| rec_id | recommendation | source | affects | priority | status |
|--------|---------------|--------|---------|----------|--------|
| REC-01 | Implementar en el orden fijado: US-07-01-BE → US-04-01-BE → US-01-05-BE (custom_message); US-01-05-BE consume StorageModule para el avatar | custom_message, ADR-012 | implementation_sequencing | high | complete |
| REC-02 | Verificar el montaje del volumen /images en docker-compose.yml antes de implementar la subida | OQ-832db930, ARCH-RSK-01 | docker-compose.yml | high | complete |
| REC-03 | Mapear PayloadTooLargeError de multer a 400/413 según LIT-09 en el filtro de errores | LIT-09 | ImagesController, common/filters | high | pending |
| REC-04 | Verificar magic bytes además del mimetype declarado (FR-23-AC-03) | ADR-008 | StorageService | medium | pending |
| REC-05 | Escritura atómica (temp + rename) para AC-04 sin archivos parciales | US-07-01-AC-04 | LocalStorageProvider | medium | pending |
| REC-06 | Reutilizar RolesGuard, filtro RFC 7807, ValidationPipe global y argon2.constants.ts sin duplicar | AGENTS.md | todos los módulos | high | complete |
| REC-07 | Fijar versiones de multer y @types/multer en package.json (sin ^) siguiendo la convención del repo | custom_message | backend/package.json | medium | complete |

### success_criteria
| criterion | measurement | kpi_ref | status |
|-----------|-------------|---------|--------|
| 100% de subidas validadas en tamaño (2 MB) y MIME en backend | pruebas unitarias/e2e de los endpoints de subida | KPI-02 | pending |
| Taxonomías con slug único y soft delete operativas | pruebas de integración CRUD | — (FR-10) | pending |
| Cambio de contraseña con política FR-02 y argon2id OWASP | pruebas unitarias de changePassword | — (RSK-03 mitigación) | pending |

## sources

| ref_id | document | path | purpose |
|--------|----------|------|---------|
| REF-01 | PRD | artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md | requisitos FR/NFR/JTBD/KPI/RSK/ASM, literal registry LIT |
| REF-02 | Epics | artifacts/outputs/product-definition/epics/EPICS-SPEC-proj-01-20261130.md | definición de EPIC-07, EPIC-04, EPIC-01 |
| REF-03 | User Stories | artifacts/outputs/product-delivery/user-stories/epics/epic-07.md, epic-04.md, epic-01.md | ACs Given/When/Then de US-07-01-BE, US-04-01-BE, US-01-05-BE |
| REF-04 | Architecture | artifacts/outputs/software-architecture/target-architecture (services/svc-01, svc-03, svc-06; specs/units) | service cards, api_contract, nfr_targets |
| REF-05 | ADRs | artifacts/outputs/software-architecture/adrs/adrs/adr-001..adr-012 | decisiones de stack, datos, seguridad, integración |
| REF-06 | Domain Boundaries | artifacts/outputs/software-architecture/domain-boundaries | BC-01..BC-07, BD-04 (OHS StorageService) |
| REF-07 | Context Pack | ./context-pack (decisions.md, validation-tools.md, system/execution-protocol.md) | decisiones asentadas, comandos de validación |
| REF-08 | AGENTS.md | AGENTS.md | convenciones críticas del repo (ESM, /api/v1, fail-closed, CV-*) |
| REF-09 | Source Code | backend/src (storage, taxonomies, users, auth, common) | estado actual del código (slices 1-2) |
| REF-10 | Prior Research | artifacts/outputs/code-development/slice-02-auth-backend/research-output/ | convenciones de spec del slice anterior |

## validations

| check | result | details |
|-------|--------|---------|
| fr_coverage | pass | 4/4 FRs del alcance mapeados (FR-02, FR-10, FR-16, FR-21, FR-23-parcial); FRs de otros slices excluidos por custom_message |
| nfr_id_preservation | pass | NFR-05, NFR-06 con IDs originales; NFR-01..04 documentados como fuera de alcance |
| jtbd_coverage | pass | 4/4 JTBDs del alcance mapeados (JTBD-02, 03, 04, 05); JTBD-01/06 fuera de alcance |
| kpi_coverage | pass | KPI-02 mapeado; KPI-01/KPI-03 fuera de alcance (documentado) |
| rsk_carry_forward | pass | RSK-03, RSK-04 en risks; RSK-01/02/05 carried_forward en evidence_gaps |
| asm_carry_forward | pass | ASM-03 carried (validated); ASM-01/02/04 carried_forward en evidence_gaps |
| persona_coverage | pass | 4/4 personas (P-01..P-04) en persona_capability_map |
| technology_fidelity | pass | versiones exactas de backend/package.json y ADRs; multer marcado assumption hasta fijar versión |
| api_path_fidelity | pass | /api/v1/images, /api/v1/taxonomies, /api/v1/users (perfil) conforme a ADR-006 y SVC-01/SVC-03/SVC-06 |
| upstream_gap_surfacing | pass | whitelist MIME, política slug+soft delete, contrato de cambio de contraseña → open_questions |
| story_count | pass | actual=3, reported=3 |
| anti_fade | pass | open_questions con 3 tablas pobladas; profundidad consistente |
| adr_cross_reference | pass | ADR-001..ADR-012 referenciados (7 directamente relevantes) |
| section_completeness | pass | 19/19 secciones (incluye Parameter Schema) |
| cross_section_consistency | pass | session_id, project_name, date consistentes |
| id_uniqueness | pass | sin duplicados |
| source_tags | pass | todos los items complete llevan source |
| bias_detection | pass | complejidades/riesgos con fuente |
| contract_mode_detection | pass | PRD=partial; Epics=partial; Stories=structured |
| structured_cross_check | pass | literales LIT-08/09/10/22/26 y FRs verificados contra structured rows |
| hash_forward_verification | pass | 1 accepted_hash_override (PRD); dependencias verificadas idénticas; blocked=0 |
| requirement_to_file_linkage | pass | controles NFR-05/06, ACs y hotspots mapeados a core_files/test_files |

## open_questions

### pending_inputs
| id | affected_ids | blocking | type | section | item_id | field | impact | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|-------------------|------------|
| PI-01 | FR-10, US-04-01-BE | no | unclear | complexity_assessment | ARCH-RSK-02 | política de slug con soft delete | el índice único slug puede bloquear reutilizar el slug de una taxonomía desactivada | fallback: índice único parcial sobre {slug, isActive: true}; registrar decisión en el plan | PRD:LIT-26, ADR-005 |
| PI-02 | FR-21, US-07-01-BE | no | unclear | architecture | ImagesController | códigos exactos 400 vs 413 | LIT-09 ofrece "400 Bad Request / 413 Payload Too Large" sin criterio de elección | fallback: 413 para exceso de tamaño (multer PayloadTooLargeError), 400 para MIME inválido | PRD:LIT-09 |
| PI-03 | FR-16, US-01-05-BE | no | unclear | file_specifications | UsersController | ruta exacta del perfil propio | SVC-01-BE declara /api/v1/profile; ADR-006 agrupa BC-01 bajo /api/v1/users | fallback: /api/v1/users/profile (GET/PUT) + /api/v1/users/profile/password (PUT) | SVC-01-BE, ADR-006 |

### evidence_gaps
| id | affected_ids | type | item_id | description | source_ref | decision |
|----|--------------|------|---------|-------------|------------|----------|
| EG-01 | RSK-01, RSK-02, RSK-05 | coverage_gap | risks | RSKs del PRD fuera del alcance de este slice (moderación, XSS editor, recuperación de contraseña) | PRD §risks | carried_forward |
| EG-02 | ASM-01, ASM-02, ASM-04 | coverage_gap | assumptions | ASMs del PRD sin efecto en las historias de este slice | PRD §assumptions | carried_forward |
| EG-03 | FR-23 | coverage_gap | requirements_traceability | FR-23 es transversal (sanitización XSS, guards, DTO, MIME); este slice solo implementa la parte MIME/tamaño de subida; el resto vive en slices propios | PRD FR-23 | carried_forward |
| EG-04 | KPI-01, KPI-03 | coverage_gap | kpi_component_map | KPIs fuera del alcance del slice (sanitización editor, arranque compose) | PRD §kpi | carried_forward |
| EG-05 | PRD | hash_dependency_gap | context_inventory | content_hash declarado del PRD no coincide con el hash actual del archivo; dependencias forward-verificadas idénticas | PRD:9 | accepted |

### assumptions_to_validate
| id | affected_ids | blocking | assumption | item_id | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|---------|-----------------|-------------------|-------------------|------------|
| AV-01 | FR-21, NFR-05 | no | whitelist MIME = image/jpeg, image/png, image/webp, image/gif | RES-ASM-01 | imagen legítima rechazada o formato no deseado aceptado | validar con product owner / pruebas de regresión (OQ-52dc6792) | whitelist estándar ADR-008 | ADR-008 |
| AV-02 | FR-21 | no | subida de un solo archivo por petición (campo "file") | RES-ASM-02 | contrato difiere del editor (US-03-03-FE) | confirmar al construir el editor | un archivo por petición | custom_message scope |
| AV-03 | FR-16 | no | cambio de contraseña exige la contraseña actual | RES-ASM-03 | flujo difiere del esperado por US-01-06-FE | confirmar con product owner | exigir contraseña actual | práctica estándar |
| AV-04 | FR-21 | no | multer 2.x es compatible con NestJS 12 ESM bajo Node 22 | dependencies | fallo de instalación/compatibilidad | npm install + smoke test en implementación | fijar versión compatible documentada | ADR-008 |
| AV-05 | FR-16 | no | el avatar del perfil se sube vía POST /api/v1/images y el perfil guarda solo avatarUrl | RES-ASM-02/ADR-012 | acoplamiento incorrecto entre módulos | revisión del plan | UsersModule importa StorageModule (OHS) | ADR-012, BD-04 |

### summary
- total_sections: 19
- pending_inputs: 3
- evidence_gaps: 5
- assumptions_to_validate: 5
- status: complete
