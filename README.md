# Project 01 — Blog (slice-01-infra-backend-base)

Stack dockerizado arrancable con 1 comando (LIT-18): MongoDB + seed idempotente
+ API NestJS 12.6.3 modular (7 módulos LIT-19 + ArticlesModule BC-02) + frontend Next.js 16.4.6 App
Router, con capa transversal de seguridad (RolesGuard + ValidationPipe +
helmet + filtro RFC 7807 en español).

## Requisitos

- Docker Desktop (con sesión iniciada) + Docker Compose v2
- Node.js 22 LTS (CV-10) para desarrollo fuera de contenedores

## Arranque (KPI-03, LIT-18)

```bash
cp .env.example .env
# Editar .env: JWT_SECRET debe tener >= 32 caracteres aleatorios (CV-07)
docker-compose up --build
```

Servicios (CV-03, ADR-010):

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| mongodb | 27017 (interno) | MongoDB 7 con volumen persistente `mongo-data` |
| seed | — | Job idempotente mínimo (conecta al store y termina; CV-15) |
| backend | 3000 | API NestJS bajo `/api/v1` (CV-01) |
| frontend | 3001 | Next.js 16.4.6 App Router (login/registro, Mi Perfil, admin usuarios) |

## Verificación

```bash
# Smoke compose: 4 servicios running (US-08-01-AC-01, KPI-03)
./scripts/compose-smoke.sh

# Teardown
docker compose down -v
```

## Desarrollo por componente

### backend/ (NestJS 12.6.3)

```bash
cd backend
npm install
npx tsc --noEmit            # typecheck (CV-13)
NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests  # tests (CV-13b)
npx eslint .                # lint (CV-13c)
npm run build && npm start  # arranca en :3000 bajo /api/v1
```

Nota: NestJS 12 es ESM-only; los tests requieren
`NODE_OPTIONS=--experimental-vm-modules` (Node 20).

### frontend/ (Next.js 16.4.6)

```bash
cd frontend
npm install
npx tsc --noEmit            # typecheck (CV-13)
npx jest --ci --passWithNoTests   # tests unitarios FE (19 tests)
npm run dev                 # desarrollo
```

Vistas FE (slice-07, US-01-04-FE / US-01-06-FE / US-02-02-FE): `/login`,
`/registro`, `/perfil` (datos, avatar 2 pasos con límite 2 MB en cliente,
cambio de contraseña) y `/admin/usuarios` (gating rol Admin). El proxy
same-origin de `next.config.ts` reescribe `/api/v1/*` y `/images/*` al backend
(CV-17) para que las cookies HTTP-only viajen sin CORS; en dev fuera de compose
usar `API_INTERNAL_URL` (default `http://127.0.0.1:3000`).

### seed/

```bash
cd seed
npm install
npx tsc
npx jest --ci --passWithNoTests
```

## Seguridad (US-08-03-BE)

- RolesGuard global + `@Roles`: 100% de rutas protegidas, fail-closed (SEC-01/SEC-04).
- Jerarquía de roles LIT-01: `Reader < Author < Editor < Admin` (inclusiva).
- Autenticación simulada temporal: cabecera `x-simulated-roles` (CV-14b) —
  **se retira en US-01-01-BE** cuando llegue el JWT real (ADR-007).
- ValidationPipe global: `whitelist`, `forbidNonWhitelisted`, `transform` (CV-08).
- helmet 8.3.0; errores RFC 7807-style en español sin detalles internos (CV-09).
- Sin secretos en el repositorio: `.env.example` sin valores reales (SEC-02).

## API por slice (resumen)

- S5 (likes/favoritos/comentarios): `/api/v1/articles/:id/likes`,
  `/api/v1/favorites`, `/api/v1/comments`, `/api/v1/articles/:id/comments`.
- S6 (notificaciones/moderación/admin usuarios):
  - Notificaciones (US-05-04-BE): `GET /api/v1/notifications/unread-count`,
    `PUT /api/v1/notifications/:id/read`, `PUT /api/v1/notifications/read-all`
    — handler in-process de `CommentCreated` notifica al autor del artículo y
    Editor/Admin activos (sin auto-notificación).
  - Moderación (US-04-04-BE): `POST /api/v1/moderation/comments/:commentId/reply`,
    `DELETE /api/v1/moderation/comments/:commentId` — `@Roles('Author')`
    (Author/Editor/Admin), soft delete preservando el hilo.
  - Admin usuarios (US-02-01-BE): `GET /api/v1/admin/users`,
    `PUT /api/v1/admin/users/:id/role`, `PUT /api/v1/admin/users/:id/status`
    — `@Roles('Admin')`, sin auto-desactivación/auto-cambio de rol propio.

## Variables de entorno

Ver `.env.example`: `MONGODB_URI`, `JWT_SECRET` (≥ 32 chars, CV-07), `LOG_LEVEL`.

## Tests

| Suite | Comando | Cobertura |
|-------|---------|-----------|
| seed | `cd seed && npx jest --ci --passWithNoTests` | idempotencia (US-08-01-AC-02) |
| backend | `cd backend && NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests` | módulos LIT-19, db-down, Guards, DTO, helmet |
