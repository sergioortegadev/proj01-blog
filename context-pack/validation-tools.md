# Validation Tools

> Derived from DTR-proj-01.md. Do not edit by hand — re-run `generating-toolchain-record` to regenerate. CLI commands are filled from project inspection at `backend/` + `frontend/` (both empty — greenfield, no build files exist yet) or stack defaults.

## Tool Registry

| Tool Name | Category | Command | Parser | Required | Fail On | Timeout | Working Dir |
|-----------|----------|---------|--------|----------|---------|---------|-------------|
| npm | build | npm install | text | true | | 300 | backend/ |
| Jest | test | npx jest --ci --passWithNoTests | jest | true | | 600 | backend/ |
| ESLint | lint | npx eslint . | text | false | | 300 | backend/ |
| tsc (TypeScript Compiler) | typecheck | npx tsc --noEmit | text | true | | 300 | backend/ |
| npm | build | npm install | text | true | | 300 | frontend/ |
| Jest | test | npx jest --ci --passWithNoTests | text | true | | 600 | frontend/ |
| ESLint | lint | npx eslint . | text | false | | 300 | frontend/ |
| tsc (TypeScript Compiler) | typecheck | npx tsc --noEmit | text | true | | 300 | frontend/ |

## Headless Invocation

All commands above are direct binary invocations (`npx <binary>`), NOT `<manager> run <script>` forms. No `package.json` exists yet (greenfield — `backend/` and `frontend/` are empty), so no script block was inspected and no script-to-binary translation was performed. When `backend/package.json` and `frontend/package.json` are created during implementation, re-run `generating-toolchain-record` to re-derive this registry from the actual scripts block.

Runner prefixes confirmed in-session: `npm view` (registry queries) and `npx` (not exercised — no node_modules installed). No `<manager> run <script>` form was confirmed or denied in-session; the registry deliberately avoids that form per the headless-invocation contract.

## Deployment

The architecture declares a deployable estate: 4 Docker Compose services (mongodb, seed, backend, frontend) per ADR-010, serving the API at /api/v1 and the Next.js SSR site. Names and topology come from ADR-010 technology_assignments and UNIT-05 SPEC-05-01. The compose file does not exist yet (greenfield); commands below are the ADR-010 acceptance-criteria commands, to be validated when `docker-compose.yml` is written.

| phase | command | working dir | notes |
|---|---|---|---|
| env | TBD — no .env template exists yet; JWT secrets and MongoDB URI are environment variables per UNIT-05 SPEC-05-03 (no secrets in repository). Format: JWT secret = random string ≥ 32 chars; MongoDB URI = standard mongodb:// URI. | . | |
| up | docker compose up -d --build | . | 4 services: mongodb, seed, backend, frontend; detached per ADR-010 acceptance criteria |
| migrate | none: no schema migration tool in scope — Mongoose schemas create collections on first use; seed job is idempotent (FR-04) | . | |
| ready | docker compose ps --format json | . | exits 0 when all 4 services report running; timeout 120s |
| seed | none: seed runs as its own compose service on startup (idempotent, FR-04) | . | |
| flow | TBD — e2e suite not yet defined; brief requires "pruebas unitarias/e2e" but no e2e framework is decided (see DTR Toolchain Notes > TBD) | . | |
| down | docker compose down -v | . | removes only what up started, volumes included |
