# Active Context — proj-01

## session
- skill: implementing-code
- session_id: proj-01-slice-01-infra-backend-base
- mode: STANDARD (BUILD), execution_contract_mode: PLAN
- scope: FULL_SDLC, tdad_mode: true
- status: COMPLETED_WITH_WARNINGS — 3 fases implementadas y verificadas

## scope
- feature_id: slice-01-infra-backend-base (primer slice, greenfield)
- scope binding: SOLO EPIC-08 — US-08-01-INFRA, US-08-02-BE, US-08-03-BE
- delivery root: backend/, frontend/, seed/ en la raíz del proyecto (PI-01 fallback, OQ-0dd0d5e6); ./source vacío

## implementation result
- phase_1 (US-08-01-INFRA): docker-compose.yml (4 servicios CV-03, volúmenes mongo-data + /images), .env.example, Dockerfiles backend/seed/frontend, esqueleto Next.js 16.4.6, seed idempotente (3/3 tests), compose-smoke.sh — COMPLETED_WITH_WARNINGS (smoke BLOCKED-ENV)
- phase_2 (US-08-02-BE): esqueleto NestJS 12.6.3 ESM, 7 módulos LIT-19 sin ciclos, /api/v1, Mongoose lazyConnection, filtro RFC 7807 en español — COMPLETED (6/6 tests)
- phase_3 (US-08-03-BE): RolesGuard global fail-closed + @Roles (jerarquía CV-02), ValidationPipe global CV-08, helmet 8.3.0, endpoint temporal /api/v1/auth/verify (retirable en US-01-01-BE) — COMPLETED (24/24 tests)

## decisions log
- NestJS 12 es ESM-only → Jest en modo ESM (--experimental-vm-modules) y e2e vía NestFactory directo (@nestjs/testing no cargable desde Jest CJS)
- Mongoose lazyConnection: true — el API arranca aunque la BD no responda (US-08-02-AC-02); error gestionado en filtro global
- class-transformer ^0.5.1 y nestjs-pino ^5.3.2: literales del plan (0.15.1/10.x) inexistentes en npm (D-AUTO-01/02)
- tsconfig raíz module ES2022 (tests con import.meta) + tsconfig.build CommonJS (runtime CJS)

## open items
- compose smoke (US-08-01-AC-01, KPI-03): BLOCKED-ENV — Docker Desktop exige sign-in organizativo (registry.json); re-ejecutar scripts/compose-smoke.sh con sesión iniciada
- Autenticación simulada x-simulated-roles (CV-14b): retirar en US-01-01-BE junto con verification.controller.ts
- Dependencias diferidas (NO instaladas): @nestjs/jwt, @nestjs/passport, passport-jwt, argon2, sanitize-html, multer

## next session
- Siguiente slice: US-01-01-BE (JWT real) reescribirá los tests de Guards (PRISK-01)
- Re-ejecutar compose smoke cuando Docker esté disponible
