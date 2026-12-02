---
adr: ADR-010
title: "Despliegue local dockerizado con Compose: 4 servicios, volúmenes persistentes y seed idempotente"
status: Proposed
date: 2026-12-01
category: Deployment & Infrastructure
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-001, ADR-003, ADR-005, ADR-009]
technology_subject: "Docker, Docker Compose"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-010: Deployment & Infrastructure

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-22 | Dockerización completa con arranque en un solo comando | PRD | define la topología de despliegue obligatoria |
| FR-04 | Usuario administrador por seed idempotente | PRD | el seed debe ejecutarse en el arranque sin duplicar datos |
| KPI-03 | 1 comando levanta MongoDB, seed, API y frontend | PRD | 4 servicios verificables en entorno limpio |
| RSK-04 | Pérdida de imágenes por volumen local | PRD | volúmenes persistentes obligatorios |
| NFR-03 | Disponibilidad sin SLA comprometido (OQ-6fe32970) | PRD | despliegue local sin objetivo de uptime |
| NFR-02 | Capacidad pendiente (OQ-6834c10c) | PRD | dimensionamiento para carga moderada |

### constraints
| id | source | description |
|----|--------|-------------|
| C-DOCKER | PRD DEP-02, LIT-18 | docker-compose up --build levanta el stack completo (LIT-18) |
| C-VOL | PRD DEP-03 | imágenes en volumen persistente /images/YYYY/MM/DD (LIT-10) |
| C-SEED | PRD FR-04 | seed idempotente del admin (LIT-06) |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-02 | PRD | vistas públicas y backoffice con igual prioridad must_have | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-04 | PRD | Pérdida de imágenes por dependencia de volumen local | volúmenes Docker persistentes para db e /images |
| RSK-03 | PRD | Credenciales semilla conocidas | el seed es idempotente y el cambio de clave (FR-16) es el paso post-arranque |

## decision
chosen: "Docker Compose 5.x con 4 servicios (mongodb, seed, backend, frontend), volúmenes persistentes para datos e imágenes, seed idempotente como job de inicialización, y arranque con docker-compose up --build (LIT-18)"
rationale: "FR-22 y KPI-03 exigen arranque reproducible de 1 comando con los 4 servicios; RSK-04 exige volúmenes persistentes; Compose cubre el caso de estudio sin orquestador (NFR-03 sin SLA, OQ-6fe32970)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-07 | Docker Compose@5.8.1 | docker-compose.yml | orquestación de los 4 servicios (LIT-18) |
| BC-07 | Contenedor mongodb | MongoDB 9.x + volumen | DEP-01; datos persistentes |
| BC-07 | Contenedor seed (job) | script idempotente | FR-04: admin semilla sin duplicar (LIT-06) |
| BC-07 | Contenedor backend | NestJS en Node 22 LTS | API /api/v1 |
| BC-07 | Contenedor frontend | Next.js SSR | sitio público y backoffice |
| BC-06 | Volumen /images | bind/volume Docker | FR-21, DEP-03, LIT-10 |

### prohibited
| item | rationale |
|------|-----------|
| Kubernetes / orquestador completo | caso de estudio local; KPI-03 exige 1 comando, no un clúster |
| Volúmenes efímeros para imágenes | RSK-04 exige persistencia |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Kubernetes (k3s local) | orquestación productiva | complejidad y recursos para un caso de estudio | High | KPI-03 exige 1 comando; sin SLA (OQ-6fe32970) |
| ALT-2 | Procesos nativos sin contenedores | desarrollo directo | rompe FR-22 (dockerización completa) y la reproducibilidad | Low | contradice el mandato del brief |
| ALT-3 | Docker Swarm | orquestación multi-nodo ligera | sin requisito multi-nodo; complejidad extra | Med | un solo host basta para carga moderada (OQ-6834c10c) |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Arranque reproducible en 1 comando | KPI-03, FR-22 | docker-compose up --build levanta los 4 servicios |
| Imágenes y datos sobreviven a recreaciones | RSK-04 | volúmenes persistentes |
| Seed reproducible sin duplicados | FR-04 | job idempotente en el arranque |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Sin alta disponibilidad (un solo host) | medium | aceptado: sin SLA comprometido (OQ-6fe32970) |
| Builds de 2 imágenes alargan el arranque inicial | low | capas de Docker cacheadas; aceptado |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | docker-compose estándar |
| Infrastructure | Low | solo recursos locales |
| Licensing | Zero | Docker Engine + Compose open-source |
| Training | Low | Compose universalmente conocido |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | neutral | sin overhead de orquestador |
| Scalability | negative | un solo host; suficiente para carga moderada (OQ-6834c10c) |
| Reliability | positive | volúmenes persistentes + seed idempotente |
| Security | neutral | red interna de Compose aísla los servicios |
| Maintainability | positive | topología declarativa en un archivo |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | drift entre entornos local y producción futura | low | medium |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| NFR-03 se resuelve con SLA de uptime comprometido | revisit — añadir réplicas y healthchecks con orquestador |
| El volumen /images se llena (NFR-02 resuelto con alto volumen) | extend — migrar a StorageService S3 (ADR-012) |

## diagrams

### topología de despliegue
type: C4_Deployment
title: "ADR-010 — Topología de despliegue Docker [Figure ADR10-01]"

```plantuml
@startuml
!include <C4/C4_Deployment>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Sistema de Gestión de Blog - ADR-010 Deployment Topology [Figure ADR10-01]

Deployment_Node(host, "Host local", "Docker Engine") {
  Deployment_Node(compose, "docker-compose", "4 servicios") {
    Deployment_Node(mongo, "mongodb", "MongoDB 9.x") {
      ContainerDb(mongodb, "Document Store", "volumen mongo-data") #darkblue
    }
    Deployment_Node(seed, "seed job", "script idempotente") {
      Component(seedJob, "Seed idempotente", "script", "Crea admin semilla (FR-04)")
    }
    Deployment_Node(backend, "backend", "NestJS / Node 22") {
      Container(api, "API /api/v1", "NestJS", "Módulos por contexto")
    }
    Deployment_Node(frontend, "frontend", "Next.js / Node 22") {
      Container(web, "Public SSR + Backoffice", "Next.js", "Vistas públicas y backoffice")
    }
  }
}

Rel(seed, mongo, "Inicializa admin semilla", "Mongoose")
Rel(api, mongo, "Read/Write", "Mongoose")
Rel(web, api, "Read models + sesión", "HTTP cookies")
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| arranque-1-comando | happy | repositorio clonado en entorno limpio | se ejecuta docker-compose up --build | MongoDB, seed, API y frontend levantan (FR-22-AC-01, KPI-03) |
| seed-idempotente | happy | base de datos ya inicializada | se re-ejecuta el arranque | el seed no duplica el usuario administrador (FR-04-AC-02) |
| volumen-persistente | unhappy | el contenedor backend se recrea | se revisa el volumen /images | las imágenes persisten (RSK-04) |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-22 | requirement | dockerización completa |
| FR-04 | requirement | seed idempotente |
| DEP-02, DEP-03 | constraint | Docker Compose y almacenamiento local persistente |
| LIT-18 | constraint | comando de arranque |
| RSK-03, RSK-04 | risk | credenciales semilla y pérdida de imágenes |
| KPI-03 | requirement | arranque reproducible |
