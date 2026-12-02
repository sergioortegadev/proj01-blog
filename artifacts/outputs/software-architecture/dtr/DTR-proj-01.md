# Development Toolchain Record

**Project:** Project 01 - Blog (Sistema de Gestión de Blog — Headless CMS + SSR)
**Generated from:** Target Architecture (`artifacts/outputs/software-architecture/target-architecture/`)
**Date:** 2026-12-02
**Session:** proj-01
**Mode:** greenfield
**Version:** 1.0.0
**dtr_status:** complete

---

## Backend — Node.js/TypeScript

> Type: Node.js REST API · Modular Monolith (NestJS, 1 module per bounded context, /api/v1)

### General Development

| Field | Tool | Version |
|---|---|---|
| Language | TypeScript | 5.x |
| Framework † | NestJS | 12.6.3 |
| IDE | Visual Studio Code | — |
| Dependency Management | npm | 11.x |
| Artifact Repository † | npm Registry | SaaS |
| Version Control | GitHub | SaaS |
| CI/CD Quality † | ESLint | 10.16.0 |
| CI/CD Quality † (formatting) | Prettier | 3.10.1 |
| Mocking † | Jest | 30.5.2 |
| Unit Testing | Jest | 30.5.2 |
| Logging | pino | 10.4.0 |
| CI/CD Pipeline Automation | TBD | |

### API

| Field | Tool | Version |
|---|---|---|
| Gateway † | — (explicitly excluded: no gateway; API exposes /api/v1 directly) | — |
| API Specification/Design † | REST /api/v1 (URL-path versioning, DTOs class-validator) | — |

### Infrastructure Management

| Field | Tool | Version |
|---|---|---|
| Infrastructure Definition Tool † | Docker Compose | 5.8.1 |
| Container Orchestration † | Docker Compose (single host, no orchestrator) | 5.8.1 |
| Secrets Management † | Environment variables (no secrets in repository) | — |

### Other Tools

| Field | Tool | Version |
|---|---|---|
| AuthZ/AuthN † | @nestjs/jwt | 12.0.5 |
| AuthZ/AuthN † (passport bridge) | @nestjs/passport | 12.0.2 |
| AuthZ/AuthN † (JWT strategy) | passport-jwt | 4.0.1 |
| AuthZ/AuthN † (password hashing) | argon2 | 0.45.2 |
| Database | MongoDB | 9.0.8 |
| ORM † | Mongoose | 9.13.1 |
| Input Validation | class-validator | 0.15.1 |
| XSS Sanitization | sanitize-html | 2.18.2 |
| HTTP Security Headers | helmet | 8.3.0 |
| In-process Events | EventEmitter2 (NestJS built-in) | — |
| Background Jobs/Scheduling † | — (seed is an idempotent one-shot job, not a scheduler) | — |

---

## Frontend (Web) — React/Next.js

> Type: Next.js SSR (App Router) — public site (SVC-05-FE) + backoffice (SVC-01-FE)

### General

| Field | Tool | Version |
|---|---|---|
| Language | TypeScript | 5.x |
| Framework | React + Next.js (App Router, SSR) | 16.4.6 |
| Auth Handling † | HTTP-only cookies (access_token/refresh_token) consumed via Next.js SSR; no client auth SDK | — |
| Data Fetching | Next.js (built-in) — SSR read models via REST /api/v1 | — |
| Unit Testing | Jest | 30.5.2 |
| Unit Testing (DOM) | React Testing Library | 16.3.3 |

### Project & Design

| Field | Tool | Version |
|---|---|---|
| CSS Approach | Tailwind CSS (Mobile-First) | 4.3.5 |

### Build, Tooling & Deployment

| Field | Tool | Version |
|---|---|---|
| Version Control | GitHub | SaaS |
| Package Manager | npm | 11.x |
| Linting & Formatting | ESLint | 10.16.0 |
| Linting & Formatting (formatting) | Prettier | 3.10.1 |
| Hosting | Docker container (local, single host) | — |
| CI/CD | TBD | |
| Bundler † | Next.js (built-in) | — |

---

## Toolchain Notes

### Planned Entries
- **AWS S3 (StorageService target adapter):** `planned` — ADR-012 defines the StorageService Adapter/Strategy with local filesystem today and AWS S3 as the future implementation, without touching business logic. Deployment trigger: future scope (brief §5.2); not part of the current build. [Source: ADR-012; UNIT-02 SPEC-02-04]

### TBD Entries
- **CI/CD Pipeline Automation (Backend + Frontend):** No CI/CD platform is named in the target architecture, the ADRs, or the project brief. The brief requires KPI-01/KPI-02 to be verified by automated tests "en cada build", which implies a CI pipeline, but the platform (GitHub Actions / GitLab CI / other) is undecided. Decision owner: project architect. [Source: absent from ADR-001..ADR-012 and PRD]
- **IDE:** No IDE is mandated by any source. Visual Studio Code is the Node.js/TypeScript stack-reference default, recorded as an inference (see Inferred Entries), not a project decision.

### Inferred Entries
- **TypeScript 5.x (Language, both tabs):** ADR-001 fixes "TypeScript@5.x strict mode" as the full-stack language (technology_assignments, BC-01..BC-07). Major only, per ADR; exact minor is a package.json decision at implementation time.
- **npm 11.x (Dependency Management / Package Manager):** Inferred — no source names a package manager. Node.js 22.x LTS (ADR-001) ships npm 10.x/11.x; npm is the Node.js default and the brief declares independent `backend/` and `frontend/` repos with no monorepo workspace tooling. (inferred from ADR-001 runtime choice + C-REPOS)
- **Visual Studio Code (IDE):** Inferred from the Node.js/TypeScript stack reference default; no source states an IDE.
- **Jest 30.5.2 (Unit Testing / Mocking, Backend):** Inferred — the brief requires "pruebas unitarias/e2e" (§7 Preparación para Stepwise) and UNIT-04 SPEC-04-03 requires KPI-01/KPI-02 measured by automated tests on every build, but no source names a test framework. Jest is the Node.js/TypeScript stack-reference default and the de-facto NestJS testing standard. Version grounded live 2026-12-02 (registry.npmjs.org).
- **React Testing Library 16.3.3 (Frontend Unit Testing, DOM):** Inferred from the React/Next.js stack reference default; no source names a frontend test library. Version grounded live 2026-12-02 (registry.npmjs.org).
- **ESLint 10.16.0 + Prettier 3.10.1 (CI/CD Quality / Linting & Formatting):** Inferred — the brief mandates industry code standards ("respetando estándares y buenas prácticas de la industria", §3) but names no linter. ESLint + Prettier is the Node.js/TypeScript stack-reference default. Versions grounded live 2026-12-02.
- **GitHub (Version Control):** Inferred — the project brief mandates independent backend/frontend repositories; the run environment's git remote is GitHub (`git@github_learn:sergioortegadev/proj01-blog.git`). No source explicitly names the forge.
- **npm Registry (Artifact Repository):** Inferred — all pinned dependencies are public npm packages (ADR-AUDIT version_grounding_log fetched from registry.npmjs.org); no private registry is mentioned in any source.
- **MongoDB 9.0.8 (Database):** ADR-005 fixes "MongoDB 9.x"; the exact current version 9.0.8 comes from the ADR-SPEC version grounding log (downloads.mongodb.org, fetched 2026-12-01).
- **@nestjs/passport 12.0.2 (AuthZ/AuthN):** ADR-007 names @nestjs/jwt@12.0.5 + @nestjs/passport@12.0.2 + passport-jwt@4.0.1 in its technology_assignments.
- **EventEmitter2 (In-process Events):** NestJS built-in (@nestjs/event-emitter); ADR-004 selects in-process domain events with no external broker. No standalone version — it rides the NestJS 12.x dependency line.
- **Next.js (built-in) bundler & data fetching:** Next.js App Router SSR consumes read models via REST (ADR-011, ADR-002); no external state-management or data-fetching library is named in any source, so the framework built-in is recorded per template rules.

### Planned Entries — Deployment Trigger Notes
- **AWS S3:** deployment trigger is a future scope decision (brief §5.2); the Adapter/Strategy boundary (ADR-012) is the only architectural prerequisite and is already in the target architecture.

### TBD Entries — Additional Context
- The CI/CD platform TBD is the only uncited TBD for a never-N/A field (CI/CD Pipeline Automation). It is an open architectural decision normal for greenfield mode, not a documentation gap: no source in the ASD or brief names a platform, and no pipeline exists yet (greenfield, `backend/` and `frontend/` are empty).

### Fields Omitted
- **Microservices section (entire):** Omitted — ADR-003 selects a modular monolith (1 NestJS module per bounded context); no microservices. [Source: ADR-003; ARCH-FOUNDATION-SPEC architecture_principles#2]
- **Mobile tab:** Omitted — no mobile platform in ARCH_CONTEXT (web-only: Next.js SSR public site + backoffice). [Source: ARCH-FOUNDATION-SPEC service_catalog_index; project brief §2]
- **Message Broker / Messaging Framework:** Omitted — ADR-004 explicitly excludes an external broker (in-process EventEmitter2 events, 0 sagas). [Source: ADR-004; UNIT-01 SPEC-01-02]
- **Trace Backend / Log Analysis Platform:** Omitted — ADR-009 explicitly excludes ELK and SaaS observability; aggregation is `docker logs` only. [Source: ADR-009; UNIT-04 SPEC-04-01]
- **Monitoring (Backend):** Omitted — ADR-009 rules out SaaS monitoring; operational metrics derive from pino logs read via docker logs (UNIT-04 SPEC-04-03).
- **CDN (Backend + Frontend):** Omitted — local single-host Docker deployment, no CDN in scope. [Source: ADR-010]
- **Error Monitoring (Frontend):** Omitted — no SaaS error monitoring in scope (ADR-009 prohibits SaaS observability).
- **API Documentation UI / API Lifecycle Management:** Omitted — no source names Swagger/OpenAPI tooling; ADR-006 defines the REST contract via DTOs and URL versioning only.
- **State Management (Frontend):** Omitted — SSR read models via Next.js built-in data fetching; no client state library named in any source.
- **i18n / l10n (Frontend):** Omitted — UI is Spanish-only by mandate (FR-25); no i18n framework named in any source.
- **Search UI:** Omitted — search is a dynamic API query (NFR-01) served by the backend read models; no search SaaS/library named in any source.
- **Marketing Analytics / Real-time / Offline Support / Data Compliance (UI) / CMS Integration:** Omitted — none named in the ASD or brief; the CMS is the project's own NestJS API (headless by design, ADR-002).
- **Artifact Repository (Frontend):** Omitted as a separate row — same npm Registry as Backend (single registry for the TypeScript full-stack).
- **HealthCheck / Resiliency Patterns (Microservices section):** Omitted with the Microservices section — monolith; resiliency (Timeout + Retry) is application-level policy per ADR-004/UNIT-01, not a dedicated library.
