# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-01: Communication Architecture
unit_id: UNIT-01
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-004, ADR-006, ADR-011, ADR-002, ADR-012

---

## specifications

### SPEC-01-01: Contratos REST/HTTP síncronos versionados
- scope: Toda comunicación cliente-servidor y entre módulos del monolito se realiza vía REST/HTTP síncrono bajo el prefijo /api/v1
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE
- technology: REST/HTTP + class-validator (DTOs) | adr_ref: ADR-006
- configuration:
  - versioning: /api/v1 (prefijo global; sin versionado por cabecera)
  - recursos: un resource set por bounded context (articles, comments, likes, favorites, notifications, users, taxonomies, images, auth, profile)
  - validacion: ValidationPipe global con DTOs class-validator; rechazo 400 Bad Request con errores tipados en español
  - paginacion: por query string (page, limit, filtros por estado/categoría/tag)
  - errores: tipados con mensajes en español; 400/401/403/404/413 según contrato
- nfr_refs: NFR-05
- status: complete
- source: ADR-006; foundation:architecture_principles#5; PRD:FR-19, FR-20, FR-25

### SPEC-01-02: Eventos de dominio in-process (EventEmitter2)
- scope: Comunicación asíncrona entre módulos del monolito para notificaciones y cambios de estado; sin broker externo
- services: SVC-02-BE, SVC-03-BE, SVC-04-BE
- technology: EventEmitter2 (in-process) | adr_ref: ADR-004
- configuration:
  - transporte: in-process, no persistente (0 sagas identificadas; OQ-866e2f2e, EA-05)
  - eventos_publicados: ArticleCreated, ArticlePublished, ArticleArchived (SVC-02-BE); FeaturedSelectionChanged (SVC-03-BE); ArticleLiked, ArticleSavedToFavorites, CommentCreated, NotificationCreated (SVC-04-BE); CommentModerated (SVC-03-BE sobre BC-04); ImageUploaded (SVC-06-BE)
  - consumidores: SVC-03-BE (lifecycle), SVC-04-BE (lifecycle + notificación por política), SVC-05-FE (proyección read model vía REST)
  - fallo: Retry en el handler; sin compensación (flujos idempotentes; sin sagas)
- nfr_refs: NFR-01
- status: complete
- source: ADR-004; domain-boundaries:integration_patterns, event_flow_summary; foundation:architecture_principles#3

### SPEC-01-03: Topología de entrada sin gateway
- scope: Punto de entrada único del API y BFF de lectura SSR; sin gateway ni service mesh
- services: SVC-05-FE, SVC-01-FE, SVC-07-BE
- technology: NestJS API + Next.js SSR (BFF de lectura) | adr_ref: ADR-011
- configuration:
  - entrada_negocio: el API NestJS expone directamente /api/v1 (único punto de entrada de negocio)
  - bff_lectura: el SSR de Next.js (SVC-05-FE) consume read models de solo lectura vía REST
  - backoffice: SVC-01-FE consume auth/perfil con cookies HTTP-only
  - topologia: 4 contenedores (mongodb, seed, backend, frontend); sin contenedor extra de gateway
- nfr_refs: NFR-05
- status: complete
- source: ADR-011; foundation:c2_container; foundation:security_controls (trust boundary)

### SPEC-01-04: Matriz de comunicación por servicio
- scope: Protocolo, tipo y manejo de fallo por dependencia entre servicios
- services: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
- technology: REST/HTTP + eventos in-process | adr_ref: ADR-004
- configuration:
  - SVC-01-FE -> SVC-01-BE: REST/HTTP + cookies HTTP-only | Customer-Supplier | Timeout + Retry
  - SVC-02-BE -> SVC-01-BE: REST/HTTP (JWT cookies) | Customer-Supplier | Timeout + Retry
  - SVC-02-BE -> SVC-06-BE: REST (imágenes) | OHS | Timeout + Retry
  - SVC-03-BE -> SVC-02-BE: evento in-process (lifecycle) | Eventual | Retry
  - SVC-03-BE -> SVC-04-BE: REST (contrato de moderación) | Strong | Timeout
  - SVC-04-BE -> SVC-02-BE: evento in-process + REST | Eventual/Strong | Retry + Timeout
  - SVC-05-FE -> SVC-02/03/04-BE: REST/HTTP (read models) | Customer-Supplier | Timeout + Retry + 404 fallback
  - SVC-05-FE -> SVC-01-BE: REST/HTTP (cookies) | Customer-Supplier | Timeout + Retry
  - SVC-06-BE -> consumidores: REST/HTTP (StorageService OHS) | Strong | Timeout + Retry
  - SVC-07-BE -> todos: Shared Kernel in-process + Docker Compose | Strong | transversal
- nfr_refs: NFR-01, NFR-02
- status: complete
- source: foundation:service_dependency_matrix; domain-boundaries:integration_patterns

### SPEC-01-05: Consistencia y latencia por interacción
- scope: Modelo de consistencia y objetivo de latencia por flujo de comunicación
- services: SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE
- technology: REST/HTTP síncrono + eventos in-process | adr_ref: ADR-004
- configuration:
  - sincronos (Strong): auth, CRUD de artículos, moderación, subida de imágenes, read models SSR | p99 < 200ms (Core: p99 < 100ms, OQ-be74517a)
  - asincronos (Eventual): proyección de publicados a sitio público, filtrado de favoritos por estado, destacados a portada | p99 < 200ms | Retry; 404 fallback en SSR
  - latencia_acumulada: el path de lectura SSR (SVC-05-FE) depende de read models de SVC-02/03/04-BE; riesgo de latencia en cascada registrado en risks
- nfr_refs: NFR-01, NFR-03
- status: complete
- source: domain-boundaries:integration_patterns, nfr_matrix; foundation:quality_attribute_priorities

### SPEC-01-06: Manejo de errores y reintentos
- scope: Política uniforme de fallo por tipo de interacción
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE
- technology: REST/HTTP + EventEmitter2 | adr_ref: ADR-004, ADR-006
- configuration:
  - sync_timeout: Timeout + Retry en dependencias REST (BC-01, BC-06 upstream)
  - sync_sin_retry: contrato de moderación (BC-03 -> BC-04) solo Timeout (operación idempotente de una sola intención)
  - async_retry: Retry en handlers de eventos; sin cola de reintentos persistente (eventos no persistentes, EA-05)
  - fallback_ssr: 404 fallback en read models de SVC-05-FE cuando la proyección aún no refleja el evento
  - errores_api: tipados, en español, con códigos HTTP estándar (400/401/403/404/413)
- nfr_refs: NFR-01, NFR-05
- status: complete
- source: domain-boundaries:integration_patterns (failure_handling); ADR-006

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-01-01 | Customer-Supplier REST | Consumidor sincrónico de contratos REST con JWT cookies | SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE | complete | foundation:service_dependency_matrix |
| PAT-01-02 | Open Host Service (StorageService) | SVC-06-BE expone almacenamiento de imágenes como OHS (Adapter/Strategy) a SVC-02-BE y SVC-01-BE | SVC-06-BE, SVC-02-BE, SVC-01-BE | complete | ADR-012; BD-04 |
| PAT-01-03 | Shared Kernel transversal | SVC-07-BE provee esqueleto de módulos, guards y validación DTO a todos los contextos | SVC-07-BE, todos | complete | domain-boundaries:integration_patterns |
| PAT-01-04 | CQRS-lite read models | El sitio público SSR consume proyecciones de solo lectura; sin bus de eventos dedicado | SVC-05-FE, SVC-02-BE | complete | ADR-002; BD-02 |
| PAT-01-05 | Coreografía por eventos in-process | Notificación y filtrado eventual sin orquestador ni sagas | SVC-02-BE, SVC-03-BE, SVC-04-BE | complete | domain-boundaries:coordination_analysis; EA-05 |
| PAT-01-06 | BFF de lectura SSR | Next.js SSR actúa como backend-for-frontend de solo lectura para el sitio público | SVC-05-FE | complete | ADR-011 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-01-01 | Latencia en cascada en el path de lectura SSR (SVC-05-FE depende de read models de SVC-02/03/04) | M | M | Read models de solo lectura por REST; umbral de búsqueda pendiente (OQ-be74517a); monitoreo de latencia en UNIT-04 | complete |
| RSK-01-02 | Pérdida silenciosa de un evento in-process no persistente (sin broker, sin cola) | L | M | Handlers idempotentes + Retry; los read models se reconstruyen por proyección; revisar persistencia de eventos si aparecen sagas (EA-05, OQ-866e2f2e) | complete |
