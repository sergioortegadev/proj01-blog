---
adr: ADR-008
title: "Seguridad transversal: sanitización XSS en pipeline, Guards de roles y validación DTO/MIME"
status: Proposed
date: 2026-12-01
category: Security Architecture
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-001, ADR-003, ADR-005, ADR-006, ADR-007]
technology_subject: "sanitize-html, class-validator, Guards de roles NestJS, helmet"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-008: Security Architecture

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-23 | Sanitización XSS, Guards de roles, validación DTO, validación MIME/tamaño | PRD | define los 4 controles transversales obligatorios |
| NFR-05 | 100% contenido sanitizado; 100% rutas protegidas; DTOs estrictos; MIME/tamaño en 100% de subidas | PRD | objetivos verificables (KPI-01, KPI-02) |
| RSK-01 | Comentarios sin aprobación previa | PRD | la moderación posterior requiere trazabilidad de autoría |
| RSK-02 | Contenido malicioso (XSS) vía editor enriquecido | PRD | sanitización obligatoria antes de persistir |
| BD-05 | Seguridad como contexto transversal (BC-07) | domain-boundaries | los controles viven en la capa compartida, no duplicados por contexto |

### constraints
| id | source | description |
|----|--------|-------------|
| C-SEC | PRD NFR-05 | sanitización 100%, guards 100%, DTO 100%, MIME 100% |
| C-ROLES | PRD LIT-01 | jerarquía de 4 roles: Reader < Author < Editor < Admin |
| C-IMG | PRD NFR-06 | 2 MB máximo por imagen, validado en Frontend y Backend (LIT-08/09) |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-01 | PRD | usuarios con perfil general; la seguridad no debe depender de su criterio | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-02 | PRD | Contenido malicioso (XSS) a través del editor enriquecido | sanitización obligatoria en backend antes de persistir (KPI-01) |
| RSK-01 | PRD | Comentarios sin aprobación previa | moderación posterior con trazabilidad de autoría y soft delete |

## decision
chosen: "Defensa en profundidad en 4 capas transversales: (1) sanitización de HTML del editor con sanitize-html 2.x en el pipeline de guardado antes de persistir; (2) Guards de roles jerárquicos (Reader<Author<Editor<Admin) en toda ruta protegida; (3) validación estricta de DTOs con class-validator 0.15.x en todos los endpoints; (4) validación MIME+tamaño (2 MB) en 100% de subidas; cabeceras de seguridad con helmet 8.x"
rationale: "NFR-05 y KPI-01/KPI-02 exigen cobertura 100% verificable; BD-05 sitúa los controles en el contexto transversal BC-07 para que ningún módulo los duplique ni los omita (FR-24)"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-07 | sanitize-html@2.18.2 | whitelist de etiquetas/atributos | FR-23-AC-01, KPI-01: sanitización antes de persistir |
| BC-07 | Guards de roles NestJS | decorador @Roles + guard global | FR-23-AC-02, NFR-05: 100% rutas protegidas |
| BC-07 | class-validator@0.15.1 | ValidationPipe global | NFR-05: DTOs estrictos en todos los endpoints |
| BC-06 | validación MIME + límite 2 MB | multer fileFilter + class-validator | FR-23-AC-03, NFR-06, KPI-02 |
| BC-01..BC-07 | helmet@8.3.0 | cabeceras HTTP de seguridad | endurecimiento transversal del API |

### prohibited
| item | rationale |
|------|-----------|
| Confiar en la sanitización del cliente como única capa | RSK-02 exige sanitización en backend antes de persistir |
| Persistir HTML sin pasar por el pipeline de sanitización | KPI-01 exige 100% de cobertura |
| Aceptar MIME declarado por el cliente sin verificación | FR-23-AC-03 exige validación MIME/tamaño en backend |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Sanitización solo en frontend | experiencia de edición inmediata | el backend persistiría HTML no verificado; RSK-02 sin mitigar | Low | la sanitización debe ser obligatoria en backend (NFR-05) |
| ALT-2 | Contenido en Markdown plano (sin HTML) | superficie XSS mínima | el brief exige editor WYSIWYG con HTML/JSON (FR-07) | Med | contradice FR-07 |
| ALT-3 | WAF/servicio externo de filtrado | protección perimetral | costo y complejidad injustificados para caso de estudio | High | la sanitización en pipeline cubre KPI-01 |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| 100% del contenido del editor sanitizado antes de persistir | NFR-05, KPI-01 | pipeline de guardado con sanitize-html |
| 100% de rutas protegidas por Guards de roles | NFR-05 | guard global + decoradores por rol (LIT-01) |
| 100% de subidas validadas en MIME y tamaño | NFR-06, KPI-02 | validación en Frontend y Backend |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| La whitelist de sanitize-html puede degradar formato legítimo del editor | medium | mantener la whitelist sincronizada con el editor WYSIWYG; pruebas de regresión |
| Doble validación (FE+BE) duplica lógica de política | low | aceptado: es requisito explícito (FR-02, NFR-06) |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Med | whitelist de sanitización + guards en cada módulo |
| Infrastructure | Zero | librerías embebidas |
| Licensing | Zero | open-source |
| Training | Low | class-validator y guards son estándar NestJS |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | neutral | sanitización O(longitud de contenido) en guardado |
| Scalability | neutral | — |
| Reliability | positive | rechazo temprano de payloads malformados |
| Security | positive | 4 capas: sanitización, guards, DTO, MIME (NFR-05) |
| Maintainability | positive | controles centralizados en BC-07 (BD-05) |

### complexity_and_risk
score: Medium

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | bypass de sanitización por vector no contemplado en la whitelist | low | high |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Se detecta un vector XSS que atraviesa la whitelist | revisit — endurecer whitelist o migrar a renderizado sin HTML crudo |
| Se añaden roles nuevos a LIT-01 | extend — actualizar la jerarquía del guard |

## diagrams

### zonas de seguridad
type: Security
title: "ADR-008 — Zonas de seguridad y controles transversales [Figure ADR8-01]"

```plantuml
@startuml
skinparam backgroundColor white
title ADR-008 Security zones [Figure ADR8-01]
rectangle "Zona pública" {
  actor "Visitante / Reader" as user
  [Next.js SSR] as web
}
rectangle "Zona de aplicación" {
  [ValidationPipe global (DTO)] as pipe
  [Roles Guard] as guard
  [Sanitización XSS (sanitize-html)] as sanitize
  [API NestJS (módulos)] as api
}
rectangle "Zona de datos" {
  database "MongoDB" as db #darkblue
  folder "Volumen /images" as fs
}

user -> web: HTTPS
web -> pipe: request con cookies HTTP-only
pipe -> guard: payload validado
guard -> api: rol verificado (LIT-01)
api -> api: sanitizar HTML del editor (KPI-01)
api -> db: persistir contenido sanitizado
api -> fs: imagen validada MIME + 2 MB (KPI-02)
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| xss-sanitizado | happy | contenido con script malicioso desde el editor | se guarda el artículo | el HTML se sanitiza antes de persistir (FR-23-AC-01, KPI-01) |
| ruta-protegida | unhappy | petición sin el rol requerido | accede a una ruta protegida | el Guard de roles deniega el acceso (FR-23-AC-02) |
| mime-invalido | unhappy | archivo con MIME no permitido | se intenta subir | la subida es rechazada por validación MIME/tamaño (FR-23-AC-03) |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-23 | requirement | seguridad de contenido y rutas |
| NFR-05, NFR-06 | requirement | seguridad de aplicación y límite de imágenes |
| KPI-01, KPI-02 | requirement | cobertura de sanitización y validación de subidas |
| RSK-01, RSK-02 | risk | comentarios sin aprobación y XSS |
| BD-05 | context | seguridad como contexto transversal |
| LIT-01 | constraint | jerarquía de roles |
