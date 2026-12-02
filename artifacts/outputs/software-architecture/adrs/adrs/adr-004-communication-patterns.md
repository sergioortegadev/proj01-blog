---
adr: ADR-004
title: "Comunicación REST/HTTP síncrona intra-monolito con eventos de dominio in-process"
status: Proposed
date: 2026-12-01
category: Communication Patterns
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-002, ADR-003, ADR-005, ADR-006, ADR-012]
technology_subject: "NestJS EventEmitter, REST/HTTP"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-004: Communication Patterns

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-15 | Notificaciones internas al crearse un comentario | PRD | requiere reacción desacoplada al evento CommentCreated |
| FR-12-AC-02 | Favoritos dejan de mostrarse cuando el artículo pasa a Archived o se elimina | PRD | exige propagación del cambio de estado hacia las interacciones |
| FR-18 | Portada renderiza los 3 destacados curados | PRD | la curación debe alcanzar al sitio público con consistencia eventual aceptable |
| ED-01 | 0 sagas identificadas en el análisis de coordinación | domain-boundaries | ningún flujo requiere compensación distribuida |
| NFR-01 | Búsqueda en tiempo real percibida (umbral pendiente, OQ-be74517a) | PRD | el read path público debe ser síncrono y directo |

### constraints
| id | source | description |
|----|--------|-------------|
| C-MONO | domain-boundaries | monolito modular (ADR-002): las relaciones BC-02→BC-03/04/05 son in-process |
| C-SSR | PRD (TERM-02) | el sitio público SSR consume read models vía HTTP |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-02 | PRD | Reader es el rol de mayor volumen; vistas públicas prioritarias | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-01 | PRD | Comentarios sin aprobación previa exponen contenido inapropiado | la notificación inmediata (in-process, FR-15) habilita reacción rápida; moderación posterior vía contrato |

## decision
chosen: "REST/HTTP síncrono entre frontend y API; eventos de dominio in-process (EventEmitter de NestJS) para los flujos CommentCreated→Notification y cambios de estado de artículo; sin bus de mensajes externo"
rationale: "El análisis de coordinación identifica 0 sagas y 4 flujos por coreografía sin compensación; en un monolito modular (ADR-002/003) los eventos in-process dan el desacoplamiento necesario sin infraestructura de mensajería (KPI-03)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-05 → BC-01..BC-04 | REST/HTTP + JSON | fetch SSR con cookies de sesión | read models y validación de sesión (LIT-20) |
| BC-04 | EventEmitter2 de NestJS | eventos in-process | CommentCreated → NotificationCreated (FR-15) sin acoplar módulos |
| BC-02 | EventEmitter2 de NestJS | eventos in-process | ArticlePublished/Archived → filtrado de favoritos (FR-12) y proyecciones |
| BC-03 → BC-04 | llamada in-process al contrato de moderación | REST interno | moderación opera sobre comentarios (BD-03) |
| BC-06 → BC-02/BC-01 | REST/HTTP (OHS) | multipart/form-data | subida de imágenes al editor y avatares (FR-21) |

### prohibited
| item | rationale |
|------|-----------|
| Message broker externo (RabbitMQ, Kafka) | 0 sagas y carga moderada; la infraestructura no está justificada (KPI-03) |
| WebSockets para notificaciones | la campanita (FR-15) se refresca por polling/SSR; tiempo real estricto no requerido |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Redis Pub/Sub como bus ligero | persistencia de eventos entre procesos | componente extra en docker-compose; sin consumidores externos hoy | Med | sobre-ingeniería para 0 sagas |
| ALT-2 | BullMQ (colas sobre Redis) | reintentos y backoff nativos | añade Redis + workers; los flujos son in-context | Med | la notificación es política in-context (choreography interna) |
| ALT-3 | Llamadas síncronas directas entre módulos (sin eventos) | trazabilidad simple | acopla Comments a Notifications y Articles a favoritos; rompe FR-24 | Low | viola el desacoplamiento modular exigido |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Notificaciones inmediatas sin acoplamiento | FR-15 | evento in-process emitido en la misma transacción de comentario |
| Stack dockerizable en un comando | KPI-03 | sin broker: 3 contenedores (db, api, web) |
| Latencia de lectura pública mínima | NFR-01 | read models servidos síncronamente por la API |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Eventos in-process no sobreviven a un reinicio del proceso | low | aceptado: los eventos son derivables del estado persistido (contador de notificaciones se recalcula) |
| Sin garantía de entrega entre módulos | low | los consumidores son idempotentes y el estado fuente es la verdad |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | EventEmitter2 nativo de NestJS |
| Infrastructure | Zero | sin componentes adicionales |
| Licensing | Zero | open-source |
| Training | Low | patrón documentado por el framework |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | sin salto de red en el write path |
| Scalability | neutral | escala vertical; suficiente para carga moderada |
| Reliability | neutral | eventos no persistentes; estado fuente en el store |
| Security | neutral | sin canales nuevos que proteger |
| Maintainability | positive | módulos desacoplados por eventos tipados |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | pérdida de evento en crash entre commit y emisión | low | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Se introduce un flujo que requiera saga o compensación | revisit — introducir outbox pattern + broker |
| NFR-02 se resuelve con objetivo que exceda un solo nodo API | extend — migrar eventos a Redis Pub/Sub |

## diagrams

### flujo de eventos in-process
type: Sequence
title: "ADR-004 — Comentario, notificación y moderación [Figure ADR4-01]"

```plantuml
@startuml
skinparam backgroundColor white
title ADR-004 Comment -> Notification flow [Figure ADR4-01]
actor "Usuario autenticado" as user
participant "Comments Module" as comments
participant "Notifications Module" as notifications
participant "Taxonomies Module (moderacion)" as moderation
database "Document Store" as db

user -> comments: POST comentario (articulo Published)
comments -> db: persist Comment
comments -> comments: emit CommentCreated (in-process)
comments -> notifications: handler crea Notification
notifications -> db: persist Notification
user -> moderation: responder / eliminar comentario
moderation -> comments: operacion via contrato de moderacion
moderation -> db: soft delete del comentario
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| notificacion-inmediata | happy | un comentario creado en un artículo Published | se emite CommentCreated | se genera notificación para autor y editores/admins (FR-15-AC-01) |
| evento-sin-broker | unhappy | el contenedor backend se reinicia | se revisa la infraestructura | ningún mensaje queda huérfano en un broker; el estado se recalcula del store |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-15 | requirement | notificaciones internas |
| FR-12 | requirement | filtrado de favoritos por estado |
| FR-18 | requirement | portada con destacados |
| BD-03 | context | moderación vía contrato |
| event_flow_summary | context | 0 sagas, 4 flujos por coreografía |
| NFR-01 | requirement | latencia de búsqueda (OQ-be74517a) |
