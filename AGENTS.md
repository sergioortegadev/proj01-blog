# AGENTS.md — Project 01 Blog (slice-01-infra-backend-base)

Metadata agéntica para sesiones futuras que trabajen en este repositorio.

## Estructura de entrega

```
backend/    API NestJS 12.6.3 (ESM) — 7 módulos LIT-19 + ArticlesModule (BC-02: CRUD artículos, sanitización XSS, destacados), capa transversal de seguridad; slice-07 añadió GET estático /images/* en ImagesController (PI-01)
frontend/   Next.js 16.4.6 App Router — slice-07: capa transversal (next.config.ts rewrites same-origin CV-17, api-client con refresh 401, password-policy CV-05/06, session-context), vistas /login, /registro, /perfil (avatar 2 pasos, 2 MB en cliente) y /admin/usuarios (gating Admin); jest FE (19 tests)
seed/       Job seed idempotente mínimo (el admin real es US-01-03-BE)
scripts/    compose-smoke.sh (CV-12)
docker-compose.yml, .env.example   (raíz, CV-18 — excepción ADR-010/UNIT-05)
```

## Convenciones críticas

- **NestJS 12 es ESM-only**: los tests backend requieren
  `NODE_OPTIONS=--experimental-vm-modules` bajo Node 20. `@nestjs/testing` no
  es cargable desde Jest CJS; los e2e arrancan la app vía `NestFactory` directo.
- **Prefijo API único**: `/api/v1` (CV-01, ADR-006). No inventar otras rutas.
- **Fail-closed**: toda ruta sin metadata `@Roles` deniega por defecto (SEC-04).
- **Jerarquía de roles**: `backend/src/common/roles.constants.ts` es la fuente
  única de CV-02/CV-14c (Reader < Author < Editor < Admin, inclusiva).
- **Autenticación simulada temporal**: cabecera `x-simulated-roles` (CV-14b) —
  retirar en US-01-01-BE junto con `verification.controller.ts`.
- **Sin secretos en el repo**: `.env.example` sin valores reales; JWT secret
  ≥ 32 chars (CV-07); credenciales nunca en logs (CV-16).
- **Sin dependencias diferidas**: @nestjs/jwt, @nestjs/passport, passport-jwt,
  argon2, sanitize-html, multer NO están instalados (llegan en slices futuros).
- **Mongoose `lazyConnection: true`**: la app arranca aunque la BD no responda
  (US-08-02-AC-02); el error de conexión se gestiona en el filtro global.
- **Errores**: RFC 7807-style en español, sin stack/queries (CV-09, SEC-06).

## Comandos de validación (validation-tools.md)

| Herramienta | Comando | Working dir |
|-------------|---------|-------------|
| typecheck | `npx tsc --noEmit` | backend/, frontend/ |
| tests | `npx jest --ci --passWithNoTests` | backend/ (con NODE_OPTIONS ESM), seed/ |
| lint | `npx eslint .` | backend/ |
| smoke compose | `./scripts/compose-smoke.sh` | raíz (requiere Docker con sesión) |
| teardown | `docker compose down -v` | raíz |

## Estado del slice

- Slices S1-S6 completados. S6 (moderación/destacados/lectura): notificaciones
  internas (handler CommentCreated + API campanita), moderación de comentarios
  (responder/soft delete con @Roles('Author')) y administración de usuarios
  (listado/rol/estado con @Roles('Admin')).
- 127 tests unit backend en verde (pass/skip/fail: 127/0/0); los e2e
  (`backend/test/*.e2e-spec.ts`) requieren MongoDB vivo (compose stack) —
  fallan con `process.exit(1)` en NestFactory.create si la BD no responde
  (limitación ambiental preexistente, no de código).
- Pendiente ambiental: compose smoke requiere Docker Desktop con sesión
  iniciada (bloqueo registry.json del entorno de ejecución).
- class-transformer ^0.5.1 y nestjs-pino ^5.3.2: los literales 0.15.1/10.x del
  plan no existen en npm (ver IMPL-STATE deviations D-AUTO-01/02).
