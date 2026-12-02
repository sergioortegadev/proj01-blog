# Sistema de Gestión de Blog (Headless CMS + SSR) — Architecture Foundation Spec

version: 1.0.0
session_id: proj-01-20261201
mode: BUILD
language: es
status: COMPLETE

---

## tech_stack_overview

| layer | technology | version | adr_reference |
|---|---|---|---|
| Runtime | Node.js 22.x LTS (Jod) | 22.x | ADR-001 |
| Application | NestJS | 12.x | ADR-001 |
| Presentation | Next.js 16.x (App Router, SSR) | 16.x | ADR-001 |
| Styling | Tailwind CSS | 4.x | ADR-001 |
| Data | MongoDB + Mongoose | 9.x / 9.x | ADR-005 |
| Security | argon2id | 0.45.x | ADR-007 |
| Infrastructure | Docker Compose | 5.x | ADR-010 |
| Observability | pino | 10.x | ADR-009 |

Source: ADR-SPEC tech_stack_evaluation (ADR-001, ADR-005, ADR-007, ADR-009, ADR-010). Fidelity verificada contra ADR-SPEC-ADR-PROJ-01-ADR-GENERATION-20261201.md.

## phased_implementation

| phase | epics | architecture_units | objective |
|---|---|---|---|
| Phase 1 (Foundation) | EPIC-08, EPIC-01, EPIC-07 | SVC-07-BE, SVC-01-BE/FE, SVC-06-BE | Infraestructura dockerizada, identidad y almacenamiento de imágenes como prerrequisitos |
| Phase 2 (Content Core) | EPIC-03, EPIC-04, EPIC-02 | SVC-02-BE, SVC-03-BE | Núcleo de contenido y curación editorial |
| Phase 3 (Interactions & Public) | EPIC-05, EPIC-06 | SVC-04-BE, SVC-05-FE | Interacciones autenticadas y sitio público SSR |
| Phase 2 (Polish) | EPIC-09 | SVC-05-FE (footer) | Pie de página legal (should_have) |

Fuente: domain-boundaries roadmap + epics topological_order (EPIC-08 → 01 → 07 → 03 → 02 → 04 → 05 → 06 → 09). Must Have en Phases 1-3; EPIC-09 (should_have) en Phase 4/2 (Polish). Alineación de epics: CLEAR (OQ-5fa313b6 citado para el orden EPIC-07 antes que EPIC-03).

## key_risks

| risk_id | description | architecture_impact | source |
|---|---|---|---|
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | Moderación posterior (SVC-03-BE) y notificaciones inmediatas (SVC-04-BE) como controles de arquitectura; contrato de moderación sin duplicar el agregado Comment (BD-03) | PRD:RSK-01 |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | Sanitización obligatoria en el pipeline de guardado de SVC-02-BE antes de persistir (KPI-01); validación estricta de DTOs (ADR-008) | PRD:RSK-02 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | Seed idempotente (SVC-01-BE) + cambio de contraseña desde el perfil (FR-16); mitigación operativa post-arranque | PRD:RSK-03 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | Volúmenes Docker persistentes (ADR-010) + abstracción StorageService Adapter/Strategy preparada para AWS S3 (ADR-012, BD-04) | PRD:RSK-04 |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | Fuera de alcance (brief §4.1); acknowledged: el Admin reactiva cuentas y la política de contraseñas reduce olvidos | PRD:RSK-05 |

## architecture_principles

| # | principle_name | description | adr_reference |
|---|---|---|---|
| 1 | Headless con CQRS-lite | Monolito modular NestJS (write side) + sitio público Next.js SSR que consume read models de solo lectura, sin bus de eventos dedicado | ADR-002 |
| 2 | Modular Monolith por Bounded Context | Un módulo NestJS por bounded context, con el sitio público SSR como aplicación Next.js separada; sin microservicios | ADR-003 |
| 3 | Simplicidad sobre sofisticación | REST/HTTP síncrono + eventos de dominio in-process (EventEmitter2); sin broker externo, sin gateway, sin mesh | ADR-004, ADR-011 |
| 4 | Persistencia documental compartida con colecciones por contexto | Base MongoDB compartida, colecciones separadas por contexto, índices únicos, soft delete universal | ADR-005 |
| 5 | Contratos REST versionados y validados | API /api/v1 con DTOs class-validator, paginación por query string, errores tipados en español | ADR-006 |
| 6 | Seguridad transversal en 4 capas | sanitize-html en pipeline, Guards de roles jerárquicos, ValidationPipe global, validación MIME+2MB; helmet en el API | ADR-008 |
| 7 | Observabilidad estructurada por contexto | Logging JSON con pino por request/contexto, agregación por docker logs; sin ELK ni SaaS | ADR-009 |
| 8 | Despliegue local reproducible | Docker Compose con 4 servicios, volúmenes persistentes y seed idempotente; arranque en 1 comando | ADR-010 |
| 9 | Abstracción de almacenamiento (OHS) | StorageService como Open Host Service (Adapter/Strategy): local hoy, S3 a futuro sin tocar lógica de negocio | ADR-012, BD-04 |
| 10 | Autenticación stateless con cookies HTTP-only | JWT access/refresh en cookies HTTP-only con hashing argon2id (parámetros OWASP) | ADR-007 |

## quality_attribute_priorities

| attribute | target | rationale | source |
|---|---|---|---|
| Performance | p99 < 100ms (Core: BC-02, BC-05); p99 < 200ms (resto) | Buscador dinámico y vistas públicas SSR; umbral de búsqueda pendiente (OQ-be74517a) | PRD:NFR-01 + derived-default |
| Scalability | 10K TPS (Core), 5K TPS (Supporting), 1K TPS (Generic) | Derived-defaults por subdominio; capacidad pendiente (OQ-6834c10c) | PRD:NFR-02 + derived-default |
| Availability | 99.95% (Core), 99.9% (Supporting), 99.5% (Generic) | Derived-defaults por subdominio; sin SLA comprometido (OQ-6fe32970) | PRD:NFR-03 + derived-default |
| Security | Sanitización XSS 100% (KPI-01); validación MIME/tamaño 100% (KPI-02); guards + DTO + helmet (NFR-05) | Seguridad transversal en 4 capas (ADR-008) | PRD:NFR-05, KPI-01, KPI-02 |
| Usability/Accessibility | Mobile-First, UI en español; estándar de accesibilidad pendiente | Sin certificación formal; estándar pendiente (OQ-e9c34972) | PRD:NFR-04 |
| Operability | Arranque en 1 comando (docker-compose up --build); logs JSON por contexto agregados por docker logs | Reproducibilidad del caso de estudio (KPI-03) | PRD:KPI-03, ADR-009, ADR-010 |

## service_catalog_index

| svc_id | name | subdomain | bounded_context | file | tech_verified | gherkin_count |
|---|---|---|---|---|---|---|
| SVC-01-BE | Identity & Access Backend | Supporting | BC-01 | services/svc-01-identity-access.md | true | 2 |
| SVC-01-FE | Identity & Access Frontend | Supporting | BC-01 | services/svc-01-identity-access-fe.md | true | 2 |
| SVC-02-BE | Content Authoring Backend | Core | BC-02 | services/svc-02-content-authoring.md | true | 2 |
| SVC-03-BE | Editorial Curation Backend | Supporting | BC-03 | services/svc-03-editorial-curation.md | true | 2 |
| SVC-04-BE | User Interactions Backend | Supporting | BC-04 | services/svc-04-user-interactions.md | true | 2 |
| SVC-05-FE | Public Discovery Frontend | Core | BC-05 | services/svc-05-public-discovery.md | true | 2 |
| SVC-06-BE | Media Storage Backend | Generic | BC-06 | services/svc-06-media-storage.md | true | 2 |
| SVC-07-BE | Platform Infrastructure Backend | Generic | BC-07 | services/svc-07-platform-infrastructure.md | true | 2 |

## service_dependency_matrix

| service | depends_on | type | protocol |
|---|---|---|---|
| SVC-01-BE | — | upstream provider | — |
| SVC-01-FE | SVC-01-BE | Customer-Supplier | REST/HTTP + cookies HTTP-only |
| SVC-02-BE | SVC-01-BE, SVC-06-BE | Customer-Supplier / OHS | REST/HTTP (JWT cookies) / REST (imágenes) |
| SVC-03-BE | SVC-02-BE, SVC-04-BE | Customer-Supplier | Evento in-process + REST (moderación) |
| SVC-04-BE | SVC-02-BE, SVC-01-BE | Customer-Supplier | Evento in-process + REST |
| SVC-05-FE | SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-01-BE | Customer-Supplier | REST/HTTP (read models) + cookies |
| SVC-06-BE | — | Open Host Service (upstream) | REST/HTTP |
| SVC-07-BE | — | Shared Kernel (upstream) | In-process + Docker Compose |

## c4_diagrams

### c1_system_context

```plantuml
@startuml
!include <C4/C4_Context>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - System Context (C1) [Figure 1]

Person(reader, "Reader", "Usuario registrado que consume contenido e interactúa") #1168bd
Person(author, "Author", "Crea y gestiona sus propios artículos") #1168bd
Person(editor, "Editor", "Modera, gestiona artículos totales y curación") #1168bd
Person(admin, "Admin", "Administración de usuarios y permisos totales") #1168bd
System(blog, "Sistema de Gestión de Blog", "Headless CMS con API NestJS y sitio público Next.js SSR") #1168bd
System_Ext(mail, "Servidor de correo (futuro)", "No integrado en alcance actual") #f39c12

Rel(admin, blog, "Administra usuarios, artículos y taxonomías", "HTTPS")
Rel(editor, blog, "Modera comentarios y selecciona destacados", "HTTPS")
Rel(author, blog, "Redacta y publica artículos", "HTTPS")
Rel(reader, blog, "Lee, busca, comenta y da like", "HTTPS")

@enduml
```

### c2_container

```plantuml
@startuml
!include <C4/C4_Container>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - Container Diagram (C2) [Figure 2]

Person(reader, "Reader", "Lector registrado")
Person(author, "Author", "Autor de contenido")
Person(editor, "Editor", "Editor editorial")
Person(admin, "Admin", "Administrador")

System_Boundary(sys, "Sistema de Gestión de Blog") {
  Container(svc01fe, "SVC-01-FE", "Next.js 16.x App Router", "Vistas de autenticación, registro y perfil") #6db33f
  Container(svc05fe, "SVC-05-FE", "Next.js 16.x App Router SSR", "Sitio público: portada, listado, buscador, perfil") #1168bd
  Container(api, "API NestJS (SVC-01..SVC-04, SVC-06, SVC-07)", "NestJS 12.x", "Monolito modular: un módulo por bounded context, /api/v1") #1168bd
  ContainerDb(db, "MongoDB", "MongoDB 9.x + Mongoose 9.x", "Store documental compartido, colecciones por contexto") #darkblue
  ContainerDb(images, "Volumen de imágenes", "Volumen Docker local", "Almacenamiento de imágenes vía StorageService") #darkblue
}

Rel(reader, svc05fe, "Lee y busca artículos", "HTTPS")
Rel(reader, svc01fe, "Se registra e inicia sesión", "HTTPS")
Rel(author, svc01fe, "Redacta y publica", "HTTPS")
Rel(editor, svc01fe, "Modera y cura destacados", "HTTPS")
Rel(admin, svc01fe, "Gestiona usuarios", "HTTPS")
Rel(svc05fe, api, "Read models REST", "HTTP /api/v1")
Rel(svc01fe, api, "Auth y perfil", "HTTP cookies")
Rel(api, db, "Read/Write por colecciones", "Mongoose")
Rel(api, images, "Almacena imágenes", "StorageService")

@enduml
```

### c3_component_a

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Content Authoring (SVC-02-BE) - Component Diagram (C3) [Figure 3]

Container_Boundary(svc02, "SVC-02-BE Content Authoring") {
  Component(ctrl, "ArticlesController", "REST Controller", "Endpoints /api/v1/articles") 
  Component(dto, "ArticleDtoValidator", "ValidationPipe + class-validator", "Validación estricta de DTOs")
  Component(sanitize, "SanitizationPipeline", "sanitize-html", "Sanitización XSS antes de persistir (KPI-01)")
  Component(domain, "ArticleDomainService", "Domain Service", "Ciclo de vida Draft/Published/Archived, permisos por rol") #1168bd
  Component(repo, "ArticleRepository", "Mongoose Repository", "Persistencia en colección Article") #6db33f
  Component(evt, "ArticleEventPublisher", "EventEmitter2", "ArticleCreated/Published/Archived in-process") #f39c12
}

Rel(ctrl, dto, "validates")
Rel(dto, domain, "delegates")
Rel(domain, sanitize, "sanitizes content")
Rel(sanitize, repo, "persists sanitized")
Rel(domain, evt, "publishes")

@enduml
```

### c3_component_b

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Identity & Access (SVC-01-BE) - Component Diagram (C3) [Figure 4]

Container_Boundary(svc01, "SVC-01-BE Identity & Access") {
  Component(authctrl, "AuthController", "REST Controller", "login, logout, refresh") 
  Component(guard, "RolesGuard", "NestJS Guard", "Roles jerárquicos Reader<Author<Editor<Admin") 
  Component(hash, "PasswordHasher", "argon2id 0.45.x", "Hashing con parámetros OWASP") #1168bd
  Component(jwt, "JwtSessionService", "@nestjs/jwt + passport-jwt", "Access/refresh en cookies HTTP-only") #1168bd
  Component(seed, "SeedAdminService", "Seed Job", "Admin semilla idempotente") #6db33f
  Component(repo, "AccountRepository", "Mongoose Repository", "Persistencia Account/Profile") #6db33f
}

Rel(authctrl, guard, "protege rutas")
Rel(authctrl, jwt, "emite/valida sesión")
Rel(jwt, hash, "verifica hash")
Rel(authctrl, repo, "persiste cuentas")
Rel(seed, repo, "crea admin idempotente")

@enduml
```

### sequence_flow_1

```plantuml
@startuml
skinparam backgroundColor white
title Publicación de Artículo con Sanitización - Sequence Diagram [Figure 5]

actor "Author" as user
participant "Backoffice FE" as fe
participant "SVC-02-BE ArticlesController" as ctrl
participant "SanitizationPipeline" as san
participant "ArticleRepository" as repo

user -> fe: guarda artículo con estado Published
fe -> ctrl: POST /api/v1/articles (JWT cookie)
ctrl -> san: sanitizar contenido HTML/JSON
alt Contenido sanitizado OK
  san -> repo: persistir artículo Published
  repo --> ctrl: artículo guardado
  ctrl --> fe: 201 Created
  fe --> user: artículo publicado
else DTO inválido o no autorizado
  ctrl --> fe: 400 Bad Request / 403 Forbidden
  fe --> user: error de validación
end
@enduml
```

### sequence_flow_2

```plantuml
@startuml
skinparam backgroundColor white
title Comentario y Notificación - Sequence Diagram [Figure 6]

actor "Reader" as user
participant "SVC-04-BE CommentsController" as ctrl
participant "CommentRepository" as repo
participant "EventEmitter2" as evt
participant "NotificationPolicy" as notif

user -> ctrl: POST /api/v1/comments (JWT cookie)
ctrl -> ctrl: validar artículo Published y DTO
alt Artículo Published y DTO válido
  ctrl -> repo: persistir Comment (parentComment opcional)
  ctrl -> evt: emitir CommentCreated
  evt -> notif: política de notificación
  notif -> repo: persistir Notification para autor y editores
  ctrl --> user: 201 Created
else Artículo no Published
  ctrl --> user: 400 Bad Request
end
@enduml
```

### deployment

```plantuml
@startuml
!include <C4/C4_Deployment>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - Deployment Diagram [Figure 7]

Deployment_Node(env, "Local Environment", "Docker Compose 5.x") {
  Deployment_Node(app, "Application Tier") {
    Container(backend, "backend", "NestJS 12.x sobre Node.js 22.x LTS") #1168bd
    Container(frontend, "frontend", "Next.js 16.x SSR") #1168bd
    Container(seed, "seed job", "Script idempotente Node.js") #6db33f
  }
  Deployment_Node(data, "Data Tier") {
    ContainerDb(mongo, "mongodb", "MongoDB 9.x") #darkblue
    ContainerDb(images, "images volume", "Volumen Docker persistente") #darkblue
  }
}

Rel(seed, mongo, "crea admin idempotente", "MongoDB driver")
Rel(backend, mongo, "Read/Write", "Mongoose")
Rel(backend, images, "almacena imágenes", "filesystem")
Rel(frontend, backend, "read models REST", "HTTP")

@enduml
```

### security

```plantuml
@startuml
skinparam backgroundColor white
title Sistema de Gestión de Blog - Security Architecture [Figure 8]

rectangle "External Zone" {
  actor "Reader / Author / Editor / Admin" as user
}
rectangle "Ingress Zone" {
  [Next.js SSR (BFF de lectura)] as fe
}
rectangle "Application Zone" {
  [API NestJS /api/v1 + helmet] as api #1168bd
  [RolesGuard jerárquico] as guard #6db33f
  [ValidationPipe DTO global] as dto #6db33f
  [SanitizationPipeline sanitize-html] as san #6db33f
}
rectangle "Data Zone" {
  database "MongoDB (colecciones por contexto)" as db #darkblue
  database "Volumen imágenes (MIME + 2MB)" as img #darkblue
}

user -> api: HTTPS (JWT cookies HTTP-only)
api -> dto: valida DTOs
dto -> guard: verifica rol jerárquico
guard -> san: contenido de editor
san -> db: persiste sanitizado
api -> db: acceso por colecciones
api -> images: subida validada MIME/2MB
@enduml
```

## security_controls

| zone | control | description | adr_reference |
|---|---|---|---|
| Application | Autenticación JWT en cookies HTTP-only | Access/refresh tokens en cookies HTTP-only; hashing argon2id 0.45.x con parámetros OWASP (m=19 MiB, t=2, p=1); Passport JWT | ADR-007 |
| Application | Guards de roles jerárquicos | Roles Reader < Author < Editor < Admin; permisos por rol en artículos, moderación y usuarios | ADR-008 |
| Application | ValidationPipe global de DTOs | Validación estricta de entrada en todos los endpoints /api/v1 | ADR-006, ADR-008 |
| Pipeline | Sanitización XSS | sanitize-html en el pipeline de guardado de artículos antes de persistir; cobertura 100% (KPI-01) | ADR-008 |
| Ingress | helmet en el API | Cabeceras de seguridad HTTP en el API NestJS | ADR-008 |
| Data | Validación MIME + 2 MB en subidas | Rechazo 400/413 de imágenes excedidas o MIME no permitido; cobertura 100% (KPI-02) | ADR-008, ADR-012 |
| Trust boundary | Zonas External / Ingress / Application / Data | El SSR actúa como BFF de lectura; el API es el único punto de entrada de negocio; el store solo es accesible desde el Application Zone | ADR-011 |
| Data | Soft delete universal | Ninguna entidad se elimina físicamente; isActive en todas las colecciones | ADR-005 |

## traceability_audit

### reference_map

| service | bounded_context | technology | adr_reference |
|---|---|---|---|
| SVC-01-BE/FE | BC-01 Identity & Access | NestJS 12.x, Next.js 16.x, MongoDB 9.x, argon2id 0.45.x | ADR-001, ADR-003, ADR-005, ADR-007 |
| SVC-02-BE | BC-02 Content Authoring | NestJS 12.x, MongoDB 9.x, sanitize-html | ADR-001, ADR-002, ADR-005, ADR-008 |
| SVC-03-BE | BC-03 Editorial Curation | NestJS 12.x, MongoDB 9.x | ADR-001, ADR-003, ADR-005 |
| SVC-04-BE | BC-04 User Interactions | NestJS 12.x, MongoDB 9.x | ADR-001, ADR-004, ADR-005 |
| SVC-05-FE | BC-05 Public Discovery | Next.js 16.x SSR, Tailwind 4.x | ADR-001, ADR-002, ADR-011 |
| SVC-06-BE | BC-06 Media Storage | NestJS 12.x, StorageService Adapter/Strategy | ADR-012, BD-04 |
| SVC-07-BE | BC-07 Platform Infrastructure | Docker Compose 5.x, NestJS 12.x, helmet | ADR-008, ADR-010, ADR-011 |

### adr_technology_fidelity_check

| section | tech_reference | adr_decision | match | correction_applied |
|---|---|---|---|---|
| tech_stack_overview | Node.js 22.x LTS (Jod) | ADR-001: Node.js 22.x LTS (Jod) | yes | none |
| tech_stack_overview | NestJS 12.x | ADR-001: NestJS 12.x | yes | none |
| tech_stack_overview | Next.js 16.x App Router SSR | ADR-001: Next.js 16.x (App Router, SSR) | yes | none |
| tech_stack_overview | Tailwind CSS 4.x | ADR-001: Tailwind CSS 4.x | yes | none |
| tech_stack_overview | MongoDB 9.x + Mongoose 9.x | ADR-005: MongoDB 9.x (Mongoose 9.x ODM) | yes | none |
| tech_stack_overview | argon2id 0.45.x | ADR-007: argon2 0.45.x (argon2id) | yes | none |
| tech_stack_overview | Docker Compose 5.x | ADR-010: Docker Compose 5.x | yes | none |
| tech_stack_overview | pino 10.x | ADR-009: pino 10.x | yes | none |
| c2_container | MongoDB 9.x + Mongoose 9.x | ADR-005 | yes | none |
| deployment | Docker Compose 5.x, 4 servicios | ADR-010 | yes | none |
| security_controls | argon2id 0.45.x, parámetros OWASP | ADR-007 | yes | none |

### coverage_check

| check | expected | actual | status |
|---|---|---|---|
| Bounded contexts en catálogo + diagramas | 7 | 7 (BC-01..BC-07 en service_catalog_index y c2_container) | PASS |
| ADR decisions reflejadas en principios o catálogo | 12 | 12 (principles 1-10 cubren ADR-001..ADR-012) | PASS |
| Diagramas de arquitectura aplicables | 8 | 8 (Figures 1-8) | PASS |
| Horizontal slicing en entradas de servicio | 8/8 | 8/8 (BE/FE, sin híbridos) | PASS |
| Gherkin por servicio (Happy + Unhappy) | 8 archivos x 2 | 16 escenarios | PASS |
| skinparam backgroundColor white en todos los diagramas | 8 | 8 | PASS |

### upstream_consistency

| upstream_id | type | referenced_in | status |
|---|---|---|---|
| RSK-01 | risk | key_risks, security_controls, svc-03/svc-04 | referenced |
| RSK-02 | risk | key_risks, security_controls, svc-02 | referenced |
| RSK-03 | risk | key_risks, svc-01 | referenced |
| RSK-04 | risk | key_risks, security_controls, svc-06 | referenced |
| RSK-05 | risk | key_risks (acknowledged, fuera de alcance) | referenced |
| ASM-01 | assumption | quality_attribute_priorities (usability), svc-02 | referenced |
| ASM-02 | assumption | quality_attribute_priorities, svc-05 | referenced |
| ASM-03 | assumption | svc-01 (resuelta por ADR-007: argon2id) | referenced |
| ASM-04 | assumption | svc-04 (resuelta por ADR-005: colección intermedia) | referenced |
| EPIC-01..EPIC-08 | epic | phased_implementation (Phases 1-3, must_have) | referenced |
| EPIC-09 | epic | phased_implementation (Phase 2 Polish, should_have) | referenced |

### diagram_validation

| figure | type | valid | issues |
|---|---|---|---|
| 1 | C4_Context | yes | none |
| 2 | C4_Container | yes | none |
| 3 | C4_Component | yes | none |
| 4 | C4_Component | yes | none |
| 5 | Sequence (plain) | yes | none |
| 6 | Sequence (plain) | yes | none |
| 7 | C4_Deployment | yes | none |
| 8 | Security (plain, rectangle zones) | yes | none |

### internal_consistency

- Phased implementation matches service catalog priorities: yes (Phases 1-3 cubren los 8 servicios; EPIC-09 en Polish)
- Diagram service IDs match catalog service IDs: yes (SVC-01..SVC-07 en c2/c3)
- Service dependency matrix matches per-service dependency maps: yes

### audit_summary

| check_category | result | issues |
|---|---|---|
| reference_map | PASS | 8 servicios mapeados a BCs y ADRs |
| adr_technology_fidelity_check | PASS | 11/11 referencias verificadas contra ADR-SPEC; 0 correcciones |
| coverage_check | PASS | 7 BCs, 8 diagramas, 16 escenarios Gherkin |
| upstream_consistency | PASS | 5 RSKs, 4 ASMs, 9 EPICs referenciados |
| diagram_validation | PASS | 8/8 diagramas válidos |
| internal_consistency | PASS | catálogo, diagramas y dependencias consistentes |
| Overall | PASS | sin issues abiertos |

## engineering_assumptions

| id | assumption | section | rationale | confidence | validation_needed |
|---|---|---|---|---|---|
| ASM-01 | Nivel de competencia técnica de los usuarios no especificado; interfaz con complejidad estándar de backoffice editorial | quality_attribute_priorities, svc-02 | PRD:ASM-01; perfiles no declarados en el brief | inferred | confirmar perfiles con product owner |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | quality_attribute_priorities, svc-05 | PRD:ASM-02; priorización de vistas públicas vs Backoffice | inferred | confirmar volumen esperado |
| ASM-03 | argon2id 0.45.x con parámetros OWASP cumple el hashing robusto exigido | svc-01, security_controls | resuelta por ADR-007 (OQ-f7962195) | high | validable con product owner |
| ASM-04 | Likes como colección intermedia usuario-artículo con índice único | svc-04 | resuelta por ADR-005; garantía 1 like por usuario | high | decisión de modelado adoptada |
| EA-01 | El equipo tiene experiencia previa con NestJS/Next.js (Team Expertise = 5) | tech_stack_overview | OQ-cb3636f5 sin resolver; caso de estudio sin perfiles de equipo | medium | confirmar con arquitecto |
| EA-02 | Carga moderada: NFR-02/NFR-03 tratados como derived-defaults por subdominio | quality_attribute_priorities | OQ-6834c10c y OQ-6fe32970 sin resolver | medium | confirmar capacidad y SLA |
| EA-04 | La whitelist de sanitize-html se mantiene sincronizada con el editor WYSIWYG | svc-02, security_controls | riesgo de degradación de formato legítimo (OQ-52dc6792) | medium | validar en fase de implementación |
| EA-05 | Eventos in-process no persistentes son suficientes (0 sagas identificadas) | architecture_principles | análisis de coordinación sin compensaciones | high | revisar si aparecen sagas |
| ASM-NEW-01 | Los 7 bounded contexts son una inferencia del run de domain-boundaries | service_catalog_index | los límites podrían reagruparse en diseño de servicios | inferred | revisar con arquitecto |

## open_questions

Nota: las preguntas heredadas upstream NO se re-listan aquí (ya tracked en el ledger Stepwise). Este spec procede sobre sus supuestos declarados y las cita por id donde aplica: OQ-be74517a (latencia del buscador, NFR-01), OQ-6834c10c (capacidad, NFR-02), OQ-6fe32970 (SLA de disponibilidad, NFR-03), OQ-e9c34972 (estándar de accesibilidad, NFR-04), OQ-5fa313b6 (orden EPIC-07 antes que EPIC-03), OQ-cb3636f5 (EA-01), OQ-52dc6792 (EA-04), OQ-f7962195 (ASM-03/argon2id), OQ-2367b845 (ASM-04), OQ-ec8cab4e (ASM-01), OQ-a48d80bf (ASM-02).

### assumptions_to_validate

| id | category | assumption | impact_on_design | source | confidence | validation_needed |
|---|---|---|---|---|---|---|
| EA-05 | assumption | Los eventos in-process no persistentes son suficientes (0 sagas identificadas) | architecture_principles (sin broker de eventos); si aparece una compensación se requeriría persistencia de eventos | ADR-004, domain-boundaries coordination analysis | high | revisar con arquitecto si el alcance incorpora flujos compensatorios |
| ASM-NEW-01 | assumption | Los 7 bounded contexts son una inferencia del run de domain-boundaries a partir de 26 FRs y 9 epics | service_catalog_index; los límites podrían reagruparse (p. ej. fusionar BC-03 en BC-02) | domain-boundaries:ASM-NEW-01 | inferred | revisar con arquitecto en la validación de la arquitectura |

### summary
- services_cataloged: 8
- diagrams_generated: 8
- fidelity_corrections: 0
- principles_count: 10
- risks_mapped: 5
- assumptions_mapped: 9
- audit_status: PASS
- open_questions: 2 assumptions_to_validate nuevas (EA-05, ASM-NEW-01); pending_inputs/coverage_gaps/alignment_gaps heredados citados por id OQ- (no re-raise)
