---
adr: ADR-003
title: "Descomposición en módulos NestJS alineados 1:1 con los bounded contexts"
status: Proposed
date: 2026-12-01
category: Service Decomposition
scope: per-context
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-001, ADR-002, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-010]
technology_subject: "NestJS modules"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-003: Service Decomposition

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-24 | Módulos desacoplados (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) | PRD | define la granularidad mínima de descomposición |
| LIT-19 | Lista exacta de módulos backend | PRD | los módulos NestJS deben cubrir los 7 nombres declarados |
| BD-01 | Identity & Access separado de Content Authoring | domain-boundaries | Auth y Users son módulos distintos con contrato publicado |
| BD-03 | Moderación vía contrato, sin duplicar el agregado Comment | domain-boundaries | la moderación consume el contrato de Comments, no su modelo |
| BD-04 | StorageService como Open Host Service | domain-boundaries | Storage es un módulo proveedor, no una librería de cada consumidor |
| BD-05 | Seguridad como contexto transversal | domain-boundaries | guards y validación viven en la capa compartida, no por módulo |

### constraints
| id | source | description |
|----|--------|-------------|
| C-MONO | domain-boundaries (BD-02, service_map) | monolito modular: 7 servicios BE en un despliegue NestJS + 1 FE SSR |
| C-REPOS | PRD constraints.organizational | repositorios backend/ y frontend/ independientes |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-NEW-01 | domain-boundaries | Los 7 bounded contexts son una inferencia del run; podrían reagruparse | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-01 | PRD | Comentarios sin aprobación previa | la moderación opera vía contrato sobre el módulo Comments (BD-03) |

## decision
chosen: "Un módulo NestJS por bounded context (Auth+Users→BC-01, Articles→BC-02, Taxonomies+moderación→BC-03, Comments+Notifications+Likes+Favorites→BC-04, Storage→BC-06, infra transversal→BC-07), con el sitio público SSR (BC-05) como aplicación Next.js separada"
rationale: "LIT-19 fija los 7 módulos del brief; el mapeo módulo↔BC mantiene la trazabilidad FR→BC del análisis de dominios y permite generación incremental por módulo (FR-24, JTBD-06)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01 | Módulos NestJS Auth + Users | REST /api/auth, /api/users | FR-01..FR-05, FR-16; contrato Customer-Supplier hacia BC-02..BC-05 |
| BC-02 | Módulo NestJS Articles | REST /api/articles | FR-06..FR-08; upstream de curation, interactions y read models |
| BC-03 | Módulos NestJS Taxonomies + moderación | REST /api/taxonomies | FR-09, FR-10, FR-14; consume contrato de Comments (BD-03) |
| BC-04 | Módulos NestJS Comments + Notifications | REST /api/comments, /api/notifications | FR-11..FR-13, FR-15; likes y favoritos como colecciones propias |
| BC-05 | Aplicación Next.js App Router | SSR + fetch a read models | FR-17..FR-20; sin estado propio |
| BC-06 | Módulo NestJS Storage | REST /api/images (OHS) | FR-21; StorageService Adapter/Strategy |
| BC-07 | Common module + guards + pipes | Shared kernel NestJS | FR-23, FR-24; seguridad transversal |

### prohibited
| item | rationale |
|------|-----------|
| Un despliegue por bounded context (microservicios) | contradice ADR-002 y KPI-03 (arranque en un comando) |
| Duplicar el agregado Comment en el módulo de moderación | BD-03: dos fuentes de verdad |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Un solo módulo backend monolítico | mínima estructura | rompe FR-24-AC-01 (7 módulos nombrados) y las pruebas unitarias aisladas | Low | viola literal del brief |
| ALT-2 | Microservicios por contexto | escalado y despliegue independientes | 7 pipelines, 7 stores, orquestación k8s | High | sobre-ingeniería para carga moderada (OQ-6834c10c) |
| ALT-3 | Fusionar BC-03 en BC-02 (un módulo editorial) | menos módulos | mezcla redacción y gobernanza editorial; BD-01 lo rechaza | Low | pérdida de frontera Customer-Supplier documentada |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Generación incremental módulo a módulo | FR-24 | cada módulo se construye y valida paso a paso (JTBD-06) |
| Fronteras alineadas con el análisis de dominios | — | 7 módulos ↔ 7 BCs, sin híbridos |
| Pruebas unitarias/e2e por módulo | — | DI de NestJS permite mockear contratos entre módulos |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Un despliegue compartido: un defecto afecta a todos los contextos | medium | aceptado para caso de estudio; módulos aislados facilitan extracción futura |
| Contratos entre módulos requieren disciplina de versionado | low | DTOs compartidos en el shared kernel (BC-07) |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | un repositorio backend, estructura única |
| Infrastructure | Low | un contenedor backend + frontend + db |
| Licensing | Zero | open-source |
| Training | Low | convenciones NestJS estándar |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | neutral | llamadas in-process entre módulos, sin salto de red |
| Scalability | neutral | escala como unidad; suficiente para carga moderada |
| Reliability | neutral | fallo compartido, mitigado por pruebas por módulo |
| Security | positive | guards transversales aplicados uniformemente (BD-05) |
| Maintainability | positive | fronteras 1:1 con el lenguaje del negocio |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Organizational | reagrupación de contextos (ASM-NEW-01) obligaría a renombrar módulos | low | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Un módulo concentra > 50% del tiempo de CPU bajo carga (NFR-02 resuelto) | revisit — extraerlo como servicio independiente |
| El caso de estudio exige despliegues independientes por equipo | supersede — migrar a despliegue por contexto |

## diagrams

### descomposición modular
type: C4_Component
title: "ADR-003 — Descomposición modular del backend [Figure ADR3-01]"

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - ADR-003 Modular Decomposition [Figure ADR3-01]

Container_Boundary(backend, "Backend NestJS (monolito modular)") {
  Component(authMod, "Auth Module", "NestJS", "Login, registro, seed, JWT cookies")
  Component(usersMod, "Users Module", "NestJS", "Gestión de usuarios y perfiles")
  Component(articlesMod, "Articles Module", "NestJS", "Ciclo de vida y redacción")
  Component(taxonomiesMod, "Taxonomies Module", "NestJS", "Categorías, tags, destacados, moderación")
  Component(commentsMod, "Comments Module", "NestJS", "Comentarios, likes, favoritos")
  Component(notificationsMod, "Notifications Module", "NestJS", "Notificaciones internas")
  Component(storageMod, "Storage Module", "NestJS", "StorageService OHS")
  Component(sharedKernel, "Shared Kernel", "NestJS", "Guards, DTO validation, sanitización")
}
Container(nextApp, "Public SSR (Next.js)", "Frontend", "Vistas públicas SSR") #1168bd
ContainerDb(db, "Document Store", "MongoDB", "Colecciones por contexto") #darkblue

Rel(nextApp, authMod, "Session validation", "HTTP cookies")
Rel(nextApp, articlesMod, "Read models", "REST/JSON")
Rel(taxonomiesMod, commentsMod, "Moderation contract", "in-process")
Rel(commentsMod, notificationsMod, "CommentCreated policy", "in-process")
Rel(sharedKernel, authMod, "Guards + validation", "import")
Rel(sharedKernel, commentsMod, "Guards + validation", "import")
Rel(authMod, db, "Read/Write", "Mongoose")
Rel(articlesMod, db, "Read/Write", "Mongoose")
Rel(commentsMod, db, "Read/Write", "Mongoose")
Rel(storageMod, db, "Image registry", "Mongoose")
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| modulos-nominales | happy | el backend NestJS implementado | se inspecciona la estructura de módulos | existen los 7 módulos de LIT-19 (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) |
| sin-duplicacion-comment | unhappy | el módulo de moderación necesita operar un comentario | se revisa su implementación | no contiene un modelo Comment propio; consume el contrato del módulo Comments |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-24 | requirement | estructura modular desacoplada |
| LIT-19 | constraint | lista nominal de módulos |
| BD-01, BD-03, BD-04, BD-05 | context | decisiones de frontera del análisis de dominios |
| BC-01..BC-07 | context | bounded contexts del análisis |
| ASM-NEW-01 | assumption | reagrupación posible de contextos |
