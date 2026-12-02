# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-09: Risk Analysis
unit_id: UNIT-09
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-004, ADR-005, ADR-007, ADR-008, ADR-010, ADR-012

---

## specifications

### SPEC-09-01: Registro consolidado de riesgos
- scope: Riesgos del PRD (RSK-XX, IDs originales) + riesgos de arquitectura (ARCH-RSK-XX, sin colisión de IDs) con probabilidad, impacto y mitigación
- services: todos
- technology: - | adr_ref: -
- configuration:
  - carry_forward: los 5 RSK-XX del PRD aparecen con mitigación a nivel arquitectura
  - arch_risks: riesgos propios de las decisiones de arquitectura con prefijo ARCH-RSK
  - sin_colision: los IDs de PRD se conservan; los de arquitectura usan prefijo propio
- nfr_refs: -
- status: complete
- source: PRD:risks; foundation:key_risks; UNITs 01-08

---

## risk_register

| risk_id | source | description | probability | impact | mitigation | unit_ref | status |
|---------|--------|-------------|-------------|--------|------------|----------|--------|
| RSK-01 | PRD | Comentarios sin aprobación previa exponen contenido inapropiado al público | medium | high | Moderación posterior (SVC-03-BE) + notificaciones inmediatas (SVC-04-BE); contrato de moderación sin duplicar el agregado Comment (BD-03) | UNIT-01, UNIT-03 | complete |
| RSK-02 | PRD | Contenido malicioso (XSS) a través del editor enriquecido | medium | high | Sanitización obligatoria en pipeline de guardado antes de persistir (KPI-01); validación estricta de DTOs (ADR-008) | UNIT-03 | complete |
| RSK-03 | PRD | Credenciales de administrador semilla conocidas por defecto | high | high | Seed idempotente + cambio de contraseña desde el perfil (FR-16); mitigación operativa post-arranque | UNIT-03 | complete |
| RSK-04 | PRD | Pérdida de imágenes por dependencia de volumen local | low | medium | Volúmenes Docker persistentes (ADR-010) + StorageService Adapter/Strategy preparado para S3 (ADR-012) | UNIT-02, UNIT-05 | complete |
| RSK-05 | PRD | Ausencia de flujo de recuperación de contraseña | high | medium | Fuera de alcance (brief §4.1); el Admin reactiva cuentas y la política de contraseñas reduce olvidos; acknowledged | UNIT-03 | complete |
| ARCH-RSK-01 | UNIT-01 | Latencia en cascada en el path de lectura SSR (SVC-05-FE depende de read models de SVC-02/03/04) | medium | medium | Read models de solo lectura por REST; monitoreo de latencia p99 (UNIT-04); umbral de búsqueda pendiente (OQ-be74517a) | UNIT-01, UNIT-04 | complete |
| ARCH-RSK-02 | UNIT-01 | Pérdida silenciosa de un evento in-process no persistente (sin broker, sin cola) | low | medium | Handlers idempotentes + Retry; read models reconstruibles por proyección; revisar persistencia de eventos si aparecen sagas (EA-05, OQ-866e2f2e) | UNIT-01 | complete |
| ARCH-RSK-03 | UNIT-03 | Whitelist de sanitize-html desincronizada con el editor WYSIWYG | medium | medium | Pruebas de regresión de formato; sincronización validada en implementación (EA-04, OQ-52dc6792) | UNIT-03 | complete |
| ARCH-RSK-04 | UNIT-04 | Sin SLA comprometido, los SLO derivados no son verificables ante el negocio | medium | medium | Derived-defaults declarados por subdominio; resolver OQ-6fe32970 con product owner | UNIT-04, UNIT-06 | complete |
| ARCH-RSK-05 | UNIT-05 | Docker Compose limita el escalado horizontal si el caso de estudio crece | medium | medium | Derived-defaults de capacidad (EA-02, OQ-6834c10c); topología de contenedores habilita migración a orquestador sin cambio de aplicación | UNIT-05 | complete |
| ARCH-RSK-06 | UNIT-07 | Phase 3 concentra la mayor complejidad (interacciones + SSR + búsqueda) | medium | medium | Gherkin gates por fase; fallo del gate bloquea avance y activa rollback | UNIT-07 | complete |
| ARCH-RSK-07 | UNIT-08 | Team Expertise = 5 asumido sin perfiles de equipo declarados | medium | medium | EA-01 (OQ-cb3636f5); sin experiencia el costo de entrenamiento sube y podría reabrir ALT-2 (Fastify/Remix) | UNIT-08 | complete |

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-09-01 | Carry-forward de riesgos PRD | Los 5 RSK-XX del PRD aparecen con IDs originales y mitigación a nivel arquitectura | todos | complete | PRD:risks; foundation:key_risks |
| PAT-09-02 | IDs sin colisión | Riesgos de arquitectura usan prefijo ARCH-RSK; los del PRD conservan RSK-XX | todos | complete | este UNIT |

---

## notes

- RSK-09-01: la trazabilidad riesgo -> UNIT se mantiene en el cross_reference_map del manifest; sin registro previo de riesgos en specs, el manifest es la única fuente del mapa (low/low).
