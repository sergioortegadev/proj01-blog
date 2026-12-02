# Sistema de Gestión de Blog — SVC-07: Platform Infrastructure

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-07-BE |
| bounded_context | BC-07: Platform Infrastructure |
| subdomain_type | Generic |
| responsibility | Dockerización, seguridad transversal (guards, DTO, XSS, helmet) y estructura modular desacoplada |
| api_contract | No expone API de negocio; provee Shared Kernel: esqueleto de módulos NestJS, Guards de roles jerárquicos, ValidationPipe global, configuración helmet, Dockerfile y docker-compose.yml |
| data_ownership | Environment (configuración de despliegue), SecurityPolicy (parámetros de configuración en el store compartido, ADR-005) |
| dependencies | Ninguna upstream (Shared Kernel hacia SVC-01-BE..SVC-06-BE) |
| technology_stack | Docker Compose 5.x (4 servicios: mongodb, seed job, backend, frontend), NestJS 12.x (módulos transversales), helmet, class-validator, pino 10.x + Docker logs |
| nfr_targets | Arranque en 1 comando: docker-compose up --build (KPI-03, LIT-18); guards, DTO y XSS transversal (NFR-05); sin SLA comprometido (OQ-6fe32970); volúmenes Docker persistentes; stack logs (ADR-09) |
| team_ownership | Equipo de plataforma |

## horizontal_slicing

- [SVC-07-BE]: Esqueleto modular desacoplado (un módulo NestJS por bounded context), Guards de roles jerárquicos, validación DTO global, helmet, orquestación Docker Compose con volúmenes persistentes y seed idempotente

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Arranque reproducible del stack
  Given el repositorio con el stack dockerizado
  When se ejecuta docker-compose up --build
  Then los 4 servicios (mongodb, seed, backend, frontend) levantan y el seed idempotente crea el admin sin duplicarlo
```

### unhappy_path

```gherkin
Scenario: Reinicio del stack con datos existentes
  Given el stack ya fue inicializado previamente con datos en volúmenes persistentes
  When se vuelve a ejecutar docker-compose up --build
  Then los datos persisten y el seed no duplica el usuario administrador
  And el sistema permanece consistente
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| — (upstream provider) | Shared Kernel (upstream hacia todos) | In-process (módulos, guards, DTO) + Docker Compose | Esqueleto de módulos, guards, validación, orquestación |

Traces: FR-22, FR-23, FR-24; KPI-03; NFR-05; RSK-02, RSK-04; BD-05; LIT-18, LIT-19.
