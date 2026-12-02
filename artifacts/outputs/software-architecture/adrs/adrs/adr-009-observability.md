---
adr: ADR-009
title: "Observabilidad con logging estructurado por contexto y logs de Docker, sin stack externo"
status: Proposed
date: 2026-12-01
category: Observability
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-001, ADR-004, ADR-008, ADR-010]
technology_subject: "pino, Docker logs"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-009: Observability

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| NFR-01 | Búsqueda en tiempo real percibida (umbral pendiente, OQ-be74517a) | PRD | el read path público debe poder medirse (p99) |
| NFR-03 | Disponibilidad del servicio (SLA pendiente, OQ-6fe32970) | PRD | sin SLA comprometido, la observabilidad se limita a logs accesibles |
| nfr_matrix | logs de autenticación (BC-01), pipeline de guardado (BC-02), moderación (BC-03), contador de notificaciones (BC-04), SSR logs (BC-05), upload logs (BC-06), stack logs (BC-07) | domain-boundaries | cada contexto declara qué debe observarse |
| KPI-03 | Arranque reproducible en un comando | PRD | el stack de observabilidad no puede añadir contenedores |

### constraints
| id | source | description |
|----|--------|-------------|
| C-LOCAL | PRD constraints.technical | despliegue local Docker; sin servicios gestionados ni SaaS declarados |
| C-LOGS | domain-boundaries nfr_matrix | logs por contexto: auth, guardado, moderación, notificaciones, SSR, uploads, stack |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-02 | PRD | Reader es el rol de mayor volumen; el read path público es el más observado | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-01 | PRD | Comentarios inapropiados expuestos | los logs de moderación (BC-03) permiten auditar reacciones |
| RSK-03 | PRD | Credenciales semilla conocidas | los logs de autenticación (BC-01) registran intentos sin excluir credenciales en claro |

## decision
chosen: "Logging estructurado JSON con pino 10.x en el API (request id, contexto, usuario, latencia) y logs de contenedor Docker como agregación; sin ELK ni SaaS de monitoreo"
rationale: "KPI-03 exige arranque de 1 comando (sin stack ELK); el nfr_matrix del análisis de dominios solo exige logs por contexto; pino es el logger estándar de rendimiento en el runtime elegido (ADR-001)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01 | pino request logging | JSON por request | logs de autenticación (nfr_matrix BC-01) |
| BC-02 | pino + contexto de pipeline | JSON estructurado | logs del pipeline de guardado (KPI-01) |
| BC-03 | pino | JSON | logs de moderación |
| BC-04 | pino | contador de notificaciones observable | contador de notificaciones (nfr_matrix) |
| BC-05 | logs SSR de Next.js | stdout del contenedor | SSR logs (nfr_matrix) |
| BC-06 | pino | JSON por subida | upload logs (KPI-02) |
| BC-07 | pino + docker logs | agregación por contenedor | stack logs; sin componentes extra (KPI-03) |

### prohibited
| item | rationale |
|------|-----------|
| Stack ELK completo en docker-compose | añade 3+ contenedores; contradice KPI-03 y la carga moderada (OQ-6834c10c) |
| SaaS de APM (Datadog, New Relic) | sin presupuesto ni requisito declarado; costo recurrente |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | ELK stack dockerizado | búsqueda y dashboards de logs | 3 contenedores extra, memoria elevada | High | KPI-03 exige arranque simple; sin SLA que lo justifique (OQ-6fe32970) |
| ALT-2 | Datadog SaaS | APM completo out-of-the-box | costo por host; datos fuera del entorno local | High | sin presupuesto declarado (PRD constraints.budget pendiente) |
| ALT-3 | console.log sin estructura | cero dependencias | logs no consultables; sin correlación por request | Low | los logs por contexto del nfr_matrix requieren estructura |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Logs estructurados por contexto | — | cada módulo registra con contexto tipado (auth, guardado, moderación, uploads) |
| Arranque sin componentes extra | KPI-03 | docker-compose sin stack de observabilidad |
| Medición de latencia del read path público | NFR-01 | request logging con latencia por endpoint |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Sin métricas agregadas ni alertas automáticas | medium | aceptado: sin SLA comprometido (OQ-6fe32970); docker logs + grep cubren el caso de estudio |
| Logs no persistentes entre recreaciones de contenedor | low | aceptado para caso de estudio; volúmenes de log opcionales |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | pino integrado con NestJS |
| Infrastructure | Zero | sin componentes adicionales |
| Licensing | Zero | pino MIT |
| Training | Low | API de pino simple |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | pino es el logger de menor overhead del ecosistema |
| Scalability | neutral | logs por contenedor; sin agregación central |
| Reliability | neutral | sin pipeline de logs que falle |
| Security | positive | sin datos personales en logs (confidencialidad); hashing nunca logueado |
| Maintainability | positive | formato JSON consultable con jq |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Organizational | sin alertas, un incidente se detecta solo por reporte humano | medium | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| OQ-6fe32970 se resuelve con un SLA comprometido | revisit — añadir métricas Prometheus + alertas |
| El diagnóstico por logs supera la capacidad de grep | extend — añadir Loki o similar |

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| log-por-request | happy | cualquier request al API | se procesa | se emite una línea JSON con request id, usuario, ruta y latencia |
| sin-secreto-en-logs | unhappy | un request de login fallido | se revisan los logs | la contraseña nunca aparece en el log; solo el intento y su resultado |

## references
| source_id | type | description |
|-----------|------|-------------|
| KPI-03 | requirement | arranque en un comando |
| NFR-01 | requirement | latencia del buscador (OQ-be74517a) |
| NFR-03 | requirement | disponibilidad (SLA pendiente, OQ-6fe32970) |
| nfr_matrix | context | logs por contexto (BC-01..BC-07) |
| BC-01..BC-07 | context | todos los contextos emiten logs |
