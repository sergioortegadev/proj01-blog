---
adr: ADR-011
title: "Sin gateway dedicado: el API NestJS expone directamente /api/v1 y el SSR actúa como BFF de lectura"
status: Proposed
date: 2026-12-01
category: API Gateway / Service Mesh
scope: global
affected_contexts: [BC-01, BC-02, BC-03, "BC-04", "BC-05", "BC-06", "BC-07"]
related_adrs: [ADR-002, ADR-003, ADR-006, ADR-008, ADR-010]
technology_subject: "NestJS API, Next.js SSR (BFF-lite)"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-011: API Gateway / Service Mesh

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-24 | Módulos desacoplados en un solo backend | PRD | un único punto de entrada HTTP ya existe (el API) |
| KPI-03 | Arranque en un comando con 4 servicios | PRD | un gateway añadiría un 5.º contenedor sin requisito que lo justifique |
| NFR-05 | Guards de roles en 100% de rutas | PRD | el control de acceso vive en el API, no en un perímetro |
| BD-05 | Seguridad transversal en BC-07 | domain-boundaries | los guards viven en la capa compartida del monolito |
| C-MONO | Monolito modular (ADR-002/003) | domain-boundaries | no hay servicios múltiples que enrutar |

### constraints
| id | source | description |
|----|--------|-------------|
| C-TOPO | domain-boundaries service_map | 7 BE + 1 FE en un despliegue Compose; sin malla de servicios |
| C-SSR | PRD TERM-02 | el frontend SSR consume read models vía HTTP |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-02 | PRD | Reader es el rol de mayor volumen; el sitio público es el consumidor dominante | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-02 | PRD | XSS vía editor | la sanitización vive en el pipeline del API (ADR-008), no en un perímetro |

## decision
chosen: "No se introduce gateway ni service mesh: el API NestJS expone /api/v1 directamente y el sitio público Next.js SSR actúa como BFF de lectura (agrega read models por vista); el enrutamiento, TLS de desarrollo y CORS se resuelven en la capa del API y del proxy de desarrollo"
rationale: "Con un monolito modular (ADR-002/003) no existen servicios múltiples que un gateway deba federar; los controles transversales ya viven en BC-07 (BD-05); KPI-03 limita la topología a 4 contenedores"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-07 | API NestJS como punto de entrada único | REST /api/v1 | todas las rutas pasan por ValidationPipe + Guards (ADR-008) |
| BC-05 | Next.js SSR como BFF de lectura | fetch server-side | agrega read models de BC-02/03/04 para las vistas públicas (FR-17..FR-20) |
| BC-07 | proxy de desarrollo (compose network) | HTTP interno | sin gateway: el frontend alcanza el API por la red de Compose |

### prohibited
| item | rationale |
|------|-----------|
| API Gateway externo (Kong, Traeﬁk con middleware complejo) | un solo servicio backend; el perímetro añadiría un contenedor sin beneficio (KPI-03) |
| Service mesh (Istio) | no hay servicios múltiples que federar (ADR-003) |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Traefik/Nginx como reverse proxy con TLS | terminación TLS y rate limiting perimetrales | 5.º contenedor; el caso de estudio no declara rate limiting | Med | sin requisito de perímetro; helmet + guards cubren NFR-05 |
| ALT-2 | BFF dedicado independiente del SSR | agregación desacoplada | duplicaría la capa de fetch del SSR para un solo consumidor | Med | el SSR ya actúa como BFF de lectura (ADR-002) |
| ALT-3 | Service mesh con mTLS | seguridad entre servicios | no hay servicios múltiples; overhead de sidecars | High | contradice la topología de 4 servicios |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Topología mínima verificable | KPI-03 | 4 servicios en Compose, sin gateway |
| Controles de seguridad en un solo lugar | NFR-05 | Guards y validación en el API (BD-05) |
| El SSR agrega read models sin exponer el modelo interno | FR-19, FR-20 | BFF de lectura en Next.js |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Sin rate limiting perimetral | medium | aceptado para caso de estudio; helmet cubre cabeceras; revisar si se despliega públicamente |
| El frontend conoce más de un endpoint del API | low | read models por vista limitan la superficie |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | sin componente perimetral que configurar |
| Infrastructure | Zero | sin contenedor adicional |
| Licensing | Zero | — |
| Training | Low | — |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | sin salto de red extra en el read path (NFR-01) |
| Scalability | neutral | un solo API; suficiente para carga moderada |
| Reliability | neutral | menos componentes que fallar |
| Security | neutral | los controles viven en el API (BD-05); sin perímetro dedicado |
| Maintainability | positive | topología mínima |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | exposición directa del API si se despliega sin proxy endurecido | low | medium |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Se despliega en entorno expuesto a internet | revisit — añadir reverse proxy con TLS y rate limiting |
| Se extrae un módulo como servicio independiente (ADR-003 trigger) | extend — introducir gateway para federar rutas |

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| ruta-unica-api | happy | cualquier consumidor del API | inspecciona la topología | todas las rutas pasan por el API NestJS bajo /api/v1 sin gateway intermedio |
| sin-contenedor-extra | unhappy | se revisa docker-compose | se cuentan los servicios | existen exactamente 4 servicios (mongodb, seed, backend, frontend); sin gateway (KPI-03) |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-24 | requirement | estructura modular desacoplada |
| KPI-03 | requirement | arranque en un comando |
| BD-05 | context | seguridad transversal en BC-07 |
| ADR-002, ADR-003 | related_adr | monolito modular y descomposición |
| BC-05 | context | SSR como BFF de lectura |
