# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-10: Governance & Validation
unit_id: UNIT-10
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-009, ADR-010, ADR-011, ADR-012

---

## specifications

### SPEC-10-01: Información de sesión y gobernanza
- scope: Metadatos de la sesión de especificación y política de cambios
- services: -
- technology: - | adr_ref: -
- configuration:
  - session: proj-01-20261202
  - mode: BUILD
  - version: 1.0.0
  - politica_cambios: REPAIR incrementa patch (continuación) o minor (quirúrgico); toda corrección se registra en el audit
  - fidelidad: toda tecnología traza a una ADR; correcciones se registran en fidelity_corrections
- nfr_refs: -
- status: complete
- source: este run

### SPEC-10-02: Auditoría de fidelidad ADR
- scope: Verificación de que toda tecnología en UNITs 01-09 coincide con la decisión ADR
- services: todos
- technology: - | adr_ref: ADR-001..ADR-012
- configuration:
  - verificado: 12/12 ADRs (SPEC-08-02, checkpoint final UNIT-08)
  - correcciones: 0
  - resultado: PASS
- nfr_refs: -
- status: complete
- source: UNIT-08:SPEC-08-02

### SPEC-10-03: Cobertura de servicios por UNIT
- scope: Los 8 servicios del catálogo aparecen en los UNITs aplicables
- services: todos
- technology: - | adr_ref: -
- configuration:
  - UNIT-01 (Communication): 8/8 servicios
  - UNIT-02 (Data): 7/7 BE (SVC-01-FE y SVC-05-FE sin store propio; SVC-05-FE referenciado como consumidor)
  - UNIT-03 (Security): 8/8 (transversal)
  - UNIT-04 (Observability): 8/8
  - UNIT-05 (Infrastructure): 8/8 vía SVC-07-BE
  - UNIT-07 (Migration): 8/8 en fases
  - UNIT-08 (Tech Stack): 8/8
  - resultado: sin servicio sin cobertura
- nfr_refs: -
- status: complete
- source: foundation:service_catalog_index; UNITs 01-08

### SPEC-10-04: Consistencia upstream
- scope: Verificación de consistencia contra PRD, epics, domain-boundaries y foundation
- services: todos
- technology: - | adr_ref: -
- configuration:
  - riesgos PRD: 5/5 RSK-XX en UNIT-09 con IDs originales
  - asunciones: ASM-01..ASM-04 referenciadas (UNIT-02 ASM-04, UNIT-03 ASM-03); EA-01..EA-05 y ASM-NEW-01 citadas por id
  - epics: 9/9 EPIC-XX en fases de UNIT-07 (Must Have Phases 1-3; EPIC-09 Phase 4)
  - fases: UNIT-07 consistente con phased_implementation de la foundation
  - open questions heredadas: citadas por id (OQ-), no re-raise
- nfr_refs: -
- status: complete
- source: PRD; EPICS-SPEC; BOUNDARIES-SPEC; ARCH-FOUNDATION-SPEC

### SPEC-10-05: Verificación de conteos
- scope: Los conteos del manifest coinciden con los archivos en disco
- services: todos
- technology: - | adr_ref: -
- configuration:
  - units: 10 archivos unit-*.md
  - manifest: 1 (ARCH-SPECS-MANIFEST-proj-01-20261202.md)
  - audit: 1 (ARCH-SPECS-AUDIT-proj-01-20261202.md)
  - servicios: 8 (SVC-01-BE..SVC-07-BE)
  - adrs: 12 (ADR-001..ADR-012)
  - riesgos: 5 PRD + 7 ARCH = 12
- nfr_refs: -
- status: complete
- source: verificación de disco al cierre

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-10-01 | Zero re-ask de open questions heredadas | Las preguntas upstream se citan por id (OQ-xxxxxxxx) y no se re-listan en el manifest | todos | complete | execution-protocol §11.6 |
| PAT-10-02 | Validación en 8 checks | unit_completeness, service_coverage, adr_fidelity, cross_reference_integrity, tech_consistency, nfr_coverage, migration_completeness, source_fidelity | todos | complete | template:validations |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| ARCH-RSK-08 | La numeración UNIT-01..10 difiere de la numeración 12-21 del SKILL.md (template authority) | low | low | Divergencia registrada en el audit; el template arch-specs-template.md define la numeración autoritativa | complete |
