# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-04: Observability Architecture
unit_id: UNIT-04
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-009, ADR-010

---

## specifications

### SPEC-04-01: Logging estructurado JSON por contexto
- scope: Logging estructurado por request y por contexto con pino; agregación por docker logs; sin ELK ni SaaS
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE, SVC-07-BE
- technology: pino 10.x | adr_ref: ADR-009
- configuration:
  - formato: JSON estructurado, una línea por request/evento
  - contexto: cada entrada incluye el bounded context (BC-01..BC-07) y el módulo emisor
  - agregacion: docker logs (sin ELK, sin SaaS); correlación por requestId
  - niveles: error/warn/info/debug según severidad; nivel configurable por entorno
- nfr_refs: NFR-01, NFR-03
- status: complete
- source: ADR-009; foundation:architecture_principles#7; PRD:KPI-03

### SPEC-04-02: SLI/SLO por servicio
- scope: Indicadores y objetivos por servicio, trazados a NFRs del PRD y derived-defaults declarados
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
- technology: pino + docker logs | adr_ref: ADR-009
- configuration:
  - SVC-01-BE (BC-01, Supporting): disponibilidad 99.9% [derived-default, OQ-6fe32970]; p99 < 200ms; logs de autenticación
  - SVC-02-BE (BC-02, Core): disponibilidad 99.95% [derived-default]; p99 < 100ms; logs del pipeline de guardado (KPI-01)
  - SVC-03-BE (BC-03, Supporting): disponibilidad 99.9% [derived-default]; p99 < 200ms; logs de moderación
  - SVC-04-BE (BC-04, Supporting): disponibilidad 99.9% [derived-default]; p99 < 200ms; contador de notificaciones
  - SVC-05-FE (BC-05, Core): disponibilidad 99.95% [derived-default, OQ-6fe32970]; p99 < 100ms; búsqueda en tiempo real percibida sin SLA de latencia (OQ-be74517a); SSR logs
  - SVC-06-BE (BC-06, Generic): disponibilidad 99.5% [derived-default]; límite 2 MB por imagen (NFR-06); upload logs
  - SVC-07-BE (BC-07, Generic): arranque 1 comando (KPI-03); sin SLA comprometido (OQ-6fe32970); stack logs
  - nota: los targets de disponibilidad y capacidad son derived-defaults por subdominio; sin SLA comprometido (EA-02, OQ-6fe32970, OQ-6834c10c)
- nfr_refs: NFR-01, NFR-02, NFR-03
- status: complete
- source: domain-boundaries:nfr_matrix; foundation:quality_attribute_priorities; PRD:NFR-01..NFR-03

### SPEC-04-03: Catálogo de métricas operativas
- scope: Métricas derivadas de logs estructurados y contadores de aplicación
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE
- technology: pino + docker logs | adr_ref: ADR-009
- configuration:
  - api: latencia p99 por endpoint, tasa de errores 4xx/5xx por contexto
  - seguridad: intentos de login fallidos, rechazos de sanitización, rechazos MIME/2MB (KPI-01, KPI-02)
  - contenido: artículos publicados/archivados, comentarios creados/moderados, notificaciones generadas
  - infraestructura: estado de los 4 contenedores, uso de volumen de imágenes
  - medicion_kpi: KPI-01 y KPI-02 se miden por pruebas automatizadas en cada build; KPI-03 por ejecución del comando de arranque en entorno limpio
- nfr_refs: NFR-01, NFR-05
- status: complete
- source: PRD:KPI-01, KPI-02, KPI-03; ADR-009

### SPEC-04-04: Trazabilidad distribuida (alcance local)
- scope: Correlación de requests por identificador; sin tracing distribuido dedicado
- services: SVC-05-FE, SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE
- technology: pino (request id) | adr_ref: ADR-009
- configuration:
  - request_id: identificador correlacionado en logs del SSR y del API para seguir un request de extremo a extremo
  - sin_tracer: sin OpenTelemetry ni APM (fuera de alcance; monolito local con 4 contenedores)
  - eventos: los eventos in-process se registran con el mismo request_id del request que los originó
- nfr_refs: NFR-01
- status: complete
- source: ADR-009; foundation:architecture_principles#7

### SPEC-04-05: Política de secretos en logs
- scope: Ningún secreto o dato sensible en logs
- services: todos
- technology: pino 10.x | adr_ref: ADR-009
- configuration:
  - prohibido: contraseñas, hashes, tokens JWT, cookies, credenciales semilla
  - verificacion: escenario Gherkin sin-secreto-en-logs (ADR-009)
- nfr_refs: NFR-05
- status: complete
- source: ADR-009 (gherkin: sin-secreto-en-logs)

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-04-01 | Logging estructurado por contexto | JSON estructurado con pino, un campo de contexto por módulo | todos los BE | complete | ADR-009 |
| PAT-04-02 | Agregación por docker logs | Sin ELK ni SaaS; los logs se consultan y filtran con docker logs | SVC-07-BE | complete | ADR-009, ADR-010 |
| PAT-04-03 | Request correlation | request_id compartido entre SSR y API para trazabilidad de extremo a extremo | SVC-05-FE, todos los BE | complete | ADR-009 |
| PAT-04-04 | KPI por pruebas automatizadas | KPI-01/KPI-02 verificados en cada build; KPI-03 por arranque limpio | SVC-02-BE, SVC-06-BE, SVC-07-BE | complete | PRD:KPI-01..03 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-04-01 | Sin SLA comprometido, los SLO derivados no son verificables ante el negocio | M | M | Derived-defaults declarados por subdominio (99.95/99.9/99.5); resolver OQ-6fe32970 con el product owner | complete |
| RSK-04-02 | Sin umbral de latencia del buscador, la degradación de NFR-01 no es detectable | M | M | Monitoreo de latencia p99 por endpoint desde logs pino; resolver OQ-be74517a | complete |
