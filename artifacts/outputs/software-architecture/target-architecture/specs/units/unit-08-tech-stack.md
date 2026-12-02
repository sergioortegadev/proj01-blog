# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-08: Technology Stack Summary
unit_id: UNIT-08
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-009, ADR-010, ADR-011, ADR-012

---

## specifications

### SPEC-08-01: Resumen del stack tecnológico por capa
- scope: Stack tecnológico completo con referencia ADR; FINAL FIDELITY CHECKPOINT
- services: todos
- technology: ver tabla | adr_ref: ADR-001..ADR-012
- configuration:
  - Runtime: Node.js 22.x LTS (Jod) | ADR-001
  - Application: NestJS 12.x | ADR-001
  - Presentation: Next.js 16.x (App Router, SSR) | ADR-001
  - Styling: Tailwind CSS 4.x | ADR-001
  - Data: MongoDB 9.x + Mongoose 9.x | ADR-005
  - Security/Auth: argon2id 0.45.x (m=19 MiB, t=2, p=1) + @nestjs/jwt + passport-jwt | ADR-007
  - Security: sanitize-html, class-validator, Guards, helmet | ADR-008
  - Observability: pino 10.x + docker logs | ADR-009
  - Infrastructure: Docker Compose 5.x (4 servicios) | ADR-010
  - Topology: sin gateway; API /api/v1 directo + SSR BFF de lectura | ADR-011
  - Data Integration: StorageService Adapter/Strategy (local hoy, S3 a futuro) | ADR-012
- nfr_refs: NFR-01, NFR-02, NFR-03, NFR-05
- status: complete
- source: ADR-SPEC:tech_stack_evaluation; foundation:tech_stack_overview

### SPEC-08-02: Verificación de fidelidad ADR (checkpoint final)
- scope: Cada tecnología referenciada en UNITs 01-07 verificada contra la decisión ADR
- services: todos
- technology: - | adr_ref: todos
- configuration:
  - ADR-001: Node.js 22.x LTS (Jod), NestJS 12.x, Next.js 16.x App Router SSR, Tailwind CSS 4.x - usado en UNIT-01, UNIT-05, UNIT-06 - MATCH
  - ADR-002: CQRS-lite headless (read models SSR) - usado en UNIT-01, UNIT-02 - MATCH
  - ADR-003: monolito modular 1 módulo por BC - usado en UNIT-02, UNIT-07 - MATCH
  - ADR-004: REST/HTTP síncrono + EventEmitter2 in-process, sin broker - usado en UNIT-01 - MATCH
  - ADR-005: MongoDB 9.x + Mongoose 9.x, colecciones por contexto, soft delete - usado en UNIT-02, UNIT-05 - MATCH
  - ADR-006: /api/v1, DTOs class-validator, errores tipados en español - usado en UNIT-01, UNIT-03 - MATCH
  - ADR-007: argon2id 0.45.x (m=19 MiB, t=2, p=1), @nestjs/jwt + passport-jwt, cookies HTTP-only - usado en UNIT-03 - MATCH
  - ADR-008: sanitize-html, Guards jerárquicos, ValidationPipe, MIME+2MB, helmet - usado en UNIT-03 - MATCH
  - ADR-009: pino 10.x, docker logs, sin ELK/SaaS - usado en UNIT-04, UNIT-05 - MATCH
  - ADR-010: Docker Compose 5.x, 4 servicios, volúmenes, seed idempotente - usado en UNIT-05, UNIT-07 - MATCH
  - ADR-011: sin gateway, SSR BFF de lectura - usado en UNIT-01, UNIT-05 - MATCH
  - ADR-012: StorageService Adapter/Strategy, read models in-process - usado en UNIT-01, UNIT-02, UNIT-05 - MATCH
  - resultado: 12/12 ADRs verificados; 0 correcciones de fidelidad
- nfr_refs: -
- status: complete
- source: ADR-SPEC:adr_catalog; foundation:adr_technology_fidelity_check

### SPEC-08-03: Restricciones de gobernanza tecnológica
- scope: Constraints que condicionan el stack y su origen
- services: todos
- technology: - | adr_ref: ADR-001
- configuration:
  - C-STACK: stack mandatorio TypeScript + NestJS + Next.js + Tailwind + MongoDB/Mongoose (PRD constraints.technical)
  - C-DOCKER: dockerización completa con arranque en 1 comando (FR-22)
  - C-STORE: MongoDB/Mongoose como store documental
  - C-STORAGE: almacenamiento abstraído (StorageService Adapter/Strategy)
  - las ADRs fijan versiones y patrones; el stack base viene impuesto por el PRD
- nfr_refs: -
- status: complete
- source: ADR-SPEC:governance_constraints; PRD:constraints.technical

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-08-01 | Stack mandatorio por constraint | El PRD fija el stack; las ADRs fijan versiones y patrones con fuente citada | todos | complete | ADR-SPEC:governance_constraints |
| PAT-08-02 | Fidelity checkpoint final | UNIT-08 verifica cada tech/version contra SPEC_INDEX.tech_decisions; 0 correcciones | todos | complete | este UNIT |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-08-01 | Team Expertise = 5 asumido sin perfiles de equipo declarados | M | M | EA-01 (OQ-cb3636f5); un equipo sin experiencia reabriría ALT-2 (Fastify/Remix) y el costo de entrenamiento | complete |
