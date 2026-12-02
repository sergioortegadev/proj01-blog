# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-06: Architecture Characteristics (ISO 25010)
unit_id: UNIT-06
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-001, ADR-002, ADR-005, ADR-007, ADR-008, ADR-009, ADR-010

---

## specifications

### SPEC-06-01: Evaluación de características ISO 25010
- scope: Evaluación de las características de calidad del producto aplicables, con target medible y fuente
- services: todos
- technology: - | adr_ref: -
- configuration:
  - performance_efficiency: p99 < 100ms (Core: BC-02, BC-05); p99 < 200ms (resto) [derived-default; umbral de búsqueda pendiente, OQ-be74517a] | NFR-01
  - scalability: 10K TPS (Core), 5K TPS (Supporting), 1K TPS (Generic) [derived-defaults, OQ-6834c10c] | NFR-02
  - reliability: 99.95% (Core), 99.9% (Supporting), 99.5% (Generic) [derived-defaults, OQ-6fe32970] | NFR-03
  - security: sanitización XSS 100% (KPI-01); validación MIME/2MB 100% (KPI-02); guards + DTO + helmet (NFR-05) | NFR-05, NFR-06
  - usability: Mobile-First, UI en español; sin estándar de accesibilidad formal (OQ-e9c34972) | NFR-04
  - maintainability: monolito modular 1:1 con bounded contexts; contratos REST versionados; TypeScript full-stack | FR-24, ADR-003
  - portability: despliegue local reproducible en 1 comando (KPI-03) | FR-22
  - operability: logs JSON por contexto agregados por docker logs; sin ELK ni SaaS | ADR-009
- nfr_refs: NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06
- status: complete
- source: foundation:quality_attribute_priorities; PRD:NFR-01..06; ISO 25010

### SPEC-06-02: Mapeo NFR a característica y control arquitectónico
- scope: Cada NFR del PRD mapeado a la característica ISO 25010 y al control que la sostiene
- services: todos
- technology: - | adr_ref: -
- configuration:
  - NFR-01 (performance) -> performance_efficiency | read models CQRS-lite (ADR-002), índices MongoDB (ADR-005) | UNIT-04 monitoreo p99
  - NFR-02 (scalability) -> scalability | monolito modular + Compose; derived-defaults por subdominio (EA-02, OQ-6834c10c) | UNIT-05
  - NFR-03 (availability) -> reliability | 4 contenedores con volúmenes persistentes; derived-defaults por subdominio (OQ-6fe32970) | UNIT-05
  - NFR-04 (usability) -> usability | Mobile-First + UI en español (FR-25); sin certificación formal (OQ-e9c34972) | UNIT-03 (no aplica control)
  - NFR-05 (security) -> security | 4 capas transversales (ADR-008) | UNIT-03
  - NFR-06 (image size) -> performance_efficiency/security | MIME + 2 MB en 100% de subidas (KPI-02) | UNIT-03, UNIT-02
- nfr_refs: NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06
- status: complete
- source: PRD:NFR-01..06; foundation:quality_attribute_priorities; ADR-002, ADR-005, ADR-008

### SPEC-06-03: Prioridades de atributos por subdominio
- scope: Priorización de atributos por clasificación de subdominio (Core/Supporting/Generic)
- services: SVC-02-BE, SVC-05-FE, SVC-01-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE, SVC-07-BE
- technology: - | adr_ref: -
- configuration:
  - Core (SVC-02-BE, SVC-05-FE): Performance p99 < 100ms; Scalability 10K TPS; Availability 99.95% [derived-defaults]
  - Supporting (SVC-01-BE, SVC-03-BE, SVC-04-BE): p99 < 200ms; 5K TPS; 99.9% [derived-defaults]
  - Generic (SVC-06-BE, SVC-07-BE): p99 < 200ms; 1K TPS; 99.5% [derived-defaults]
  - nota: targets derived-defaults por subdominio; capacidad y SLA pendientes (EA-02, OQ-6834c10c, OQ-6fe32970)
- nfr_refs: NFR-01, NFR-02, NFR-03
- status: complete
- source: foundation:quality_attribute_priorities; domain-boundaries:nfr_matrix

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-06-01 | Derived-defaults declarados | Targets sin fuente PRD numérica se marcan como derived-default con OQ citado | todos | complete | foundation:quality_attribute_priorities; EA-02 |
| PAT-06-02 | Trazabilidad NFR -> control | Cada NFR mapea a la característica ISO 25010 y al UNIT que la sostiene | todos | complete | SPEC-06-02 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-06-01 | Targets de performance/capacidad/disponibilidad sin valor comprometido por el negocio | M | M | Derived-defaults declarados y trazados a OQ-6fe32970, OQ-6834c10c, OQ-be74517a; resolver con product owner antes de producción | complete |
