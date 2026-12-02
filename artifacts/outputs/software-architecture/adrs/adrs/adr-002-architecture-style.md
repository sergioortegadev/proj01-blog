---
adr: ADR-002
title: "Arquitectura headless con CQRS-lite: sitio público SSR como read model del núcleo editorial"
status: Proposed
date: 2026-12-01
category: Architecture Style
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05]
related_adrs: [ADR-001, ADR-003, ADR-004, ADR-005, ADR-006]
technology_subject: "Next.js SSR"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-002: Architecture Style

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-19 | Listado público paginado con filtros, solo Published | PRD | exige un read model optimizado para lectura pública |
| FR-06-AC-02 | Acceso directo a artículo no publicado devuelve 404 (LIT-17) | PRD | la visibilidad pública debe filtrarse en la proyección, no en la vista |
| NFR-01 | Búsqueda en tiempo real percibida desde 3 caracteres | PRD | las lecturas públicas deben optimizarse independientemente del modelo de escritura |
| BD-02 | Public Discovery como read model (CQRS-lite) | domain-boundaries | decisión de frontera que esta ADR formaliza |
| ASM-02 | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | PRD | el sitio público es el camino de lectura dominante (OQ-a48d80bf) |

### constraints
| id | source | description |
|----|--------|-------------|
| C-HEADLESS | PRD scope | Arquitectura headless: gestión (API) separada de presentación (sitio público SSR) |
| C-SEO | PRD (TERM-02) | SSR obligatorio para SEO y primera carga |
| C-MODULAR | PRD FR-24 | módulos desacoplados para generación incremental |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-02 | PRD | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-01 | PRD | Comentarios sin aprobación previa exponen contenido inapropiado | el read model público expone solo comentarios activos; moderación posterior (ADR-004) |

## decision
chosen: "Headless CMS: monolito modular NestJS (write side) + sitio público Next.js SSR que consume read models de solo lectura (CQRS-lite, sin bus de eventos dedicado)"
rationale: "BD-02 del análisis de dominios exige que solo Published sea visible (LIT-16) y que el 404 se resuelva en la proyección; un monolito modular con proyecciones de lectura evita la complejidad de un sistema distribuido para un caso de estudio (NFR-02 pendiente, OQ-6834c10c)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-02, BC-03, BC-04 | Monolito modular (módulos NestJS) | REST/HTTP interno | write side con transacciones fuertes por colección |
| BC-05 | Next.js App Router SSR | HTTP + JSON read models | proyecciones de solo lectura; consistencia eventual aceptable (BD-02) |
| BC-01 | Módulo Auth/Users NestJS | JWT cookies HTTP-only | sesión compartida con SSR vía cookies (LIT-20) |

### prohibited
| item | rationale |
|------|-----------|
| Microservicios con despliegue independiente por contexto | caso de estudio local Docker; la complejidad operativa no está justificada por NFR-02 (carga moderada) |
| Bus de eventos externo dedicado | los flujos identificados no requieren saga ni coordinador (domain-boundaries: 0 sagas) |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Microservicios por bounded context | escalado independiente por contexto | 7 servicios con overhead operativo (7 contenedores + orquestación) para carga moderada | High | sobre-ingeniería para un caso de estudio; KPI-03 exige arranque de 1 comando |
| ALT-2 | Monolito sin separación read/write | simplicidad máxima | acopla la visibilidad pública al modelo de escritura; contradice BD-02 | Low | el listado público filtraría en cada consulta; el 404 (LIT-17) se resolvería en el render |
| ALT-3 | Monolito modular + SSR directo al store | menos capas | el frontend conocería el esquema de persistencia; rompe el contrato de read models | Low | viola la frontera Customer-Supplier BC-02→BC-05 del context map |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Solo Published visible públicamente, garantizado en la proyección | FR-19, LIT-16 | el read model filtra status+isActive; el 404 (LIT-17) es determinista |
| Escritura y lectura evolucionan por separado | — | módulos de escritura aislados de las proyecciones públicas |
| Arranque reproducible en un comando | KPI-03 | 3 contenedores (db, api, web) + seed |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Consistencia eventual entre publicación y visibilidad pública | low | aceptada: la proyección se actualiza en el mismo request de publicación (in-process) |
| Doble modelo (write/read) duplica mapeos | low | las proyecciones se derivan con transformadores simples |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | CQRS-lite sin infraestructura de eventos dedicada |
| Infrastructure | Low | un solo despliegue monolítico + frontend |
| Licensing | Zero | sin componentes con licencia |
| Training | Low | patrón CQRS-lite documentado |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | lecturas públicas optimizadas sin joins de escritura |
| Scalability | positive | el sitio público escala independientemente del write side |
| Reliability | positive | fallo del frontend SSR no corrompe el write side |
| Security | positive | la visibilidad se aplica en la proyección, no en la vista |
| Maintainability | positive | fronteras de módulo explícitas (FR-24) |

### complexity_and_risk
score: Medium

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | divergencia write/read model si las proyecciones no se actualizan en el flujo de publicación | low | medium |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| NFR-02 se resuelve con objetivo de alta concurrencia en escritura | revisit — evaluar extracción de BC-02 como servicio |
| Aparece un segundo canal de consumo (p. ej. app móvil) | extend — formalizar contratos de read model versionados |

## compliance
| constraint | source | impact_on_decision |
|-----------|--------|-------------------|
| Headless CMS + SSR del brief | PRD project_info | define la separación gestión/presentación |

status: "No organizational constraints provided; based on technical merit."

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| solo-publicado-visible | happy | un artículo en estado Published con isActive true | se solicita por URL pública | el read model lo sirve y el sitio lo renderiza |
| no-publicado-404 | unhappy | un artículo Draft, Archived o con isActive false | se accede por URL directa | el sitio devuelve 404 Not Found (LIT-17) |

## references
| source_id | type | description |
|-----------|------|-------------|
| BD-02 | context | Public Discovery como read model (CQRS-lite) |
| FR-19 | requirement | listado público paginado |
| FR-06-AC-02 | requirement | 404 para no publicados |
| NFR-01 | requirement | rendimiento del buscador |
| BC-02, BC-05 | context | write side y read model |
| LIT-16, LIT-17 | constraint | visibilidad pública y 404 |
