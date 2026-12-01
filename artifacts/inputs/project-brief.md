# Project Brief: Sistema de Gestión de Blog (Headless CMS + SSR)

## 1. Visión General y Propósito
Desarrollar una plataforma de publicación y gestión de contenidos (Blog) con arquitectura desacoplada inspirada en el modelo de permisos y gestión de WordPress en modo *Headless*, combinada con renderizado del lado del servidor (SSR) para el sitio público y un panel de administración (*Backoffice*) basado en roles.

El proyecto funcionará como caso de estudio práctico para orquestar el ciclo de desarrollo mediante el framework **Stepwise** de Globant, ejecutando accionadores con **Coda** y múltiples modelos LLM.

---

## 2. Arquitectura y Stack Tecnológico
* **Lenguaje:** TypeScript de extremo a extremo (Full-Stack).
* **Backend:** NestJS (API RESTful + arquitectura modular).
* **Frontend:** Next.js (App Router con SSR para vistas públicas y SEO, más interfaz interactiva para el Backoffice).
* **Estilos y Diseño:** Tailwind CSS bajo el principio **Mobile-First**.
* **Base de Datos y ODM:** MongoDB con Mongoose.
* **Almacenamiento de Archivos:** Sistema de archivos local persistente (`/images/YYYY/MM/DD`) montado mediante volúmenes de Docker, diseñado bajo el patrón *Adapter/Strategy* para permitir una futura migración directa a **AWS S3**.
* **Estructura de Repositorios:** Repositorios independientes (`backend/` y `frontend/`).
* **Entorno e Infraestructura:** Docker y Docker Compose para orquestar la base de datos MongoDB, el servicio Backend, el servicio Frontend y los volúmenes persistentes.

---

## 3. Convenciones de Código e Internacionalización
* **Idioma del Código:** Todo el código fuente (clases, métodos, funciones, variables, atributos de esquemas, endpoints, commits y documentación técnica) debe escribirse en **inglés**, respetando estándares y buenas prácticas de la industria.
* **Idioma de la Interfaz (UI/UX):** Toda la interfaz de usuario —tanto el sitio público como el Backoffice— y los mensajes de validación/error visibles para el usuario estarán completamente en **español**.

---

## 4. Usuarios, Autenticación y Seguridad

### 4.1. Autenticación y Sesiones
* **Método de Acceso:** Inicio de sesión mediante `email` y `password`.
* **Gestión de Sesión:** Tokens JWT transmitidos mediante **Cookies HTTP-only** (`access_token` / `refresh_token`), configuradas para soportar tanto el SSR de Next.js como peticiones desde el cliente en entorno local (`localhost`) y producción.
* **Política de Contraseñas:**
  * Almacenamiento seguro mediante hashing robusto (`bcrypt` o `argon2`).
  * Validación obligatoria (en Frontend y Backend) al crear o modificar contraseña:
    * Mínimo 8 caracteres.
    * Al menos 1 letra mayúscula.
    * Al menos 1 letra minúscula.
    * Al menos 1 número.
    * Al menos 1 símbolo permitido del conjunto: `! @ # - _ á é í ó ú ñ Ñ ? ¿`.
  * La interfaz debe mostrar explícitamente estos requisitos al usuario durante el registro o cambio de clave.
* **Estado de Cuenta:** Si un usuario en estado `Inactive` intenta iniciar sesión con credenciales válidas, el sistema denegará el acceso y mostrará un mensaje claro indicando que su cuenta se encuentra inactiva.
* **Alcance Inicial:** No se incluye flujo de recuperación de contraseña en esta versión.

### 4.2. Registro y Datos Iniciales (*Seeding*)
* **Registro Público:** Cualquier visitante puede registrarse libremente; toda cuenta nueva se crea por defecto con el rol `Reader` (Lector) y estado `Active`.
* **Usuario Administrador Inicial (Seed):** Al inicializar la base de datos por primera vez, se ejecutará un script de *seed* que creará el usuario administrador por defecto:
  * **Email:** `admin@correo.com`
  * **Contraseña:** `Pass1234!`
  * **Rol:** `Admin`

### 4.3. Matriz de Roles y Permisos
El sistema implementa 4 roles jerárquicos. Todas las operaciones de eliminación en base de datos (usuarios, artículos, comentarios, taxonomías) aplican **Soft Delete** (cambio de estado a `Inactive`), preservando la integridad referencial.

| Funcionalidad / Permiso | Visitante (No logueado) | Reader (Lector) | Author (Autor) | Editor | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Leer artículos `Published` y perfiles públicos | Sí | Sí | Sí | Sí | Sí |
| Buscar y filtrar artículos `Published` | Sí | Sí | Sí | Sí | Sí |
| Dar/Quitar "Like" a artículos `Published` (1 por usuario) | No | Sí | Sí | Sí | Sí |
| Guardar/Quitar artículos en lista de "Favoritos" | No | Sí | Sí | Sí | Sí |
| Escribir comentarios en artículos `Published` | No | Sí | Sí | Sí | Sí |
| Moderar comentarios (responder o eliminar en cualquier artículo) | No | No | Sí | Sí | Sí |
| Gestionar su propio perfil (foto, nombre, apellido, bio, clave) | No | Sí | Sí | Sí | Sí |
| Tener perfil público visible con sus artículos publicados | No | No | Sí | Sí | Sí |
| Crear artículos y gestionar los propios (CRUD + estados) | No | No | Sí | Sí | Sí |
| Gestionar **todos** los artículos (propios y ajenos, CRUD + estados) | No | No | No | Sí | Sí |
| Seleccionar los 3 artículos destacados en portada | No | No | No | Sí | Sí |
| Gestionar Categorías y Tags (CRUD) | No | No | No | Sí | Sí |
| Recibir notificaciones internas (campanita) | No | No | Sí | Sí | Sí |
| Gestionar usuarios (listar, cambiar rol, desactivar/reactivar) | No | No | No | No | Sí |

---

## 5. Modelo de Datos y Reglas de Negocio

### 5.1. Entidades Principales
1. **User (Usuario):**
   * `email` (único), `passwordHash`, `firstName`, `lastName`, `bio`, `avatarUrl`.
   * `role`: `Admin` | `Editor` | `Author` | `Reader`.
   * `status`: `Active` | `Inactive`.
   * `favorites`: Array de referencias a `Article` (`ObjectId`).
2. **Article (Artículo):**
   * `title`, `slug` (único, autogenerado y editable), `excerpt` (bajada/resumen), `content` (HTML/JSON sanitizado desde editor enriquecido), `coverImageUrl`.
   * `author`: Referencia a `User`.
   * `category`: Referencia a `Category`.
   * `tags`: Array de referencias a `Tag`.
   * `status`: `Draft` | `Published` | `Archived`.
   * `isActive`: Boolean (`true` por defecto, `false` en soft delete).
   * `featuredPosition`: `1` | `2` | `3` | `null` (para los 3 artículos destacados en portada).
   * `likes`: Array de referencias a `User` (o colección intermedia para garantizar 1 like por usuario).
   * `publishedAt`, `createdAt`, `updatedAt`.
3. **Category y Tag (Taxonomías):**
   * `name`, `slug` (único), `description`, `isActive` (soft delete).
4. **Comment (Comentario):**
   * `article`: Referencia a `Article`.
   * `author`: Referencia a `User`.
   * `content`: Texto del comentario.
   * `parentComment`: Referencia opcional a `Comment` (para soportar respuestas de moderación/hilos).
   * `isActive`: Boolean (soft delete al ser borrado por un moderador).
5. **Notification (Notificación Interna):**
   * `recipient`: Referencia a `User` (roles `Author`, `Editor`, `Admin`).
   * `type`: Evento disparador (ej. nuevo comentario en artículo, revisión pendiente).
   * `referenceId`: ID del artículo o comentario asociado.
   * `message`: Texto descriptivo en español.
   * `isRead`: Boolean.

### 5.2. Reglas de Negocio Clave
* **Ciclo de Vida de Artículos:** Los estados `Draft`, `Published` y `Archived` pueden transicionar libremente en cualquier dirección según los permisos del rol.
* **Visibilidad de Estados:** Solo los artículos en estado `Published` (y con `isActive: true`) son visibles públicamente. Si se intenta acceder por URL directa a un artículo en `Draft`, `Archived` o eliminado (`isActive: false`), el frontend debe devolver una página **404 Not Found**.
* **Favoritos:** Un usuario puede marcar artículos publicados como favoritos. Si el autor o editor pasa ese artículo a estado `Archived` (o lo elimina), dejará de mostrarse en la lista de favoritos del usuario mientras permanezca en ese estado.
* **Comentarios:** Se publican de forma inmediata sin aprobación previa. Al crearse un comentario, se genera una notificación interna para el autor del artículo y los editores/admins.
* **Gestión de Imágenes (Portada y Contenido Enriquecido):**
  * Tamaño máximo permitido: **2 MB**.
  * Validación en doble capa: El frontend informa el límite en texto, valida el peso antes de subir y muestra un error si lo excede; el backend valida el peso del archivo entrante y rechaza la petición (`400 Bad Request` / `413 Payload Too Large`) si supera los 2 MB.
  * Almacenamiento en ruta física `/images/YYYY/MM/DD/<uuid>.<ext>` abstraído tras una interfaz `StorageService` preparada para implementar un proveedor AWS S3 sin modificar la lógica de negocio.

---

## 6. Requerimientos Funcionales de Interfaz (Frontend)

### 6.1. Componentes Globales
* **Barra de Navegación (Navbar):**
  * Logo y título del sitio en formato compacto.
  * Enlace a la vista **"Todos los artículos"**.
  * **Buscador dinámico:** Se activa y muestra sugerencias/resultados en tiempo real a partir de escribir **3 caracteres**.
  * Botón de **Iniciar Sesión** (o menú de usuario logueado con acceso al perfil, backoffice según rol y **campanita de notificaciones** con contador de no leídas).
* **Pie de Página (Footer):**
  * Información de copyright, enlaces legales (Términos y condiciones, Política de privacidad) y mapa/estructura básica del sitio.

### 6.2. Vistas Públicas (SSR)
1. **Portada (Home):**
   * **Sección Destacada ("Above the fold"):** Diseño con 3 artículos destacados definidos por el `Editor`. En desktop, distribución horizontal de imágenes: **70% de ancho para el 1.º artículo**, **15% para el 2.º** y **15% para el 3.º** (adaptable a columna apilada en móvil). Cada tarjeta muestra imagen grande, título truncado a 1 línea y bajada truncada a 2 líneas.
   * **Feed Reciente:** Debajo de los destacados, listado de los últimos **5 artículos publicados**.
2. **Todos los Artículos:**
   * Listado paginado de todos los artículos en estado `Published`, ordenados cronológicamente del más reciente al más antiguo.
   * Controles de filtrado por **Categoría** y **Tags**.
3. **Detalle de Artículo:**
   * Renderizado del contenido enriquecido, imagen de portada, metadatos (autor enlazado a su perfil público, fecha, categoría, tags).
   * Botón interactivo de **Like** (con contador) y botón de **Guardar en Favoritos** (para usuarios autenticados).
   * Sección de comentarios con formulario de publicación y visualización de respuestas.
4. **Perfil Público de Creador (`Author`, `Editor`, `Admin`):**
   * Muestra foto de perfil, nombre y apellido, descripción/biografía y el listado de sus artículos en estado `Published`.
5. **Autenticación:**
   * Páginas de **Inicio de Sesión** y **Registro de Usuario** (con guía visual de requisitos de contraseña).

### 6.3. Vistas Privadas / Backoffice (Según Rol)
1. **Mi Perfil (Todos los roles):**
   * Edición de nombre, apellido y descripción.
   * Subida/cambio/eliminación de foto de perfil (límite 2 MB).
   * Cambio de contraseña (validando reglas de seguridad).
   * Listado de **Artículos Favoritos** (filtrando automáticamente los que no estén en estado `Published`).
2. **Redacción y Edición de Artículos (`Author`, `Editor`, `Admin`):**
   * Formulario con editor de texto enriquecido (WYSIWYG) con soporte para carga de imágenes (máx. 2 MB), selección de imagen de portada, categoría, tags, slug y selector de estado (`Draft`, `Published`, `Archived`).
3. **Gestión de Artículos (`Author`, `Editor`, `Admin`):**
   * Tabla/listado filtrable por estado y búsqueda. `Author` visualiza y gestiona únicamente sus propios artículos; `Editor` y `Admin` visualizan y gestionan la totalidad de los artículos del sistema.
   * Acciones rápidas para cambiar estado en cualquier dirección, editar o desactivar (soft delete).
   * Para `Editor` y `Admin`: selector para asignar los 3 artículos destacados de portada.
4. **Gestión de Taxonomías (`Editor`, `Admin`):**
   * CRUD completo (con soft delete) de **Categorías** y **Tags**.
5. **Administración de Usuarios (`Admin`):**
   * Listado de todos los usuarios registrados con buscador y filtro por rol/estado.
   * Cambio de rol (`Reader`, `Author`, `Editor`, `Admin`).
   * Acciones para desactivar (`Inactive`) y reactivar (`Active`) cuentas.

---

## 7. Criterios No Funcionales y Entregables Esperados
* **Dockerización Completa:** Un único comando `docker-compose up --build` debe levantar MongoDB, ejecutar el *seed* inicial de forma idempotente, iniciar la API en NestJS y servir la aplicación en Next.js.
* **Seguridad:** Sanitización de HTML proveniente del editor enriquecido para prevenir XSS, validación estricta de DTOs en NestJS (`class-validator`), protección de rutas mediante Guards de roles y validación MIME/tamaño en subida de archivos.
* **Preparación para Stepwise:** El proyecto debe estructurarse en módulos desacoplados (Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage) para facilitar la generación incremental, pruebas unitarias/e2e y validación paso a paso mediante Coda.