# Sistema de Gestión de Blog (Headless CMS + SSR) — Epics Backlog Spec
version: 1.0.0
session: proj-01-20261130
mode: BUILD
date: 2026-11-30T18:55:06Z
language: es
prd_source: artifacts/outputs/product-definition/prd/PRD-SPEC-proj-01-20261130.md
contract_format: structured
prd_source_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
status: draft

---

## project_info
client_name: Globant (Stepwise case study — proj-01)
project_name: Sistema de Gestión de Blog (Headless CMS + SSR)
project_description: Plataforma de publicación y gestión de contenidos (blog) con arquitectura headless (API NestJS + frontend Next.js con SSR) y backoffice basado en 4 roles jerárquicos, construida como caso de estudio práctico para el framework Stepwise de Globant orquestado con Coda y múltiples LLMs.

---

## prd_id_ownership

| prd_id | prd_name | type | disposition | epic_ids | phase | reason | source_ref |
|--------|----------|------|-------------|----------|-------|--------|------------|
| FR-01 | Autenticación por email y contraseña con sesión JWT en cookies HTTP-only | FR | owned | EPIC-01 | phase_1_mvp | primary deliverable of EPIC-01 (Autenticación y cuentas) | PRD:FR-01 |
| FR-02 | Validación de política de contraseñas en Frontend y Backend | FR | owned | EPIC-01 | phase_1_mvp | password policy embedded in auth flows of EPIC-01 (Autenticación y cuentas) | PRD:FR-02 |
| FR-03 | Registro público de usuarios con rol Reader por defecto | FR | owned | EPIC-01 | phase_1_mvp | public registration delivered by EPIC-01 (Autenticación y cuentas) | PRD:FR-03 |
| FR-04 | Usuario administrador inicial por seed idempotente | FR | owned | EPIC-01 | phase_1_mvp | seed admin created by EPIC-01 (Autenticación y cuentas) | PRD:FR-04 |
| FR-05 | Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar) | FR | owned | EPIC-02 | phase_1_mvp | primary deliverable of EPIC-02 (Administración de usuarios) | PRD:FR-05 |
| FR-06 | Ciclo de vida de artículos con estados Draft, Published y Archived | FR | owned | EPIC-03 | phase_1_mvp | primary deliverable of EPIC-03 (Ciclo de vida y redacción de artículos) | PRD:FR-06 |
| FR-07 | Creación y edición de artículos con editor enriquecido | FR | owned | EPIC-03 | phase_1_mvp | primary deliverable of EPIC-03 (Ciclo de vida y redacción de artículos) | PRD:FR-07 |
| FR-08 | Gestión de artículos propios (Author) y totales (Editor/Admin) | FR | owned | EPIC-03 | phase_1_mvp | article management console of EPIC-03 (Ciclo de vida y redacción de artículos) | PRD:FR-08 |
| FR-09 | Selección de los 3 artículos destacados de portada | FR | owned | EPIC-04 | phase_1_mvp | primary deliverable of EPIC-04 (Curación editorial y taxonomías) | PRD:FR-09 |
| FR-10 | Gestión de taxonomías (Categorías y Tags) | FR | owned | EPIC-04 | phase_1_mvp | primary deliverable of EPIC-04 (Curación editorial y taxonomías) | PRD:FR-10 |
| FR-11 | Likes en artículos publicados (1 por usuario) | FR | owned | EPIC-05 | phase_1_mvp | primary deliverable of EPIC-05 (Interacciones de usuario) | PRD:FR-11 |
| FR-12 | Lista de Favoritos con filtrado automático por estado | FR | owned | EPIC-05 | phase_1_mvp | favorites list of EPIC-05 (Interacciones de usuario) | PRD:FR-12 |
| FR-13 | Comentarios inmediatos con respuestas (hilos) | FR | owned | EPIC-05 | phase_1_mvp | threaded comments of EPIC-05 (Interacciones de usuario) | PRD:FR-13 |
| FR-14 | Moderación de comentarios | FR | owned | EPIC-04 | phase_1_mvp | comment moderation of EPIC-04 (Curación editorial y taxonomías) | PRD:FR-14 |
| FR-15 | Notificaciones internas (campanita) | FR | owned | EPIC-05 | phase_1_mvp | notification bell of EPIC-05 (Interacciones de usuario) | PRD:FR-15 |
| FR-16 | Gestión de perfil propio | FR | owned | EPIC-01 | phase_1_mvp | self-profile management of EPIC-01 (Autenticación y cuentas) | PRD:FR-16 |
| FR-17 | Perfil público de creador | FR | owned | EPIC-06 | phase_1_mvp | public creator profile of EPIC-06 (Sitio público SSR) | PRD:FR-17 |
| FR-18 | Portada con destacados y feed reciente | FR | owned | EPIC-06 | phase_1_mvp | primary deliverable of EPIC-06 (Sitio público SSR) | PRD:FR-18 |
| FR-19 | Listado de todos los artículos con paginación y filtros | FR | owned | EPIC-06 | phase_1_mvp | article listing of EPIC-06 (Sitio público SSR) | PRD:FR-19 |
| FR-20 | Buscador dinámico en la barra de navegación | FR | owned | EPIC-06 | phase_1_mvp | dynamic search of EPIC-06 (Sitio público SSR) | PRD:FR-20 |
| FR-21 | Gestión de imágenes con límite de 2 MB y almacenamiento abstraído | FR | owned | EPIC-07 | phase_1_mvp | primary deliverable of EPIC-07 (Almacenamiento de imágenes) | PRD:FR-21 |
| FR-22 | Dockerización completa con arranque en un solo comando | FR | owned | EPIC-08 | phase_1_mvp | primary deliverable of EPIC-08 (Infraestructura dockerizada) | PRD:FR-22 |
| FR-23 | Seguridad de contenido y rutas | FR | owned | EPIC-08 | phase_1_mvp | security hardening of EPIC-08 (Infraestructura y seguridad transversal) | PRD:FR-23 |
| FR-24 | Estructura modular desacoplada para Stepwise | FR | owned | EPIC-08 | phase_1_mvp | modular backend structure of EPIC-08 (Infraestructura y seguridad transversal) | PRD:FR-24 |
| FR-25 | Interfaz de usuario completamente en español | FR | cross_cutting | EPIC-01, EPIC-02, EPIC-03, EPIC-04, EPIC-05, EPIC-06 | all | UI language constraint applied to every UI-bearing epic | PRD:FR-25 |
| FR-26 | Pie de página con información legal y mapa del sitio | FR | owned | EPIC-09 | phase_2 | primary deliverable of EPIC-09 (Pie de página legal) | PRD:FR-26 |
| NFR-01 | Rendimiento del buscador dinámico | NFR | cross_cutting | EPIC-06 | phase_1_mvp | search performance DoD constraint on EPIC-06 (Sitio público SSR); target pending per OQ-7e602052 | PRD:NFR-01 |
| NFR-02 | Capacidad de usuarios y concurrencia | NFR | cross_cutting | EPIC-08 | phase_1_mvp | capacity DoD constraint on EPIC-08 (Infraestructura y seguridad transversal); target pending per OQ-a82971d8 | PRD:NFR-02 |
| NFR-03 | Disponibilidad del servicio | NFR | cross_cutting | EPIC-08 | phase_1_mvp | availability DoD constraint on EPIC-08 (Infraestructura y seguridad transversal); target pending per OQ-a6f5efd6 | PRD:NFR-03 |
| NFR-04 | Usabilidad y accesibilidad de la interfaz | NFR | cross_cutting | EPIC-01, EPIC-03, EPIC-05, EPIC-06 | phase_1_mvp | Mobile-First usability DoD constraint on all UI-bearing epics; standard pending per OQ-e9c34972 | PRD:NFR-04 |
| NFR-05 | Seguridad de aplicación | NFR | cross_cutting | EPIC-03, EPIC-07, EPIC-08 | phase_1_mvp | security DoD constraints (XSS sanitization, role guards, DTO validation) on content, storage and infra epics | PRD:NFR-05 |
| NFR-06 | Límite de tamaño de imágenes | NFR | cross_cutting | EPIC-07 | phase_1_mvp | 2 MB image limit DoD constraint on EPIC-07 (Almacenamiento de imágenes) | PRD:NFR-06 |
| KPI-01 | Cobertura de seguridad de contenido | KPI | cross_cutting | EPIC-03, EPIC-08 | phase_1_mvp | sanitization coverage measured on article save pipeline (EPIC-03) and security hardening (EPIC-08) | PRD:KPI-01 |
| KPI-02 | Cobertura de validación de subida de imágenes | KPI | cross_cutting | EPIC-07 | phase_1_mvp | upload validation coverage measured on EPIC-07 (Almacenamiento de imágenes) | PRD:KPI-02 |
| KPI-03 | Arranque reproducible del entorno | KPI | cross_cutting | EPIC-08 | phase_1_mvp | one-command stack startup measured on EPIC-08 (Infraestructura y seguridad transversal) | PRD:KPI-03 |
| JTBD-01 | descubrir y leer artículos publicados | JTBD | owned | EPIC-06 | phase_1_mvp | served by the public SSR site epic | PRD:JTBD-01 |
| JTBD-02 | interactuar con el contenido | JTBD | owned | EPIC-05 | phase_1_mvp | served by the user interactions epic | PRD:JTBD-02 |
| JTBD-03 | publicar contenido con control de ciclo de vida | JTBD | owned | EPIC-03 | phase_1_mvp | served by the article authoring epic | PRD:JTBD-03 |
| JTBD-04 | curar y controlar el contenido del sitio | JTBD | owned | EPIC-04 | phase_1_mvp | served by the editorial curation epic | PRD:JTBD-04 |
| JTBD-05 | gobernar las cuentas de la plataforma | JTBD | owned | EPIC-02 | phase_1_mvp | served by the user administration epic | PRD:JTBD-05 |
| JTBD-06 | construir el proyecto de forma incremental y validable | JTBD | owned | EPIC-08 | phase_1_mvp | served by the dockerized infrastructure epic | PRD:JTBD-06 |
| RSK-01 | Comentarios sin aprobación previa exponen contenido inapropiado al público | risk | cross_cutting | EPIC-05, EPIC-04 | phase_1_mvp | immediate comments (EPIC-05) mitigated by moderation (EPIC-04) and notifications (EPIC-05) | PRD:RSK-01 |
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | risk | cross_cutting | EPIC-03, EPIC-08 | phase_1_mvp | XSS sanitization mitigated in article editor (EPIC-03) and security hardening (EPIC-08) | PRD:RSK-02 |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | risk | cross_cutting | EPIC-01 | phase_1_mvp | seed admin credentials mitigated by password change via profile (EPIC-01, FR-16) | PRD:RSK-03 |
| RSK-04 | Pérdida de imágenes por dependencia de volumen local | risk | cross_cutting | EPIC-07 | phase_1_mvp | local volume risk mitigated by StorageService abstraction (EPIC-07) | PRD:RSK-04 |
| RSK-05 | Ausencia de flujo de recuperación de contraseña | risk | deferred | — | deferred | out of scope per brief §4.1; accepted risk, no epic | PRD:RSK-05 |
| ASM-01 | Nivel de competencia técnica de los usuarios | assumption | cross_cutting | EPIC-01, EPIC-02, EPIC-03, EPIC-04, EPIC-05 | phase_1_mvp | standard backoffice complexity assumed across all role-based epics (OQ inherited: ASM-01 PRD) | PRD:ASM-01 |
| ASM-02 | Reader es el rol de mayor volumen y el consumidor principal de las vistas públicas | assumption | cross_cutting | EPIC-06 | phase_1_mvp | public SSR views and backoffice built at equal must_have priority | PRD:ASM-02 |
| ASM-03 | Elección de bcrypt o argon2 para hashing de contraseñas | assumption | owned | EPIC-01 | phase_1_mvp | either algorithm satisfies the robust hashing requirement; decided at architecture phase | PRD:ASM-03 |
| ASM-04 | Modelo de likes como colección intermedia usuario-artículo | assumption | owned | EPIC-05 | phase_1_mvp | either data structure guarantees 1 like per user; decided at architecture phase | PRD:ASM-04 |
| DEP-01 | MongoDB con Mongoose | dependency | owned | EPIC-08 | phase_1_mvp | persistence provisioned by the dockerized infrastructure epic | PRD:DEP-01 |
| DEP-02 | Docker y Docker Compose | dependency | owned | EPIC-08 | phase_1_mvp | orchestration delivered by EPIC-08 (Infraestructura y seguridad transversal) | PRD:DEP-02 |
| DEP-03 | Almacenamiento de archivos local persistente | dependency | owned | EPIC-07 | phase_1_mvp | local file storage behind StorageService delivered by EPIC-07 | PRD:DEP-03 |
| P-01 | Reader (Lector) | persona | owned | EPIC-01, EPIC-05, EPIC-06 | phase_1_mvp | registration, interactions and public reading views | PRD:P-01 |
| P-02 | Author (Autor) | persona | owned | EPIC-03, EPIC-05, EPIC-06 | phase_1_mvp | article authoring, notifications and public profile | PRD:P-02 |
| P-03 | Editor | persona | owned | EPIC-04, EPIC-05 | phase_1_mvp | curation, taxonomies and comment moderation | PRD:P-03 |
| P-04 | Admin | persona | owned | EPIC-02, EPIC-04, EPIC-05 | phase_1_mvp | user administration plus inherited permissions | PRD:P-04 |
| LIT-01 | Roles de usuario | literal | owned | EPIC-01, EPIC-02 | phase_1_mvp | role enum used by auth and user administration | PRD:LIT-01 |
| LIT-02 | Estados de cuenta de usuario | literal | owned | EPIC-01, EPIC-02 | phase_1_mvp | account status enum used by login and user admin | PRD:LIT-02 |
| LIT-03 | Estados de artículo | literal | owned | EPIC-03 | phase_1_mvp | article lifecycle states | PRD:LIT-03 |
| LIT-04 | Longitud mínima de contraseña | literal | owned | EPIC-01 | phase_1_mvp | password policy minimum applied by FR-02 | PRD:LIT-04 |
| LIT-05 | Conjunto de símbolos permitidos en contraseña | literal | owned | EPIC-01 | phase_1_mvp | allowed symbol set in password policy | PRD:LIT-05 |
| LIT-06 | Credenciales del usuario administrador semilla | literal | owned | EPIC-01 | phase_1_mvp | seed admin credentials | PRD:LIT-06 |
| LIT-07 | Rol por defecto en registro público | literal | owned | EPIC-01 | phase_1_mvp | default Reader role at registration | PRD:LIT-07 |
| LIT-08 | Límite de tamaño de imagen | literal | owned | EPIC-07 | phase_1_mvp | 2 MB image limit enforced by EPIC-07 | PRD:LIT-08 |
| LIT-09 | Códigos de error por imagen excedida | literal | owned | EPIC-07 | phase_1_mvp | 400/413 error codes on oversized upload | PRD:LIT-09 |
| LIT-10 | Ruta física de almacenamiento de imágenes | literal | owned | EPIC-07 | phase_1_mvp | physical image storage path | PRD:LIT-10 |
| LIT-11 | Posiciones destacadas de portada | literal | owned | EPIC-04 | phase_1_mvp | featured positions 1, 2, 3 | PRD:LIT-11 |
| LIT-12 | Distribución de destacados en desktop | literal | owned | EPIC-06 | phase_1_mvp | 70/15/15 featured layout rendered by public homepage | PRD:LIT-12 |
| LIT-13 | Truncado de tarjetas destacadas | literal | owned | EPIC-06 | phase_1_mvp | featured card truncation rules | PRD:LIT-13 |
| LIT-14 | Tamaño del feed reciente de portada | literal | owned | EPIC-06 | phase_1_mvp | 5-article recent feed size | PRD:LIT-14 |
| LIT-15 | Umbral de activación del buscador dinámico | literal | owned | EPIC-06 | phase_1_mvp | 3-character search activation threshold | PRD:LIT-15 |
| LIT-16 | Estados de artículo visibles públicamente | literal | owned | EPIC-06 | phase_1_mvp | only Published (isActive: true) visible publicly | PRD:LIT-16 |
| LIT-17 | Comportamiento de acceso directo a artículo no publicado | literal | owned | EPIC-06 | phase_1_mvp | 404 for non-public articles | PRD:LIT-17 |
| LIT-18 | Comando de arranque del stack | literal | owned | EPIC-08 | phase_1_mvp | docker-compose up --build startup command | PRD:LIT-18 |
| LIT-19 | Módulos backend desacoplados | literal | owned | EPIC-08 | phase_1_mvp | decoupled backend module list | PRD:LIT-19 |
| LIT-20 | Cookies de sesión | literal | owned | EPIC-01 | phase_1_mvp | HTTP-only session cookies | PRD:LIT-20 |
| LIT-21 | Estados de artículo para featuredPosition | literal | owned | EPIC-04 | phase_1_mvp | featuredPosition enum 1/2/3/null | PRD:LIT-21 |
| LIT-22 | Campos de entidad User | literal | owned | EPIC-01, EPIC-02 | phase_1_mvp | User entity fields | PRD:LIT-22 |
| LIT-23 | Campos de entidad Article | literal | owned | EPIC-03 | phase_1_mvp | Article entity fields | PRD:LIT-23 |
| LIT-24 | Campos de entidad Comment | literal | owned | EPIC-05 | phase_1_mvp | Comment entity fields | PRD:LIT-24 |
| LIT-25 | Campos de entidad Notification | literal | owned | EPIC-05 | phase_1_mvp | Notification entity fields | PRD:LIT-25 |
| LIT-26 | Campos de entidad Category/Tag | literal | owned | EPIC-04 | phase_1_mvp | Category/Tag entity fields | PRD:LIT-26 |

---

## themes

### T-01: Acceso y cuentas
- features:
  - Autenticación, registro y perfil propio | fr_refs: FR-01 (Autenticación por email y contraseña con sesión JWT en cookies HTTP-only), FR-02 (Validación de política de contraseñas en Frontend y Backend), FR-03 (Registro público de usuarios con rol Reader por defecto), FR-04 (Usuario administrador inicial por seed idempotente), FR-16 (Gestión de perfil propio) | priority: must_have
  - Administración de usuarios por Admin | fr_refs: FR-05 (Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar)) | priority: must_have
- status: complete

### T-02: Creación y gestión de contenido
- features:
  - Ciclo de vida y redacción de artículos | fr_refs: FR-06 (Ciclo de vida de artículos con estados Draft, Published y Archived), FR-07 (Creación y edición de artículos con editor enriquecido), FR-08 (Gestión de artículos propios (Author) y totales (Editor/Admin)) | priority: must_have
  - Curación editorial y taxonomías | fr_refs: FR-09 (Selección de los 3 artículos destacados de portada), FR-10 (Gestión de taxonomías (Categorías y Tags)), FR-14 (Moderación de comentarios) | priority: must_have
- status: complete

### T-03: Interacción y comunidad
- features:
  - Interacciones de usuario autenticado | fr_refs: FR-11 (Likes en artículos publicados (1 por usuario)), FR-12 (Lista de Favoritos con filtrado automático por estado), FR-13 (Comentarios inmediatos con respuestas (hilos)), FR-15 (Notificaciones internas (campanita)) | priority: must_have
- status: complete

### T-04: Descubrimiento y lectura pública
- features:
  - Sitio público SSR | fr_refs: FR-17 (Perfil público de creador), FR-18 (Portada con destacados y feed reciente), FR-19 (Listado de todos los artículos con paginación y filtros), FR-20 (Buscador dinámico en la barra de navegación) | priority: must_have
- status: complete

### T-05: Infraestructura y plataforma
- features:
  - Almacenamiento de imágenes abstraído | fr_refs: FR-21 (Gestión de imágenes con límite de 2 MB y almacenamiento abstraído) | priority: must_have
  - Infraestructura dockerizada y seguridad transversal | fr_refs: FR-22 (Dockerización completa con arranque en un solo comando), FR-23 (Seguridad de contenido y rutas), FR-24 (Estructura modular desacoplada para Stepwise) | priority: must_have
- status: complete

### T-06: Pulido del sitio público
- features:
  - Pie de página legal | fr_refs: FR-26 (Pie de página con información legal y mapa del sitio) | priority: should_have
- status: complete

---

## epics

> **EPIC ID ORDER IS NOT BUILD ORDER.** Ids reflect authoring sequence; foundational
> enablers are routinely numbered last. The authoritative execution order for every
> downstream consumer (sprint planning, decomposition, implementation) is
> `## sequencing → topological_order`, with its edge table in `## dependencies` —
> both are at the END of this file. Do not derive a sequence from the epic list
> below.

### EPIC-01: Autenticación y cuentas
- type: feature
- theme: T-01 (Acceso y cuentas)
- personas: P-01 (Reader (Lector)), P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
- priority_tier: must_have
- complexity: L
- description: Entrega el acceso completo a la plataforma: inicio de sesión con JWT en cookies HTTP-only compatibles con SSR, registro público con rol Reader por defecto, usuario administrador semilla idempotente, política de contraseñas validada en Frontend y Backend, y gestión del perfil propio (datos, avatar y cambio de contraseña). Es la puerta de entrada de los 4 roles jerárquicos y el prerrequisito directo de todos los demás epics funcionales; sin ella ninguna vista privada ni interacción puede operar.
- goals:
  - Permitir que cualquier visitante se registre y acceda con sesión segura (JTBD-01, JTBD-02)
  - Garantizar hashing robusto de contraseñas y política de contraseñas en doble capa (KPI-01 adjacente, brief §4.1)
  - Proveer el usuario administrador semilla reproducible para arrancar la plataforma (JTBD-06)
- scope:
  - in: login/logout con JWT en cookies HTTP-only, registro público con rol Reader, seed idempotente del admin, política de contraseñas (8+ caracteres, mayúscula, minúscula, número, símbolo), edición de perfil propio con foto (2 MB) y cambio de contraseña
  - out: recuperación de contraseña (fuera de alcance, brief §4.1), administración de otros usuarios (EPIC-02)
- functional_requirements: FR-01 (Autenticación por email y contraseña con sesión JWT en cookies HTTP-only), FR-02 (Validación de política de contraseñas en Frontend y Backend), FR-03 (Registro público de usuarios con rol Reader por defecto), FR-04 (Usuario administrador inicial por seed idempotente), FR-16 (Gestión de perfil propio)
- acceptance_criteria:
  - AC-01: un usuario Active con credenciales válidas inicia sesión y recibe sesión JWT en cookies HTTP-only; un usuario Inactive recibe denegación con mensaje claro; credenciales inválidas son denegadas (FR-01-AC-01/02/03)
  - AC-02: una contraseña con menos de 8 caracteres, sin mayúscula, minúscula, número o símbolo permitido es rechazada en Frontend y Backend, y los requisitos se muestran en la interfaz (FR-02-AC-01/02)
  - AC-03: el registro público crea una cuenta con rol Reader y estado Active (FR-03-AC-01)
  - AC-04: el seed crea admin@correo.com / Pass1234! con rol Admin y re-ejecutarlo no duplica el usuario (FR-04-AC-01/02)
  - AC-05: cualquier usuario autenticado edita nombre, apellido, descripción y foto (2 MB) y cambia su contraseña validada contra la política (FR-16-AC-01/02)
- traceability:
  - fr: FR-01 (Autenticación por email y contraseña con sesión JWT en cookies HTTP-only), FR-02 (Validación de política de contraseñas en Frontend y Backend), FR-03 (Registro público de usuarios con rol Reader por defecto), FR-04 (Usuario administrador inicial por seed idempotente), FR-16 (Gestión de perfil propio)
  - jtbd: JTBD-01 (descubrir y leer artículos publicados), JTBD-02 (interactuar con el contenido), JTBD-06 (construir el proyecto de forma incremental y validable)
  - kpi: —
- nfr_dod:
  - NFR-04: Mobile-First y UI en español en las vistas de autenticación y perfil (estándar de accesibilidad pendiente, OQ-e9c34972)
- rsk_refs: RSK-03 (Credenciales de administrador semilla conocidas por defecto), RSK-05 (Ausencia de flujo de recuperación de contraseña)
- asm_refs: ASM-03 (Elección de bcrypt o argon2 para hashing de contraseñas)
- status: complete

### EPIC-02: Administración de usuarios
- type: feature
- theme: T-01 (Acceso y cuentas)
- personas: P-04 (Admin)
- priority_tier: must_have
- complexity: S
- description: Entrega al Admin el gobierno de cuentas de la plataforma: listado con buscador y filtros por rol/estado, cambio de rol entre los 4 niveles jerárquicos y activación/desactivación de cuentas. Una cuenta desactivada no puede iniciar sesión y puede ser reactivada, cerrando el ciclo de gobernanza que el seed y el registro público abren.
- goals:
  - Permitir al Admin gobernar quién accede y con qué rol (JTBD-05)
  - Garantizar que cuentas Inactive no puedan iniciar sesión (LIT-02)
- scope:
  - in: listado de usuarios con búsqueda y filtro, cambio de rol, desactivación/reactivación de cuentas
  - out: creación manual de usuarios por el Admin, recuperación de contraseña
- functional_requirements: FR-05 (Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar))
- acceptance_criteria:
  - AC-01: el Admin visualiza el listado de usuarios con buscador y filtro por rol/estado (FR-05-AC-01)
  - AC-02: el cambio de rol entre Reader, Author, Editor y Admin se aplica y persiste (FR-05-AC-02)
  - AC-03: una cuenta desactivada no puede iniciar sesión y puede ser reactivada por el Admin (FR-05-AC-03)
- traceability:
  - fr: FR-05 (Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar))
  - jtbd: JTBD-05 (gobernar las cuentas de la plataforma)
  - kpi: —
- nfr_dod:
  - NFR-04: Mobile-First y UI en español en la administración de usuarios
- rsk_refs: —
- asm_refs: ASM-01 (Nivel de competencia técnica de los usuarios)
- status: complete

### EPIC-03: Ciclo de vida y redacción de artículos
- type: feature
- theme: T-02 (Creación y gestión de contenido)
- personas: P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
- priority_tier: must_have
- complexity: L
- description: Entrega el núcleo de creación de contenido: ciclo de vida Draft/Published/Archived con transiciones libres según permisos, redacción con editor WYSIWYG (título, bajada, contenido enriquecido, portada, categoría, tags, slug y estado), y consola de gestión con alcance por rol (Author ve solo lo propio; Editor/Admin ven todo) con acciones rápidas de estado, edición y soft delete. Es el prerrequisito de todas las vistas públicas y de las interacciones.
- goals:
  - Permitir al Author publicar contenido con control de ciclo de vida (JTBD-03)
  - Garantizar contenido sanitizado contra XSS en el pipeline de guardado (KPI-01)
- scope:
  - in: CRUD de artículos con estados, editor enriquecido con sanitización, slug autogenerado/editable, gestión por rol con soft delete
  - out: selección de destacados (EPIC-04), subida de imágenes (EPIC-07), moderación de comentarios (EPIC-04)
- functional_requirements: FR-06 (Ciclo de vida de artículos con estados Draft, Published y Archived), FR-07 (Creación y edición de artículos con editor enriquecido), FR-08 (Gestión de artículos propios (Author) y totales (Editor/Admin))
- acceptance_criteria:
  - AC-01: un Author/Editor/Admin crea y cambia el estado de un artículo entre Draft, Published y Archived en cualquier dirección según permisos (FR-06-AC-01)
  - AC-02: un artículo Draft, Archived o eliminado devuelve 404 por URL directa (FR-06-AC-02)
  - AC-03: el formulario con editor WYSIWYG permite definir título, bajada, contenido, portada, categoría, tags, slug y estado (FR-07-AC-01)
  - AC-04: el HTML/JSON del editor se sanitiza contra XSS antes de persistir (FR-07-AC-02, KPI-01)
  - AC-05: un Author gestiona solo sus artículos; Editor/Admin gestionan la totalidad, con acciones rápidas de estado, edición y soft delete (FR-08-AC-01/02/03)
- traceability:
  - fr: FR-06 (Ciclo de vida de artículos con estados Draft, Published y Archived), FR-07 (Creación y edición de artículos con editor enriquecido), FR-08 (Gestión de artículos propios (Author) y totales (Editor/Admin))
  - jtbd: JTBD-03 (publicar contenido con control de ciclo de vida)
  - kpi: KPI-01 (Cobertura de seguridad de contenido)
- nfr_dod:
  - NFR-05: 100% del contenido del editor sanitizado contra XSS antes de persistir; validación estricta de DTOs
  - NFR-04: Mobile-First y UI en español en el Backoffice de redacción
- rsk_refs: RSK-02 (Contenido malicioso (XSS) a través del editor enriquecido)
- asm_refs: ASM-01 (Nivel de competencia técnica de los usuarios)
- status: complete

### EPIC-04: Curación editorial y taxonomías
- type: feature
- theme: T-02 (Creación y gestión de artículos)
- personas: P-03 (Editor), P-04 (Admin)
- priority_tier: must_have
- complexity: M
- description: Entrega las capacidades editoriales de supervisión: gestión CRUD de Categorías y Tags con soft delete, moderación de comentarios en cualquier artículo (responder o eliminar), y selección de los 3 artículos destacados de portada en posiciones 1, 2 y 3 (featuredPosition) sobre artículos publicados. Es el epic que materializa el control editorial del sitio (JTBD-04) y alimenta la portada pública.
- goals:
  - Mantener calidad y coherencia editorial mediante moderación y taxonomías (JTBD-04)
  - Curar los 3 destacados de portada que consume el sitio público (JTBD-04, FR-18)
- scope:
  - in: CRUD de Categorías y Tags con soft delete, moderación de comentarios en cualquier artículo, selector de destacados con featuredPosition
  - out: creación de artículos propios (EPIC-03), render de la portada (EPIC-06)
- functional_requirements: FR-09 (Selección de los 3 artículos destacados de portada), FR-10 (Gestión de taxonomías (Categorías y Tags)), FR-14 (Moderación de comentarios)
- acceptance_criteria:
  - AC-01: un Editor/Admin crea, lee, actualiza y elimina (soft delete) Categorías y Tags con name, slug único y description (FR-10-AC-01)
  - AC-02: un Editor/Admin asigna exactamente 3 artículos publicados a las posiciones destacadas 1, 2 y 3 (featuredPosition) (FR-09-AC-01)
  - AC-03: un Author/Editor/Admin responde o elimina (soft delete) comentarios en cualquier artículo (FR-14-AC-01)
- traceability:
  - fr: FR-09 (Selección de los 3 artículos destacados de portada), FR-10 (Gestión de taxonomías (Categorías y Tags)), FR-14 (Moderación de comentarios)
  - jtbd: JTBD-04 (curar y controlar el contenido del sitio)
  - kpi: —
- nfr_dod:
  - NFR-04: Mobile-First y UI en español en las vistas de curación
- rsk_refs: RSK-01 (Comentarios sin aprobación previa exponen contenido inapropiado al público)
- asm_refs: —
- status: complete

### EPIC-05: Interacciones de usuario
- type: feature
- theme: T-03 (Interacción y comunidad)
- personas: P-01 (Reader (Lector)), P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
- priority_tier: must_have
- complexity: L
- description: Entrega las interacciones del usuario autenticado sobre artículos publicados: likes con garantía de 1 por usuario, lista de favoritos con filtrado automático por estado, comentarios inmediatos con hilos de respuestas, y notificaciones internas (campanita) con contador de no leídas. Cierra el JTBD-02 de interacción y activa la mitigación de RSK-01 mediante notificación inmediata a autores y editores.
- goals:
  - Permitir expresar preferencia y guardar contenido para volver a él (JTBD-02)
  - Reaccionar rápido ante comentarios inapropiados mediante notificaciones inmediatas (RSK-01)
- scope:
  - in: likes (1 por usuario), favoritos con filtrado por estado, comentarios con parentComment, notificaciones con isRead
  - out: aprobación previa de comentarios (fuera de alcance, brief §5.2)
- functional_requirements: FR-11 (Likes en artículos publicados (1 por usuario)), FR-12 (Lista de Favoritos con filtrado automático por estado), FR-13 (Comentarios inmediatos con respuestas (hilos)), FR-15 (Notificaciones internas (campanita))
- acceptance_criteria:
  - AC-01: un usuario autenticado da 1 like por artículo Published y puede quitarlo; el contador se incrementa y decrementa (FR-11-AC-01/02)
  - AC-02: un artículo guardado como favorito desaparece de la lista cuando pasa a Archived o es eliminado (FR-12-AC-01/02)
  - AC-03: los comentarios se publican de forma inmediata sin aprobación previa y admiten respuestas vía parentComment (FR-13-AC-01/02)
  - AC-04: al crearse un comentario se notifica al autor del artículo y a editores/admins; la campanita muestra el contador de no leídas y permite marcarlas como leídas (FR-15-AC-01/02)
- traceability:
  - fr: FR-11 (Likes en artículos publicados (1 por usuario)), FR-12 (Lista de Favoritos con filtrado automático por estado), FR-13 (Comentarios inmediatos con respuestas (hilos)), FR-15 (Notificaciones internas (campanita))
  - jtbd: JTBD-02 (interactuar con el contenido)
  - kpi: —
- nfr_dod:
  - NFR-04: Mobile-First y UI en español en las vistas de interacción
- rsk_refs: RSK-01 (Comentarios sin aprobación previa exponen contenido inapropiado al público)
- asm_refs: ASM-04 (Modelo de likes como colección intermedia usuario-artículo)
- status: complete

### EPIC-06: Sitio público SSR
- type: feature
- theme: T-03 (Descubrimiento y lectura pública)
- personas: P-01 (Reader (Lector)), P-02 (Author (Autor))
- priority_tier: must_have
- complexity: L
- description: Entrega las vistas públicas SSR de Next.js: portada con los 3 destacados (70%/15%/15% en desktop, columna apilada en móvil) y feed de los últimos 5 artículos, listado paginado con filtros por Categoría y Tags, buscador dinámico en la barra de navegación activado a partir de 3 caracteres, y perfil público de creador con sus artículos publicados. Solo artículos Published con isActive: true son visibles; el acceso directo a no publicados devuelve 404.
- goals:
  - Permitir descubrir y leer artículos publicados con buena experiencia SSR y SEO (JTBD-01)
  - Renderizar la curación editorial (destacados) y el contenido publicado con buena experiencia Mobile-First
- scope:
  - in: portada, listado paginado con filtros, buscador dinámico, perfil público de creador, 404 para contenido no público
  - out: vistas privadas del Backoffice (EPIC-01/02/03/04/05), pie de página legal (EPIC-09)
- functional_requirements: FR-17 (Perfil público de creador), FR-18 (Portada con destacados y feed reciente), FR-19 (Listado de todos los artículos con paginación y filtros), FR-20 (Buscador dinámico en la barra de navegación)
- acceptance_criteria:
  - AC-01: la portada muestra los 3 destacados (70/15/15 desktop, columna en móvil) y el feed de los últimos 5 artículos publicados (FR-18-AC-01/02)
  - AC-02: el listado "Todos los artículos" es paginado, ordenado del más reciente al más antiguo y filtrable por Categoría y Tags (FR-19-AC-01/02)
  - AC-03: el buscador se activa con 3 caracteres y muestra resultados en tiempo real; con menos de 3 no se activa (FR-20-AC-01/02)
  - AC-04: el perfil público muestra foto, nombre, biografía y los artículos Published del creador (FR-17-AC-01)
  - AC-05: el acceso directo a un artículo Draft/Archived/eliminado devuelve 404 (FR-06-AC-02, LIT-17)
- traceability:
  - fr: FR-17 (Perfil público de creador), FR-18 (Portada con destacados y feed reciente), FR-19 (Listado de todos los artículos con paginación y filtros), FR-20 (Buscador dinámico en la barra de navegación)
  - jtbd: JTBD-01 (descubrir y leer artículos publicados)
  - kpi: —
- nfr_dod:
  - NFR-01: búsqueda en tiempo real percibida desde 3 caracteres (umbral de latencia pendiente, OQ-7e602052)
  - NFR-04: Mobile-First y UI en español en todas las vistas públicas
- rsk_refs: —
- asm_refs: ASM-02 (Reader es el rol de mayor volumen y el consumidor principal de las vistas públicas)
- status: complete

### EPIC-07: Almacenamiento de imágenes
- type: enabler
- theme: T-04 (Infraestructura y plataforma)
- personas: P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
- priority_tier: must_have
- complexity: M
- description: Enabler que entrega la infraestructura de subida y almacenamiento de imágenes (portada, contenido enriquecido y avatares) con límite de 2 MB validado en Frontend y Backend, almacenamiento en /images/YYYY/MM/DD/<uuid>.<ext> y la interfaz StorageService (patrón Adapter/Strategy) que deja preparada la migración futura a AWS S3 sin tocar la lógica de negocio. Es prerrequisito directo de la redacción de artículos (EPIC-03) y del perfil (EPIC-01).
- goals:
  - Proveer almacenamiento de imágenes abstraído y validado para el editor y los perfiles (JTBD-03)
  - Alcanzar 100% de cobertura de validación de subidas (KPI-02)
- scope:
  - in: subida de imágenes con validación de tamaño (2 MB) y MIME en Frontend y Backend, ruta física /images/YYYY/MM/DD, interfaz StorageService Adapter/Strategy
  - out: migración efectiva a AWS S3 (fuera de alcance, brief §5.2)
- functional_requirements: FR-21 (Gestión de imágenes con límite de 2 MB y almacenamiento abstraído)
- acceptance_criteria:
  - AC-01: una imagen de más de 2 MB es rechazada con error en Frontend y 400/413 en Backend (FR-21-AC-01, LIT-09)
  - AC-02: una imagen de hasta 2 MB se almacena en /images/YYYY/MM/DD/<uuid>.<ext> vía StorageService (FR-21-AC-02)
  - AC-03: un archivo con MIME no permitido es rechazado por validación MIME/tamaño (FR-23-AC-03)
- traceability:
  - fr: FR-21 (Gestión de imágenes con límite de 2 MB y almacenamiento abstraído)
  - jtbd: —
  - kpi: KPI-02 (Cobertura de validación de subida de imágenes)
- nfr_dod:
  - NFR-06: 2 MB máximo por imagen validado en Frontend y Backend
  - NFR-05: validación MIME/tamaño en 100% de subidas de archivos
- rsk_refs: RSK-04 (Pérdida de imágenes por dependencia de volumen local)
- asm_refs: —
- status: complete

### EPIC-08: Infraestructura y seguridad transversal
- type: enabler
- theme: T-04 (Infraestructura y plataforma)
- personas: P-04 (Admin)
- priority_tier: must_have
- complexity: L
- description: Enabler que entrega la base técnica del proyecto: dockerización completa del stack (MongoDB, seed idempotente, API NestJS, Next.js) con arranque en un solo comando, estructura modular desacoplada del backend (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage), y la capa transversal de seguridad (sanitización XSS, Guards de roles, validación estricta de DTOs, validación MIME/tamaño). Es el prerrequisito de todos los epics funcionales y materializa el objetivo de construcción incremental y validable del caso de estudio Stepwise.
- goals:
  - Lograr arranque reproducible del stack en un solo comando (KPI-03, JTBD-06)
  - Establecer la estructura modular desacoplada que permite generación incremental y validación paso a paso (JTBD-06)
  - Cubrir 100% de contenido sanitizado y rutas protegidas (KPI-01, NFR-05)
- scope:
  - in: docker-compose con MongoDB/seed/backend/frontend y volúmenes, seed idempotente, Guards de roles, validación DTO, sanitización XSS transversal, estructura de módulos NestJS
  - out: migración efectiva a AWS S3, CI/CD externo (no declarado en el brief)
- functional_requirements: FR-22 (Dockerización completa con arranque en un solo comando), FR-23 (Seguridad de contenido y rutas), FR-24 (Estructura modular desacoplada para Stepwise)
- acceptance_criteria:
  - AC-01: docker-compose up --build levanta MongoDB, seed idempotente, API NestJS y Next.js en entorno limpio (FR-22-AC-01, KPI-03)
  - AC-02: el HTML malicioso del editor se sanitiza contra XSS antes de persistir (FR-23-AC-01, KPI-01)
  - AC-03: un Guard de roles deniega el acceso a rutas protegidas sin el rol requerido (FR-23-AC-02)
  - AC-04: el backend se estructura en los módulos desacoplados Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage (FR-24-AC-01)
- traceability:
  - fr: FR-22 (Dockerización completa con arranque en un solo comando), FR-23 (Seguridad de contenido y rutas), FR-24 (Estructura modular desacoplada para Stepwise)
  - jtbd: JTBD-06 (construir el proyecto de forma incremental y validable)
  - kpi: KPI-01 (Cobertura de seguridad de contenido), KPI-03 (Arranque reproducible del entorno)
- nfr_dod:
  - NFR-05: 100% de rutas protegidas cubiertas por Guards de roles; validación estricta de DTOs en todos los endpoints
  - NFR-02: dimensionado para caso de estudio con carga moderada (objetivo pendiente, OQ-a82971d8)
  - NFR-03: disponibilidad del despliegue local Docker sin SLA comprometido (objetivo pendiente, OQ-a6f5efd6)
- rsk_refs: RSK-02 (Contenido malicioso (XSS) a través del editor enriquecido)
- asm_refs: —
- status: complete

### EPIC-09: Pie de página legal
- type: feature
- theme: T-05 (Pulido del sitio público)
- personas: P-01 (Reader (Lector))
- priority_tier: should_have
- complexity: XS
- description: Entrega el pie de página global del sitio con información de copyright, enlaces legales (Términos y condiciones y Política de privacidad) y mapa/estructura básica del sitio, cumpliendo el requisito regulatorio del brief (§6.1) en todas las páginas.
- goals:
  - Cumplir el requisito regulatorio de enlaces legales en el pie de página (constraint regulatory del PRD)
- scope:
  - in: pie de página con copyright, enlaces legales y mapa del sitio en todas las páginas
  - out: contenido legal completo de los documentos enlazados (no definido en el brief)
- functional_requirements: FR-26 (Pie de página con información legal y mapa del sitio)
- acceptance_criteria:
  - AC-01: cualquier página muestra pie de página con copyright, enlaces a Términos y condiciones y Política de privacidad, y mapa básico del sitio (FR-26-AC-01)
- traceability:
  - fr: FR-26 (Pie de página con información legal y mapa del sitio)
  - jtbd: JTBD-01 (descubrir y leer artículos publicados)
  - kpi: —
- nfr_dod:
  - NFR-04: Mobile-First y UI en español en el pie de página
- rsk_refs: —
- asm_refs: —
- status: complete

---

## dependencies

| blocked | blocked_description | blocker | blocker_description | type | impact | mitigation |
|---------|----------------------|--------|----------------------|------|--------|------------|
| EPIC-01 | Autenticación y cuentas | EPIC-08 | Infraestructura y seguridad transversal | epic_to_epic | auth endpoints and guards require the modular backend skeleton and security layer | build EPIC-08 module skeleton first; auth implements against it |
| EPIC-02 | Administración de usuarios | EPIC-01 | Autenticación y cuentas | epic_to_epic | user administration requires authenticated Admin sessions | sequence EPIC-01 first in phase_1_mvp |
| EPIC-03 | Ciclo de vida y redacción de artículos | EPIC-01 | Autenticación y cuentas | epic_to_epic | article authoring requires authenticated Author/Editor/Admin roles | sequence EPIC-01 first in phase_1_mvp |
| EPIC-03 | Ciclo de vida y redacción de artículos | EPIC-07 | Almacenamiento de imágenes | epic_to_epic | rich editor and cover image need the upload/storage service | deliver StorageService before editor image upload |
| EPIC-04 | Curación editorial y taxonomías | EPIC-03 | Ciclo de vida y redacción de artículos | epic_to_epic | featured selection and moderation operate on existing articles/comments | sequence EPIC-03 before EPIC-04 |
| EPIC-05 | Interacciones de usuario | EPIC-03 | Ciclo de vida y redacción de artículos | epic_to_epic | likes, favorites and comments only apply to Published articles | sequence EPIC-03 before EPIC-05 |
| EPIC-06 | Sitio público SSR | EPIC-04 | Curación editorial y taxonomías | epic_to_epic | homepage renders the 3 featured articles curated by EPIC-04 | sequence EPIC-04 before EPIC-06 |
| EPIC-06 | Sitio público SSR | EPIC-03 | Ciclo de vida y redacción de artículos | epic_to_epic | public views render only Published articles created in EPIC-03 | sequence EPIC-03 before EPIC-06 |
| EPIC-09 | Pie de página legal | EPIC-06 | Sitio público SSR | epic_to_epic | footer renders on the public pages built by EPIC-06 | sequence EPIC-09 after EPIC-06 in phase_2 |
| EPIC-02 | Administración de usuarios | — | — | none | — | — |
| EPIC-07 | Almacenamiento de imágenes | — | — | none | — | — |
| EPIC-08 | Infraestructura y seguridad transversal | — | — | none | — | — |
| EPIC-09 | Pie de página legal | — | — | none | — | — |

### circular_resolutions
- none

---

## sequencing

> **This section is the authoritative build order.** Downstream planners MUST adopt
> `topological_order` as given (restricted to the units in their scope, relative
> positions preserved) rather than re-deriving a sequence from the epic list or from
> id numbers. Re-derivation is how ordering contradictions get introduced.

### topological_order
1. EPIC-08 — Infraestructura y seguridad transversal (enabler, no blockers)
2. EPIC-01 — Autenticación y cuentas (blocked by EPIC-08)
3. EPIC-07 — Almacenamiento de imágenes (no epic blockers; needs EPIC-08 module skeleton)
4. EPIC-03 — Ciclo de vida y redacción de artículos (blocked by EPIC-01, EPIC-07)
5. EPIC-02 — Administración de usuarios (blocked by EPIC-01)
6. EPIC-04 — Curación editorial y taxonomías (blocked by EPIC-03)
7. EPIC-05 — Interacciones de usuario (blocked by EPIC-03)
8. EPIC-06 — Sitio público SSR (blocked by EPIC-03, EPIC-04)
9. EPIC-09 — Pie de página legal (blocked by EPIC-06)

### phase_mapping
- phase_1_mvp (must_have, no/resolved blockers): EPIC-08 (Infraestructura y seguridad transversal), EPIC-01 (Autenticación y cuentas), EPIC-07 (Almacenamiento de imágenes), EPIC-03 (Ciclo de vida y redacción de artículos), EPIC-02 (Administración de usuarios), EPIC-04 (Curación editorial y taxonomías), EPIC-05 (Interacciones de usuario), EPIC-06 (Sitio público SSR)
- phase_2 (should_have): EPIC-09 (Pie de página legal)
- phase_3 (could_have): none
- deferred: Flujo de recuperación de contraseña (excluido explícitamente por el brief §4.1), migración efectiva a AWS S3 (solo interfaz preparada, brief §5.2), aprobación previa de comentarios (fuera de alcance, brief §5.2)

### sequencing_validations
- edges_checked: 9 of 9 rows in `## dependencies` (epic_to_epic edges; external rows are carried, not ordered)
- blocked_before_blocker_violations: 0
- prd_conflict_notes: none — PRD sequencing_notes (FR-03→FR-01/02, FR-07→FR-06, FR-18→FR-09, FR-20→FR-19, FR-21→FR-07) are all satisfied by the dependency-aware order

#### ordering_proof

| blocked | blocked_description | blocker | blocker_description | blocker_position | blocked_position | ok |
|---------|----------------------|--------|----------------------|-------------------|-------------------|-----|
| EPIC-01 | Autenticación y cuentas | EPIC-08 | Infraestructura y seguridad transversal | 1 | 2 | yes |
| EPIC-02 | Administración de usuarios | EPIC-01 | Autenticación y cuentas | 2 | 5 | yes |
| EPIC-03 | Ciclo de vida y redacción de artículos | EPIC-01 | Autenticación y cuentas | 2 | 4 | yes |
| EPIC-03 | Ciclo de vida y redacción de artículos | EPIC-07 | Almacenamiento de imágenes | 3 | 4 | yes |
| EPIC-04 | Curación editorial y taxonomías | EPIC-03 | Ciclo de vida y redacción de artículos | 4 | 6 | yes |
| EPIC-05 | Interacciones de usuario | EPIC-03 | Ciclo de vida y redacción de artículos | 4 | 7 | yes |
| EPIC-06 | Sitio público SSR | EPIC-03 | Ciclo de vida y redacción de artículos | 4 | 8 | yes |
| EPIC-06 | Sitio público SSR | EPIC-04 | Curación editorial y taxonomías | 6 | 8 | yes |
| EPIC-09 | Pie de página legal | EPIC-06 | Sitio público SSR | 8 | 9 | yes |

---

## reclassification_log

| candidate | gate_failed | reclassified_as | redistributed_to | reason |
|-----------|-------------|-----------------|-------------------|--------|
| FR-21 (Gestión de imágenes con límite de 2 MB y almacenamiento abstraído) | gate_3_enabler | enabler EPIC-07 | — | infrastructure/tooling (StorageService Adapter/Strategy); traces to KPI-02 |
| FR-22 + FR-23 + FR-24 (Dockerización, Seguridad, Estructura modular) | gate_3_enabler | enabler EPIC-08 | — | infrastructure/security tooling; traces to KPI-01, KPI-03 |
| FR-23 (Seguridad de contenido y rutas) | gate_2_nfr (partial) | dod_constraint + enabler | EPIC-03, EPIC-07, EPIC-08 | NFR-05 overlap: sanitization embedded as DoD on EPIC-03/EPIC-07; guards and DTO validation as DoD on EPIC-08 |
| FR-25 (Interfaz de usuario completamente en español) | gate_2_nfr | cross_cutting constraint | EPIC-01, EPIC-02, EPIC-03, EPIC-04, EPIC-05, EPIC-06, EPIC-09 | UI language is a constraint on every UI-bearing epic, not a standalone epic |
| NFR-01..NFR-06 | gate_2_nfr | dod_constraints | EPIC-06, EPIC-08, EPIC-07, EPIC-01/03/05 | no NFR qualifies as standalone epic; embedded as DoD constraints per NFR sweep table (AUDIT) |

---

## persona_coverage

| persona | persona_name | epic_count | epic_ids | status |
|---------|--------------|-----------|----------|--------|
| P-01 | Reader (Lector) | 3 | EPIC-01, EPIC-05, EPIC-06 | covered |
| P-02 | Author (Autor) | 3 | EPIC-03, EPIC-05, EPIC-06 | covered |
| P-03 | Editor | 2 | EPIC-04, EPIC-05 | covered |
| P-04 | Admin | 3 | EPIC-02, EPIC-04, EPIC-05 | covered |

---

## goal_coverage

| prd_goal | epic_ids | status |
|----------|----------|--------|
| JTBD-01 (descubrir y leer artículos publicados) | EPIC-01, EPIC-06, EPIC-09 | covered |
| JTBD-02 (interactuar con el contenido) | EPIC-01, EPIC-05 | covered |
| JTBD-03 (publicar contenido con control de ciclo de vida) | EPIC-03, EPIC-07 | covered |
| JTBD-04 (curar y controlar el contenido del sitio) | EPIC-04 | covered |
| JTBD-05 (gobernar las cuentas de la plataforma) | EPIC-02 | covered |
| JTBD-06 (construir el proyecto de forma incremental y validable) | EPIC-01, EPIC-08 | covered |

---

## open_questions

### pending_inputs

| id | affected_ids | blocking | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-E01 | EPIC-06, FR-20, NFR-01 | no | missing | epics | EPIC-06 | nfr_dod | MEDIUM | ¿Qué latencia máxima debe tener el buscador dinámico al escribir 3 o más caracteres? | Deferred to Discovery; interim baseline: EPIC-06 emite NFR-01 como DoD con búsqueda en tiempo real percibida, sin umbral de latencia comprometido ni SLA de latencia | PRD:PI-01 |
| PI-E02 | EPIC-08, NFR-02 | no | missing | epics | EPIC-08 | nfr_dod | MEDIUM | ¿Qué volumen de usuarios concurrentes, artículos almacenados y datos debe soportar el sistema? | Deferred to Discovery; interim baseline: EPIC-08 dimensiona la infraestructura para caso de estudio con carga moderada, sin objetivo de capacidad | PRD:PI-02 |
| PI-E03 | EPIC-08, NFR-03 | no | missing | epics | EPIC-08 | nfr_dod | MEDIUM | ¿Qué SLA de disponibilidad se compromete para el sitio público y el Backoffice? | Deferred to Discovery; interim baseline: EPIC-08 asume disponibilidad del despliegue local Docker sin objetivo de uptime | PRD:PI-03 |
| PI-E04 | EPIC-01, EPIC-03, EPIC-05, EPIC-06, NFR-04 | no | missing | epics | NFR-04 | target | MEDIUM | ¿Qué estándar de accesibilidad debe cumplir la interfaz (p. ej. nivel WCAG)? | Deferred to Discovery; interim baseline: los epics con UI aplican Mobile-First y español sin certificación de accesibilidad formal | PRD:PI-04 |
| PI-E05 | EPIC-08, DEP-02 | no | missing | sequencing | EPIC-08 | phase_mapping | MEDIUM | ¿Existen hitos o plazos de entrega que condicionen la secuenciación de fases? | Deferred to Discovery; interim baseline: phase_mapping expresa la secuenciación por fases y prioridad MoSCoW sin fechas de calendario | PRD:PI-06 |
| PI-E06 | EPIC-08 | no | missing | sequencing | EPIC-08 | phase_mapping | MEDIUM | ¿Qué capacidad de equipo (personas y roles) está disponible para la construcción? | Deferred to Discovery; interim baseline: phase_mapping no paraleliza workstreams; se asume un equipo de desarrollo sin restricción de staffing declarada | PRD:PI-07 |

### alignment_gaps

| id | affected_ids | blocking | type | item_id | impact | description | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|--------|-------------|-------------------|------------|

### assumptions_to_validate

| id | affected_ids | blocking | assumption | source | impact_if_wrong | validation_method | fallback_behavior |
|----|--------------|----------|------------|--------|-----------------|-------------------|-------------------|
| ASM-E01 | T-01, T-02, T-03, T-04, T-05, T-06 | no | La agrupación de FRs en 6 temas y 9 epics es una inferencia de este run (el PRD no define temas ni epics) | theme generation | Los límites de epic podrían reagruparse en la descomposición de user stories | Revisar la agrupación con el product owner en la validación del backlog | Use current grouping until reviewed |
| ASM-E02 | EPIC-01, EPIC-03 | no | EPIC-07 (Almacenamiento de imágenes) se secuenciado antes que EPIC-03 porque el editor enriquecido necesita subida de imágenes; el PRD declara la dependencia inversa (FR-21 depends_on FR-07) | sequencing | El orden de construcción difiere del grafo de dependencias del PRD; el editor puede construirse sin subida de imágenes y añadirla después | Confirmar con arquitectura si StorageService precede al editor | Use current grouping until reviewed |

### summary
- total_themes: 6
- total_epics: 9
- total_enablers: 2
- total_spikes: 0
- total_reclassified: 5
- unaligned_epics: 0
- uncovered_goals: 0
- uncovered_personas: 0
- pending_inputs: 6
- assumptions: 2
- status: draft

### self_consistency_sweep (KFM-002)
- (1) "none/PASS" claims validated: alignment_gaps empty — verified: both enablers (EPIC-07, EPIC-08) trace to KPIs (KPI-02; KPI-01+KPI-03) and pass Gate 3 as aligned; all 4 personas covered (persona_coverage); all 6 JTBDs covered (goal_coverage); traceability_gaps: 0 inherited from PRD and no phantom FR/EPIC ids detected in the per-edge scan.
- (2) OQ citations propagated: OQ-7e602052 cited in EPIC-06 nfr_dod and prd_id_ownership NFR-01 row; OQ-a82971d8 and OQ-a6f5efd6 cited in EPIC-08 nfr_dod and prd_id_ownership NFR-02/NFR-03 rows; OQ-e9c34972 cited in EPIC-01 nfr_dod and prd_id_ownership NFR-04 row; OQ-ea80ea7a and OQ-1cec3fae reflected in PI-E05/PI-E06 fallback baselines.
- (3) audit narrative reconciled against emitted spec: reclassification_log rows match the emitted epic types (2 enablers, 7 features); summary counts match section content (6 themes, 9 epics, 2 enablers, 0 spikes).
- (4) no open question left whose subject the artifact has already committed on: PI-E01..PI-E06 restate upstream PRD pending inputs at the epic layer with epic-specific baselines; no row asks what the spec already decided.
