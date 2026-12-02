# Sistema de Gestión de Blog (Headless CMS + SSR) — COMPLIANCE-SPEC

version: 1.0.0
session_id: proj-01
project_name: Project 01 - Blog
mode: BUILD
date: 2026-12-02
language: es
arch_source: provided
compliance_status: PASSED
compliance_route: PROCEED
approve_count: 33
return_to_product_count: 0
initiate_adr_count: 0
compliance_feedback: none

---

## Stories Index

| story_id | epic | title | verdict |
|---|---|---|---|
| US-08-01-INFRA | EPIC-08 | Arranque dockerizado del stack completo en un solo comando | ✅ Approved |
| US-08-02-BE | EPIC-08 | Estructura modular desacoplada del backend NestJS | ✅ Approved |
| US-08-03-BE | EPIC-08 | Guards de roles y validación estricta de DTOs transversales | ✅ Approved |
| US-01-01-BE | EPIC-01 | Inicio de sesión con JWT en cookies HTTP-only | ✅ Approved |
| US-01-02-BE | EPIC-01 | Registro público con rol Reader por defecto | ✅ Approved |
| US-01-03-BE | EPIC-01 | Seed idempotente del usuario administrador | ✅ Approved |
| US-01-04-FE | EPIC-01 | Vistas de inicio de sesión y registro con guía de política de contraseñas | ✅ Approved |
| US-01-05-BE | EPIC-01 | Gestión de perfil propio (datos, avatar y contraseña) | ✅ Approved |
| US-01-06-FE | EPIC-01 | Vista Mi Perfil con edición de datos, avatar y contraseña | ✅ Approved |
| US-07-01-BE | EPIC-07 | Subida y almacenamiento de imágenes vía StorageService con límite 2 MB | ✅ Approved |
| US-03-01-BE | EPIC-03 | CRUD de artículos con ciclo de vida Draft/Published/Archived | ✅ Approved |
| US-03-02-BE | EPIC-03 | Sanitización XSS del contenido del editor antes de persistir | ✅ Approved |
| US-03-03-FE | EPIC-03 | Formulario de redacción con editor WYSIWYG | ✅ Approved |
| US-03-04-FE | EPIC-03 | Consola de gestión de artículos con alcance por rol | ✅ Approved |
| US-02-01-BE | EPIC-02 | API de administración de usuarios (listar, cambiar rol, activar/desactivar) | ✅ Approved |
| US-02-02-FE | EPIC-02 | Vista de administración de usuarios con buscador y filtros | ✅ Approved |
| US-04-01-BE | EPIC-04 | API de taxonomías (Categorías y Tags) con soft delete | ✅ Approved |
| US-04-02-FE | EPIC-04 | Vistas de gestión de Categorías y Tags | ✅ Approved |
| US-04-03-BE | EPIC-04 | Asignación de los 3 artículos destacados (featuredPosition) | ✅ Approved |
| US-04-04-BE | EPIC-04 | Moderación de comentarios (responder y eliminar) | ✅ Approved |
| US-05-01-BE | EPIC-05 | Likes con garantía de 1 por usuario | ✅ Approved |
| US-05-02-BE | EPIC-05 | Favoritos con filtrado automático por estado | ✅ Approved |
| US-05-02-FE | EPIC-05 | Lista de favoritos del usuario | ✅ Approved |
| US-05-03-BE | EPIC-05 | Comentarios inmediatos con hilos de respuestas | ✅ Approved |
| US-05-04-BE | EPIC-05 | Notificaciones internas con contador de no leídas | ✅ Approved |
| US-05-04-FE | EPIC-05 | Campanita de notificaciones en la barra de navegación | ✅ Approved |
| US-06-01-FE | EPIC-06 | Portada con destacados 70/15/15 y feed reciente | ✅ Approved |
| US-06-02-FE | EPIC-06 | Listado paginado de artículos con filtros por Categoría y Tags | ✅ Approved |
| US-06-03-FE | EPIC-06 | Buscador dinámico en la barra de navegación | ✅ Approved |
| US-06-04-FE | EPIC-06 | Detalle de artículo público con like, favoritos y comentarios | ✅ Approved |
| US-06-05-FE | EPIC-06 | Perfil público de creador | ✅ Approved |
| US-06-06-FE | EPIC-06 | 404 para contenido no publicado | ✅ Approved |
| US-09-01-FE | EPIC-09 | Pie de página global con copyright, enlaces legales y mapa del sitio | ✅ Approved |

---

## Per-Story Evaluations

## US-08-01-INFRA: Arranque dockerizado del stack completo en un solo comando

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Docker Compose 5.x con 4 servicios (mongodb, seed, backend, frontend) — exactamente la topología de SPEC-05-01 / ADR-010; sin componentes nuevos
- Patrón: arranque en 1 comando `docker-compose up --build` con seed idempotente (KPI-03) — SPEC-05-01, PAT-05-01, PAT-05-02
- Componente/servicio: capacidad transversal propiedad de SVC-07-BE (BC-07 Platform Infrastructure) — service_card SVC-07
- Integraciones: sin integraciones externas nuevas; red interna de Compose (SPEC-01-03, ADR-011)
- Datos: volúmenes persistentes para MongoDB e imágenes — SPEC-05-02, ADR-010, RSK-04
- NFR 6a Performance: dimensionado para carga moderada; sin objetivo de capacidad comprometido (NFR-02, OQ-a82971d8) — SPEC-05-02 Escalado
- NFR 6b Seguridad: credenciales semilla no expuestas en logs (US-08-01-AC-04) — SPEC-04-05, SPEC-03-07, RSK-03
- Nota: disponibilidad 98% decidida por el operador (OQ-a6f5efd6) se aplica como objetivo del despliegue; el story no la contradice

## US-08-02-BE: Estructura modular desacoplada del backend NestJS

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS 12.x con sistema de módulos y DI — ADR-001 technology_assignments (BC-01..BC-07)
- Patrón: monolito modular, 1 módulo NestJS por bounded context (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) — ADR-003, SPEC-02-01, PAT-01-03
- Componente/servicio: esqueleto transversal propiedad de SVC-07-BE (Shared Kernel) — service_card SVC-07, PAT-01-03
- Integraciones: sin dependencias circulares; direcciones conforme a SPEC-01-04 (matriz de comunicación)
- Datos: colecciones por contexto propiedad exclusiva de cada módulo — SPEC-02-01, SPEC-02-02, PAT-02-01
- NFR 6a Performance: sin impacto; error controlado ante BD caída (US-08-02-AC-02) — SPEC-01-06
- NFR 6b Seguridad: Guards deniegan peticiones sin credenciales (US-08-02-AC-03) — SPEC-03-02, ADR-008

## US-08-03-BE: Guards de roles y validación estricta de DTOs transversales

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS Guards + class-validator ValidationPipe global — ADR-008 technology_assignments (BC-07)
- Patrón: seguridad transversal en 4 capas; Guards de roles jerárquicos Reader<Author<Editor<Admin — SPEC-03-02, PAT-03-01, PAT-03-03
- Componente/servicio: capa transversal en BC-07 (BD-05) para que ningún módulo la duplique — service_card SVC-07, ADR-008
- Integraciones: aplica a todos los endpoints /api/v1 — SPEC-01-01, ADR-006
- Datos: sin cambio de modelo; validación de entrada antes de persistir — SPEC-02-01
- NFR 6a Performance: validación en pipeline sin objetivo de latencia comprometido — SPEC-01-05
- NFR 6b Seguridad: 100% de rutas protegidas y DTOs estrictos (NFR-05) — SPEC-03-02, SPEC-03-04, KPI-01

## US-01-01-BE: Inicio de sesión con JWT en cookies HTTP-only

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: @nestjs/jwt + passport-jwt con cookies HTTP-only — ADR-007 technology_assignments (BC-01)
- Patrón: sesión stateless con cookies HTTP-only access_token/refresh_token compatibles con SSR — SPEC-03-01, PAT-03-02, ADR-007
- Componente/servicio: propiedad de SVC-01-BE (BC-01 Identity & Access) — service_card SVC-01, api_contract /api/v1/auth
- Integraciones: Customer-Supplier upstream hacia SVC-02/03/04-BE y SVC-05-FE — SPEC-01-04
- Datos: colecciones Account/Profile con email único — SPEC-02-02 (BC-01)
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03, SPEC-04-02
- NFR 6b Seguridad: hashing argon2id parámetros OWASP (ASM-03 resuelta, OQ-f7962195); denegación de cuenta Inactive — SPEC-03-01, SPEC-03-07

## US-01-02-BE: Registro público con rol Reader por defecto

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + class-validator para política de contraseñas en backend — ADR-001, ADR-006
- Patrón: REST /api/v1/users registro público; rol Reader por defecto — SPEC-01-01, ADR-006, SPEC-03-01
- Componente/servicio: propiedad de SVC-01-BE (BC-01) — service_card SVC-01, api_contract /api/v1/users
- Integraciones: sin integraciones nuevas; endpoint público dentro del API — SPEC-01-03
- Datos: colección Account con email único; rechazo de duplicados sin exponer datos — SPEC-02-02, PAT-02-05
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: política de contraseñas doble capa (FR-02); rol Reader por defecto (FR-03) — SPEC-03-01, SPEC-03-02

## US-01-03-BE: Seed idempotente del usuario administrador

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: job de seed Node.js en Docker Compose — ADR-010 technology_assignments (contenedor seed)
- Patrón: seed idempotente como job de inicialización — SPEC-05-01, PAT-05-02, ADR-010
- Componente/servicio: SVC-07-BE orquesta; SVC-01-BE provee la lógica de creación del admin — service_card SVC-07, SVC-01
- Integraciones: sin integraciones externas; ejecución en el arranque del stack — SPEC-05-01
- Datos: colección Account; re-ejecución no duplica (idempotente) — SPEC-02-02, SPEC-05-02
- NFR 6a Performance: arranque en 1 comando (KPI-03) — SPEC-05-01, KPI-03
- NFR 6b Seguridad: credenciales semilla admin@correo.com/Pass1234! no expuestas en logs (US-01-03-AC-03) — SPEC-03-07, SPEC-04-05, RSK-03

## US-01-04-FE: Vistas de inicio de sesión y registro con guía de política de contraseñas

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router + Tailwind CSS 4.x — ADR-001 technology_assignments (BC-01 FE)
- Patrón: vistas de autenticación del backoffice (SVC-01-FE) consumiendo auth con cookies HTTP-only — SPEC-01-03 (backoffice), PAT-01-01
- Componente/servicio: propiedad de SVC-01-FE (BC-01) — service_card SVC-01 (horizontal_slicing FE)
- Integraciones: SVC-01-FE -> SVC-01-BE REST/HTTP + cookies HTTP-only — SPEC-01-04
- Datos: sin cambio de modelo; formularios sobre contratos existentes — SPEC-02-01
- NFR 6a Performance: sin objetivo de latencia comprometido para vistas de backoffice — SPEC-01-05
- NFR 6b Seguridad: validación de política en cliente (doble capa con backend) — SPEC-03-01, FR-02
- Nota: accesibilidad — el story declara Mobile-First y español sin certificación formal (OQ-e9c34972); el operador decidió WCAG 2.1 AA (OQ-e9c34972), que eleva el esfuerzo de UI pero no contradice el diseño de arquitectura; se registra como ajuste de DoD cubierto por la decisión, no como gap

## US-01-05-BE: Gestión de perfil propio (datos, avatar y contraseña)

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + argon2id para cambio de contraseña — ADR-001, ADR-007
- Patrón: REST /api/v1/profile (GET/PUT propio, cambio de contraseña) — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-01-BE (BC-01) — service_card SVC-01, api_contract /api/v1/profile
- Integraciones: avatar vía StorageService OHS de SVC-06-BE — SPEC-02-04, PAT-01-02, ADR-012
- Datos: colección Profile (firstName, lastName, bio, avatarUrl); límite 2 MB — SPEC-02-02, SPEC-02-04
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: hashing argon2id; Guards deniegan peticiones sin sesión (US-01-05-AC-03) — SPEC-03-01, SPEC-03-02; límite 2 MB avatar — SPEC-03-05, NFR-06

## US-01-06-FE: Vista Mi Perfil con edición de datos, avatar y contraseña

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router + Tailwind CSS 4.x — ADR-001 (BC-01 FE)
- Patrón: vista de perfil propio del backoffice (SVC-01-FE) — SPEC-01-03 (backoffice), PAT-01-01
- Componente/servicio: propiedad de SVC-01-FE (BC-01) — service_card SVC-01 (horizontal_slicing FE)
- Integraciones: SVC-01-FE -> SVC-01-BE REST/HTTP + cookies; subida de avatar vía OHS — SPEC-01-04, SPEC-02-04
- Datos: sin cambio de modelo; validación de 2 MB en cliente antes de subir — SPEC-02-04, SPEC-03-05
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: validación de política de contraseñas en cliente (doble capa) — SPEC-03-01, FR-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-07-01-BE: Subida y almacenamiento de imágenes vía StorageService con límite 2 MB

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + multer fileFilter + validación MIME; almacenamiento local en volumen Docker — ADR-008, ADR-010, ADR-012
- Patrón: StorageService como Open Host Service (Adapter/Strategy) — SPEC-02-04, PAT-01-02, PAT-02-04, ADR-012
- Componente/servicio: propiedad de SVC-06-BE (BC-06 Media Storage) — service_card SVC-06, api_contract /api/v1/images
- Integraciones: OHS hacia SVC-02-BE (editor/portada) y SVC-01-BE (avatar) — SPEC-01-04, ADR-012
- Datos: colección de metadatos de imagen en BC-06; binario en /images/YYYY/MM/DD/<uuid>.<ext> — SPEC-02-02 (BC-06), SPEC-02-04, LIT-10
- NFR 6a Performance: 1K TPS (Generic); límite 2 MB acota el payload — SPEC-06-03, SPEC-04-02
- NFR 6b Seguridad: validación MIME + 2 MB en 100% de subidas (KPI-02); rechazo 400/413 — SPEC-03-05, ADR-008, NFR-06
- Nota: RSK-04 mitigado por volúmenes persistentes + abstracción S3 futura — SPEC-05-02, RSK-04

## US-03-01-BE: CRUD de artículos con ciclo de vida Draft/Published/Archived

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/articles CRUD + transiciones de estado; eventos de dominio in-process (ArticleCreated/Published/Archived) — SPEC-01-01, SPEC-01-02, ADR-004
- Componente/servicio: propiedad de SVC-02-BE (BC-02 Content Authoring, Core) — service_card SVC-02
- Integraciones: SVC-02-BE -> SVC-01-BE (identidad) y SVC-06-BE (imágenes OHS) — SPEC-01-04
- Datos: colección Article con slug único, índice por estado/fecha, soft delete isActive — SPEC-02-02 (BC-02), PAT-02-02, PAT-02-05
- NFR 6a Performance: p99 < 100ms (Core) — SPEC-06-03, SPEC-04-02
- NFR 6b Seguridad: alcance por rol (Author propio; Editor/Admin total) vía Guards — SPEC-03-02, FR-08; slug duplicado rechazado por DTO — SPEC-03-04

## US-03-02-BE: Sanitización XSS del contenido del editor antes de persistir

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: sanitize-html 2.x en el pipeline de guardado — ADR-008 technology_assignments (BC-07)
- Patrón: sanitización antes de persistir (SanitizationPipeline) — SPEC-03-03, PAT-03-04, PAT-03-01
- Componente/servicio: control transversal en BC-07 aplicado al pipeline de SVC-02-BE — service_card SVC-02, SVC-07, ADR-008
- Integraciones: sin integraciones nuevas; punto de control interno del pipeline de guardado — SPEC-03-03
- Datos: ningún contenido sin sanitizar toca la colección Article — SPEC-02-01, PAT-03-04
- NFR 6a Performance: sanitización en pipeline de guardado dentro del objetivo Core p99 < 100ms — SPEC-06-03
- NFR 6b Seguridad: cobertura 100% verificada por pruebas automatizadas (KPI-01); whitelist sincronizada con el editor (EA-04, OQ-52dc6792) — SPEC-03-03, RSK-03-01

## US-03-03-FE: Formulario de redacción con editor WYSIWYG

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x; editor WYSIWYG como componente de la UI — ADR-001 (BC-02 UI entregada con el frontend)
- Patrón: formulario de redacción del backoffice consumiendo /api/v1/articles — SPEC-01-01, PAT-01-01
- Componente/servicio: la UI de redacción se entrega con el frontend; el slice BE es de SVC-02-BE — service_card SVC-02 (horizontal_slicing nota)
- Integraciones: subida de imágenes desde el editor vía OHS de SVC-06-BE — SPEC-01-04, SPEC-02-04
- Datos: sin cambio de modelo; campos según LIT-23 — SPEC-02-02
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: la sanitización definitiva ocurre en backend (el cliente nunca es la única capa) — SPEC-03-03, ADR-008 (prohibited: confiar en sanitización del cliente); validación 2 MB en cliente — SPEC-03-05
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-03-04-FE: Consola de gestión de artículos con alcance por rol

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x — ADR-001
- Patrón: consola de gestión del backoffice con acciones rápidas sobre /api/v1/articles — SPEC-01-01, PAT-01-01
- Componente/servicio: UI entregada con el frontend; permisos aplicados por SVC-02-BE — service_card SVC-02, SPEC-03-02
- Integraciones: SVC-01-FE -> SVC-02-BE REST/HTTP + cookies — SPEC-01-04
- Datos: listado sobre colección Article con filtros por estado — SPEC-02-02 (BC-02)
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: alcance por rol (Author propio; Editor/Admin total) — SPEC-03-02, FR-08; soft delete — PAT-02-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-02-01-BE: API de administración de usuarios (listar, cambiar rol, activar/desactivar)

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/admin/users (listar, cambiar rol, activar/desactivar) — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-01-BE (BC-01) — service_card SVC-01, api_contract /api/v1/admin/users
- Integraciones: sin integraciones nuevas; solo Admin (Guard de roles) — SPEC-01-03, SPEC-03-02
- Datos: colección Account con role/status; soft delete de cuentas — SPEC-02-02 (BC-01), PAT-02-02
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: solo Admin lista, cambia rol, desactiva/reactiva (FR-05) — SPEC-03-02; validación estricta de enum de rol/estado — SPEC-03-04

## US-02-02-FE: Vista de administración de usuarios con buscador y filtros

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x — ADR-001
- Patrón: vista de administración del backoffice (SVC-01-FE) — SPEC-01-03 (backoffice), PAT-01-01
- Componente/servicio: propiedad de SVC-01-FE (BC-01) — service_card SVC-01 (horizontal_slicing FE)
- Integraciones: SVC-01-FE -> SVC-01-BE REST/HTTP + cookies — SPEC-01-04
- Datos: listado/filtros sobre contratos existentes de /api/v1/admin/users — SPEC-02-01
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: acceso denegado sin rol Admin (US-02-02-AC-04) — SPEC-03-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-04-01-BE: API de taxonomías (Categorías y Tags) con soft delete

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/categories, /api/v1/tags CRUD con slug único — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-03-BE (BC-03 Editorial Curation) — service_card SVC-03, api_contract
- Integraciones: sin integraciones nuevas; consumo por Editor/Admin — SPEC-01-04
- Datos: colecciones Taxonomy (Category, Tag) con slug único; soft delete isActive — SPEC-02-02 (BC-03), PAT-02-02, PAT-02-05
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: solo Editor/Admin gestionan taxonomías (Guard) — SPEC-03-02, FR-10

## US-04-02-FE: Vistas de gestión de Categorías y Tags

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x — ADR-001
- Patrón: vistas de gestión del backoffice consumiendo /api/v1/categories y /api/v1/tags — SPEC-01-01, PAT-01-01
- Componente/servicio: UI entregada con el frontend; lógica en SVC-03-BE — service_card SVC-03
- Integraciones: backoffice -> SVC-03-BE REST/HTTP + cookies — SPEC-01-04
- Datos: CRUD sobre colecciones Taxonomy con soft delete — SPEC-02-02 (BC-03), PAT-02-02
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: acceso denegado sin rol Editor/Admin — SPEC-03-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-04-03-BE: Asignación de los 3 artículos destacados (featuredPosition)

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/featured (GET/PUT selección de destacados); evento FeaturedSelectionChanged in-process — SPEC-01-01, SPEC-01-02, ADR-004
- Componente/servicio: propiedad de SVC-03-BE (BC-03) — service_card SVC-03, api_contract /api/v1/featured
- Integraciones: SVC-03-BE consume estado de artículos de SVC-02-BE (evento in-process + REST) — SPEC-01-04
- Datos: featuredPosition sobre artículos Published; índice parcial {featuredPosition: 1}; exactly 3 (validación de dominio) — SPEC-02-02 (BC-03), SPEC-02-03, ADR-005
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: solo Editor/Admin asignan destacados (FR-09) — SPEC-03-02; rechazo de posiciones duplicadas/fuera de 1/2/3 — SPEC-02-03 (garantías)

## US-04-04-BE: Moderación de comentarios (responder y eliminar)

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/moderation (responder/eliminar); contrato de moderación sin duplicar el agregado Comment (BD-03) — SPEC-01-01, service_card SVC-03, ADR-003 (prohibited: duplicar Comment)
- Componente/servicio: propiedad de SVC-03-BE (BC-03) vía contrato con SVC-04-BE — service_card SVC-03, SVC-04
- Integraciones: SVC-03-BE -> SVC-04-BE REST (contrato de moderación, Strong, solo Timeout) — SPEC-01-04, SPEC-01-06
- Datos: moderación opera sobre colección Comment (soft delete) sin duplicar el agregado — SPEC-02-02 (BC-04), BD-03, PAT-02-02
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: Author/Editor/Admin moderan (FR-14); mitigación de RSK-01 — SPEC-03-02, RSK-01

## US-05-01-BE: Likes con garantía de 1 por usuario

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/articles/{id}/likes (POST/DELETE) — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-04-BE (BC-04 User Interactions) — service_card SVC-04, api_contract
- Integraciones: SVC-04-BE -> SVC-02-BE (solo Published, evento in-process + REST) y SVC-01-BE (identidad) — SPEC-01-04
- Datos: colección intermedia Like con índice único {user, article} — garantía de 1 like por usuario a nivel de store (ASM-04 resuelta por ADR-005; OQ-2367b845) — SPEC-02-02 (BC-04), PAT-02-05, ADR-005 (prohibited: array embebido)
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: interacciones solo usuarios autenticados (FR-11) — SPEC-03-02; rechazo de like sobre artículo no Published — SPEC-02-03 (garantías)

## US-05-02-BE: Favoritos con filtrado automático por estado

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/favorites (GET/POST/DELETE) — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-04-BE (BC-04) — service_card SVC-04, api_contract /api/v1/favorites
- Integraciones: SVC-04-BE -> SVC-02-BE (evento ArticlePublished/Archived para filtrado eventual) — SPEC-01-04, SPEC-01-02
- Datos: colección Favorite ({user, article}); filtrado por estado del artículo (consistencia eventual aceptada, BD-02) — SPEC-02-02 (BC-04), SPEC-02-03
- NFR 6a Performance: p99 < 200ms (Supporting); filtrado eventual p99 < 200ms — SPEC-06-03, SPEC-01-05
- NFR 6b Seguridad: favoritos solo usuarios autenticados (FR-12) — SPEC-03-02

## US-05-02-FE: Lista de favoritos del usuario

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x — ADR-001
- Patrón: vista autenticada del backoffice consumiendo /api/v1/favorites — SPEC-01-01, PAT-01-01
- Componente/servicio: UI entregada con el frontend; lógica en SVC-04-BE — service_card SVC-04
- Integraciones: backoffice -> SVC-04-BE REST/HTTP + cookies — SPEC-01-04
- Datos: listado sobre read model de favoritos con filtrado por estado — SPEC-02-03, SPEC-01-05
- NFR 6a Performance: sin objetivo de latencia comprometido para backoffice — SPEC-01-05
- NFR 6b Seguridad: acceso sin sesión redirige a login (US-05-02-AC-04) — SPEC-03-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-05-03-BE: Comentarios inmediatos con hilos de respuestas

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + MongoDB/Mongoose — ADR-001, ADR-005
- Patrón: REST /api/v1/comments (POST con parentComment, GET por artículo) — SPEC-01-01, ADR-006
- Componente/servicio: propiedad de SVC-04-BE (BC-04) — service_card SVC-04, api_contract /api/v1/comments
- Integraciones: evento CommentCreated in-process hacia notificaciones — SPEC-01-02, SPEC-01-04
- Datos: colección Comment con parentComment opcional para hilos; soft delete — SPEC-02-02 (BC-04), PAT-02-02
- NFR 6a Performance: p99 < 200ms (Supporting) — SPEC-06-03
- NFR 6b Seguridad: comentarios solo autenticados y sobre artículos Published (FR-13) — SPEC-03-02, SPEC-02-03; moderación posterior como mitigación de RSK-01 — RSK-01, SPEC-03-02

## US-05-04-BE: Notificaciones internas con contador de no leídas

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: NestJS + EventEmitter2 (in-process) — ADR-004 technology_assignments (BC-04)
- Patrón: eventos in-process CommentCreated -> NotificationCreated; sin broker externo ni WebSockets (polling/SSR para la campanita) — SPEC-01-02, PAT-01-05, ADR-004 (prohibited: WebSockets)
- Componente/servicio: propiedad de SVC-04-BE (BC-04) — service_card SVC-04, api_contract /api/v1/notifications
- Integraciones: consumidor del evento CommentCreated de SVC-04-BE; sin canales externos — SPEC-01-02, SPEC-01-04
- Datos: colección Notification (recipient, type, referenceId, message, isRead) — SPEC-02-02 (BC-04), LIT-25
- NFR 6a Performance: p99 < 200ms (Supporting); fallo de notificación no bloquea el comentario (US-05-04-AC-04) — SPEC-06-03, SPEC-01-06
- NFR 6b Seguridad: cada usuario solo accede a sus propias notificaciones (US-05-04-AC-03) — SPEC-03-02; notificación inmediata como mitigación de RSK-01 — RSK-01

## US-05-04-FE: Campanita de notificaciones en la barra de navegación

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x + Tailwind CSS 4.x — ADR-001
- Patrón: campanita refrescada por polling/SSR, no WebSockets (tiempo real estricto no requerido) — ADR-004 (prohibited: WebSockets), PAT-01-01
- Componente/servicio: UI entregada con el frontend; contador vía /api/v1/notifications — service_card SVC-04
- Integraciones: backoffice -> SVC-04-BE REST/HTTP + cookies — SPEC-01-04
- Datos: contador de no leídas sobre colección Notification — SPEC-02-02 (BC-04)
- NFR 6a Performance: sin objetivo de latencia comprometido; polling compatible con el modelo de consistencia — SPEC-01-05
- NFR 6b Seguridad: campanita oculta o redirige sin sesión (US-05-04-AC-04) — SPEC-03-02
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-01-FE: Portada con destacados 70/15/15 y feed reciente

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: SSR como BFF de lectura consumiendo read models (CQRS-lite) — SPEC-01-03, PAT-01-04, PAT-01-06, ADR-002
- Componente/servicio: propiedad de SVC-05-FE (BC-05 Public Discovery, Core) — service_card SVC-05, ruta SSR /
- Integraciones: SVC-05-FE -> SVC-02/03-BE read models REST (destacados vía evento -> read model) — SPEC-01-04, SPEC-01-02
- Datos: read models de solo lectura; sin duplicar el agregado Article (BD-02) — SPEC-02-01, PAT-02-03
- NFR 6a Performance: p99 < 100ms (Core); destacados eventuales p99 < 200ms — SPEC-06-03, SPEC-01-05
- NFR 6b Seguridad: solo Published visible (LIT-16); estado vacío sin destacados — SPEC-02-03 (garantías), LIT-16
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-02-FE: Listado paginado de artículos con filtros por Categoría y Tags

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: listado SSR /articulos con paginación por query string y filtros por categoría/tag — SPEC-01-01 (paginación por query string), PAT-01-06, ADR-006
- Componente/servicio: propiedad de SVC-05-FE (BC-05, Core) — service_card SVC-05, ruta SSR /articulos
- Integraciones: SVC-05-FE -> SVC-02-BE read models REST con 404 fallback — SPEC-01-04, SPEC-01-06
- Datos: read models de solo lectura; índice por estado y fecha para listado — SPEC-02-02 (BC-02), PAT-02-03
- NFR 6a Performance: p99 < 100ms (Core) — SPEC-06-03
- NFR 6b Seguridad: solo Published visible (LIT-16) — SPEC-02-03 (garantías)
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-03-FE: Buscador dinámico en la barra de navegación

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: buscador dinámico en la barra de navegación; resultados vía read models REST — SPEC-01-03, PAT-01-06, ADR-002
- Componente/servicio: propiedad de SVC-05-FE (BC-05, Core) — service_card SVC-05, ruta SSR /buscar
- Integraciones: SVC-05-FE -> SVC-02-BE read models REST (búsqueda) — SPEC-01-04
- Datos: búsqueda sobre read models de artículos Published; índice por estado/fecha — SPEC-02-02 (BC-02), PAT-02-03
- NFR 6a Performance: búsqueda en tiempo real percibida desde 3 caracteres, sin umbral de latencia comprometido ni SLA de latencia (NFR-01 como DoD, OQ-7e602052) — SPEC-04-02 (SVC-05-FE), RSK-01-01
- NFR 6b Seguridad: solo Published en resultados (LIT-16) — SPEC-02-03 (garantías)
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-04-FE: Detalle de artículo público con like, favoritos y comentarios

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: detalle SSR /articulos/{slug} con interacciones vía REST autenticado — SPEC-01-03, PAT-01-06, ADR-006
- Componente/servicio: propiedad de SVC-05-FE (BC-05, Core); interacciones en SVC-04-BE — service_card SVC-05, SVC-04
- Integraciones: SVC-05-FE -> SVC-02/04-BE read models + interacciones REST — SPEC-01-04
- Datos: read model del artículo; likes/favoritos/comentarios sobre colecciones de BC-04 — SPEC-02-02 (BC-04), PAT-02-03
- NFR 6a Performance: p99 < 100ms (Core) — SPEC-06-03
- NFR 6b Seguridad: interacciones solo con sesión (solicitud de login sin sesión, US-06-04-AC-03) — SPEC-03-02; solo Published visible (LIT-16) — SPEC-02-03
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-05-FE: Perfil público de creador

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: perfil público SSR /autores/{slug} consumiendo read models — SPEC-01-03, PAT-01-06, ADR-002
- Componente/servicio: propiedad de SVC-05-FE (BC-05, Core) — service_card SVC-05, ruta SSR /autores/{slug}
- Integraciones: SVC-05-FE -> SVC-01-BE (perfil) y SVC-02-BE (artículos Published) REST — SPEC-01-04
- Datos: read models de perfil y artículos publicados; sin estado propio — SPEC-02-01, PAT-02-03
- NFR 6a Performance: p99 < 100ms (Core) — SPEC-06-03
- NFR 6b Seguridad: solo datos públicos del perfil (foto, nombre, bio, artículos Published) — SPEC-02-03 (garantías), FR-17
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-06-06-FE: 404 para contenido no publicado

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR — ADR-001 (BC-05)
- Patrón: 404 fallback en read models de SVC-05-FE para contenido no publicado — SPEC-01-06 (fallback_ssr), PAT-01-06, LIT-17
- Componente/servicio: propiedad de SVC-05-FE (BC-05, Core) — service_card SVC-05
- Integraciones: SVC-05-FE -> SVC-02-BE read models con 404 fallback — SPEC-01-04, SPEC-01-06
- Datos: visibilidad solo Published (isActive: true) garantizada en el modelo — SPEC-02-03 (garantías), LIT-16
- NFR 6a Performance: p99 < 100ms (Core); 404 fallback dentro del path de lectura — SPEC-06-03, SPEC-01-05
- NFR 6b Seguridad: 404 para Draft/Archived/eliminados evita exposición de contenido no publicado (LIT-17) — SPEC-02-03, LIT-17
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

## US-09-01-FE: Pie de página global con copyright, enlaces legales y mapa del sitio

**Compliance Status: ✅ Approved — Compliant with ASD**

- Tecnología: Next.js 16.x App Router SSR + Tailwind CSS 4.x — ADR-001 (BC-05)
- Patrón: componente estático del sitio público SSR (SVC-05-FE, footer) — SPEC-01-03, PAT-01-06; fase Polish del roadmap — foundation:phased_implementation (EPIC-09)
- Componente/servicio: propiedad de SVC-05-FE (BC-05) — service_card SVC-05 (footer)
- Integraciones: estático, sin dependencia del backend (US-09-01-AC-03) — SPEC-01-03
- Datos: sin acceso a datos; contenido estático — SPEC-02-01
- NFR 6a Performance: render estático sin llamadas al backend — SPEC-01-05
- NFR 6b Seguridad: enlaces legales obligatorios (Términos y condiciones, Política de privacidad) — constraint.regulatory del PRD
- Nota: accesibilidad WCAG 2.1 AA decidida por el operador (OQ-e9c34972) — ajuste de DoD aplicado, no un gap de arquitectura

---

## Gap Registry

**Total de gaps: 0** — ningún story generó gaps contra la arquitectura objetivo.

| gap_id | story_id | area | what | where_in_architecture | severity | resolvable_by |
|---|---|---|---|---|---|---|
| (ninguno) | — | — | — | — | — | — |

Notas de calibración (no son gaps):

- Los stories FE declaran en su `fallback_behavior` "sin estándar de accesibilidad comprometido (OQ-e9c34972)". El operador decidió WCAG 2.1 nivel AA (OQ-e9c34972). La decisión eleva el esfuerzo de UI (DoD de accesibilidad) pero no contradice ningún principio, UNIT o ADR: la arquitectura no fija controles de accesibilidad y el ajuste es de alcance de implementación. Se aplica la decisión y se cita el id; no se re-raise.
- NFR-01 (buscador): sin umbral de latencia comprometido ni SLA de latencia (OQ-7e602052) — el story US-06-03-FE ya refleja exactamente esa formulación; sin conflicto.
- NFR-02/NFR-03: capacidad 10000 (OQ-a82971d8) y disponibilidad 98% (OQ-a6f5efd6) decididas por el operador; los stories citan los OQ como pendientes pero no comprometen valores contradictorios. Los derived-defaults de la arquitectura (99.95/99.9/99.5 por subdominio) siguen siendo los objetivos técnicos internos; la decisión del operador fija el SLA externo comprometido. Sin conflicto detectable en los ACs.
- DTR: sin herramientas en estado legacy/migrating; sin observaciones DTR.

---

## Summary

| ID | Title | Decision |
|----|-------|----------|
| US-08-01-INFRA | Arranque dockerizado del stack completo en un solo comando | ✅ Approved |
| US-08-02-BE | Estructura modular desacoplada del backend NestJS | ✅ Approved |
| US-08-03-BE | Guards de roles y validación estricta de DTOs transversales | ✅ Approved |
| US-01-01-BE | Inicio de sesión con JWT en cookies HTTP-only | ✅ Approved |
| US-01-02-BE | Registro público con rol Reader por defecto | ✅ Approved |
| US-01-03-BE | Seed idempotente del usuario administrador | ✅ Approved |
| US-01-04-FE | Vistas de inicio de sesión y registro con guía de política de contraseñas | ✅ Approved |
| US-01-05-BE | Gestión de perfil propio (datos, avatar y contraseña) | ✅ Approved |
| US-01-06-FE | Vista Mi Perfil con edición de datos, avatar y contraseña | ✅ Approved |
| US-07-01-BE | Subida y almacenamiento de imágenes vía StorageService con límite 2 MB | ✅ Approved |
| US-03-01-BE | CRUD de artículos con ciclo de vida Draft/Published/Archived | ✅ Approved |
| US-03-02-BE | Sanitización XSS del contenido del editor antes de persistir | ✅ Approved |
| US-03-03-FE | Formulario de redacción con editor WYSIWYG | ✅ Approved |
| US-03-04-FE | Consola de gestión de artículos con alcance por rol | ✅ Approved |
| US-02-01-BE | API de administración de usuarios (listar, cambiar rol, activar/desactivar) | ✅ Approved |
| US-02-02-FE | Vista de administración de usuarios con buscador y filtros | ✅ Approved |
| US-04-01-BE | API de taxonomías (Categorías y Tags) con soft delete | ✅ Approved |
| US-04-02-FE | Vistas de gestión de Categorías y Tags | ✅ Approved |
| US-04-03-BE | Asignación de los 3 artículos destacados (featuredPosition) | ✅ Approved |
| US-04-04-BE | Moderación de comentarios (responder y eliminar) | ✅ Approved |
| US-05-01-BE | Likes con garantía de 1 por usuario | ✅ Approved |
| US-05-02-BE | Favoritos con filtrado automático por estado | ✅ Approved |
| US-05-02-FE | Lista de favoritos del usuario | ✅ Approved |
| US-05-03-BE | Comentarios inmediatos con hilos de respuestas | ✅ Approved |
| US-05-04-BE | Notificaciones internas con contador de no leídas | ✅ Approved |
| US-05-04-FE | Campanita de notificaciones en la barra de navegación | ✅ Approved |
| US-06-01-FE | Portada con destacados 70/15/15 y feed reciente | ✅ Approved |
| US-06-02-FE | Listado paginado de artículos con filtros por Categoría y Tags | ✅ Approved |
| US-06-03-FE | Buscador dinámico en la barra de navegación | ✅ Approved |
| US-06-04-FE | Detalle de artículo público con like, favoritos y comentarios | ✅ Approved |
| US-06-05-FE | Perfil público de creador | ✅ Approved |
| US-06-06-FE | 404 para contenido no publicado | ✅ Approved |
| US-09-01-FE | Pie de página global con copyright, enlaces legales y mapa del sitio | ✅ Approved |

**Total reviewed:** 33 | **Approved:** 33 | **Return to Product:** 0 | **Initiate ADR:** 0

**compliance_status:** PASSED
**compliance_route:** PROCEED
**compliance_feedback:** none

## Open Questions

(ninguna — esta corrida no levantó preguntas nuevas; las decisiones OQ-a6f5efd6, OQ-7e602052, OQ-a82971d8 y OQ-e9c34972 se aplicaron citando su id)
