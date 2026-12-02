---
adr: ADR-012
title: "Integración de datos vía StorageService (Adapter/Strategy) y read models proyectados"
status: Proposed
date: 2026-12-01
category: Data Integration
scope: global
affected_contexts: [BC-02, BC-03, BC-04, BC-05, BC-06]
related_adrs: [ADR-002, ADR-004, ADR-005, ADR-006]
technology_subject: "StorageService (patrón Adapter/Strategy), filesystem local"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-012: Data Integration

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-21 | Almacenamiento abstraído tras StorageService (Adapter/Strategy) preparado para AWS S3 | PRD | la integración de archivos debe abstraerse tras una interfaz |
| FR-21 | Ruta física /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) | PRD | el adaptador local debe respetar la ruta nominal |
| FR-16 | Foto de perfil (2 MB) | PRD | el perfil también consume el StorageService |
| BD-04 | StorageService como Open Host Service | domain-boundaries | un proveedor expuesto a BC-01 y BC-02 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | PRD | la abstracción habilita migración a S3 sin tocar la lógica |
| AG-01 | Orden de construcción: StorageService precede al editor (OQ-5fa313b6) | domain-boundaries | el OHS debe existir antes del editor (EPIC-07 antes de EPIC-03) |

### constraints
| id | source | description |
|----|--------|-------------|
| C-STORAGE | PRD constraints.technical | filesystem local bajo volúmenes Docker, Adapter/Strategy para S3 |
| C-IMG | PRD NFR-06 | 2 MB máximo, validado en Frontend y Backend (LIT-08/09) |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-NEW-01 | domain-boundaries | los 7 contextos son una inferencia; BC-06 podría fusionarse | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-04 | PRD | Pérdida de imágenes por dependencia de volumen local | volúmenes persistentes + interfaz Adapter/Strategy que habilita migración a S3 (BD-04) |

## decision
chosen: "Integración de datos en 2 patrones: (1) StorageService como Open Host Service (interfaz Adapter/Strategy) que abstrae el proveedor de archivos — implementación local en filesystem /images/YYYY/MM/DD/<uuid>.<ext> hoy, proveedor de objetos (AWS S3) a futuro sin tocar la lógica de negocio; (2) read models proyectados in-process que el sitio público consume vía REST (ADR-002/004)"
rationale: "FR-21 exige la abstracción Adapter/Strategy (BD-04, mitiga RSK-04); los read models proyectados resuelven la visibilidad pública (LIT-16/17) sin acoplar el sitio al modelo de escritura (BD-02)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-06 | Interfaz StorageService + adaptador local | filesystem /images/YYYY/MM/DD/<uuid>.<ext> | FR-21, LIT-10; OHS hacia BC-02 y BC-01 |
| BC-06 | Registro de imágenes en colección images | metadatos + ruta | trazabilidad de subidas (KPI-02) |
| BC-02 | Consumo del OHS para portada y contenido | multipart/form-data | FR-07, FR-21 |
| BC-01 | Consumo del OHS para avatares | multipart/form-data | FR-16 |
| BC-05 | Read models proyectados vía REST | HTTP + JSON | FR-17..FR-20; solo Published (LIT-16) |

### prohibited
| item | rationale |
|------|-----------|
| Conocer el proveedor de archivos desde los consumidores (BC-02/BC-01) | BD-04: cada consumidor no debe conocer el proveedor; solo la interfaz |
| Migración efectiva a S3 en esta versión | fuera de alcance (brief §5.2); solo la interfaz preparada |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Storage embebido en cada contexto (BC-02 y BC-01 escriben archivos directamente) | menos capas | duplica la abstracción; BD-04 lo rechaza | Low | duplica la abstracción exigida por FR-21 |
| ALT-2 | AWS S3 desde el primer día | sin migración futura | contradice el alcance (solo interfaz preparada) y añade dependencia externa | Med | fuera de alcance del brief |
| ALT-3 | ETL/batch de sincronización entre store y read models | desacoplamiento total | innecesario in-process; añade latencia al read path | Med | los flujos son in-process (ADR-004) |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Migración futura a S3 sin tocar la lógica de negocio | FR-21 | interfaz StorageService con adaptador intercambiable |
| Visibilidad pública garantizada en la proyección | FR-19, LIT-16 | read models filtran status+isActive |
| Trazabilidad de subidas | KPI-02 | registro en colección images |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| El filesystem local no escala horizontalmente (multi-nodo) | low | aceptado: despliegue local (ADR-010); la interfaz habilita S3 |
| Doble persistencia (archivo + registro) puede divergir | low | el registro se escribe en la misma operación de subida |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | adaptador local simple |
| Infrastructure | Low | volumen Docker |
| Licensing | Zero | — |
| Training | Low | patrón Adapter estándar |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | rutas servidas por el frontend sin pasar por el API |
| Scalability | neutral | filesystem local; S3 a futuro vía adaptador |
| Reliability | positive | volúmenes persistentes (RSK-04) |
| Security | positive | validación MIME/tamaño en el OHS (ADR-008) |
| Maintainability | positive | un solo punto de integración de almacenamiento |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | divergencia entre archivo físico y registro en colección | low | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Se aprueba la migración efectiva a AWS S3 | extend — implementar el adaptador S3 tras la interfaz existente |
| El volumen de imágenes excede la capacidad del host | revisit — migrar a almacenamiento de objetos |

## diagrams

### integración de almacenamiento
type: Sequence
title: "ADR-012 — Subida de imagen vía StorageService [Figure ADR12-01]"

```plantuml
@startuml
skinparam backgroundColor white
title ADR-012 Image upload via StorageService [Figure ADR12-01]
actor "Author/Editor/Admin" as user
participant "Articles Module" as articles
participant "Storage Module (OHS)" as storage
participant "Local adapter" as adapter
database "Document Store" as db
folder "Volumen /images" as fs

user -> articles: POST articulo con imagen (multipart)
articles -> articles: validar DTO + rol (ADR-008)
articles -> storage: subir via interfaz StorageService
storage -> storage: validar MIME + 2 MB (KPI-02)
storage -> fs: escribir /images/YYYY/MM/DD/<uuid>.<ext>
storage -> db: registrar metadatos en images
storage -> articles: devolver ruta de imagen
articles -> db: persistir articulo con coverImageUrl
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| imagen-almacenada | happy | imagen de hasta 2 MB con MIME permitido | se sube vía StorageService | se almacena en /images/YYYY/MM/DD/<uuid>.<ext> y se registra (FR-21-AC-02) |
| imagen-excedida | unhappy | imagen de más de 2 MB | se intenta subir | el backend rechaza con 400/413 (LIT-09) |
| consumidor-desacoplado | happy | el módulo de artículos necesita guardar una imagen | se revisa su código | solo conoce la interfaz StorageService, nunca el proveedor (BD-04) |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-21 | requirement | gestión de imágenes abstraída |
| BD-02, BD-04 | context | read models y StorageService OHS |
| LIT-10 | constraint | ruta física de imágenes |
| RSK-04 | risk | pérdida de imágenes por volumen local |
| KPI-02 | requirement | cobertura de validación de subidas |
| AG-01 | context | orden de construcción StorageService antes del editor (OQ-5fa313b6) |
