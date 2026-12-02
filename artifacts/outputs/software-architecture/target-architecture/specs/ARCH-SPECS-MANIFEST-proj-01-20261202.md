# Sistema de Gestión de Blog (Headless CMS + SSR) — Architecture Specs Manifest
version: 1.0.0
session: proj-01-20261202
mode: BUILD
date: 2026-12-02T12:57:23Z
language: es
status: complete
upstream_sources:
  prd: artifacts/outputs/product-definition/prd
  epics: artifacts/outputs/product-definition/epics
  boundaries: artifacts/outputs/software-architecture/domain-boundaries
  adrs: artifacts/outputs/software-architecture/adrs
  arch_foundation: artifacts/outputs/software-architecture/target-architecture

---

## unit_catalog

| unit_id | title | file_ref | status | services_covered | key_decisions |
|---------|-------|----------|--------|------------------|---------------|
| UNIT-01 | Communication Architecture | units/unit-01-communication.md | complete | SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE | ADR-004, ADR-006, ADR-011 |
| UNIT-02 | Data Architecture | units/unit-02-data.md | complete | SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE | ADR-005, ADR-012 |
| UNIT-03 | Security Architecture | units/unit-03-security.md | complete | SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE | ADR-007, ADR-008 |
| UNIT-04 | Observability Architecture | units/unit-04-observability.md | complete | SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE | ADR-009 |
| UNIT-05 | Infrastructure Architecture | units/unit-05-infrastructure.md | complete | SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE | ADR-010, ADR-011, ADR-012 |
| UNIT-06 | Architecture Characteristics | units/unit-06-characteristics.md | complete | todos | NFR-01..06 (ISO 25010) |
| UNIT-07 | Migration Roadmap | units/unit-07-migration.md | complete | todos | 4 fases con Gherkin gates |
| UNIT-08 | Technology Stack Summary | units/unit-08-tech-stack.md | complete | todos | ADR-001..ADR-012 (fidelity checkpoint) |
| UNIT-09 | Risk Analysis | units/unit-09-risks.md | complete | todos | 5 RSK-PRD + 7 ARCH-RSK |
| UNIT-10 | Governance & Validation | units/unit-10-governance-validation.md | complete | todos | 8 validaciones PASS |

---

## cross_references

### architecture_unit_to_units

| architecture_unit | unit_01 | unit_02 | unit_03 | unit_04 | unit_05 | unit_06 | unit_07 | unit_08 | unit_09 |
|-------------------|---------|---------|---------|---------|---------|---------|---------|---------|---------|
| SVC-01-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| SVC-01-FE | Y | - | Y | Y | Y | Y | Y | Y | Y |
| SVC-02-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| SVC-03-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| SVC-04-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| SVC-05-FE | Y | - | Y | Y | Y | Y | Y | Y | Y |
| SVC-06-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| SVC-07-BE | Y | Y | Y | Y | Y | Y | Y | Y | Y |

### adr_to_units

| adr | decision | units_referenced_in | fidelity_status |
|-----|----------|---------------------|-----------------|
| ADR-001 | TypeScript full-stack: Node.js 22.x LTS (Jod), NestJS 12.x, Next.js 16.x App Router SSR, Tailwind CSS 4.x | 01, 02, 03, 04, 05, 06, 08 | PASS |
| ADR-002 | Headless CMS CQRS-lite (monolito modular NestJS write side + Next.js SSR read models) | 01, 02, 06 | PASS |
| ADR-003 | Monolito modular NestJS, 1 módulo por bounded context | 02, 06, 07 | PASS |
| ADR-004 | REST/HTTP síncrono + EventEmitter2 in-process, sin broker | 01, 09 | PASS |
| ADR-005 | MongoDB 9.x + Mongoose 9.x, colecciones por contexto, soft delete universal | 02, 05, 06 | PASS |
| ADR-006 | REST /api/v1, DTOs class-validator, errores tipados en español | 01, 03 | PASS |
| ADR-007 | argon2id 0.45.x (m=19 MiB, t=2, p=1) + JWT cookies HTTP-only | 03, 05 | PASS |
| ADR-008 | sanitize-html pipeline, Guards jerárquicos, ValidationPipe, MIME+2MB, helmet | 03 | PASS |
| ADR-009 | pino 10.x logging JSON por contexto, agregación docker logs | 04 | PASS |
| ADR-010 | Docker Compose 5.x, 4 servicios, volúmenes persistentes, seed idempotente | 05, 07 | PASS |
| ADR-011 | Sin gateway: API /api/v1 directo, SSR como BFF de lectura | 01, 03, 05 | PASS |
| ADR-012 | StorageService Adapter/Strategy (local hoy, S3 a futuro) | 01, 02, 05 | PASS |

### risk_to_units

| risk_id | source | unit_09_present | mitigation_status |
|---------|--------|-----------------|-------------------|
| RSK-01 | PRD | Y | complete |
| RSK-02 | PRD | Y | complete |
| RSK-03 | PRD | Y | complete |
| RSK-04 | PRD | Y | complete |
| RSK-05 | PRD | Y | complete (acknowledged, fuera de alcance) |
| ARCH-RSK-01 | UNIT-01 | Y | complete |
| ARCH-RSK-02 | UNIT-01 | Y | complete |
| ARCH-RSK-03 | UNIT-03 | Y | complete |
| ARCH-RSK-04 | UNIT-04 | Y | complete |
| ARCH-RSK-05 | UNIT-05 | Y | complete |
| ARCH-RSK-06 | UNIT-07 | Y | complete |
| ARCH-RSK-07 | UNIT-08 | Y | complete |
| ARCH-RSK-08 | UNIT-10 | Y | complete |

---

## tech_fidelity_summary

| technology | adr_ref | units_using | consistent | notes | status |
|-----------|---------|-------------|------------|-------|--------|
| Node.js 22.x LTS (Jod) | ADR-001 | 05, 08 | yes | - | complete |
| NestJS 12.x | ADR-001 | 01, 03, 05, 08 | yes | - | complete |
| Next.js 16.x (App Router, SSR) | ADR-001 | 01, 03, 05, 08 | yes | - | complete |
| Tailwind CSS 4.x | ADR-001 | 08 | yes | - | complete |
| MongoDB 9.x + Mongoose 9.x | ADR-005 | 02, 05, 08 | yes | - | complete |
| argon2id 0.45.x (OWASP m=19 MiB, t=2, p=1) | ADR-007 | 03, 08 | yes | ASM-03 resuelta (OQ-f7962195) | complete |
| sanitize-html + Guards + ValidationPipe + helmet | ADR-008 | 03 | yes | whitelist sincronizada en implementación (EA-04, OQ-52dc6792) | complete |
| pino 10.x + docker logs | ADR-009 | 04 | yes | - | complete |
| Docker Compose 5.x (4 servicios) | ADR-010 | 05, 07 | yes | - | complete |
| EventEmitter2 in-process (sin broker) | ADR-004 | 01 | yes | 0 sagas (EA-05, OQ-866e2f2e) | complete |
| StorageService Adapter/Strategy | ADR-012 | 02, 05 | yes | local hoy, S3 a futuro | complete |

total_corrections: 0
final_checkpoint_unit08: PASS

---

## validations

| check | expected | actual | status | details |
|-------|----------|--------|--------|---------|
| unit_completeness | 10 standard units | 10/10 | PASS | UNIT-01..UNIT-10 en units/ |
| service_coverage | 8 servicios en al menos un UNIT | 8/8 | PASS | sin servicio sin cobertura (UNIT-10:SPEC-10-03) |
| adr_fidelity | 12/12 ADRs verificados | 12/12 | PASS | 0 correcciones; checkpoint UNIT-08 PASS |
| cross_reference_integrity | todas las cross-refs resuelven | 13/13 | PASS | risk_to_units y adr_to_units completos |
| tech_consistency | 0 conflictos entre UNITs | 0 | PASS | tech_fidelity_summary sin inconsistencias |
| nfr_coverage | 6 NFRs en UNIT-06 | 6/6 | PASS | NFR-01..06 mapeados (SPEC-06-02) |
| migration_completeness | 9 epics en fases de UNIT-07 | 9/9 | PASS | Phases 1-4; EPIC-09 en Phase 4 |
| source_fidelity | items complete con source | 100% | PASS | todo SPEC/PAT/risk lleva source |

validations_passed: 8/8
overall_status: PASS
fail_reasons: []

---

## open_questions

Nota: las preguntas heredadas upstream NO se re-listan aquí (ya tracked en el ledger Stepwise). Este spec procede sobre sus supuestos declarados y las cita por id donde aplica: OQ-be74517a (latencia del buscador, NFR-01), OQ-6834c10c (capacidad, NFR-02), OQ-6fe32970 (SLA de disponibilidad, NFR-03), OQ-e9c34972 (estándar de accesibilidad, NFR-04), OQ-5fa313b6 (orden EPIC-07 antes que EPIC-03), OQ-cb3636f5 (EA-01), OQ-52dc6792 (EA-04), OQ-f7962195 (ASM-03/argon2id), OQ-2367b845 (ASM-04), OQ-ec8cab4e (ASM-01), OQ-a48d80bf (ASM-02), OQ-866e2f2e (EA-05), OQ-38fc39a1 (ASM-NEW-01).

### assumptions_to_validate

| id | assumption | unit | rationale | confidence | validation_needed |
|----|-----------|------|-----------|------------|-------------------|
| EA-05 | Los eventos in-process no persistentes son suficientes (0 sagas identificadas) | UNIT-01 | análisis de coordinación sin compensaciones (OQ-866e2f2e) | high | revisar si el alcance incorpora flujos compensatorios |
| ASM-NEW-01 | Los 7 bounded contexts son una inferencia del run de domain-boundaries | UNIT-02 | los límites podrían reagruparse (p. ej. fusionar BC-03 en BC-02) (OQ-38fc39a1) | inferred | revisar con arquitecto en la validación de la arquitectura |
| EA-01 | El equipo tiene experiencia previa con NestJS/Next.js (Team Expertise = 5) | UNIT-08 | caso de estudio sin perfiles de equipo (OQ-cb3636f5) | medium | confirmar con arquitecto |
| EA-02 | Carga moderada: NFR-02/NFR-03 tratados como derived-defaults por subdominio | UNIT-04, UNIT-05, UNIT-06 | OQ-6834c10c y OQ-6fe32970 sin resolver | medium | confirmar capacidad y SLA |
| EA-04 | La whitelist de sanitize-html se mantiene sincronizada con el editor WYSIWYG | UNIT-03 | riesgo de degradación de formato legítimo (OQ-52dc6792) | medium | validar en fase de implementación |

### summary
- total_units: 10
- standard_units: 10/10
- additional_units: 0
- total_cross_references: 13
- technologies_tracked: 11
- tech_consistent: 11/11
- coverage_gaps: 0
- alignment_gaps: 0
- pending_inputs: 0 (heredadas citadas por id OQ-)
- assumptions: 5 (EA-01, EA-02, EA-04, EA-05, ASM-NEW-01)
- validations_passed: 8/8
- status: complete
