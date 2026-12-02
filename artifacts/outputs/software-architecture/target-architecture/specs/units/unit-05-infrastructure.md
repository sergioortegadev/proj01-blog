# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-05: Infrastructure Architecture
unit_id: UNIT-05
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-010, ADR-011, ADR-012

---

## specifications

### SPEC-05-01: Despliegue local dockerizado (4 servicios)
- scope: Topología de despliegue con Docker Compose; arranque reproducible en 1 comando (KPI-03)
- services: SVC-07-BE, todos
- technology: Docker Compose 5.x | adr_ref: ADR-010
- configuration:
  - servicios: mongodb (MongoDB 9.x), seed (job idempotente Node.js), backend (NestJS 12.x sobre Node.js 22.x LTS), frontend (Next.js 16.x SSR)
  - arranque: docker-compose up --build levanta el stack completo con seed idempotente (KPI-03)
  - sin_gateway: sin contenedor extra de gateway o proxy; el API expone /api/v1 directamente (ADR-011)
  - verificacion: ejecución en entorno limpio y verificación de los 4 servicios (KPI-03)
- nfr_refs: NFR-02, NFR-03
- status: complete
- source: ADR-010, ADR-011; foundation:deployment [Figure 7]; PRD:FR-22, KPI-03

### SPEC-05-02: Volúmenes persistentes
- scope: Persistencia de datos e imágenes entre reinicios del stack
- services: SVC-07-BE, SVC-06-BE
- technology: Docker volumes | adr_ref: ADR-010, ADR-012
- configuration:
  - datos: volumen persistente para MongoDB (colecciones por contexto)
  - imagenes: volumen persistente para binarios de imágenes vía StorageService (mitiga RSK-04)
  - seed: idempotente - re-ejecutar no duplica el admin semilla (FR-04)
- nfr_refs: NFR-06
- status: complete
- source: ADR-010, ADR-012; PRD:FR-04, RSK-04

### SPEC-05-02: Escalado y recursos
- scope: Política de escalado del caso de estudio; sin orquestador
- services: SVC-07-BE
- technology: Docker Compose 5.x | adr_ref: ADR-010
- configuration:
  - escalado: vertical (recursos del host); sin auto-scaling (Compose no orquesta réplicas multi-host)
  - capacidad: dimensionado para carga moderada (EA-02; targets NFR-02 derived-defaults, OQ-6834c10c)
  - limitacion_conocida: Compose puntúa bajo en escalabilidad (scoring ADR-010); Kubernetes descartado por complejidad para el caso de estudio
- nfr_refs: NFR-02
- status: complete
- source: ADR-010 (evaluation_matrix, scoring_detail); foundation:quality_attribute_priorities

### SPEC-05-03: Entornos y configuración
- scope: Entornos soportados y configuración por entorno
- services: SVC-07-BE
- technology: Docker Compose 5.x + variables de entorno | adr_ref: ADR-010
- configuration:
  - entornos: local (Docker Compose) como entorno único del alcance; localhost y producción comparten configuración de cookies (ADR-007)
  - configuracion: variables de entorno para URI de MongoDB, secretos JWT y modo de logging; sin secretos en el repositorio
  - reproducibilidad: build determinista por Dockerfile por servicio; seed idempotente en el arranque
- nfr_refs: NFR-03
- status: complete
- source: ADR-010; PRD:FR-22; ADR-007 (cookies localhost/producción)

### SPEC-05-05: Proyección de costos
- scope: Costo de infraestructura del alcance local
- services: SVC-07-BE
- technology: Docker Compose 5.x + MongoDB Community | adr_ref: ADR-010, ADR-005
- configuration:
  - licencias: $0 (MIT: NestJS, Next.js, Tailwind, argon2, pino; SSPL uso interno: MongoDB)
  - infraestructura: $0 - despliegue local Docker; sin SaaS de observabilidad (ADR-009)
  - tco_3_anios: Low (TCO analysis de ADR-SPEC; sin techo de presupuesto declarado, PI-05)
- nfr_refs: NFR-02
- status: complete
- source: ADR-SPEC:tco_analysis; ADR-009, ADR-010

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-05-01 | Docker Compose de 4 servicios | mongodb + seed + backend + frontend en un solo comando | SVC-07-BE | complete | ADR-010 |
| PAT-05-02 | Seed idempotente | El job de seed crea el admin semilla una única vez; re-ejecución segura | SVC-01-BE, SVC-07-BE | complete | ADR-010; FR-04 |
| PAT-05-03 | Volúmenes persistentes | Datos MongoDB e imágenes sobreviven reinicios del stack | SVC-06-BE, SVC-07-BE | complete | ADR-010; RSK-04 |
| PAT-05-04 | Topología sin gateway | El API NestJS expone /api/v1 directamente; el SSR es BFF de lectura; 4 contenedores | SVC-07-BE, SVC-05-FE | complete | ADR-011 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | L | M | Volúmenes persistentes + StorageService Adapter/Strategy preparado para S3 (ADR-012) | complete |
| RSK-05-01 | Docker Compose limita el escalado horizontal si el caso de estudio crece | M | M | Derived-defaults de capacidad (EA-02, OQ-6834c10c); la migración a orquestador se habilita por la topología de contenedores sin cambio de aplicación | complete |
