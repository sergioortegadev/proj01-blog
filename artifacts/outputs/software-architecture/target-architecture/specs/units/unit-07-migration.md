# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-07: Migration Roadmap
unit_id: UNIT-07
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-010, ADR-003, ADR-012

---

## specifications

### SPEC-07-01: Fases de construcción por prioridad de epics
- scope: Fases de entrega alineadas al topological_order de epics y a la phased_implementation de la foundation
- services: todos
- technology: - | adr_ref: ADR-010
- configuration:
  - orden_autoritativo: EPIC-08 -> EPIC-01 -> EPIC-07 -> EPIC-03 -> EPIC-02 -> EPIC-04 -> EPIC-05 -> EPIC-06 -> EPIC-09 (epics:topological_order; OQ-5fa313b6 citado para EPIC-07 antes que EPIC-03)
  - sin_calendario: fases ordenadas por dependencias entre epics, sin unidades de tiempo (agentic-first)
- nfr_refs: -
- status: complete
- source: epics:topological_order, phase_mapping; foundation:phased_implementation

---

## migration_phases

### PHASE-01: Foundation (Infraestructura, Identidad y Almacenamiento)
- services: SVC-07-BE, SVC-01-BE, SVC-01-FE, SVC-06-BE
- scope: Infraestructura dockerizada, seguridad transversal, autenticación y cuentas, almacenamiento de imágenes
- dependencies: -
- complexity: medium
- epic_count: 3 epics (EPIC-08, EPIC-01, EPIC-07)
- status: complete
- source: foundation:phased_implementation; epics:topological_order 1-3

#### gherkin_gate: phase_01

```gherkin
Feature: Phase 1 Foundation Gate

  Scenario: Phase 1 gate passes
    Given docker-compose up --build levanta los 4 servicios (mongodb, seed, backend, frontend) en un entorno limpio
    And el seed idempotente crea el admin semilla sin duplicarlo
    And el login con JWT en cookies HTTP-only funciona para los 4 roles
    And el RolesGuard jerárquico protege las rutas de artículos, moderación y usuarios
    And la subida de imágenes valida MIME y 2 MB en el 100% de los casos (KPI-02)
    And los logs JSON de pino se agregan por docker logs con contexto por módulo
    When the migration gate is evaluated
    Then Phase 2 is authorized to proceed

  Scenario: Phase 1 gate fails
    Given Phase 1 implementation has completed
    But el arranque de 1 comando falla o el seed duplica el admin
    Or una subida de imagen excede 2 MB sin ser rechazada con 400/413
    When the migration gate is evaluated
    Then Phase 2 is blocked
    And the failing service is rolled back to the last passing state
```

### PHASE-02: Content Core (Núcleo de contenido y curación editorial)
- services: SVC-02-BE, SVC-03-BE
- scope: Ciclo de vida y redacción de artículos, administración de usuarios, curación editorial y taxonomías
- dependencies: PHASE-01
- complexity: high
- epic_count: 3 epics (EPIC-03, EPIC-02, EPIC-04)
- status: complete
- source: foundation:phased_implementation; epics:topological_order 4-6

#### gherkin_gate: phase_02

```gherkin
Feature: Phase 2 Content Core Gate

  Scenario: Phase 2 gate passes
    Given el ciclo de vida Draft/Published/Archived opera con permisos por rol
    And el editor enriquecido guarda contenido sanitizado contra XSS en el 100% de los casos (KPI-01)
    And el Admin gestiona usuarios (listar, cambiar rol, desactivar/reactivar)
    And la moderación de comentarios responde o elimina con soft delete
    And la selección de destacados mantiene exactly 3 artículos Published
    When the migration gate is evaluated
    Then Phase 3 is authorized to proceed

  Scenario: Phase 2 gate fails
    Given Phase 2 implementation has completed
    But contenido de editor llega al store sin sanitizar
    Or la selección de destacados permite un número distinto de 3 artículos
    When the migration gate is evaluated
    Then Phase 3 is blocked
    And the sanitization pipeline is repaired before proceeding
```

### PHASE-03: Interactions & Public (Interacciones y sitio público SSR)
- services: SVC-04-BE, SVC-05-FE
- scope: Likes, favoritos, comentarios con hilos, notificaciones y sitio público SSR con buscador
- dependencies: PHASE-02
- complexity: high
- epic_count: 2 epics (EPIC-05, EPIC-06)
- status: complete
- source: foundation:phased_implementation; epics:topological_order 7-8

#### gherkin_gate: phase_03

```gherkin
Feature: Phase 3 Interactions & Public Gate

  Scenario: Phase 3 gate passes
    Given un usuario autenticado da 1 like por artículo y un segundo like es rechazado
    And los favoritos se filtran automáticamente por estado del artículo
    And los comentarios se crean inmediatamente con hilos y generan notificación
    And el sitio público SSR renderiza portada con 3 destacados y feed reciente
    And el buscador dinámico responde a partir de 3 caracteres en tiempo real percibido
    And solo artículos Published son visibles públicamente
    When the migration gate is evaluated
    Then Phase 4 is authorized to proceed

  Scenario: Phase 3 gate fails
    Given Phase 3 implementation has completed
    But un usuario registra 2 likes sobre el mismo artículo
    Or la portada renderiza un artículo no Published
    When the migration gate is evaluated
    Then Phase 4 is blocked
    And the read model projection is repaired before proceeding
```

### PHASE-04: Polish (Pie de página legal)
- services: SVC-05-FE
- scope: Pie de página con información legal y mapa del sitio en las vistas públicas
- dependencies: PHASE-03
- complexity: low
- epic_count: 1 epic (EPIC-09, should_have)
- status: complete
- source: foundation:phased_implementation (Phase 2 Polish); epics:phase_mapping (phase_2 should_have)

#### gherkin_gate: phase_04

```gherkin
Feature: Phase 4 Polish Gate

  Scenario: Phase 4 gate passes
    Given el pie de página con información legal y mapa del sitio se renderiza en todas las páginas públicas
    And la UI está completamente en español
    When the migration gate is evaluated
    Then the MVP is declared complete

  Scenario: Phase 4 gate fails
    Given Phase 4 implementation has completed
    But el pie de página falta en alguna vista pública
    When the migration gate is evaluated
    Then the MVP is not declared complete
    And EPIC-09 remains open until the footer renders on all public pages
```

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-07-01 | Fases por prioridad de epics | Must Have en Phases 1-3; should_have (EPIC-09) en Phase 4 Polish | todos | complete | epics:phase_mapping; foundation:phased_implementation |
| PAT-07-02 | Orden topológico autoritativo | La secuencia de fases respeta el topological_order de epics sin re-derivación | todos | complete | epics:topological_order; AG-01 (OQ-5fa313b6) |
| PAT-07-03 | Gherkin gates go/no-go | Cada fase cierra con criterio Given/When/Then verificable; fallo bloquea la fase siguiente | todos | complete | este UNIT |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-07-01 | El orden EPIC-07 antes que EPIC-03 difiere del grafo de dependencias del PRD (AG-01) | L | L | Asumido por la arquitectura: StorageService precede al editor; confirmar con arquitecto (OQ-5fa313b6) | complete |
| RSK-07-02 | Phase 3 concentra la mayor complejidad (interacciones + SSR + búsqueda) | M | M | Gates Gherkin por fase; el fallo del gate bloquea el avance y activa rollback del servicio fallido | complete |
