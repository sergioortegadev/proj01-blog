# Sistema de Gestión de Blog (Headless CMS + SSR) — PRD Spec
version: 1.0.1
session: proj-01-20261130
mode: SYNTHESIZE
date: 2026-11-30T15:30:33Z
language: es
status: draft
contract_format: structured
content_hash: 4f8dd9acfc4fae866dc42bf03b41139e0231fba8559f4bf7ab928c813a438baa
---

## project_info
client_name: Globant (Stepwise case study — proj-01)
project_name: Sistema de Gestión de Blog (Headless CMS + SSR)
project_description: Plataforma de publicación y gestión de contenidos (blog) con arquitectura headless (API NestJS + frontend Next.js con SSR) y backoffice basado en 4 roles jerárquicos, construida como caso de estudio práctico para el framework Stepwise de Globant orquestado con Coda y múltiples LLMs.

---

## scope

### in_scope
- Sitio público SSR (Next.js) con portada, listado de artículos, detalle de artículo, perfil público de creador y páginas de autenticación | source: brief §2, §6.2 | status: complete
- Backoffice por rol (Author, Editor, Admin) para redacción/edición de artículos, gestión de artículos, taxonomías y usuarios | source: brief §6.3 | status: complete
- API RESTful modular en NestJS con autenticación JWT vía cookies HTTP-only, MongoDB/Mongoose como persistencia | source: brief §2, §4.1 | status: complete
- Matriz de roles y permisos de 4 niveles jerárquicos (Reader, Author, Editor, Admin) con soft delete en todas las entidades | source: brief §4.3, §5 | status: complete
- Gestión de imágenes (portada y contenido enriquecido) con límite de 2 MB y almacenamiento local abstraído tras patrón Adapter/Strategy preparado para migración a AWS S3 | source: brief §2, §5.2 | status: complete
- Interacciones de usuario autenticado: likes, favoritos, comentarios y notificaciones internas | source: brief §4.3, §5.1, §6.2 | status: complete
- Dockerización completa del stack (MongoDB, backend, frontend, volúmenes) con script de seed idempotente | source: brief §7 | status: complete
- Registro público de usuarios con rol Reader por defecto y usuario administrador semilla | source: brief §4.2 | status: complete

### out_of_scope
- Flujo de recuperación de contraseña | source: brief §4.1 | status: complete
- Migración efectiva a proveedor de almacenamiento AWS S3 (solo se requiere la interfaz preparada para ello) | source: brief §2, §5.2 | status: complete
- Aprobación/moderación previa de comentarios antes de su publicación | source: brief §5.2 | status: complete

### research_methodology
- Derivado exclusivamente del análisis del project brief; no se proveyeron grabaciones de reuniones, transcripciones ni documentación legacy en los directorios de entrada (meetings/ y documentation/ vacíos); no hubo entrevistas primarias de usuarios | source: artifacts/inputs/project-brief.md; artifacts/inputs/meetings/ (empty); artifacts/inputs/documentation/ (empty) | status: complete

---

## personas

### P-01: Reader (Lector)
- type: primary
- description: Usuario registrado con rol Reader, creado por defecto al registrarse públicamente; consume contenido publicado, interactúa (like, favoritos, comentarios) y gestiona su propio perfil | source: brief §4.2, §4.3, §6.3
- goals: Leer y buscar artículos publicados, guardar favoritos, comentar y gestionar su perfil | source: brief §4.3, §6.2, §6.3
- pain_points: not stated in inputs
- technical_proficiency: not stated in inputs
- usage_frequency: not stated in inputs
- demographics: rol de usuario final sin responsabilidades de publicación; nivel de competencia técnica no especificado en el brief; contexto organizacional no aplica (usuario individual del sitio público) | source: brief §4.2, §4.3 | status: assumption [ASM-01]
- prioritization_rationale: Es el rol de mayor volumen potencial (toda cuenta nueva se crea por defecto como Reader) y el principal consumidor de las vistas públicas SSR, que constituyen la mitad del alcance funcional del brief | source: brief §4.2 | status: assumption [ASM-02]
- status: complete
- source: brief §4.2, §4.3, §6.2, §6.3

### P-02: Author (Autor)
- type: secondary
- description: Usuario con rol Author; crea y gestiona sus propios artículos, tiene perfil público visible y recibe notificaciones internas | source: brief §4.3, §6.3
- goals: Redactar, editar y publicar artículos propios; gestionar su ciclo de vida (Draft/Published/Archived); recibir notificaciones de comentarios/revisiones | source: brief §4.3, §5.2, §6.3
- pain_points: not stated in inputs
- technical_proficiency: not stated in inputs
- usage_frequency: not stated in inputs
- demographics: rol de creador de contenido; nivel de competencia técnica no especificado en el brief; contexto organizacional no aplica (actúa a nivel individual dentro de la plataforma) | source: brief §4.3 | status: assumption [ASM-01]
- status: complete
- source: brief §4.3, §5.2, §6.3

### P-03: Editor
- type: secondary
- description: Usuario con rol Editor; modera comentarios, gestiona todos los artículos del sistema, taxonomías y selecciona los artículos destacados de portada | source: brief §4.3, §6.3
- goals: Moderar comentarios en cualquier artículo, gestionar la totalidad de artículos y taxonomías, curar los 3 artículos destacados en portada | source: brief §4.3, §6.3
- pain_points: not stated in inputs
- technical_proficiency: not stated in inputs
- usage_frequency: not stated in inputs
- demographics: rol de supervisión editorial con permisos ampliados sobre contenido de terceros; nivel de competencia técnica no especificado en el brief; contexto organizacional no aplica | source: brief §4.3 | status: assumption [ASM-01]
- status: complete
- source: brief §4.3, §6.3

### P-04: Admin
- type: secondary
- description: Usuario con rol Admin; posee todos los permisos del sistema incluyendo administración de usuarios (listar, cambiar rol, activar/desactivar) | source: brief §4.3, §6.3
- goals: Administrar cuentas de usuario (rol y estado), y ejercer el resto de permisos heredados de los roles inferiores | source: brief §4.3, §6.3
- pain_points: not stated in inputs
- technical_proficiency: not stated in inputs
- usage_frequency: not stated in inputs
- demographics: rol administrativo de más alto nivel jerárquico, único con capacidad de gestión de usuarios; nivel de competencia técnica no especificado en el brief; contexto organizacional no aplica | source: brief §4.3 | status: assumption [ASM-01]
- status: complete
- source: brief §4.3, §6.3

---

## functional_requirements

### FR-01: Autenticación por email y contraseña con sesión JWT en cookies HTTP-only
- priority: must_have
- source: brief §4.1
- status: complete
- design_note: hashing de contraseñas con bcrypt o argon2; tokens access_token/refresh_token en cookies HTTP-only configuradas para SSR de Next.js y peticiones de cliente en localhost y producción | status: assumption [ASM-03]
- depends_on: none identified
- acceptance_criteria:
  - FR-01-AC-01: given: un usuario registrado con credenciales válidas y estado Active | when: inicia sesión con email y password | then: el sistema emite sesión JWT en cookies HTTP-only y otorga acceso
  - FR-01-AC-02: given: un usuario en estado Inactive con credenciales válidas | when: intenta iniciar sesión | then: el acceso es denegado y se muestra un mensaje claro indicando que la cuenta se encuentra inactiva
  - FR-01-AC-03: given: credenciales inválidas | when: se intenta iniciar sesión | then: el acceso es denegado

### FR-02: Validación de política de contraseñas en Frontend y Backend
- priority: must_have
- source: brief §4.1
- status: complete
- design_note: validación obligatoria en doble capa (Frontend y Backend) al crear o modificar contraseña; la interfaz muestra explícitamente los requisitos durante registro o cambio de clave | status: complete
- depends_on: [FR-01]
- acceptance_criteria:
  - FR-02-AC-01: given: un formulario de registro o cambio de contraseña | when: se introduce una contraseña con menos de 8 caracteres, sin mayúscula, sin minúscula, sin número o sin símbolo del conjunto permitido | then: la validación la rechaza en Frontend y Backend
  - FR-02-AC-02: given: un formulario de registro o cambio de contraseña | when: se muestra la interfaz | then: los requisitos de contraseña se muestran explícitamente al usuario

### FR-03: Registro público de usuarios con rol Reader por defecto
- priority: must_have
- source: brief §4.2
- status: complete
- design_note: [PENDING: design_note for FR-03] | status: pending
- depends_on: [FR-01, FR-02]
- acceptance_criteria:
  - FR-03-AC-01: given: cualquier visitante del sitio | when: se registra libremente | then: se crea una cuenta nueva con rol Reader y estado Active

### FR-04: Usuario administrador inicial por seed idempotente
- priority: must_have
- source: brief §4.2, §7
- status: complete
- design_note: script de seed ejecutado al inicializar la base de datos por primera vez, idempotente | status: complete
- depends_on: [FR-01]
- acceptance_criteria:
  - FR-04-AC-01: given: la base de datos se inicializa por primera vez | when: se ejecuta el script de seed | then: se crea el usuario administrador por defecto con email admin@correo.com, contraseña Pass1234! y rol Admin
  - FR-04-AC-02: given: la base de datos ya fue inicializada | when: se vuelve a ejecutar el comando de arranque completo | then: el seed no duplica el usuario administrador (idempotente)

### FR-05: Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar)
- priority: must_have
- source: brief §4.3, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-05] | status: pending
- depends_on: [FR-01]
- acceptance_criteria:
  - FR-05-AC-01: given: un usuario Admin autenticado | when: accede a la administración de usuarios | then: visualiza el listado de todos los usuarios registrados con buscador y filtro por rol/estado
  - FR-05-AC-02: given: un usuario Admin | when: cambia el rol de una cuenta entre Reader, Author, Editor y Admin | then: el nuevo rol se aplica y persiste
  - FR-05-AC-03: given: un usuario Admin | when: desactiva una cuenta (estado Inactive) | then: esa cuenta no puede iniciar sesión y puede ser reactivada (estado Active) por el Admin

### FR-06: Ciclo de vida de artículos con estados Draft, Published y Archived
- priority: must_have
- source: brief §5.1, §5.2, §6.3
- status: complete
- design_note: los estados pueden transicionar libremente en cualquier dirección según los permisos del rol | status: complete
- depends_on: [FR-01]
- acceptance_criteria:
  - FR-06-AC-01: given: un Author, Editor o Admin | when: crea o edita un artículo | then: puede asignar y cambiar su estado entre Draft, Published y Archived en cualquier dirección según permisos
  - FR-06-AC-02: given: un artículo en estado Draft, Archived o eliminado (isActive: false) | when: se accede por URL directa | then: el frontend devuelve una página 404 Not Found

### FR-07: Creación y edición de artículos con editor enriquecido
- priority: must_have
- source: brief §5.1, §6.3
- status: complete
- design_note: contenido HTML/JSON sanitizado desde editor enriquecido (WYSIWYG) con soporte para carga de imágenes, imagen de portada, categoría, tags, slug autogenerado y editable, y selector de estado | status: complete
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-07-AC-01: given: un Author, Editor o Admin | when: redacta un artículo en el formulario con editor WYSIWYG | then: puede definir título, bajada, contenido enriquecido, imagen de portada, categoría, tags, slug y estado
  - FR-07-AC-02: given: contenido proveniente del editor enriquecido | when: se guarda el artículo | then: el HTML/JSON es sanitizado para prevenir XSS antes de persistir

### FR-08: Gestión de artículos propios (Author) y totales (Editor/Admin)
- priority: must_have
- source: brief §4.3, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-08] | status: pending
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-08-AC-01: given: un Author | when: accede a la gestión de artículos | then: visualiza y gestiona únicamente sus propios artículos (CRUD + estados)
  - FR-08-AC-02: given: un Editor o Admin | when: accede a la gestión de artículos | then: visualiza y gestiona la totalidad de los artículos del sistema (propios y ajenos)
  - FR-08-AC-03: given: un artículo en el listado de gestión | when: se aplican acciones rápidas | then: se puede cambiar el estado en cualquier dirección, editar o desactivar (soft delete)

### FR-09: Selección de los 3 artículos destacados de portada
- priority: must_have
- source: brief §4.3, §5.1, §6.2, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-09] | status: pending
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-09-AC-01: given: un Editor o Admin | when: usa el selector de destacados en la gestión de artículos | then: asigna exactamente 3 artículos publicados a las posiciones destacadas 1, 2 y 3 (featuredPosition)
  - FR-09-AC-02: given: la portada pública | when: se renderiza la sección destacada | then: muestra los 3 artículos destacados con distribución horizontal 70%/15%/15% en desktop (1.º, 2.º y 3.º) y columna apilada en móvil, con imagen grande, título truncado a 1 línea y bajada truncada a 2 líneas

### FR-10: Gestión de taxonomías (Categorías y Tags)
- priority: must_have
- source: brief §4.3, §5.1, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-10] | status: pending
- depends_on: none identified
- acceptance_criteria:
  - FR-10-AC-01: given: un Editor o Admin | when: gestiona Categorías y Tags | then: puede crear, leer, actualizar y eliminar (soft delete) cada taxonomía con name, slug único y description

### FR-11: Likes en artículos publicados (1 por usuario)
- priority: must_have
- source: brief §4.3, §5.1, §6.2
- status: complete
- design_note: likes como array de referencias a User o colección intermedia para garantizar 1 like por usuario | status: assumption [ASM-04]
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-11-AC-01: given: un usuario autenticado (Reader, Author, Editor o Admin) | when: da like a un artículo Published | then: el like se registra y el contador se incrementa; un mismo usuario no puede dar más de 1 like al mismo artículo
  - FR-11-AC-02: given: un usuario autenticado | when: quita su like de un artículo | then: el like se elimina y el contador se decrementa

### FR-12: Lista de Favoritos con filtrado automático por estado
- priority: must_have
- source: brief §4.3, §5.2, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-12] | status: pending
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-12-AC-01: given: un usuario autenticado | when: guarda o quita un artículo Published en su lista de favoritos | then: el artículo aparece o desaparece de su lista
  - FR-12-AC-02: given: un artículo guardado como favorito | when: el autor o editor lo pasa a estado Archived o lo elimina | then: deja de mostrarse en la lista de favoritos del usuario mientras permanezca en ese estado

### FR-13: Comentarios inmediatos con respuestas (hilos)
- priority: must_have
- source: brief §4.3, §5.1, §5.2, §6.2
- status: complete
- design_note: comentarios publicados de forma inmediata sin aprobación previa; soporte de respuestas mediante parentComment | status: complete
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-13-AC-01: given: un usuario autenticado | when: publica un comentario en un artículo Published | then: el comentario se publica de forma inmediata sin aprobación previa
  - FR-13-AC-02: given: un comentario existente | when: un usuario con permiso responde | then: se crea una respuesta vinculada mediante parentComment y se visualiza en el hilo

### FR-14: Moderación de comentarios
- priority: must_have
- source: brief §4.3, §5.1, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-14] | status: pending
- depends_on: [FR-13]
- acceptance_criteria:
  - FR-14-AC-01: given: un Author, Editor o Admin | when: modera comentarios (responder o eliminar) en cualquier artículo | then: puede responder o eliminar (soft delete) comentarios en cualquier artículo

### FR-15: Notificaciones internas (campanita)
- priority: must_have
- source: brief §4.3, §5.1, §6.1
- status: complete
- design_note: [PENDING: design_note for FR-15] | status: pending
- depends_on: [FR-13]
- acceptance_criteria:
  - FR-15-AC-01: given: un Author, Editor o Admin | when: se crea un comentario en un artículo | then: se genera una notificación interna para el autor del artículo y los editores/admins, con mensaje descriptivo en español
  - FR-15-AC-02: given: un usuario con notificaciones | when: accede a la campanita en la barra de navegación | then: visualiza el contador de notificaciones no leídas y puede marcarlas como leídas (isRead)

### FR-16: Gestión de perfil propio
- priority: must_have
- source: brief §4.3, §6.3
- status: complete
- design_note: [PENDING: design_note for FR-16] | status: pending
- depends_on: [FR-01]
- acceptance_criteria:
  - FR-16-AC-01: given: un usuario autenticado de cualquier rol | when: edita su perfil | then: puede cambiar nombre, apellido, descripción y foto de perfil (límite 2 MB) y eliminar la foto
  - FR-16-AC-02: given: un usuario autenticado | when: cambia su contraseña | then: la nueva contraseña se valida contra las reglas de seguridad (FR-02) y se almacena con hashing robusto

### FR-17: Perfil público de creador
- priority: must_have
- source: brief §4.3, §6.2
- status: complete
- design_note: [PENDING: design_note for FR-17] | status: pending
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-17-AC-01: given: un visitante o usuario autenticado | when: accede al perfil público de un Author, Editor o Admin | then: visualiza foto de perfil, nombre y apellido, biografía y el listado de sus artículos en estado Published

### FR-18: Portada con destacados y feed reciente
- priority: must_have
- source: brief §6.2
- status: complete
- design_note: [PENDING: design_note for FR-18] | status: pending
- depends_on: [FR-09]
- acceptance_criteria:
  - FR-18-AC-01: given: la portada pública | when: se renderiza | then: muestra la sección destacada (3 artículos según FR-09) y debajo el feed con los últimos 5 artículos publicados
  - FR-18-AC-02: given: la portada | when: se visualiza en móvil | then: los destacados se adaptan a columna apilada (Mobile-First)

### FR-19: Listado de todos los artículos con paginación y filtros
- priority: must_have
- source: brief §6.2
- status: complete
- design_note: [PENDING: design_note for FR-19] | status: pending
- depends_on: [FR-06]
- acceptance_criteria:
  - FR-19-AC-01: given: un visitante | when: accede a "Todos los artículos" | then: visualiza un listado paginado de artículos Published ordenados del más reciente al más antiguo
  - FR-19-AC-02: given: el listado de artículos | when: se aplican controles de filtrado | then: se puede filtrar por Categoría y Tags

### FR-20: Buscador dinámico en la barra de navegación
- priority: must_have
- source: brief §6.1
- status: complete
- design_note: [PENDING: design_note for FR-20] | status: pending
- depends_on: [FR-19]
- acceptance_criteria:
  - FR-20-AC-01: given: un visitante o usuario autenticado | when: escribe 3 caracteres en el buscador | then: se activa y muestra sugerencias/resultados en tiempo real
  - FR-20-AC-02: given: el buscador | when: se escribe menos de 3 caracteres | then: no se activa la búsqueda dinámica

### FR-21: Gestión de imágenes con límite de 2 MB y almacenamiento abstraído
- priority: must_have
- source: brief §5.2
- status: complete
- design_note: almacenamiento en ruta física /images/YYYY/MM/DD/<uuid>.<ext> abstraído tras una interfaz StorageService (patrón Adapter/Strategy) preparada para implementar un proveedor AWS S3 sin modificar la lógica de negocio | status: complete
- depends_on: [FR-07]
- acceptance_criteria:
  - FR-21-AC-01: given: una imagen de portada o de contenido enriquecido de más de 2 MB | when: se intenta subir | then: el frontend informa el límite, valida el peso antes de subir y muestra un error; el backend rechaza la petición con 400 Bad Request / 413 Payload Too Large
  - FR-21-AC-02: given: una imagen de hasta 2 MB | when: se sube | then: se almacena en /images/YYYY/MM/DD/<uuid>.<ext> a través de la interfaz StorageService

### FR-22: Dockerización completa con arranque en un solo comando
- priority: must_have
- source: brief §7
- status: complete
- design_note: [PENDING: design_note for FR-22] | status: pending
- depends_on: none identified
- acceptance_criteria:
  - FR-22-AC-01: given: el repositorio clonado | when: se ejecuta docker-compose up --build | then: se levantan MongoDB, el seed inicial idempotente, la API en NestJS y la aplicación en Next.js

### FR-23: Seguridad de contenido y rutas
- priority: must_have
- source: brief §7
- status: complete
- design_note: sanitización de HTML del editor enriquecido para prevenir XSS, validación estricta de DTOs con class-validator, protección de rutas mediante Guards de roles, validación MIME/tamaño en subida de archivos | status: complete
- depends_on: [FR-07]
- acceptance_criteria:
  - FR-23-AC-01: given: contenido HTML malicioso en el editor enriquecido | when: se guarda un artículo | then: el HTML es sanitizado para prevenir XSS
  - FR-23-AC-02: given: una petición a una ruta protegida | when: el usuario no tiene el rol requerido | then: un Guard de roles deniega el acceso
  - FR-23-AC-03: given: un archivo con MIME type no permitido | when: se intenta subir | then: la subida es rechazada por validación MIME/tamaño

### FR-24: Estructura modular desacoplada para Stepwise
- priority: must_have
- source: brief §7
- status: complete
- design_note: módulos desacoplados (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) para facilitar generación incremental, pruebas unitarias/e2e y validación paso a paso | status: complete
- depends_on: none identified
- acceptance_criteria:
  - FR-24-AC-01: given: el backend NestJS | when: se implementa | then: se estructura en módulos desacoplados (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) para facilitar generación incremental y validación paso a paso

### FR-25: Interfaz de usuario completamente en español
- priority: must_have
- source: brief §3
- status: complete
- design_note: [PENDING: design_note for FR-25] | status: pending
- depends_on: none identified
- acceptance_criteria:
  - FR-25-AC-01: given: cualquier vista del sitio público o del Backoffice | when: se renderiza | then: toda la interfaz y los mensajes de validación/error visibles para el usuario están completamente en español

### FR-26: Pie de página con información legal y mapa del sitio
- priority: should_have
- source: brief §6.1
- status: complete
- design_note: [PENDING: design_note for FR-26] | status: pending
- depends_on: none identified
- acceptance_criteria:
  - FR-26-AC-01: given: cualquier página del sitio | when: se renderiza el pie de página | then: muestra información de copyright, enlaces legales (Términos y condiciones, Política de privacidad) y mapa/estructura básica del sitio

---

## non_functional_requirements

### NFR-01: Rendimiento del buscador dinámico
- category: performance
- target: [PENDING: nfr_target] — el brief exige resultados en tiempo real a partir de 3 caracteres pero no fija un umbral de latencia
- source: brief §6.1
- status: pending
- design_note: [PENDING: design_note for NFR-01]

### NFR-02: Capacidad de usuarios y concurrencia
- category: scalability
- target: [PENDING: nfr_target] — el brief no declara volumen esperado de usuarios, artículos o concurrencia
- source: brief (no stated)
- status: pending
- design_note: [PENDING: design_note for NFR-02]

### NFR-03: Disponibilidad del servicio
- category: availability
- target: [PENDING: nfr_target] — no se declara SLA de disponibilidad
- source: brief (no stated)
- status: pending
- design_note: [PENDING: design_note for NFR-03]

### NFR-04: Usabilidad y accesibilidad de la interfaz
- category: usability
- target: [PENDING: nfr_target] — el brief exige Mobile-First y UI en español pero no nombra un estándar de accesibilidad (p. ej. WCAG)
- source: brief §2, §3
- status: pending
- design_note: [PENDING: design_note for NFR-04]

### NFR-05: Seguridad de aplicación
- category: security
- target: 100% de contenido de editor enriquecido sanitizado contra XSS; 100% de rutas protegidas cubiertas por Guards de roles; validación estricta de DTOs en todos los endpoints; validación MIME/tamaño en 100% de subidas de archivos
- source: brief §7
- status: complete
- design_note: sanitización de HTML, class-validator en DTOs, Guards de roles, validación MIME/tamaño | status: complete

### NFR-06: Límite de tamaño de imágenes
- category: performance
- target: 2 MB máximo por imagen (portada, contenido enriquecido y foto de perfil), validado en Frontend y Backend
- source: brief §5.2, §6.3
- status: complete
- design_note: rechazo con 400 Bad Request / 413 Payload Too Large en backend | status: complete

---

## kpis

### KPI-01: Cobertura de seguridad de contenido
- target: 100% del contenido de editor enriquecido sanitizado contra XSS antes de persistir
- measurement: pruebas automatizadas de sanitización sobre el pipeline de guardado de artículos
- timeframe: en cada build / antes de producción
- source: brief §7
- status: complete

### KPI-02: Cobertura de validación de subida de imágenes
- target: 100% de las subidas de imagen validadas en tamaño (2 MB) y MIME en Frontend y Backend
- measurement: pruebas unitarias/e2e de los endpoints de subida y de la validación de cliente
- timeframe: en cada build / antes de producción
- source: brief §5.2, §7
- status: complete

### KPI-03: Arranque reproducible del entorno
- target: 1 comando (docker-compose up --build) levanta el stack completo con seed idempotente
- measurement: ejecución del comando en entorno limpio y verificación de los 4 servicios (MongoDB, seed, backend, frontend)
- timeframe: en cada entrega / integración
- source: brief §7
- status: complete

---

## jtbd

### JTBD-01: core_functional
- situation: Cuando un visitante quiere encontrar contenido de interés en el blog
- motivation: necesita descubrir y leer artículos publicados de forma rápida (búsqueda, filtros, portada)
- outcome: encuentra y lee artículos Published con buena experiencia SSR y SEO
- source: brief §6.1, §6.2
- status: complete

### JTBD-02: core_functional
- situation: cuando un usuario registrado quiere interactuar con el contenido
- motivation: expresar preferencia y guardar contenido para volver a él
- outcome: da like (1 por usuario), guarda favoritos y comenta artículos Published
- source: brief §4.3, §5.2
- status: complete

### JTBD-03: core_functional
- situation: cuando un Author quiere publicar contenido
- motivation: crear y gestionar sus propios artículos con control de ciclo de vida
- outcome: redacta con editor enriquecido, gestiona estados Draft/Published/Archived y mantiene su perfil público
- source: brief §4.3, §6.3
- status: complete

### JTBD-04: related
- situation: cuando un Editor necesita curar y controlar el contenido del sitio
- motivation: mantener calidad y coherencia editorial
- outcome: modera comentarios, gestiona todos los artículos y taxonomías, y selecciona los 3 destacados de portada
- source: brief §4.3, §6.3
- status: complete

### JTBD-05: related
- situation: cuando un Admin necesita gobernar las cuentas de la plataforma
- motivation: controlar quién accede y con qué rol
- outcome: lista usuarios, cambia roles y activa/desactiva cuentas
- source: brief §4.3, §6.3
- status: complete

### JTBD-06: related
- situation: cuando un miembro del equipo de desarrollo orquesta la construcción del proyecto
- motivation: ejecutar el ciclo de desarrollo de forma incremental y validable con Stepwise/Coda
- outcome: obtiene un stack dockerizado reproducible con módulos desacoplados y pruebas unitarias/e2e
- source: brief §1, §7
- status: complete

---

## traceability

| FR | fr_name | JTBD | jtbd_name | direction | status |
|----|---------|------|-----------|-----------|--------|
| FR-01 | Autenticación por email y contraseña con sesión JWT en cookies HTTP-only | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-02 | Validación de política de contraseñas en Frontend y Backend | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-03 | Registro público de usuarios con rol Reader por defecto | JTBD-02 | interactuar con el contenido | forward | mapped |
| FR-04 | Usuario administrador inicial por seed idempotente | JTBD-06 | construir el proyecto de forma incremental y validable | forward | mapped |
| FR-05 | Gestión de usuarios por Admin (listar, cambiar rol, desactivar/reactivar) | JTBD-05 | gobernar las cuentas de la plataforma | forward | mapped |
| FR-06 | Ciclo de vida de artículos con estados Draft, Published y Archived | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-07 | Creación y edición de artículos con editor enriquecido | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-08 | Gestión de artículos propios (Author) y totales (Editor/Admin) | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-09 | Selección de los 3 artículos destacados de portada | JTBD-04 | curar y controlar el contenido del sitio | forward | mapped |
| FR-10 | Gestión de taxonomías (Categorías y Tags) | JTBD-04 | curar y controlar el contenido del sitio | forward | mapped |
| FR-11 | Likes en artículos publicados (1 por usuario) | JTBD-02 | interactuar con el contenido | forward | mapped |
| FR-12 | Lista de Favoritos con filtrado automático por estado | JTBD-02 | interactuar con el contenido | forward | mapped |
| FR-13 | Comentarios inmediatos con respuestas (hilos) | JTBD-02 | interactuar con el contenido | forward | mapped |
| FR-14 | Moderación de comentarios | JTBD-04 | curar y controlar el contenido del sitio | forward | mapped |
| FR-15 | Notificaciones internas (campanita) | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-16 | Gestión de perfil propio | JTBD-02 | interactuar con el contenido | forward | mapped |
| FR-17 | Perfil público de creador | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-18 | Portada con destacados y feed reciente | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-19 | Listado de todos los artículos con paginación y filtros | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-20 | Buscador dinámico en la barra de navegación | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-21 | Gestión de imágenes con límite de 2 MB y almacenamiento abstraído | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-22 | Dockerización completa con arranque en un solo comando | JTBD-06 | construir el proyecto de forma incremental y validable | forward | mapped |
| FR-23 | Seguridad de contenido y rutas | JTBD-03 | publicar contenido con control de ciclo de vida | forward | mapped |
| FR-24 | Estructura modular desacoplada para Stepwise | JTBD-06 | construir el proyecto de forma incremental y validable | forward | mapped |
| FR-25 | Interfaz de usuario completamente en español | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |
| FR-26 | Pie de página con información legal y mapa del sitio | JTBD-01 | descubrir y leer artículos publicados | forward | mapped |

---

## dependencies

### DEP-01: MongoDB con Mongoose
- type: technical
- description: Base de datos documental como persistencia principal del sistema, accedida mediante Mongoose
- owner: equipo de desarrollo
- impact_if_unavailable: ninguna entidad (usuarios, artículos, taxonomías, comentarios, notificaciones) puede persistir; el sistema no funciona
- source: brief §2
- status: complete

### DEP-02: Docker y Docker Compose
- type: technical
- description: Orquestación de MongoDB, backend, frontend y volúmenes persistentes; arranque con un solo comando
- owner: equipo de desarrollo
- impact_if_unavailable: el arranque reproducible del stack (FR-22) y los volúmenes persistentes de imágenes no están disponibles
- source: brief §2, §7
- status: complete

### DEP-03: Almacenamiento de archivos local persistente
- type: technical
- description: Sistema de archivos local montado mediante volúmenes de Docker en /images/YYYY/MM/DD, abstraído tras StorageService para futura migración a AWS S3
- owner: equipo de desarrollo
- impact_if_unavailable: la subida de imágenes de portada, contenido enriquecido y avatares no puede persistir
- source: brief §2, §5.2
- status: complete

### inter_feature_dependencies
- FR-02 depends_on FR-01: la política de contraseñas se aplica en los flujos de autenticación (registro y cambio de clave) | source: brief §4.1 | status: complete
- FR-03 depends_on FR-01, FR-02: el registro público crea cuentas que luego inician sesión y deben cumplir la política de contraseñas | source: brief §4.1, §4.2 | status: complete
- FR-04 depends_on FR-01: el seed crea el usuario administrador que luego se autentica | source: brief §4.2 | status: complete
- FR-05 depends_on FR-01: la administración de usuarios requiere autenticación con rol Admin | source: brief §4.3 | status: complete
- FR-06 depends_on FR-01: la gestión de artículos requiere usuario autenticado con rol Author/Editor/Admin | source: brief §4.3 | status: complete
- FR-07 depends_on FR-06: la redacción opera sobre el ciclo de vida de artículos | source: brief §6.3 | status: complete
- FR-08 depends_on FR-06: la gestión de artículos opera sobre el ciclo de vida y estados | source: brief §6.3 | status: complete
- FR-09 depends_on FR-06: solo artículos Published pueden ser destacados | source: brief §4.3, §5.1 | status: complete
- FR-11 depends_on FR-06: solo artículos Published admiten likes | source: brief §4.3 | status: complete
- FR-12 depends_on FR-06: solo artículos Published se guardan como favoritos y el filtrado depende del estado | source: brief §5.2 | status: complete
- FR-13 depends_on FR-06: solo se comenta sobre artículos Published | source: brief §4.3, §5.2 | status: complete
- FR-14 depends_on FR-13: la moderación opera sobre comentarios existentes | source: brief §4.3 | status: complete
- FR-15 depends_on FR-13: las notificaciones se disparan al crearse comentarios | source: brief §5.1, §5.2 | status: complete
- FR-16 depends_on FR-01, FR-02: la edición de perfil requiere sesión y el cambio de clave aplica la política de contraseñas | source: brief §6.3 | status: complete
- FR-17 depends_on FR-06: el perfil público lista artículos Published del creador | source: brief §6.2 | status: complete
- FR-18 depends_on FR-09: la portada renderiza los destacados definidos por el Editor | source: brief §6.2 | status: complete
- FR-19 depends_on FR-06: el listado muestra solo artículos Published | source: brief §6.2 | status: complete
- FR-20 depends_on FR-19: el buscador opera sobre el listado de artículos publicados | source: brief §6.1 | status: complete
- FR-21 depends_on FR-07: la carga de imágenes sirve al editor enriquecido y a la portada | source: brief §5.2 | status: complete
- FR-23 depends_on FR-07: la sanitización y validación protegen el contenido generado por el editor y las rutas del sistema | source: brief §7 | status: complete

---

## risks

### RSK-01: Comentarios sin aprobación previa exponen contenido inapropiado al público
- likelihood: medium
- impact: high
- mitigation: moderación posterior por Author/Editor/Admin (responder o eliminar con soft delete) y notificaciones internas inmediatas a autores y editores para reacción rápida
- source: brief §5.2, §4.3
- status: complete

### RSK-02: Contenido malicioso (XSS) a través del editor enriquecido
- likelihood: medium
- impact: high
- mitigation: sanitización obligatoria del HTML/JSON en backend antes de persistir; validación estricta de DTOs
- source: brief §7
- status: complete

### RSK-03: Credenciales de administrador semilla conocidas por defecto
- likelihood: high
- impact: high
- mitigation: el seed crea admin@correo.com / Pass1234!; el Admin puede cambiar la contraseña desde el perfil (FR-16) tras el primer arranque
- source: brief §4.2
- status: complete

### RSK-04: Pérdida de imágenes por dependencia de volumen local
- likelihood: low
- impact: medium
- mitigation: volúmenes persistentes de Docker y abstracción StorageService (patrón Adapter/Strategy) que permite migrar a AWS S3 sin cambiar la lógica de negocio
- source: brief §2, §5.2
- status: complete

### RSK-05: Ausencia de flujo de recuperación de contraseña
- likelihood: high
- impact: medium
- mitigation: fuera de alcance en esta versión (brief §4.1); el Admin puede reactivar cuentas y la política de contraseñas reduce olvidos por contraseñas débiles
- source: brief §4.1
- status: complete

---

## assumptions

### ASM-01: Nivel de competencia técnica de los usuarios
- impact_if_wrong: la complejidad de la interfaz del Backoffice podría no ajustarse al perfil real de los autores/editores
- source_basis: inferred from brief §4.3 (el brief define roles pero no perfiles técnicos de usuario)
- status: active

### ASM-02: Reader es el rol de mayor volumen y el consumidor principal de las vistas públicas
- impact_if_wrong: la priorización de vistas públicas SSR sobre el Backoffice podría invertirse si el caso de estudio prioriza la gestión editorial
- source_basis: inferred from brief §4.2 (toda cuenta nueva se crea por defecto como Reader)
- status: active

### ASM-03: Elección de bcrypt o argon2 para hashing de contraseñas
- impact_if_wrong: la implementación de autenticación difiere en algoritmo y parámetros; el comportamiento observable (hashing robusto) no cambia
- source_basis: brief §4.1 (el brief ofrece ambas opciones sin fijar una)
- status: active

### ASM-04: Modelo de likes como colección intermedia usuario-artículo
- impact_if_wrong: la garantía de 1 like por usuario se implementa con distinta estructura de datos; el comportamiento observable (1 like por usuario) no cambia
- source_basis: brief §5.1 (el brief ofrece ambas opciones: array de referencias o colección intermedia)
- status: active

---

## constraints

### budget
- [PENDING: budget_constraints] | value: "unknown — stakeholder input required" | status: pending

### timeline
- [PENDING: timeline_constraints] | value: "unknown — stakeholder input required" | status: pending

### resource
- [PENDING: resource_constraints] | value: "unknown — stakeholder input required" | status: pending

### regulatory
- Enlaces legales obligatorios en el pie de página: Términos y condiciones y Política de privacidad | source: brief §6.1 | status: complete

### organizational
- El proyecto funciona como caso de estudio práctico para orquestar el ciclo de desarrollo mediante el framework Stepwise de Globant, ejecutando accionadores con Coda y múltiples modelos LLM | source: brief §1 | status: complete
- Estructura de repositorios independientes (backend/ y frontend/) | source: brief §2 | status: complete
- Código fuente, endpoints, commits y documentación técnica en inglés; interfaz de usuario y mensajes visibles completamente en español | source: brief §3 | status: complete
- Módulos desacoplados (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) para facilitar generación incremental, pruebas unitarias/e2e y validación paso a paso mediante Coda | source: brief §7 | status: complete

### technical
- Stack tecnológico mandatorio: TypeScript full-stack, NestJS (API RESTful), Next.js (App Router con SSR), Tailwind CSS Mobile-First, MongoDB con Mongoose | source: brief §2 | status: complete
- Almacenamiento de archivos en sistema de archivos local persistente (/images/YYYY/MM/DD) montado mediante volúmenes de Docker, bajo patrón Adapter/Strategy preparado para migración a AWS S3 | source: brief §2, §5.2 | status: complete
- Autenticación con tokens JWT en cookies HTTP-only (access_token / refresh_token) compatibles con SSR de Next.js | source: brief §4.1 | status: complete
- Dockerización completa: un único comando docker-compose up --build levanta MongoDB, seed idempotente, API NestJS y aplicación Next.js | source: brief §7 | status: complete

---

## mvp_phasing

### phase_1_mvp
- must_have: FR-01 (Autenticación por email y contraseña con sesión JWT en cookies HTTP-only), FR-02 (Validación de política de contraseñas en Frontend y Backend), FR-03 (Registro público de usuarios con rol Reader por defecto), FR-04 (Usuario administrador inicial por seed idempotente), FR-05 (Gestión de usuarios por Admin), FR-06 (Ciclo de vida de artículos con estados Draft, Published y Archived), FR-07 (Creación y edición de artículos con editor enriquecido), FR-08 (Gestión de artículos propios y totales), FR-09 (Selección de los 3 artículos destacados de portada), FR-10 (Gestión de taxonomías), FR-11 (Likes en artículos publicados), FR-12 (Lista de Favoritos con filtrado automático por estado), FR-13 (Comentarios inmediatos con respuestas), FR-14 (Moderación de comentarios), FR-15 (Notificaciones internas), FR-16 (Gestión de perfil propio), FR-17 (Perfil público de creador), FR-18 (Portada con destacados y feed reciente), FR-19 (Listado de todos los artículos con paginación y filtros), FR-20 (Buscador dinámico en la barra de navegación), FR-21 (Gestión de imágenes con límite de 2 MB), FR-22 (Dockerización completa con arranque en un solo comando), FR-23 (Seguridad de contenido y rutas), FR-24 (Estructura modular desacoplada para Stepwise), FR-25 (Interfaz de usuario completamente en español) | source: brief §3-§7 | status: complete

### phase_2
- should_have: FR-26 (Pie de página con información legal y mapa del sitio) | source: brief §6.1 | status: complete

### phase_3
- could_have: none | source: brief (no stated) | status: complete

### deferred
- wont_have: Flujo de recuperación de contraseña (excluido explícitamente por el brief), migración efectiva a AWS S3 (solo interfaz preparada), aprobación previa de comentarios | source: brief §4.1, §2, §5.2 | status: complete

### sequencing_notes
- FR-03 (Registro público de usuarios con rol Reader por defecto) requires FR-01 (Autenticación) y FR-02 (Política de contraseñas) resolved before start | source: brief §4.1, §4.2 | status: complete
- FR-07 (Creación y edición de artículos) depends on FR-06 (Ciclo de vida de artículos) completion | source: brief §6.3 | status: complete
- FR-18 (Portada con destacados y feed reciente) depends on FR-09 (Selección de los 3 artículos destacados) completion | source: brief §6.2 | status: complete
- FR-20 (Buscador dinámico) depends on FR-19 (Listado de todos los artículos) completion | source: brief §6.1 | status: complete
- FR-21 (Gestión de imágenes) depends on FR-07 (Creación y edición de artículos) completion | source: brief §5.2 | status: complete

---

## literal_registry

| id | name | exact_value | type | applies_to_ids | source_ref |
|----|------|-------------|------|----------------|------------|
| LIT-01 | Roles de usuario | Admin, Editor, Author, Reader | enum | FR-05, FR-06, FR-08, FR-09, FR-10, FR-14, FR-15, FR-17 | brief §4.3, §5.1 |
| LIT-02 | Estados de cuenta de usuario | Active, Inactive | enum | FR-01, FR-05 | brief §4.1, §5.1 |
| LIT-03 | Estados de artículo | Draft, Published, Archived | enum | FR-06, FR-07, FR-09, FR-19 | brief §5.1, §5.2 |
| LIT-04 | Longitud mínima de contraseña | 8 caracteres | range | FR-02, FR-02-AC-01 | brief §4.1 |
| LIT-05 | Conjunto de símbolos permitidos en contraseña | ! @ # - _ á é í ó ú ñ Ñ ? ¿ | enum | FR-02 | brief §4.1 |
| LIT-06 | Credenciales del usuario administrador semilla | admin@correo.com / Pass1234! | other | FR-04, FR-04-AC-01 | brief §4.2 |
| LIT-07 | Rol por defecto en registro público | Reader | enum | FR-03, FR-03-AC-01 | brief §4.2 |
| LIT-08 | Límite de tamaño de imagen | 2 MB | range | FR-21, FR-16, NFR-06, KPI-02 | brief §5.2, §6.3 |
| LIT-09 | Códigos de error por imagen excedida | 400 Bad Request / 413 Payload Too Large | error_code | FR-21-AC-01 | brief §5.2 |
| LIT-10 | Ruta física de almacenamiento de imágenes | /images/YYYY/MM/DD/<uuid>.<ext> | route | FR-21, DEP-03 | brief §2, §5.2 |
| LIT-11 | Posiciones destacadas de portada | 1, 2, 3 (featuredPosition) | enum | FR-09, FR-09-AC-01 | brief §5.1 |
| LIT-12 | Distribución de destacados en desktop | 70% / 15% / 15% | range | FR-09-AC-02 | brief §6.2 |
| LIT-13 | Truncado de tarjetas destacadas | título 1 línea, bajada 2 líneas | constraint | FR-09-AC-02 | brief §6.2 |
| LIT-14 | Tamaño del feed reciente de portada | 5 artículos | range | FR-18-AC-01 | brief §6.2 |
| LIT-15 | Umbral de activación del buscador dinámico | 3 caracteres | range | FR-20-AC-01, FR-20-AC-02, NFR-01 | brief §6.1 |
| LIT-16 | Estados de artículo visibles públicamente | Published (con isActive: true) | constraint | FR-06-AC-02, FR-19 | brief §5.2 |
| LIT-17 | Comportamiento de acceso directo a artículo no publicado | 404 Not Found | error_code | FR-06-AC-02 | brief §5.2 |
| LIT-18 | Comando de arranque del stack | docker-compose up --build | route | FR-22, FR-22-AC-01, DEP-02 | brief §7 |
| LIT-19 | Módulos backend desacoplados | Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage | enum | FR-24, FR-24-AC-01 | brief §7 |
| LIT-20 | Cookies de sesión | access_token / refresh_token (HTTP-only) | field | FR-01, FR-01-AC-01 | brief §4.1 |
| LIT-21 | Estados de artículo para featuredPosition | 1 \| 2 \| 3 \| null | enum | FR-09 | brief §5.1 |
| LIT-22 | Campos de entidad User | email (único), passwordHash, firstName, lastName, bio, avatarUrl, role, status, favorites | field | FR-05, FR-16 | brief §5.1 |
| LIT-23 | Campos de entidad Article | title, slug (único), excerpt, content, coverImageUrl, author, category, tags, status, isActive, featuredPosition, likes, publishedAt, createdAt, updatedAt | field | FR-06, FR-07 | brief §5.1 |
| LIT-24 | Campos de entidad Comment | article, author, content, parentComment, isActive | field | FR-13, FR-14 | brief §5.1 |
| LIT-25 | Campos de entidad Notification | recipient, type, referenceId, message, isRead | field | FR-15 | brief §5.1 |
| LIT-26 | Campos de entidad Category/Tag | name, slug (único), description, isActive | field | FR-10 | brief §5.1 |

---

## glossary

| term_id | term | definition | first_used | source_ref |
|---------|------|------------|------------|------------|
| TERM-01 | Headless CMS | Arquitectura desacoplada donde la gestión de contenidos (API) está separada de la presentación (sitio público SSR) | project_info | brief §1 |
| TERM-02 | SSR (Server-Side Rendering) | Renderizado del lado del servidor para las vistas públicas del sitio, con fines de SEO y primera carga | scope | brief §1, §2 |
| TERM-03 | Backoffice | Panel de administración privado basado en roles, distinto del sitio público | scope | brief §1, §6.3 |
| TERM-04 | Reader (Lector) | Rol por defecto de toda cuenta nueva; puede leer, buscar, dar like, guardar favoritos, comentar y gestionar su perfil | personas P-01 | brief §4.2, §4.3 |
| TERM-05 | Author (Autor) | Rol que crea y gestiona sus propios artículos, tiene perfil público y recibe notificaciones | personas P-02 | brief §4.3 |
| TERM-06 | Editor | Rol con permisos ampliados: modera comentarios, gestiona todos los artículos y taxonomías, selecciona destacados | personas P-03 | brief §4.3 |
| TERM-07 | Admin | Rol jerárquico máximo; gestiona usuarios (rol y estado) y hereda todos los permisos | personas P-04 | brief §4.3 |
| TERM-08 | Soft Delete | Eliminación lógica: cambio de estado a Inactive/isActive: false preservando la integridad referencial, en lugar de borrado físico | scope | brief §4.3 |
| TERM-09 | Seed | Script de inicialización que crea el usuario administrador por defecto de forma idempotente al inicializar la base de datos | FR-04 | brief §4.2, §7 |
| TERM-10 | Bajada (excerpt) | Resumen corto del artículo mostrado en tarjetas y listados | FR-07 | brief §5.1, §6.2 |
| TERM-11 | Slug | Identificador único de artículo/taxonomía en URL, autogenerado y editable | FR-07, FR-10 | brief §5.1 |
| TERM-12 | Campanita | Componente de notificaciones internas en la barra de navegación con contador de no leídas | FR-15 | brief §6.1 |
| TERM-13 | StorageService | Interfaz de almacenamiento (patrón Adapter/Strategy) que abstrae el proveedor de archivos (local hoy, AWS S3 a futuro) | FR-21 | brief §2, §5.2 |
| TERM-14 | WYSIWYG | Editor de texto enriquecido ("what you see is what you get") usado en la redacción de artículos | FR-07 | brief §6.3 |
| TERM-15 | Seed idempotente | Propiedad del script de seed: re-ejecutarlo no duplica datos ni altera el estado ya inicializado | FR-04 | brief §7 |

---

## open_questions

### pending_inputs

| id | affected_ids | blocking | type | section | item_id | field | impact | question | fallback_behavior | source_ref |
|----|--------------|----------|------|---------|---------|-------|--------|----------|-------------------|------------|
| PI-01 | NFR-01, FR-20 | no | missing | non_functional_requirements | NFR-01 | target | MEDIUM | ¿Qué latencia máxima debe tener el buscador dinámico al escribir 3 o más caracteres? | Deferred to Discovery; interim baseline: sin umbral de latencia comprometido; el buscador se implementa como búsqueda en tiempo real percibida sin SLA de latencia | brief §6.1 |
| PI-02 | NFR-02 | no | missing | non_functional_requirements | NFR-02 | target | MEDIUM | ¿Qué volumen de usuarios concurrentes, artículos almacenados y datos debe soportar el sistema? | Deferred to Discovery; interim baseline: sin objetivo de capacidad; la arquitectura se dimensiona para un caso de estudio con carga moderada | brief (no stated) |
| PI-03 | NFR-03 | no | missing | non_functional_requirements | NFR-03 | target | MEDIUM | ¿Qué SLA de disponibilidad se compromete para el sitio público y el Backoffice? | Deferred to Discovery; interim baseline: sin SLA comprometido; se asume disponibilidad del despliegue local Docker sin objetivo de uptime | brief (no stated) |
| PI-04 | NFR-04 | no | missing | non_functional_requirements | NFR-04 | target | MEDIUM | ¿Qué estándar de accesibilidad debe cumplir la interfaz (p. ej. nivel WCAG)? | Deferred to Discovery; interim baseline: se aplica el principio Mobile-First y UI en español sin certificación de accesibilidad formal | brief §2, §3 |
| PI-05 | constraints.budget | no | missing | constraints | budget | value | MEDIUM | ¿Existe un techo de presupuesto o costo para el proyecto? | Deferred to Discovery; interim baseline: no budget ceiling assumed, scope treated as uncapped until stated | brief (no stated) |
| PI-06 | constraints | no | missing | constraints | timeline | value | MEDIUM | ¿Existen hitos o plazos de entrega que condicionen la secuenciación de fases? | Deferred to Discovery; interim baseline: sin plazo fijado; la secuenciación se expresa por fases y prioridad MoSCoW, sin fechas de calendario | brief (no stated) |
| PI-07 | constraints | no | missing | constraints | resource | value | MEDIUM | ¿Qué capacidad de equipo (personas y roles) está disponible para la construcción? | Deferred to Discovery; interim baseline: se asume un equipo de desarrollo sin restricción de staffing declarada | brief (no stated) |

### traceability_gaps

| id | affected_ids | blocking | direction | fr_id | jtbd_id | impact | note | fallback_behavior | source_ref |
|----|--------------|----------|-----------|-------|---------|--------|------|-------------------|------------|

### assumptions_to_validate

| id | affected_ids | blocking | assumption | impact_if_wrong | validation_method | fallback_behavior | source_ref |
|----|--------------|----------|------------|-----------------|-------------------|-------------------|------------|
| ASM-01 | P-01, P-02, P-03, P-04 | no | El nivel de competencia técnica de los usuarios no está especificado; se asume usuario general sin perfil técnico especializado | la complejidad de la interfaz del Backoffice podría no ajustarse al perfil real de los autores/editores | confirmar perfiles de usuario con el product owner | Deferred to Discovery; interim baseline: interfaz con complejidad estándar de backoffice editorial | brief §4.3 |
| ASM-02 | P-01 | no | Reader es el rol de mayor volumen y consumidor principal de las vistas públicas | la priorización de vistas públicas SSR sobre el Backoffice podría invertirse | confirmar volumen esperado de lectores vs. creadores con el product owner | Deferred to Discovery; interim baseline: vistas públicas y backoffice se construyen con la misma prioridad must_have | brief §4.2 |
| ASM-03 | FR-01 | no | Se usará bcrypt o argon2 para hashing de contraseñas (el brief ofrece ambas opciones) | la implementación de autenticación difiere en algoritmo y parámetros; el comportamiento observable no cambia | decisión técnica en la fase de arquitectura | Deferred to Foundation; interim baseline: cualquiera de los dos algoritmos cumple el requisito de hashing robusto del brief | brief §4.1 |
| ASM-04 | FR-11 | no | Los likes se modelan como colección intermedia usuario-artículo (el brief ofrece array o colección intermedia) | la estructura de datos difiere; la garantía observable de 1 like por usuario no cambia | decisión de modelado de datos en la fase de arquitectura | Deferred to Foundation; interim baseline: cualquiera de las dos estructuras garantiza 1 like por usuario | brief §5.1 |

### summary
- total_frs: 26
- total_nfrs: 6
- total_jtbds: 6
- total_kpis: 3
- pending_inputs: 7
- traceability_gaps: 0
- assumptions: 4
- risks: 5
- dependencies: 3
- status: draft
