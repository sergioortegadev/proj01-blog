---
adr: ADR-006
title: "API RESTful versionada bajo /api/v1 con contratos DTO validados"
status: Proposed
date: 2026-12-01
category: API Design
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06]
related_adrs: [ADR-001, ADR-002, ADR-003, ADR-004, ADR-007, ADR-008]
technology_subject: "REST/HTTP, class-validator"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-006: API Design

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-01 | Sesión JWT en cookies HTTP-only compatibles con SSR | PRD | el API debe aceptar autenticación por cookie, no solo header |
| FR-19 | Listado paginado con filtros por Categoría y Tags | PRD | convenciones de paginación/filtrado en query string |
| FR-20 | Buscador dinámico desde 3 caracteres | PRD | endpoint de búsqueda ligero para el sitio público |
| FR-21 | Subida de imágenes con límite 2 MB y errores 400/413 (LIT-09) | PRD | contrato multipart con códigos de error definidos |
| NFR-05 | Validación estricta de DTOs en todos los endpoints | PRD | pipeline de validación transversal obligatorio |
| FR-25 | Mensajes de error visibles en español | PRD | el contrato de errores debe soportar mensajes localizados |

### constraints
| id | source | description |
|----|--------|-------------|
| C-REST | PRD scope | API RESTful modular en NestJS |
| C-CODE | PRD constraints.organizational | endpoints y código en inglés; mensajes de UI en español |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-01 | PRD | usuarios con complejidad estándar de backoffice | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-02 | PRD | XSS vía editor enriquecido | el contrato de guardado exige contenido sanitizado (ADR-008) |

## decision
chosen: "REST/HTTP versionado bajo /api/v1, recursos por contexto (auth, users, articles, taxonomies, comments, notifications, images), DTOs validados con class-validator, paginación por query string y errores RFC 7807-style en español"
rationale: "FR-01 exige cookies HTTP-only compatibles con SSR; NFR-05 exige validación estricta en todos los endpoints; la versión /api/v1 permite evolucionar contratos sin romper el sitio público"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01 | /api/v1/auth, /api/v1/users | REST + JWT cookies HTTP-only | FR-01..FR-05, FR-16 |
| BC-02 | /api/v1/articles | REST + query pagination | FR-06..FR-08; slug único (LIT-23) |
| BC-03 | /api/v1/taxonomies, /api/v1/featured | REST | FR-09, FR-10, FR-14 |
| BC-04 | /api/v1/comments, /api/v1/notifications, /api/v1/likes, /api/v1/favorites | REST | FR-11..FR-13, FR-15 |
| BC-05 | consumo de read models vía fetch SSR | HTTP + cookies | FR-17..FR-20; 404 para no publicados (LIT-17) |
| BC-06 | /api/v1/images | multipart/form-data | FR-21; 400/413 en exceso de 2 MB (LIT-09) |

### prohibited
| item | rationale |
|------|-----------|
| GraphQL | el brief exige API RESTful; una capa GraphQL añade superficie sin requisito que la justifique |
| Autenticación por header Authorization en el sitio público | las cookies HTTP-only son el mecanismo compatible con SSR (LIT-20) |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | GraphQL federation | consultas agregadas flexibles | contradice el mandato REST del brief; curva extra | Med | C-REST del brief |
| ALT-2 | RPC interno (gRPC) entre módulos | rendimiento binario | innecesario in-process; complejidad de tooling | Med | los módulos comparten proceso (ADR-003) |
| ALT-3 | API sin versionar (/api/articles) | URLs más cortas | cambios de contrato rompen el sitio público y el backoffice | Low | /api/v1 aísla la evolución del contrato |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Contratos predecibles para SSR y backoffice | FR-19, FR-20 | recursos REST con paginación/filtrado estándar |
| Validación transversal uniforme | NFR-05 | class-validator en todos los DTOs (NFR-05) |
| Evolución de contratos sin romper consumidores | — | prefijo /api/v1 |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Over-fetching en vistas específicas del sitio público | low | read models dedicados por vista (ADR-002) |
| Versionado añade prefijo a todas las rutas | low | aceptado; costo mínimo |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | convenciones REST estándar |
| Infrastructure | Zero | sin componentes adicionales |
| Licensing | Zero | — |
| Training | Low | REST universalmente conocido |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | read models por vista evitan sobre-traer datos (NFR-01) |
| Scalability | neutral | REST sin estado escala horizontalmente |
| Reliability | positive | errores tipificados (400/401/403/404/413) |
| Security | positive | DTOs validados + guards por ruta (NFR-05) |
| Maintainability | positive | contratos explícitos por módulo |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | drift entre DTOs del backend y tipos del frontend | medium | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Un endpoint público acumula > 3 consumidores con necesidades divergentes | extend — versionar /api/v2 para ese recurso |
| Se añade un cliente móvil nativo | revisit — evaluar BFF dedicado |

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| paginado-filtrable | happy | artículos Published existentes | se solicita /api/v1/articles?page=2&category=x&tags=y | la respuesta es paginada y filtrada según query string |
| dto-invalido-rechazado | unhappy | un payload sin campos obligatorios | se envía a cualquier endpoint | la validación de DTO lo rechaza con 400 y mensaje en español |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-01 | requirement | sesión JWT en cookies HTTP-only |
| FR-19, FR-20, FR-21 | requirement | listado, buscador, subida de imágenes |
| NFR-05 | requirement | validación estricta de DTOs |
| LIT-09, LIT-20 | constraint | códigos de error y cookies |
| BC-01..BC-06 | context | consumidores y productores del API |
