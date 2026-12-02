# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-02: Data Architecture
unit_id: UNIT-02
services_covered: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-005, ADR-012, ADR-002, ADR-010

---

## specifications

### SPEC-02-01: Topología de datos documental compartida
- scope: Base MongoDB compartida con colecciones separadas por bounded context; un solo motor de persistencia para todo el sistema
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE
- technology: MongoDB 9.x + Mongoose 9.x | adr_ref: ADR-005
- configuration:
  - motor: MongoDB 9.x (Community, SSPL uso interno) con ODM Mongoose 9.x
  - base: compartida (una base); colecciones separadas por contexto (Account/Profile, Article, Taxonomy, Comment/Like/Favorite/Notification, Image metadata)
  - propiedad: cada colección es propiedad exclusiva de su módulo NestJS (BC-01..BC-06); ningún módulo escribe colecciones de otro
  - acceso_lectura: read models de solo lectura proyectados in-process (CQRS-lite, ADR-002); el SSR (SVC-05-FE) no accede al store directamente
- nfr_refs: NFR-02
- status: complete
- source: ADR-005; foundation:architecture_principles#4; foundation:c2_container

### SPEC-02-02: Colecciones e índices por contexto
- scope: Colección, claves de unicidad e índices por contexto
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE
- technology: MongoDB 9.x + Mongoose 9.x | adr_ref: ADR-005
- configuration:
  - BC-01: Account (email único), Profile
  - BC-02: Article (slug único; índice por estado y fecha para listado/portada)
  - BC-03: Taxonomy (Category, Tag), FeaturedSelection (exactly 3 Published; posición única)
  - BC-04: Comment (parentComment opcional para hilos), Like (índice único {user, article} - garantiza 1 like por usuario, ASM-04), Favorite ({user, article}), Notification
  - BC-06: metadatos de imagen (referencia al volumen; MIME y tamaño registrados)
  - soft_delete: isActive en todas las colecciones (universal; ninguna entidad se elimina físicamente)
- nfr_refs: NFR-05, NFR-06
- status: complete
- source: ADR-005; domain-boundaries:BC_INDEX (aggregates); PRD:FR-11, ASM-04

### SPEC-02-03: Modelo de consistencia por contexto
- scope: Consistencia fuerte vs eventual por flujo de datos
- services: SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE
- technology: MongoDB 9.x | adr_ref: ADR-005
- configuration:
  - strong: escritura y lectura del mismo módulo (auth, artículos, taxonomías, interacciones, moderación) - consistencia fuerte en el write side
  - eventual: proyección de publicados a sitio público (BC-02 -> BC-05), filtrado de favoritos por estado (BC-02 -> BC-04), destacados a portada (BC-03 -> BC-05) - consistencia eventual aceptable por diseño (BD-02)
  - garantias: 1 like por usuario (índice único); exactly 3 destacados (validación de dominio en BC-03); solo Published visible públicamente (LIT-16)
- nfr_refs: NFR-01
- status: complete
- source: domain-boundaries:integration_patterns, coordination_analysis; ADR-002

### SPEC-02-04: Integración de archivos (StorageService OHS)
- scope: Almacenamiento de imágenes desacoplado del modelo de datos; metadatos en colección, binario en volumen
- services: SVC-06-BE, SVC-02-BE, SVC-01-BE
- technology: StorageService Adapter/Strategy sobre filesystem local | adr_ref: ADR-012
- configuration:
  - patron: Open Host Service con Adapter/Strategy; implementación local (volumen Docker) hoy, AWS S3 a futuro sin tocar lógica de negocio
  - validacion: MIME permitido + limite 2 MB por imagen (portada, contenido enriquecido, foto de perfil); rechazo 400/413
  - metadatos: colección de imágenes en BC-06 con referencia al binario; el consumidor (BC-02, BC-01) guarda la referencia
- nfr_refs: NFR-06
- status: complete
- source: ADR-012; BD-04; PRD:FR-21, NFR-06, KPI-02

### SPEC-02-05: Estrategia de migración de datos
- scope: Política de evolución del esquema documental sin migración inicial de datos legados
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE
- technology: Mongoose 9.x | adr_ref: ADR-005
- configuration:
  - caso_de_estudio: sin datos previos; el esquema se crea por seed idempotente (admin semilla) y schemas Mongoose
  - evolucion: cambios de schema Mongoose versionados en el repositorio; sin herramienta de migración dedicada (alcance local)
  - s3_futuro: la migración de binarios a S3 se habilita por el Adapter/Strategy de StorageService sin cambio de esquema (fuera de alcance actual, brief §5.2)
- nfr_refs: NFR-02
- status: complete
- source: ADR-005, ADR-012, ADR-010; PRD:FR-04, FR-22

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-02-01 | Database-per-context (colecciones) | Base compartida con colecciones separadas por contexto; propiedad exclusiva por módulo | SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-06-BE | complete | ADR-005 |
| PAT-02-02 | Soft delete universal | isActive en todas las colecciones; sin borrado físico | todos los BE | complete | ADR-005 |
| PAT-02-03 | Read model proyectado (CQRS-lite) | Proyecciones de solo lectura para el sitio público; sin duplicar el agregado Article | SVC-05-FE, SVC-02-BE | complete | ADR-002; BD-02 |
| PAT-02-04 | StorageService Adapter/Strategy | Abstracción de almacenamiento: local hoy, S3 a futuro | SVC-06-BE | complete | ADR-012; BD-04 |
| PAT-02-05 | Índice único de unicidad | email, slug, {user,article} en Like/Favorite como garantía de unicidad a nivel store | SVC-01-BE, SVC-02-BE, SVC-04-BE | complete | ADR-005; ASM-04 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-02-01 | Acoplamiento por base compartida: una consulta cruzada entre colecciones de contextos distintos rompe la frontera | M | M | Colecciones separadas por contexto; read models por REST; sin duplicar agregados (BD-03); revisión de límites en code review | complete |
| RSK-02-02 | Pérdida de imágenes por dependencia de volumen local | L | M | Volúmenes Docker persistentes (ADR-010) + StorageService Adapter/Strategy preparado para S3 (ADR-012) | complete |
