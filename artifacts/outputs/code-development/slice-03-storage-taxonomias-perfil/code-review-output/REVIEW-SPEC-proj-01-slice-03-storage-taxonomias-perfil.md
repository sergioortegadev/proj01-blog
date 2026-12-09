# REVIEW-SPEC — proj-01-slice-03-storage-taxonomias-perfil

```yaml
REVIEW_INDEX:
  session_id: proj-01-slice-03-storage-taxonomias-perfil
  project_name: Project 01 - Blog
  version: 1.0.0
  mode: FRESH
  execution_contract_mode: PLAN
  review_scope: full
  date: 2026-12-04T17:20:00Z
  source_formats:
    plan: AGENT_NATIVE
    research: AGENT_NATIVE
    impl: AGENT_NATIVE
  plan_file: artifacts/outputs/code-development/slice-03-storage-taxonomias-perfil/code-task-planning/PLAN-SPEC-PLAN-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204.md
  research_file: artifacts/outputs/code-development/slice-03-storage-taxonomias-perfil/research-output/RESEARCH-SPEC-RESEARCH-PROJ-01-SLICE-03-STORAGE-TAXONOMIAS-PERFIL-20261204.md
  impl_file: artifacts/outputs/code-development/slice-03-storage-taxonomias-perfil/implementation/IMPL-STATE-proj-01-slice-03-storage-taxonomias-perfil.md
  overall_status: PARTIAL
  blocking_count: 0
  high_count: 2
  medium_count: 2
  low_count: 1
  composite_score: 8.55
  quality_gate: PASS
```

## Summary

- **overall_status: PARTIAL** — 0 BLOCKING · 2 HIGH · 2 MEDIUM · 1 LOW
- Herramientas: tsc PASS, eslint PASS, jest 93/93 (15 suites) PASS — re-ejecutados de forma independiente en esta revisión; security (subset determinista SD-01..SD-07) PASS; compose smoke SKIPPED (bloqueo ambiental Docker, conocido del repo).
- ACs: 15/15 PASS (FAC-01..FAC-13 + NFR-05/06; FAC-10 con salvedad HI-01).
- Trazabilidad: 3/3 historias (US-07-01-BE, US-04-01-BE, US-01-05-BE) con archivos, tests y patrones verificados; 29/29 archivos planificados existen.
- Composite score: 8.55/10 (QUALITY_GATE: PASS).
- Hallazgos principales: (HI-01) `updateAvatar` con validación de avatar contra la colección images no está cableado a ninguna ruta HTTP — la validación de integridad del avatar (IG-02/CV-P16) es inalcanzable desde la API; (HI-02) un test unitario del controlador de imágenes es tautológico (no ejercita el código); (MD-01) UploadImageDto vacío y sin uso; (MD-02) IMAGES_DIR no documentada en .env.example; (LO-01) normalizeSlug menor que la descrita en el plan.
- Los 5 hotspots de investigación y los 3 riesgos de seguridad (SEC-RSK-01/02/03) están evitados/mitigados y verificados en tests.

## Findings

Total: 0 BLOCKING · 2 HIGH · 2 MEDIUM · 1 LOW

### HIGH

| ID | Severity | File | Line | Description | Evidence | Recommendation |
|----|----------|------|------|-------------|----------|----------------|
| HI-01 | HIGH | backend/src/users/users.controller.ts | 70-82 | `updateAvatar` (users.service.ts:200-223) no está cableado a ninguna ruta HTTP: PUT /api/v1/users/profile acepta `avatarUrl` vía UpdateProfileDto y delega en `updateProfile`, que NO valida contra la colección images. La validación de integridad del avatar (IG-02, CV-P16, plan phase_3 paso 4) solo se alcanza por el método huérfano, nunca por el endpoint. | users.controller.ts:73-81 llama `usersService.updateProfile(request.user!.id, updateDto)`; `updateAvatar` tiene 0 referencias fuera de su spec (grep verificado) | En `updateProfile` del controlador (o del servicio), si `updateDto.avatarUrl` está presente y ≠ '', delegar en `this.usersService.updateAvatar(accountId, updateDto.avatarUrl)` (o invocar la validación de imagen dentro de updateProfile) para que la validación contra la colección images sea alcanzable desde la API |
| HI-02 | HIGH | backend/src/storage/images.controller.spec.ts | 130-136 | Test de calidad dudosa: el caso "sin sesión → 401 y rol insuficiente → 403" no ejercita el controlador ni los guards; solo afirma que `new UnauthorizedException().getStatus() === 401` y `new ForbiddenException().getStatus() === 403` — aserciones tautológicas sobre constantes del framework. El contrato fail-closed real sí está cubierto en images.e2e-spec.ts TC-IMG-05, por lo que el riesgo es de calidad de test, no de cobertura. | El bloque `it(...)` no invoca `controller.uploadImage` ni ningún guard; compara literales de estado HTTP | Eliminar el test o sustituirlo por una prueba que invoque el guard (patrón de roles.guard.spec.ts) o confiar en el e2e TC-IMG-05 que ya cubre 401/403 reales |

### MEDIUM

| ID | Severity | File | Line | Description | Evidence | Recommendation |
|----|----------|------|------|-------------|----------|----------------|
| MD-01 | MEDIUM | backend/src/storage/dto/upload-image.dto.ts | 8 | DTO declarado en el plan (CV-P02, "metadatos validados con class-validator") pero vacío y sin uso: la subida multipart no pasa por ValidationPipe y el DTO no se referencia en el controlador. Cobertura de validación negativa: N/A (sin restricciones declaradas). | `export class UploadImageDto {}` — 0 imports en el código (grep verificado) | Documentar en el DTO que el contrato de validación vive en multer fileFilter + magic bytes (como ya hace su comentario), o eliminarlo del árbol si no se usará en este slice |
| MD-02 | MEDIUM | .env.example | — | La variable `IMAGES_DIR` declarada en el plan (deployment.env_vars, phase_1) no está documentada en .env.example (convención AGENTS.md: variables nuevas en .env.example sin valores reales). El código usa el default `/images`, por lo que el impacto es solo de documentación. | `grep IMAGES_DIR .env.example` → sin coincidencias; local-storage.provider.ts:26 lee `process.env.IMAGES_DIR ?? '/images'` | Añadir a .env.example una línea comentada `# IMAGES_DIR=/images` (sin valor real) |

### LOW

| ID | Severity | File | Line | Description | Evidence | Recommendation |
|----|----------|------|------|-------------|----------|----------------|
| LO-01 | LOW | backend/src/taxonomies/taxonomies.service.ts | 25-27 | `normalizeSlug` solo aplica `toLowerCase().trim()`; el plan (paso 6) describe "normalizar slug a minúsculas, guiones". Un slug con espacios internos o guiones múltiples pasa el servicio y solo es rechazado aguas abajo por el regex del DTO (400). Comportamiento correcto en la práctica (el DTO valida antes), pero la normalización es menor que la descrita. | `normalizeSlug('Mi Slug')` → `'mi slug'` (fallaría el regex del DTO con 400, comportamiento correcto pero por validación, no por normalización) | Opcional: `slug.toLowerCase().trim().replace(/\s+/g, '-')` para alinear la función con la descripción del plan |

### PASS evidence (muestra)

| Check | File | Evidence |
|-------|------|----------|
| PATTERN | backend/src/storage/storage.service.ts | Adapter/Strategy ADR-012: StorageService delega en LocalStorageProvider; abstracción sin dependencia del filesystem en la interfaz |
| PATTERN | backend/src/storage/providers/local-storage.provider.ts:25-51 | Ruta /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10), crypto.randomUUID, escritura atómica temp+rename con limpieza de .tmp en fallo (SEC-D06) |
| PATTERN | backend/src/storage/storage.constants.ts:35-64 | Magic bytes JPEG/PNG/GIF/WEBP verificados (FR-23-AC-03, OQ-a046c8a2) |
| PATTERN | backend/src/taxonomies/schemas/category.schema.ts:33-39 | Índice único parcial {slug:1} con partialFilterExpression {isActive:true} (CV-P11, OQ-9b776452) |
| PATTERN | backend/src/users/users.service.ts:152-192 | changePassword: argon2.verify + política FR-02 reutilizada + re-hash con ARGON2_PARAMS (CV-P17, OQ-f7962195); sin logs de contraseñas (SEC-D04) |
| EXCEPTION_HANDLER_WIRING | backend/src/common/filters/http-exception.filter.ts | Filtro global RFC 7807 existente mapea HttpException (BadRequest/Conflict/NotFound/PayloadTooLarge son subclases); sin excepciones nuevas sin registrar en este slice |
| SECURE_DEFAULT | backend/src/users/users.controller.ts | Sin @Public en rutas de perfil (fail-closed SEC-D01); @Public solo en registro (CV-11) y auth |
| SECURE_DEFAULT | backend/src/auth/auth.controller.ts:25-27 | Cookies httpOnly + sameSite lax + secure en producción (SD-07 PASS) |
| SECURE_DEFAULT | .gitignore | .env ignorado (SD-06); sin secretos reales en .env.example |
| MISSING_TEST | — | No se detectaron: los 8 archivos de test declarados existen y cubren los TCs del plan |

## Traceability

| story | phase | expected_files | found_files | expected_tests | found_tests | expected_patterns | patterns_verified | ACs | status |
|-------|-------|----------------|-------------|----------------|-------------|-------------------|-------------------|-----|--------|
| US-07-01-BE | phase_1 | storage.service.ts, providers/local-storage.provider.ts, images.controller.ts, schemas/stored-image.schema.ts, dto/upload-image.dto.ts, storage.module.ts (mod), package.json (mod) + 3 test files | 10/10 encontrados | storage.service.spec.ts, images.controller.spec.ts, images.e2e-spec.ts | 3/3 | Adapter/Strategy (ADR-012), ruta LIT-10, multer fileFilter+limits, magic bytes, escritura atómica, @Roles('Reader') | todos verificados en código | FAC-01..FAC-05, NFR-05, NFR-06 | PASS (con HI-02 en calidad de test unitario) |
| US-04-01-BE | phase_2 | category.schema.ts, tag.schema.ts, create-taxonomy.dto.ts, update-taxonomy.dto.ts, taxonomies.service.ts, taxonomies.controller.ts, taxonomies.module.ts (mod) + 2 test files | 9/9 encontrados | taxonomies.service.spec.ts, taxonomies.e2e-spec.ts | 2/2 | índice único parcial (CV-P11), soft delete isActive, @Roles('Editor') escritura, error 11000→409, DTOs class-validator | todos verificados en código | FAC-06..FAC-09 | PASS |
| US-01-05-BE | phase_3 | update-profile.dto.ts, change-password.dto.ts + users.controller/service/module (mod), users.service.spec.ts (mod), profile.e2e-spec.ts | 8/8 encontrados | users.service.spec.ts (ampliado), profile.e2e-spec.ts | 2/2 | rutas CV-P12, política FR-02 reutilizada, argon2id OWASP, OHS users→storage, fail-closed sin @Public | todos verificados (con HI-01: updateAvatar sin cablear a ruta) | FAC-10..FAC-13 | PASS (con HI-01) |

Stories: 3 · Criterios: 13 FAC + 2 NFR · Trazabilidad completa plan→código→test en los 3 phases.

## Tool Results

| tool | category | command | status | summary | issues |
|------|----------|---------|--------|---------|--------|
| tsc | typecheck | `./node_modules/.bin/tsc --noEmit` (backend/) | PASS | exit 0, sin errores | — |
| eslint | lint | `./node_modules/.bin/eslint .` (backend/) | PASS | exit 0, sin errores | — |
| jest | test | `NODE_OPTIONS=--experimental-vm-modules ./node_modules/.bin/jest --ci --passWithNoTests` (backend/) | PASS | 93/93 tests, 15/15 suites (incluye las 8 suites del slice) | — |
| security (deterministic subset) | security | greps SD-01/02/03/05/06/07 | PASS | @Public solo en rutas públicas legítimas; sin x-simulated-roles activo (retirada CV-17, tests verifican su ignorancia); cookies httpOnly/sameSite/secure; .env en .gitignore; sin secretos reales en .env.example | — |
| coverage | coverage | no ejecutado (no requerido por validation-tools.md del repo) | SKIPPED | — | — |
| complexity | complexity | no ejecutado (sin herramienta configurada en validation-tools.md) | SKIPPED | — | — |
| compose smoke | build | ./scripts/compose-smoke.sh | SKIPPED | requiere Docker Desktop con sesión (bloqueo ambiental conocido, AGENTS.md; IMPL-STATE compose_smoke: SKIPPED) | ambiental, no del código |

Nota de entorno: `npx`/`bunx` denegados por la política de comandos de esta sesión; las herramientas se ejecutaron vía `./node_modules/.bin/` (mismos binarios locales). Resultados equivalentes a los declarados en IMPL-STATE.validations (93/93, tsc OK, eslint OK) — re-verificados de forma independiente, no heredados.

## AC Status

| id | criterion | verification | status | evidence |
|----|-----------|--------------|--------|----------|
| FAC-01 | Imagen ≤2MB MIME permitido → /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService | automated (e2e) | PASS | images.e2e-spec.ts TC-IMG-01: 201 + regex de ruta LIT-10; storage.service.spec.ts ruta y disco |
| FAC-02 | Imagen >2MB → 413 Payload Too Large | automated (e2e) | PASS | images.e2e-spec.ts TC-IMG-02: 413 real de multer (2_097_200 bytes) |
| FAC-03 | MIME no permitido → 400 | automated (e2e) | PASS | images.e2e-spec.ts TC-IMG-03: HTML disfrazado de PNG → 400 (fileFilter + magic bytes) |
| FAC-04 | Fallo de volumen → error controlado sin archivos parciales | automated (unit) | PASS | storage.service.spec.ts: escritura atómica sin .tmp residual; fallo de provider propagado sin estado parcial |
| FAC-05 | Sin sesión/rol → denegada por Guards | automated (e2e) | PASS | images.e2e-spec.ts TC-IMG-05: 401 sin sesión; Reader sube 201 (jerarquía inclusiva, OQ-f4ad36dc) |
| FAC-06 | CRUD Categorías/Tags con slug único y soft delete | automated (e2e) | PASS | taxonomies.e2e-spec.ts TC-TAX-01: 201/200/200/200 como Editor |
| FAC-07 | Slug duplicado activo → 409; slug de desactivada reutilizable | automated (e2e) | PASS | TC-TAX-02 (409) + TC-TAX-03 (reutilización tras soft delete, OQ-9b776452) |
| FAC-08 | Rol sin Editor/Admin → 403 | automated (e2e) | PASS | taxonomies.e2e-spec.ts FAC-08: Reader → 403 |
| FAC-09 | Fallo de BD → error controlado | automated (e2e) | PASS | patrón db-down.e2e-spec.ts (suite existente, PASS) + unit de fallo BD en taxonomies.service.spec.ts |
| FAC-10 | Usuario edita perfil (nombre, apellido, bio, foto) y elimina foto | automated (e2e) | PASS* | profile.e2e-spec.ts TC-PRF-01: GET/PUT 200 con campos actualizados. *La validación de avatarUrl contra images (IG-02) no es alcanzable desde la ruta — ver HI-01 |
| FAC-11 | Política FR-02 rechazada; válida con argon2id OWASP | automated (unit+e2e) | PASS | users.service.spec.ts (política inválida → 400; re-hash verificado con argon2.verify) + profile.e2e-spec.ts TC-PRF-02/03 |
| FAC-12 | Edición sin sesión → 401 | automated (e2e) | PASS | profile.e2e-spec.ts FAC-12: 401 |
| FAC-13 | BD no responde → error controlado sin perfil inconsistente | automated (e2e) | PASS | patrón db-down.e2e-spec.ts (suite existente, PASS) |
| NFR-05 | Validación MIME/tamaño en 100% de subidas | automated | PASS | multer fileFilter (whitelist CV-P05) + magic bytes (FR-23-AC-03) + límite 2 MB en el único endpoint de subida; verificado en unit + e2e |
| NFR-06 | Límite 2 MB validado en backend | automated | PASS | MAX_IMAGE_BYTES = 2_097_152 (CV-P04); TC-IMG-02 → 413 |

Resumen: 15/15 PASS (1 con salvedad HI-01) · 0 FAIL · 0 MANUAL_REQUIRED.

## Repair Delta

Modo FRESH: sin revisión previa. No aplica comparación de reparación (fixed/still_failing/regression: n/a).

## Research Compliance

### ADRs (binding)

| ADR | decisión | estado | evidencia |
|-----|----------|--------|-----------|
| ADR-003 | 1 módulo NestJS por BC | CUMPLE | storage/, taxonomies/, users/ — 1 módulo por BC (modules-structure.spec.ts PASS) |
| ADR-005 | colecciones por contexto + soft delete universal | CUMPLE | collections images/categories/tags; isActive en las 3 schemas |
| ADR-006 | prefijo /api/v1, agrupación BC-01 bajo /api/v1/users | CUMPLE | @Controller('images'), @Controller('taxonomies/categories'|'taxonomies/tags'), @Controller('users') con rutas profile |
| ADR-007 | argon2id OWASP (m=19MiB, t=2, p=1) | CUMPLE | ARGON2_PARAMS reutilizado en changePassword (users.service.ts:185-188); verificado en unit |
| ADR-008 | validación MIME/2MB en 100% de subidas | CUMPLE | fileFilter + limits.fileSize + magic bytes en ImagesController (NFR-05, KPI-02) |
| ADR-012 | StorageService Adapter/Strategy + OHS | CUMPLE | StorageService/LocalStorageProvider; UsersModule importa StorageModule (OHS unidireccional, verificado en modules-structure.spec.ts) |
| ADR-009 | logs estructurados sin secretos | CUMPLE | sin logs de contraseñas/tokens en el código nuevo (SEC-D04) |

### Landmines

| landmine | estado | evidencia |
|----------|--------|-----------|
| SEC-RSK-01 (archivo disfrazado) | EVITADO | verifyMagicBytes (storage.constants.ts:35-64) + test de HTML disfrazado de PNG → 400 |
| SEC-RSK-02 (path traversal) | EVITADO | nombre siempre generado por servidor (crypto.randomUUID); nombre del cliente nunca toca filesystem |
| SEC-RSK-03 (enumeración de usuarios) | EVITADO | changePassword → 400 genérico 'La contraseña actual es incorrecta' (OQ-48535a51) |
| ARCH-RSK-01 (volumen /images) | MITIGADO | IMAGES_DIR configurable + default /images; montaje compose verificado en plan (REC-02) |
| ARCH-RSK-02 (colisión slug) | EVITADO | índice único parcial {slug, isActive:true} (CV-P11, OQ-9b776452) |

### NFRs

NFR-05 y NFR-06 verificados (ver AC Status). NFR-01..04 fuera de alcance del slice (documentado en RESEARCH-SPEC).

### Landmines de investigación (hotspots)

Los 5 hotspots del RESEARCH-SPEC (MIME real vs declarado, 400/413, subida atómica, slug+soft delete, cambio de contraseña) están todos implementados y verificados en tests.

## Deviation Analysis

### Desviaciones documentadas (IMPL-STATE)

| phase | desviación | verificada en código | justificación | veredicto |
|-------|-----------|---------------------|---------------|-----------|
| phase_1 | Express.Multer.File namespace no disponible con @types/multer 2.3.0 bajo ESM → interfaz local MulterFile; el unit verifica el contrato del servicio (mock 413) y el e2e el 413 real de multer | SÍ — images.controller.ts:27-34 (interfaz local); images.e2e-spec.ts TC-IMG-02 verifica 413 real | razonable: @types/multer 2.x no exporta el namespace global bajo ESM; el contrato observable (400/413) queda verificado en e2e | DEVIATION_ACCEPTED |

### Desviaciones no documentadas encontradas en la revisión

| desviación | severidad | detalle |
|-----------|-----------|---------|
| updateAvatar implementado pero sin cablear a ruta HTTP (el plan phase_3 paso 4 lo describe como parte del flujo de perfil; el endpoint PUT /profile delega en updateProfile sin la validación de imagen) | HIGH (HI-01) | funcionalmente equivalente para los campos de texto, pero la validación de integridad del avatar (IG-02) queda inalcanzable desde la API — desviación funcional del plan no registrada en IMPL-STATE.deviations |
| UploadImageDto vacío y sin uso (el plan lo declara con "metadatos validados con class-validator") | MEDIUM (MD-01) | sin impacto funcional (la validación real vive en multer + magic bytes); desviación menor del plan no documentada |

### Verificación de IMPL-STATE

- files_touched (27 archivos) coincide con el árbol real (verificación de existencia 29/29 OK, incluye README.md y AGENTS.md).
- metrics: 93/93 tests — re-verificado de forma independiente (93/93 PASS).
- execution_log de las 3 fases poblado y coherente con el código.
- deviations registradas (1) vs encontradas en revisión (2): STATE_MISMATCH parcial — la segunda desviación (UploadImageDto sin uso) es menor y se registra en esta revisión como MD-01.

### Puntuación de calidad (FAR/FACTS)

| dimensión | peso | score | justificación |
|-----------|------|-------|---------------|
| Plan Adherence | 25% | 8 | archivos, rutas, patrones y valores canónicos CV-P01..CV-P17 exactos; desviaciones: updateAvatar sin cablear (HI-01), DTO vacío (MD-01) |
| Code Correctness | 25% | 10 | tsc/eslint limpios; 93/93 tests en verde re-verificados |
| Architecture Integrity | 20% | 9 | ADRs 003/005/006/007/008/012 cumplidos; OHS unidireccional verificado; wiring score 95% (updateAvatar huérfano es el único descuento) |
| Test Coverage | 15% | 8 | 15/15 ACs cubiertos con tests reales; salvedad: 1 test unitario tautológico (HI-02) y avatar sin e2e de validación de integridad |
| Security & Safety | 15% | 9 | sin hallazgos SD-01..SD-10; magic bytes + whitelist + fail-closed verificados; SEC-RSK-01/02/03 evitados |

**COMPOSITE_SCORE = 8.55 / 10 · QUALITY_GATE = PASS (≥ 7.0)**

### overall_status

- blocking_issues: 0
- high_issues: 2 (HI-01, HI-02)
- **overall_status: PARTIAL** (0 blocking, >0 high)
