---
adr: ADR-005
title: "Persistencia documental compartida con colecciones por contexto y soft delete universal"
status: Proposed
date: 2026-12-01
category: Data Management
scope: per-context
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06]
related_adrs: [ADR-001, ADR-002, ADR-004, ADR-012]
technology_subject: "MongoDB, Mongoose"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-005: Data Management

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-06 | Ciclo de vida de artículos Draft/Published/Archived | PRD | el modelo debe soportar transiciones libres de estado |
| FR-11 | 1 like por usuario por artículo | PRD | exige unicidad (usuario, artículo) en el modelo de likes |
| FR-12-AC-02 | Favoritos se filtran por estado del artículo | PRD | la consulta de favoritos debe unirse al estado del artículo |
| FR-13 | Comentarios con hilos (parentComment) | PRD | modelo de documento con autorreferencia |
| LIT-22..LIT-26 | Campos nominales de entidades User, Article, Comment, Notification, Category/Tag | PRD | definen los esquemas de colección |
| ED-01 | BC-01..BC-05 comparten el document store como colecciones separadas | domain-boundaries | decisión de frontera que esta ADR formaliza |
| ASM-04 | Likes como colección intermedia usuario-artículo | PRD | estructura de datos elegida para la garantía de unicidad |

### constraints
| id | source | description |
|----|--------|-------------|
| C-STORE | PRD constraints.technical | MongoDB con Mongoose como persistencia principal (DEP-01) |
| C-SOFT | PRD scope | soft delete en todas las entidades (isActive/status) |
| C-IMG | PRD constraints.technical | imágenes en sistema de archivos local /images/YYYY/MM/DD (LIT-10) |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-04 | PRD | Likes como colección intermedia usuario-artículo | high |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-04 | PRD | Pérdida de imágenes por dependencia de volumen local | volúmenes Docker persistentes + abstracción StorageService (ADR-012) |

## decision
chosen: "MongoDB 9.x con Mongoose 9.x: una base de datos compartida con colecciones separadas por contexto (users, articles, categories, tags, comments, notifications, likes, favorites, images), índices únicos para slug/email/(user,article), y soft delete (isActive) en todas las colecciones"
rationale: "DEP-01 fija el store; ED-01 documenta el store compartido con colecciones separadas y su ruta de migración; ASM-04 (OQ-2367b845) se resuelve con colección intermedia likes con índice único {user, article} que garantiza 1 like por usuario a nivel de base de datos"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01 | Colección users (Mongoose schema) | índice único email | FR-01..FR-05, FR-16; LIT-22 |
| BC-02 | Colección articles | índice único slug; índice {status, isActive, publishedAt} | FR-06..FR-08; LIT-23 |
| BC-03 | Colecciones categories, tags | índice único slug | FR-10; LIT-26 |
| BC-03 | featuredPosition en articles | índice parcial {featuredPosition: 1} | FR-09; exactamente 3 destacados |
| BC-04 | Colecciones likes, favorites, comments, notifications | índice único {user, article} en likes | FR-11..FR-13, FR-15; ASM-04 |
| BC-06 | Colección images (registro) + filesystem | ruta /images/YYYY/MM/DD/<uuid>.<ext> | FR-21; LIT-10 |

### prohibited
| item | rationale |
|------|-----------|
| Borrado físico de documentos | el soft delete (isActive) es requisito transversal del brief (TERM-08) |
| Array de likes embebido en Article | ASM-04 resuelta como colección intermedia con índice único; el array escala mal y no garantiza unicidad a nivel de store |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Array de referencias a User dentro de Article (para likes) | una sola consulta al leer el artículo | sin garantía de unicidad a nivel de store; documento Article crece sin límite | Low | ASM-04 se resuelve con colección intermedia + índice único |
| ALT-2 | PostgreSQL 18 + Prisma | integridad referencial estricta, transacciones multi-tabla | contradice DEP-01 (mandatorio del brief); modelado de contenido flexible más costoso | Med | stack mandatorio del PRD |
| ALT-3 | Store embebido por contexto (db por módulo) | aislamiento total de datos | 7 contenedores de base de datos para un caso de estudio | High | ED-01 ya documenta el store compartido con ruta de migración |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| 1 like por usuario garantizado por índice único | FR-11 | índice único {user, article} en colección likes |
| Soft delete uniforme preserva integridad referencial | — | isActive en todas las colecciones (TERM-08) |
| Consultas públicas optimizables con índices compuestos | NFR-01 | índice {status, isActive, publishedAt} para listado y búsqueda |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Store compartido: un mal índice afecta a todos los contextos | medium | colecciones separadas + revisión de planes de consulta por módulo |
| Sin transacciones multi-documento por defecto en el modelado | low | MongoDB soporta transacciones en replica set; los flujos identificados no requieren saga |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | ODM maduro, esquemas declarativos |
| Infrastructure | Low | contenedor MongoDB con volumen |
| Licensing | Zero | MongoDB Community (SSPL) para uso interno |
| Training | Low | Mongoose documentado |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | índices compuestos para el read path público (NFR-01) |
| Scalability | neutral | replica set posible a futuro; carga moderada (OQ-6834c10c) |
| Reliability | positive | soft delete + volúmenes persistentes |
| Security | positive | hashing de contraseñas en colección users (ADR-007) |
| Maintainability | positive | esquemas Mongoose tipados por módulo |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | crecimiento de colección comments sin partición | low | medium |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| El volumen de comentarios degrada las consultas del hilo (p99 > 200ms) | revisit — sharding o archivo de comentarios antiguos |
| Requisito de integridad referencial estricta multi-colección | supersede — evaluar store relacional |

## diagrams

### modelo de datos por contexto
type: C4_Container
title: "ADR-005 — Colecciones por contexto en el document store [Figure ADR5-01]"

```plantuml
@startuml
!include <C4/C4_Container>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - ADR-005 Data Ownership [Figure ADR5-01]

Container_Boundary(backend, "Backend NestJS") {
  Component(usersMod, "Users/Auth", "colección users")
  Component(articlesMod, "Articles", "colección articles")
  Component(taxMod, "Taxonomies", "colecciones categories, tags")
  Component(intMod, "Interactions", "colecciones likes, favorites, comments, notifications")
  Component(storMod, "Storage", "colección images + filesystem")
}
ContainerDb(mongo, "MongoDB 9.x", "Document store", "Colecciones separadas por contexto") #darkblue
FileSystemExt(fs, "Volumen Docker /images", "Almacenamiento de archivos")

Rel(usersMod, mongo, "Read/Write users", "Mongoose")
Rel(articlesMod, mongo, "Read/Write articles", "Mongoose")
Rel(taxMod, mongo, "Read/Write categories, tags", "Mongoose")
Rel(intMod, mongo, "Read/Write interactions", "Mongoose")
Rel(storMod, mongo, "Image registry", "Mongoose")
Rel(storMod, fs, "Write image files", "volume mount")

@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| like-unico | happy | un usuario autenticado | da like a un artículo Published por primera vez | el documento like se crea con índice único {user, article} |
| like-duplicado-rechazado | unhappy | el mismo usuario | intenta dar un segundo like al mismo artículo | el store rechaza por índice único y el contador no se incrementa |
| soft-delete-uniforme | happy | cualquier entidad del sistema | se elimina | el documento persiste con isActive false y deja de aparecer en consultas activas |

## references
| source_id | type | description |
|-----------|------|-------------|
| DEP-01 | constraint | MongoDB con Mongoose |
| FR-11 | requirement | 1 like por usuario |
| FR-12 | requirement | favoritos con filtrado por estado |
| LIT-22..LIT-26 | constraint | campos de entidades |
| LIT-10 | constraint | ruta física de imágenes |
| ED-01 | context | store compartido con colecciones separadas |
| ASM-04 | assumption | colección intermedia para likes (OQ-2367b845) |
