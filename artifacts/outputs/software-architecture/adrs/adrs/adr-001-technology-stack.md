---
adr: ADR-001
title: "Adopt TypeScript full-stack con NestJS, Next.js SSR y Tailwind CSS sobre Node.js LTS"
status: Proposed
date: 2026-12-01
category: Technology Stack
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05, BC-06, BC-07]
related_adrs: [ADR-002, ADR-005, ADR-007, ADR-010]
technology_subject: "NestJS, Next.js, Tailwind CSS, Node.js, TypeScript"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-001: Technology Stack

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-24 | Estructura modular desacoplada (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) | PRD | exige un framework con sistema de módulos nativo y DI |
| FR-22 | Dockerización completa con arranque en un solo comando | PRD | el runtime debe empaquetarse en contenedores reproducibles |
| NFR-01 | Búsqueda en tiempo real percibida desde 3 caracteres | PRD | el frontend SSR debe responder con latencia mínima |
| NFR-02 | Capacidad de usuarios y concurrencia (target pendiente, OQ-6834c10c) | PRD | dimensionamiento para caso de estudio con carga moderada |
| FR-25 | Interfaz completamente en español | PRD | el framework de UI debe soportar i18n de mensajes sin fricción |
| ED-01 | BC-01..BC-05 comparten el document store como colecciones separadas | domain-boundaries | el runtime backend debe tener ODM maduro para el store elegido |

### constraints
| id | source | description |
|----|--------|-------------|
| C-STACK | PRD constraints.technical | Stack mandatorio: TypeScript full-stack, API RESTful modular, frontend con SSR, Tailwind Mobile-First, document store con ODM |
| C-REPOS | PRD constraints.organizational | Repositorios independientes backend/ y frontend/ |
| C-LANG | PRD constraints.organizational | Código y documentación técnica en inglés; UI en español |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-01 | PRD | Nivel de competencia técnica de usuarios no especificado; backoffice con complejidad estándar | medium |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-02 | PRD | Contenido malicioso (XSS) a través del editor enriquecido | el framework elegido debe soportar sanitización en pipeline de guardado (resuelta en ADR-008) |

## decision
chosen: "TypeScript full-stack con NestJS 12.x (API), Next.js 16.x App Router SSR (frontend), Tailwind CSS 4.x (estilos) sobre Node.js 22.x LTS"
rationale: "FR-24 exige módulos desacoplados con generación incremental (NestJS DI nativo); NFR-01 exige SSR con SEO (Next.js App Router); el stack es mandatorio del PRD (C-STACK) y las versiones se fijan a líneas LTS/current con fuente citada"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01..BC-04, BC-06, BC-07 | NestJS@12.6.3 | REST/HTTP + class-validator 0.15.x | módulos desacoplados (LIT-19) mapean 1:1 a los servicios BE |
| BC-05 | Next.js@16.4.6 (App Router) | SSR + React Server Components | vistas públicas SSR con SEO (FR-17..FR-20) |
| BC-05 | Tailwind CSS@4.3.5 | utility-first CSS | Mobile-First (NFR-04) con diseño 70/15/15 (LIT-12) |
| BC-01..BC-07 | Node.js@22.23.5 LTS (Jod) | CommonJS/ESM runtime | línea LTS activa con soporte hasta 2027; v20 Iron ya en mantenimiento |
| BC-01..BC-07 | TypeScript@5.x | strict mode | lenguaje único full-stack (C-STACK) |

### prohibited
| item | rationale |
|------|-----------|
| Mezclar frameworks de backend en un mismo servicio (p. ej. Express crudo dentro de un módulo NestJS) | rompe la estructura modular de FR-24 y la validación DTO transversal |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | Express 5.x + React SPA | minimalismo, control total | sin SSR integrado, sin DI, estructura modular manual | Low | no cumple SSR SEO (NFR-01) ni estructura modular declarativa (FR-24) |
| ALT-2 | Fastify 5.x + Remix 2.x | rendimiento HTTP superior, esquemas type-safe | ecosistema de módulos/guards menos maduro para roles jerárquicos | Med | el equipo asume NestJS (LIT-19 ya define módulos NestJS); riesgo de reescribir guards/DTO |
| ALT-3 | Node.js 24.x LTS (Krypton) | línea LTS más reciente | liberada 2026-11-30; ecosistema de librerías nativas aún en adopción | Low | v22 Jod es la LTS madura con soporte activo; menor riesgo de incompatibilidad de dependencias |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| SSR con SEO y primera carga rápida | NFR-01 | App Router con streaming SSR; p99 < 100ms objetivo Core (derived-default) |
| Módulos desacoplados generables incrementalmente | FR-24 | LIT-19 define los 7 módulos; NestJS DI los aísla para pruebas unitarias/e2e |
| Un lenguaje full-stack reduce el costo de entrenamiento | — | TypeScript en backend y frontend |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| Next.js 16.x es línea current (no LTS); breaking changes entre majors | medium | fijar versión exacta en package.json; actualizar en ventanas planificadas |
| Doble build (NestJS + Next.js) alarga el pipeline | low | docker-compose paraleliza builds; aceptado |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | stack único TypeScript, curva conocida |
| Infrastructure | Low | contenedores locales, sin servicios gestionados |
| Licensing | Zero | todo el stack es open-source (MIT) |
| Training | Low | NestJS/Next.js documentados; [Assumption] equipo con experiencia previa |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | positive | SSR + streaming reduce TTFB de vistas públicas (NFR-01) |
| Scalability | neutral | escala vertical por contenedor; suficiente para carga moderada (OQ-6834c10c) |
| Reliability | positive | versiones LTS/current estables con soporte activo |
| Security | positive | sanitización y guards soportados nativamente (NFR-05) |
| Maintainability | positive | estructura modular NestJS = LIT-19 |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | breaking changes de Next.js major | medium | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| NFR-02 se resuelve con un objetivo > 10K TPS concurrentes | revisit — evaluar escalado horizontal del API |
| Next.js 17.x rompe el App Router usado por BC-05 | extend — fijar versión y migrar en ventana planificada |

## compliance
| constraint | source | impact_on_decision |
|-----------|--------|-------------------|
| Stack tecnológico mandatorio del brief | PRD constraints.technical | determina las 4 tecnologías; esta ADR fija solo versiones |

status: "Stack fijado por constraint del PRD; versiones seleccionadas por mérito técnico con fuente citada."

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| stack-versiones-fijadas | happy | el repositorio clonado | se inspeccionan package.json de backend/ y frontend/ | las versiones coinciden con las declaradas en technology_assignments |
| stack-mandatorio | unhappy | se propone sustituir el framework del brief | se evalúa el cambio | la propuesta se rechaza salvo decisión de arquitectura documentada en nueva ADR |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-24 | requirement | estructura modular desacoplada (LIT-19) |
| FR-22 | requirement | dockerización con arranque en un comando |
| NFR-01 | requirement | rendimiento del buscador dinámico |
| NFR-02 | requirement | capacidad y concurrencia (target pendiente OQ-6834c10c) |
| FR-25 | requirement | UI en español |
| BC-01..BC-07 | context | todos los contextos usan el stack |
| LIT-19 | constraint | módulos backend desacoplados |
