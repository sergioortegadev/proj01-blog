# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-07: Platform Infrastructure (Infraestructura y seguridad transversal)

bc_id: BC-07
subdomain: Generic
capability: Dockerización, seguridad transversal y estructura modular
fr_ids: [FR-22, FR-23, FR-24]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Stack dockerizado (Dockerized Stack) | MongoDB, seed idempotente, API y frontend levantados con un solo comando | FR-22, LIT-18 |
| Guard de roles (Role Guard) | Mecanismo transversal que protege rutas según el rol requerido | FR-23-AC-02 |
| Sanitización XSS | Limpieza del HTML/JSON del editor antes de persistir, transversal al sistema | FR-23-AC-01, NFR-05 |
| Validación de DTOs | Validación estricta de contratos de entrada en todos los endpoints | FR-23, NFR-05 |
| Módulo desacoplado (Decoupled Module) | Módulo backend independiente: Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage | FR-24, LIT-19 |
| Arranque reproducible (Reproducible Startup) | docker-compose up --build levanta el stack completo en entorno limpio | FR-22, KPI-03 |

## Aggregate Roots

### Aggregate: DeploymentEnvironment (Entorno de despliegue)
- identity: environmentId (entorno local Docker)
- invariants:
  - INV-01: docker-compose up --build levanta MongoDB, seed idempotente, API y frontend en entorno limpio (LIT-18) — source: FR-22-AC-01, KPI-03
  - INV-02: el seed es idempotente: re-ejecutarlo no duplica datos (TERM-15) — source: FR-04-AC-02
  - INV-03: los volúmenes persistentes preservan MongoDB y las imágenes almacenadas (DEP-02, DEP-03)
- consistency_rules: el arranque del stack es una operación orquestada; la idempotencia del seed es propiedad del script, no del entorno
- lifecycle: provisionado al inicializar el entorno; persistente entre reinicios mediante volúmenes

### Aggregate: SecurityPolicy (Política de seguridad transversal)
- identity: policyId (por tipo de control)
- invariants:
  - INV-03: 100% del contenido de editor enriquecido es sanitizado contra XSS antes de persistir (NFR-05, KPI-01) — source: FR-23-AC-01
  - INV-04: 100% de rutas protegidas cubiertas por Guards de roles (NFR-05) — source: FR-23-AC-02
  - INV-05: validación estricta de DTOs en todos los endpoints (NFR-05)
  - INV-06: el backend se estructura en los módulos desacoplados Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage (LIT-19) — source: FR-24-AC-01
- consistency_rules: los controles de seguridad se aplican como capa transversal en el pipeline de peticiones; ningún endpoint escapa la validación de DTOs
- lifecycle: definida al establecer la estructura modular; evoluciona con cada módulo

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| ServiceContainer | Contenedor del stack (MongoDB, seed, API, frontend) | serviceName | DeploymentEnvironment |
| PersistentVolume | Volumen persistente de datos e imágenes | volumeName | DeploymentEnvironment |
| BackendModule | Módulo desacoplado del backend | moduleName (LIT-19) | SecurityPolicy |
| RoleGuard | Control transversal de acceso por rol | guardId | SecurityPolicy |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| StartupCommand | Comando de arranque del stack | docker-compose up --build (LIT-18) | yes |
| ModuleList | Lista de módulos backend desacoplados | Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage (LIT-19) | yes |
| SanitizationRule | Regla de sanitización XSS del contenido | HTML/JSON sanitizado | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| StackStarted | produced | Stack completo levantado en entorno limpio | services: [mongodb, seed, api, frontend] |
| SeedExecuted | produced | Seed idempotente ejecutado | seededEntities, idempotent: true |
| SecurityControlEnforced | produced | Control de seguridad aplicado (sanitización, guard, DTO) | controlType, endpoint |

None consumed from other contexts identified from current requirements.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| RoleGuardService | Protege rutas según el rol requerido (FR-23-AC-02) | yes |
| DtoValidationService | Validación estricta de DTOs en todos los endpoints | yes |
| XssSanitizationService | Sanitiza el HTML/JSON del editor en el pipeline transversal | yes |
| StackOrchestrationService | Orquesta el arranque de MongoDB, seed, API y frontend con un comando | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| EnvironmentRepository | DeploymentEnvironment | describe, provision, persistVolumes |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | validación estricta de DTOs en todos los endpoints; validación MIME/tamaño en subidas (delegada a BC-06) |
| Business Rules (Domain) | Domain | sanitización XSS transversal, protección de rutas por Guards de roles, estructura modular obligatoria |

## Consistency Boundaries

- Internal consistency: la política de seguridad es consistente en todo el pipeline; el entorno de despliegue es consistente con su definición docker-compose
- External sync: provee la base técnica a todos los contextos (módulos, guards, sanitización); no replica datos de negocio
- Transaction scope: el arranque del stack es transaccional por servicio; los controles de seguridad son por petición

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Platform Infrastructure - Domain Model [Figure DM-07]

Container_Boundary(bc07, "Platform Infrastructure") {
  Component(agg, "DeploymentEnvironment (Aggregate Root)", "Domain Model", "Stack dockerizado con arranque reproducible") #999999
  Component(agg2, "SecurityPolicy (Aggregate Root)", "Domain Model", "Controles transversales de seguridad") #999999
  Component(svc, "RoleGuardService", "Service", "Protege rutas por rol") #6db33f
  Component(svc2, "XssSanitizationService", "Service", "Sanitiza contenido en el pipeline") #6db33f
  Component(svc3, "StackOrchestrationService", "Service", "Arranque con un solo comando") #6db33f
  Component(repo, "EnvironmentRepository", "Data Access", "Definición del entorno") #999999
}

Rel(agg, repo, "persisted by")
Rel(svc, agg, "protects")
Rel(svc2, agg, "hardens")
Rel(svc3, agg, "orchestrates")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Platform Infrastructure - Arranque reproducible del stack [Figure EF-09]

actor "Developer" as dev
participant "Docker Compose" as compose
database "MongoDB" as db
participant "Seed (idempotente)" as seed
participant "API" as api
participant "Frontend" as fe

developer -> compose: docker-compose up --build
compose -> db: Start MongoDB
compose -> seed: Run idempotent seed
compose -> fe: Start Next.js
compose -> fe2: Start API
fe -> fe2: SSR calls API

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-05 | security | 100% de rutas protegidas por Guards de roles; validación estricta de DTOs en todos los endpoints; sanitización XSS en 100% del contenido | PRD:NFR-05 |
| KPI-01 | security | 100% de cobertura de sanitización en cada build | PRD:KPI-01 |
| KPI-03 | performance | 1 comando (docker-compose up --build) levanta el stack completo | PRD:KPI-03 |
| NFR-02 | scalability | dimensionado para caso de estudio con carga moderada; objetivo pendiente (OQ-a82971d8) | PRD:NFR-02 |
| NFR-03 | availability | disponibilidad del despliegue local Docker sin SLA comprometido; objetivo pendiente (OQ-a6f5efd6) | PRD:NFR-03 |
| NFR-02 | scalability | 1K TPS (derived-default: Generic) | derived-default |

## Team Ownership

- suggested_team: Equipo de plataforma/infraestructura
- expertise_required: Docker/orquestación, seguridad de aplicaciones (XSS, guards, DTO), arquitectura modular

## Gherkin Specifications

```gherkin
Feature: Arranque reproducible del stack (FR-22)

  Scenario: Arranque en un solo comando (Happy Path)
    Given el repositorio clonado
    When se ejecuta docker-compose up --build
    Then se levantan MongoDB, el seed inicial idempotente, la API y la aplicación frontend

  Scenario: Seed idempotente (Unhappy Path)
    Given la base de datos ya fue inicializada
    When se vuelve a ejecutar el comando de arranque completo
    Then el seed no duplica el usuario administrador (idempotente)
```

```gherkin
Feature: Seguridad transversal (FR-23)

  Scenario: Guard de roles deniega acceso (Unhappy Path)
    Given una petición a una ruta protegida
    When el usuario no tiene el rol requerido
    Then un Guard de roles deniega el acceso

  Scenario: Contenido malicioso sanitizado (Happy Path)
    Given contenido HTML malicioso en el editor enriquecido
    When se guarda un artículo
    Then el HTML es sanitizado para prevenir XSS
```
