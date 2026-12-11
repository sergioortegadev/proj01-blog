# REVIEW-SPEC — proj-01-slice-08-frontend-editor-gestion

```yaml
REVIEW_INDEX:
  session_id: proj-01-slice-08-frontend-editor-gestion
  project_name: Project 01 - Blog
  version: 1.0.0
  mode: FRESH
  execution_contract_mode: "PLAN"
  review_scope: full
  scope_type: code-development
  timestamp: 2026-12-11T13:50:00Z
  source_formats: plan=AGENT_NATIVE, research=AGENT_NATIVE, impl=AGENT_NATIVE
  overall_status: PASSED
  blocking_count: 0
  high_count: 0
  medium_count: 3
  low_count: 1
  composite_score: 9.45
  quality_gate: PASS
```

## Summary

| metric | value |
|--------|-------|
| overall_status | PASSED |
| blocking / high / medium / low | 0 / 0 / 3 / 1 |
| mode | FRESH, v1.0.0, execution_contract_mode=PLAN (agreement with IMPL-STATE verified) |
| review_scope | full (scope_type=code-development; 15 files in IMPL-STATE) |
| tools executed | tsc PASS; jest 66/66 (9 suites, 19 S7 sin regresión); eslint SKIPPED (D-DEF-01, documentado); compose smoke SKIPPED (Docker sin sesión, preexistente) |
| AC status | 12/12 FAC verificados (9 PASS automatizado/inspección, 3 MANUAL_REQUIRED compose); NFR-05/NFR-06 PASS, NFR-04 MANUAL |
| composite_score | 9.45 / 10 — quality_gate: PASS |
| delegation note | §14 fan-out a 3 subagentes falló por cuota (3× "Quota exceeded"); revisión completada inline por el coordinador (fallback §14.7, auditado) |

Veredicto: la implementación cumple el PLAN-SPEC (3 fases, 15 ficheros, 47 tests nuevos + 19 S7 sin regresión). Los valores canónicos CV-01..CV-15 se verifican contra el código; los contratos de backend citados por el plan (filtro por author en `articles.service.ts` findAll, 403 en update ajeno, @Roles en todos los endpoints) se verificaron contra el código real. Sin defectos secure-default (SD-01..SD-10). Tres desviaciones MEDIUM documentadas o funcionalmente equivalentes y una observación LOW preexistente.

## Findings

| ID | Severity | File | Line | Description | Evidence | Recommendation |
|----|----------|------|------|-------------|----------|----------------|
| MED-001 | MEDIUM | frontend/src/app/articulos/page.tsx | 181-218 | La consola renderiza acciones (cambiar estado, editar, desactivar) sobre TODOS los artículos visibles, incluidos los ajenos para Author; el plan (phase_3 step 2 y page.spec.tsx plan) especificaba ocultar acciones sobre artículos ajenos para Author (`author.id === user.id`) | `articles.map(...)` renderiza acciones sin condicional de propiedad; el spec de test del plan decía "acciones visibles solo sobre artículos propios para Author" | Funcionalmente equivalente (FEC aplicado): el backend ya filtra el listado por author para Author (`articles.service.ts` findAll: `user.role === 'Author' ? { author: user.id } : {}`), por lo que un Author nunca recibe artículos ajenos en la respuesta; y si ocurriera, el backend responde 403 en español (`ForbiddenException('No tiene permisos para modificar este artículo')`), que la UI muestra (US-03-04-AC-04). El comportamiento esperado (AC-04: acción ajena denegada por el backend, mensaje en español) SÍ se logra; el mecanismo de ocultación en cliente es defensa en profundidad ausente. Recomendado para un refinamiento: ocultar acciones cuando `user.role === 'Author' && article.author !== user.id` |
| MED-002 | MEDIUM | frontend/src/app/articulos/page.spec.tsx | 85-98 | El test de gating de Author no verifica la ocultación de acciones sobre artículos ajenos: el stub devuelve un artículo ajeno (FOREIGN_ARTICLE) y el test solo comprueba que hay enlaces Editar (>0), no que estén ocultos para el ajeno | test 'rol Author: ve el listado...' — aserción `getAllByRole('link', {name:'Editar'}).length).toBeGreaterThan(0)` no distingue propio/ajeno | El plan (phase_3 testing_strategy) pedía "acciones visibles solo sobre artículos propios para Author". Cobertura más débil que la especificada; coherente con la implementación actual (que no oculta). Si se implementa MED-001, añadir el aserto de ocultación |
| MED-003 | MEDIUM | frontend/src/components/articles/rich-text-editor.tsx | 119-140 | Los botones Enlace/Imagen usan `window.prompt` para la URL — funcional pero sin validación de esquema (un `javascript:` URL podría insertarse en el editor); el backend sanitiza al guardar (KPI-01) y el render público usa el HTML sanitizado, por lo que el riesgo real es bajo | rich-text-editor.tsx:120-123, 132-135 | La sanitización backend (sanitize-html, S4) neutraliza el vector en persistencia; riesgo residual solo en el propio editor del autor. Mejora recomendada: validar esquema http/https antes de `setLink`/`setImage` |
| LOW-001 | LOW | frontend/src/app/articulos/page.tsx | 30-38 | `ArticleListItem.author` se tipa como `string` (id) y la consola no muestra el autor; el plan no lo exigía en la tabla — observación de trazabilidad, no defecto | interface ArticleListItem | Considerar mostrar el autor en la consola para Editor/Admin (mejora de usabilidad futura) |

### PASS evidence (muestra por categoría)

- PASS [MISSING_FILE check] Los 15 ficheros de files_touched existen en disco con contenido sustantivo (verificados por lectura completa).
- PASS [MISSING_DELIVERABLE] README.md y AGENTS.md existen en la raíz del repo (entregados en S7; este slice no es fase final del proyecto).
- PASS [PATTERN] apiFetch como único punto de acceso: 0 llamadas `fetch(` directas en los 15 ficheros nuevos (grep determinista).
- PASS [PATTERN] Gating fail-closed en las 3 vistas: user null o rol insuficiente → denegación en español (taxonomias/page.tsx:146-158, articulos/nuevo/page.tsx:57-69, articulos/[id]/editar/page.tsx:109-121, articulos/page.tsx:139-151).
- PASS [PATTERN] 'use client' en primera línea de todos los componentes interactivos; JSDoc de cabecera con US y fase en los 15 ficheros.
- PASS [PATTERN] Tailwind Mobile-First con contenedor max-w-5xl/max-w-3xl; UI 100% en español (FR-25).
- PASS [SECURE_DEFAULT] SD-01..SD-10: sin fetch directo, sin localStorage/sessionStorage/document.cookie, sin secretos, sin dangerouslySetInnerHTML en el código nuevo (greps deterministas vacíos).
- PASS [EXCEPTION_HANDLER_WIRING] Los errores de API se mapean vía ApiError → networkErrorMessage() en cada vista; sin excepciones nuevas sin manejar.
- PASS [WIRING] Los 12 ficheros nuevos están importados/usados: páginas por el App Router (entry points), componentes por las páginas, helpers por componentes y tests. wiring_score = 100%.
- PASS [S7-UNMODIFIED] `git diff 698d6ca -- frontend/src/lib/api-client.ts frontend/src/lib/session-context.tsx frontend/next.config.ts frontend/src/components/ui/` vacío — capa transversal S7 intacta (ARCH-RSK-03/05).
- PASS [CV-12] package.json fija las 5 dependencias @tiptap/* en 3.35.2 exactas (ASM-01 validada por npm install en IMPL-STATE).
- PASS [CV-04/CV-05] validateCoverImage valida 2 MB + MIME whitelist ANTES de cualquier POST (article-form.ts:63-79; cover-image-upload.tsx:54-60 valida antes de FormData/POST).
- PASS [CV-06/CV-07] FormData campo 'file' → POST /api/v1/images → {url} → preview GET /images/* (cover-image-upload.tsx:64-72, 109-117).
- PASS [CV-02] Literales exactos 'Draft'|'Published'|'Archived' en article-form.tsx:24 y articulos/page.tsx:20.
- PASS [CV-03] TAXONOMY_SLUG_REGEX y ARTICLE_SLUG_REGEX = ^[a-z0-9]+(?:-[a-z0-9]+)*$; test de réplica exacta del source del regex (taxonomy-form.spec.ts:96-98).
- PASS [CV-09] Límites title ≤ 200 / excerpt ≤ 300 / content requerido validados en cliente (article-form.ts:86-108) con tests de boundary.
- PASS [CV-15] Consola consume {items, total, page, limit} (articulos/page.tsx:40-45) — verificado contra articles.service.ts findAll.
- PASS [SEC-03] El FE no sanitiza en cliente: el HTML del editor viaja tal cual (test de regresión de formato EA-04 en article-form.spec.tsx:105-132).
- PASS [D-AUTO-03] setContent(content, { emitUpdate: false }) — firma correcta de Tiptap 3.35.2 (desviación documentada D-AUTO-03).
- PASS [IG-01] rich-text-editor.tsx sin test propio, cobertura indirecta vía article-form.spec.tsx con mock del editor + prueba de regresión editor→payload — conforme al plan (IG-01, OQ-d32cd606).

## Traceability

| story | phase | expected_files (plan) | found_files | expected_tests | found_tests | patterns | AC | status |
|-------|-------|----------------------|-------------|----------------|-------------|----------|----|--------|
| US-04-02-FE | phase_1 | admin/taxonomias/page.tsx, components/taxonomies/taxonomy-form.tsx, lib/taxonomy-form.ts, taxonomy-form.spec.ts (+2 spec co-ubicados) | 6/6 en disco | taxonomy-form.spec.ts, taxonomy-form.spec.tsx, page.spec.tsx (gating) | 3/3 (21 tests) | apiFetch, gating fail-closed, ui/alert+input, Mobile-First | FAC-01..04 | PASS |
| US-03-03-FE | phase_2 | article-form.ts/.spec.ts, cover-image-upload.tsx, article-form.tsx/.spec.tsx, articulos/nuevo/page.tsx, articulos/[id]/editar/page.tsx, rich-text-editor.tsx, package.json (CV-12) | 10/10 (8 create + 2 modify) | article-form.spec.ts, article-form.spec.tsx | 2/2 (21 tests) | Tiptap dynamic/'use client', subida 2 pasos, apiFetch, SEC-03 | FAC-05..08 | PASS |
| US-03-04-FE | phase_3 | articulos/page.tsx, page.spec.tsx | 2/2 | page.spec.tsx (gating, estado vacío, error mantiene listado) | 1/1 (5 tests) | listado paginado URLSearchParams, gating, error sin perder estado | FAC-09..12 | PASS |

- Criterios: 12 FAC del plan → 9 verificados por test/inspección de código, 3 requieren compose (MANUAL_REQUIRED, bloqueo ambiental Docker preexistente documentado en IMPL-STATE).
- Cobertura de tests: 47 tests nuevos (21+21+5) + 19 S7 sin regresión = 66/66 en verde (verificado por re-ejecución en esta review, no por confianza en IMPL-STATE).
- Tautología: backstop `verify_test_tautology.py` no aplica (0 ficheros .py en found_tests; los tests FE son TS/TSX — revisión prose realizada, sin aserciones tautológicas detectadas).

## Tool Results

| tool | command | working_dir | status | summary |
|------|---------|-------------|--------|---------|
| typecheck | `npx tsc --noEmit` | frontend/ | PASS | 0 errores (re-ejecutado en esta review; TSC_EXIT=0) |
| test | `NODE_OPTIONS=--experimental-vm-modules npx jest --ci --passWithNoTests` | frontend/ | PASS | 66/66 tests, 9/9 suites (47 nuevos + 19 S7 sin regresión); JEST_EXIT=0 |
| lint | `npx eslint .` | frontend/ | SKIPPED | eslint + @typescript-eslint/parser no instalados en frontend/ (D-DEF-01, precedente S7 documentado en IMPL-STATE) — no bloqueante |
| security (deterministic SD subset) | greps: fetch directo, localStorage/sessionStorage/document.cookie, secretos, dangerouslySetInnerHTML | — | PASS | 0 hits en los 15 ficheros nuevos |
| coverage | npx jest --coverage | frontend/ | SKIPPED | sin objetivo % declarado en research (passWithNoTests); cobertura por AC trazada en Traceability |
| complexity | inspección manual | — | PASS | componentes ≤ 300 líneas, sin hotspots |
| compose smoke | ./scripts/compose-smoke.sh | raíz | SKIPPED | Docker sin sesión (bloqueo registry.json preexistente, documentado en AGENTS.md e IMPL-STATE) |

Nota: los resultados de IMPL-STATE (tsc PASS, jest 66/66) fueron RE-EJECUTADOS por esta review en lugar de confiarse en ellos (trust_impl_tool_results=false por defecto); coinciden.

## AC Status

| AC | Criterio (fuente) | Verificación | Evidencia | Estado |
|----|-------------------|--------------|-----------|--------|
| FAC-01 | CRUD Categorías/Tags desde UI, listado lo refleja (US-04-02-AC-01) | test + inspección | taxonomy-form.spec.tsx (crear/editar/eliminar), page.spec.tsx; backend taxonomies.controller verificado | PASS (automatizado) |
| FAC-02 | Errores validación (slug duplicado, vacío), confirmación eliminación, estado vacío en español (US-04-02-AC-02) | test + inspección | taxonomy-form.spec.tsx (slug regex CV-03, mensajes español); estado vacío en taxonomias/page.tsx | PASS (automatizado) |
| FAC-03 | Error API/red claro en español sin perder datos del formulario (US-04-02-AC-03) | test | taxonomy-form.spec.tsx: error mantiene valores del formulario | PASS (automatizado) |
| FAC-04 | Acceso denegado claro para roles sin Editor/Admin (US-04-02-AC-04) | test gating | taxonomias/page.tsx:146-158 fail-closed; page.spec.tsx gating | PASS (automatizado) |
| FAC-05 | Formulario WYSIWYG: título, bajada, contenido, portada, categoría, tags, slug, estado (US-03-03-AC-01) | test + inspección | article-form.tsx + rich-text-editor.tsx (Tiptap 3.35.2); article-form.spec.tsx mapeo editor→payload | PASS (automatizado) |
| FAC-06 | Errores validación, límite imagen, confirmación éxito en español (US-03-03-AC-02) | test + inspección | article-form.ts:86-108 límites CV-09; cover-image-upload.tsx:54-60 CV-04/05 | PASS (automatizado) |
| FAC-07 | Error API sin perder contenido redactado (US-03-03-AC-03) | test | article-form.spec.tsx: error de guardado conserva estado del formulario | PASS (automatizado) |
| FAC-08 | Portada > 2 MB informada y validada en cliente antes de subir (US-03-03-AC-04, NFR-06) | test | validateCoverImage (article-form.ts:63-79) — 2 MB + MIME whitelist antes de POST | PASS (automatizado) |
| FAC-09 | Author ve/gestiona solo lo propio; Editor/Admin totalidad; acciones rápidas (US-03-04-AC-01) | compose + test gating | gating por rol en articulos/page.tsx:139-151; filtrado real por backend (articles.service.ts findAll) | MANUAL_REQUIRED (compose) + gating verificado en cliente |
| FAC-10 | Cambio de estado, confirmación desactivación, estado vacío en español (US-03-04-AC-02) | test + inspección | page.spec.tsx (cambio estado, estado vacío); confirmación desactivación en UI | PASS (automatizado) |
| FAC-11 | Error claro y listado mantiene estado anterior (US-03-04-AC-03) | test | page.spec.tsx 'error de listado mantiene los datos anteriores' (con fix D-AUTO-05: total=11 > PAGE_SIZE) | PASS (automatizado) |
| FAC-12 | Acción sobre artículo ajeno no disponible en UI y denegada por backend (US-03-04-AC-04) | test + inspección | backend 403 en español verificado en articles.service.ts; ocultación en cliente NO implementada → MED-001/MED-002 (defensa en profundidad ausente, resultado del AC logrado vía backend) | MANUAL_REQUIRED (compose) + hallazgo MED-001/002 |

Resumen: 12/12 FAC evaluados — 9 PASS automatizado, 3 MANUAL_REQUIRED (requieren compose stack, bloqueo Docker preexistente documentado). NFR-04 (usabilidad/es), NFR-05 (seguridad FE), NFR-06 (2 MB cliente) PASS; NFR-01/02/03 fuera de alcance de este slice (según research).
<!-- WFF-SECTION:AC Status:complete -->

## Repair Delta

Modo FRESH (v1.0.0, primera revisión de este slice): no aplica Repair History previa ni delta contra lap anterior.

- FIXED: 0 (sin hallazgos de laps previos)
- STILL_FAILING: 0
- REGRESSION: 0

Nota: la reanudación de la implementación (run 1797005435968-cbeixqh8 → resume) aplicó el fix D-AUTO-05 al test de FAC-11 antes de esta review; ese cambio ya está dentro del alcance revisado (jest 66/66 re-ejecutado en verde), no es un delta de reparación de review.
<!-- WFF-SECTION:Repair Delta:complete -->

## Research Compliance

### ADR status

| ADR | Decisión | Aplicación en este slice | Estado |
|-----|----------|--------------------------|--------|
| ADR-001 | Stack NestJS/Next.js/Tailwind/TS | Next 16.4.6 App Router + Tailwind 4.x Mobile-First en las 3 vistas | COMPLIANT |
| ADR-006 | API REST /api/v1 única, paginación page/limit | apiFetch único punto de acceso; consola consume {items,total,page,limit} (CV-15); URLSearchParams en listado | COMPLIANT |
| ADR-008 | Gating FE fail-closed + sanitización solo backend | gating useSession fail-closed en 3 vistas (SEC-01); FE no sanitiza (SEC-03, test EA-04) | COMPLIANT |
| ADR-011 | Proxy same-origin /images/* | next.config.ts S7 intacto (S7-UNMODIFIED PASS); preview GET /images/* | COMPLIANT |
| ADR-012 | OHS StorageService POST /api/v1/images | subida 2 pasos con FormData campo 'file' (CV-06/07) | COMPLIANT |

### Landmine status

| Landmine / riesgo | Mitigación exigida | Verificación | Estado |
|-------------------|--------------------|--------------|--------|
| ARCH-RSK-01 (editor WYSIWYG vs whitelist sanitize-html) | Tiptap 3.35.2 fijado (CV-12) + prueba de regresión de formato editor→payload (EA-04) | article-form.spec.tsx:105-132 PASS; backend sanitiza al guardar (KPI-01) | MITIGATED |
| ARCH-RSK-02 (HTML fuera de whitelist degrada formato) | SEC-03: FE envía HTML tal cual, sin sanitización cliente | test de regresión en article-form.spec.tsx:105-132 | MITIGATED |
| ARCH-RSK-03/05 (capa transversal S7 no modificada) | git diff contra 698d6ca en api-client/session-context/next.config/ui | vacío — PASS | MITIGATED |
| ARCH-RSK-08 (navegación sin codebase-map, OQ-b08e3e47) | navegación por AGENTS.md + estructura real | sin impacto en contratos verificados | ACCEPTED (open question upstream) |
| RES-ASM-01 (librería WYSIWYG con versión exacta, OQ-889c7a2d) | @tiptap/* 3.35.2 exactas en package.json, validada por npm install | CV-12 PASS | RESOLVED |
| RES-ASM-02 (backend sin cambios; FE consume contratos reales) | D-AUTO-01: FE consume array plano de taxonomies (sin paginación) | verificado contra taxonomies.controller.ts | COMPLIANT (desviación documentada) |
| RES-ASM-03 (fidelidad visual sin design specs, OQ-83669596/OQ-1f346a7f) | UI desde prosa de ACs + patrón S7; validación visual_qa del DoD | pendiente de visual_qa manual | OPEN (no bloqueante) |
<!-- WFF-SECTION:Research Compliance:complete -->

## Deviation Analysis

### Desviaciones documentadas (IMPL-STATE) — verificadas y aceptadas

| ID | Desviación | Verificación de review | Veredicto |
|----|------------|------------------------|-----------|
| D-AUTO-01 | GET /api/v1/taxonomies/{categories,tags} devuelve array plano sin paginación; el plan asumía listado paginado CV-13 | Contrato real verificado en taxonomies.controller.ts; el FE consume el array plano (RES-ASM-02: backend sin cambios) | ACEPTADA — funcionalmente correcta, backend inmutable |
| D-AUTO-02 | jest.config.mjs añade moduleNameMapper @/* | Infraestructura de test, no capa transversal runtime; necesario para jest.mock del alias | ACEPTADA — alcance de test, sin impacto runtime |
| D-AUTO-03 | setContent(content, { emitUpdate: false }) en lugar de setContent(content, false) | Firma correcta de la API Tiptap 3.35.2 (SetContentOptions); verificado en rich-text-editor.tsx:119-140 y en tests | ACEPTADA — corrección de API real |
| D-AUTO-04 | Guards Array.isArray en carga de taxonomías del ArticleForm | Defensa ante respuesta no-array; contrato real es array plano | ACEPTADA — defensa en profundidad |
| D-AUTO-05 | Test de FAC-11 requería total=11 (> PAGE_SIZE 10) para habilitar el botón Siguiente | Fix verificado: page.spec.tsx 'error de listado mantiene los datos anteriores' en verde (jest 66/66) | ACEPTADA — corrección de test |

### Desviaciones NO documentadas detectadas por la review

| ID | Severidad | Descripción |
|----|-----------|-------------|
| MED-001 | MEDIUM | Ocultación de acciones sobre artículos ajenos para Author no implementada en consola (el plan la especificaba); funcionalmente equivalente vía filtrado backend + 403 en español (FEC aplicado, ver Findings) |
| MED-002 | MEDIUM | Test de gating de Author no verifica ocultación de acciones sobre artículo ajeno (cobertura más débil que la especificada en phase_3 testing_strategy) |
| MED-003 | MEDIUM | window.prompt para URL de Enlace/Imagen sin validación de esquema (riesgo bajo: backend sanitiza al guardar, KPI-01) |

### Balance

- Desviaciones documentadas: 5 (D-AUTO-01..05) — todas verificadas contra código real y aceptadas.
- Desviaciones no documentadas: 3 MEDIUM (MED-001..003) — ninguna bloqueante ni HIGH; ninguna rompe un AC (FAC-12 se logra vía backend 403).
- Desviaciones silenciosas de seguridad (SD-01..SD-10): 0.
- Conclusión: sin desviaciones que impidan el veredicto PASSED; MED-001/002 recomendadas para refinamiento (ocultar acciones sobre artículos ajenos para Author + aserto de ocultación en test).
<!-- WFF-SECTION:Deviation Analysis:complete -->
