# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-05: Interacciones de usuario
epic: EPIC-05
priority: must_have
complexity: L
personas: P-01 (Reader (Lector)), P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
rsk_refs: RSK-01 (Comentarios sin aprobación previa exponen contenido inapropiado al público)
asm_refs: ASM-04 (Modelo de likes como colección intermedia usuario-artículo)
source_frs: FR-11, FR-12, FR-13, FR-15
nfr_dod: NFR-04 (Mobile-First y UI en español en las vistas de interacción; estándar pendiente OQ-e9c34972)
literal_refs: LIT-24, LIT-25
fallback_refs: —

---

## US-05-01-BE: Likes con garantía de 1 por usuario
- tag: BE
- personas: P-01, P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: API de likes sobre artículos Published con garantía de 1 like por usuario y artículo, con posibilidad de quitarlo y contador asociado
  - out: interacción en artículos no publicados (no admiten likes), favoritos (US-05-02-BE), render del contador en el sitio público (EPIC-06)
- business_rules:
  - BR-01: given: un usuario autenticado | when: da like a un artículo Published | then: el like se registra y el contador se incrementa; un mismo usuario no puede dar más de 1 like al mismo artículo
  - BR-02: given: un usuario autenticado | when: quita su like de un artículo | then: el like se elimina y el contador se decrementa
- sourced_constraints:
  - Likes como array de referencias a User o colección intermedia para garantizar 1 like por usuario | source_ref: PRD:ASM-04
  - Solo artículos Published admiten likes | source_ref: PRD:FR-11
- acceptance_criteria:
  - US-05-01-AC-01 [happy_path]: given: un usuario autenticado (Reader, Author, Editor o Admin) | when: da like a un artículo Published | then: el like se registra y el contador se incrementa; un mismo usuario no puede dar más de 1 like al mismo artículo (FR-11-AC-01)
  - US-05-01-AC-02 [happy_path]: given: un usuario autenticado | when: quita su like de un artículo | then: el like se elimina y el contador se decrementa (FR-11-AC-02)
  - US-05-01-AC-03 [auth_unauthorized]: given: un visitante sin sesión válida | when: intenta dar o quitar un like | then: la operación es denegada por la capa de Guards
  - US-05-01-AC-04 [validation_error]: given: un intento de like sobre un artículo que no está Published o inexistente | when: se procesa la petición | then: la operación es rechazada con un error claro
  - US-05-01-AC-05 [system_failure]: given: la base de datos no responde | when: se intenta dar o quitar un like | then: la petición falla con error controlado sin dejar el contador inconsistente
- fallback_behavior:
  - ASM-04: cualquiera de las dos estructuras (array de referencias o colección intermedia) garantiza 1 like por usuario; decisión de modelado en la fase de arquitectura
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-11
  - nfr: —
  - jtbd: JTBD-02
  - rsk: —
  - asm: ASM-04
  - kpi: —
- assumptions: none
- status: complete

---

## US-05-02-BE: Favoritos con filtrado automático por estado
- tag: BE
- personas: P-01, P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: API de favoritos (guardar/quitar sobre artículos Published) y listado de favoritos del usuario con filtrado automático por estado del artículo
  - out: vista de favoritos (US-05-02-FE), ciclo de vida de artículos (US-03-01-BE)
- business_rules:
  - BR-01: given: un usuario autenticado | when: guarda o quita un artículo Published en su lista de favoritos | then: el artículo aparece o desaparece de su lista
  - BR-02: given: un artículo guardado como favorito | when: el autor o editor lo pasa a estado Archived o lo elimina | then: deja de mostrarse en la lista de favoritos del usuario mientras permanezca en ese estado
- sourced_constraints:
  - Campos de entidad User incluyen favorites | source_ref: PRD:LIT-22
  - Solo artículos Published se guardan como favoritos y el filtrado depende del estado | source_ref: PRD:FR-12
- acceptance_criteria:
  - US-05-02-AC-01 [happy_path]: given: un usuario autenticado | when: guarda o quita un artículo Published en su lista de favoritos | then: el artículo aparece o desaparece de su lista (FR-12-AC-01)
  - US-05-02-AC-02 [happy_path]: given: un artículo guardado como favorito | when: el autor o editor lo pasa a estado Archived o lo elimina | then: deja de mostrarse en la lista de favoritos del usuario mientras permanezca en ese estado (FR-12-AC-02)
  - US-05-02-AC-03 [auth_unauthorized]: given: un visitante sin sesión válida | when: intenta guardar, quitar o listar favoritos | then: la operación es denegada por la capa de Guards
  - US-05-02-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta guardar, quitar o listar favoritos | then: la petición falla con error controlado sin dejar la lista en estado inconsistente
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-12
  - nfr: —
  - jtbd: JTBD-02
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-05-02-FE: Lista de favoritos del usuario
- tag: FE
- personas: P-01, P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: vista de la lista de favoritos del usuario autenticado, que muestra los artículos Published guardados y refleja automáticamente el filtrado por estado
  - out: la lógica de filtrado del backend (US-05-02-BE), el botón de favorito en el detalle del artículo (US-06-04-FE)
- business_rules:
  - BR-01: given: un artículo guardado como favorito | when: pasa a Archived o es eliminado | then: deja de mostrarse en la lista de favoritos del usuario mientras permanezca en ese estado
- sourced_constraints:
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-05-02-AC-01 [happy_path]: given: un usuario autenticado | when: accede a su lista de favoritos | then: visualiza los artículos Published que guardó (FR-12-AC-01)
  - US-05-02-AC-02 [visual_states]: given: la lista de favoritos | when: un artículo guardado pasa a Archived o es eliminado, o la lista está vacía | then: el artículo deja de mostrarse y la interfaz muestra en español el estado vacío (FR-12-AC-02, FR-25-AC-01)
  - US-05-02-AC-03 [api_network_error]: given: el backend no responde al cargar la lista de favoritos | when: se procesa la petición | then: se muestra un error claro en español con opción de reintentar
  - US-05-02-AC-04 [auth_unauthorized]: given: un visitante sin sesión | when: intenta acceder a la lista de favoritos | then: es redirigido al inicio de sesión con un mensaje claro en español
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-12, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-02
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-05-03-BE: Comentarios inmediatos con hilos de respuestas
- tag: BE
- personas: P-01, P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: API de comentarios publicados de forma inmediata sin aprobación previa sobre artículos Published, con respuestas vinculadas mediante parentComment
  - out: moderación de comentarios (US-04-04-BE), notificaciones (US-05-04-BE), aprobación previa de comentarios (fuera de alcance, brief §5.2)
- business_rules:
  - BR-01: given: un usuario autenticado | when: publica un comentario en un artículo Published | then: el comentario se publica de forma inmediata sin aprobación previa
  - BR-02: given: un comentario existente | when: un usuario con permiso responde | then: se crea una respuesta vinculada mediante parentComment y se visualiza en el hilo
- sourced_constraints:
  - Comentarios publicados de forma inmediata sin aprobación previa; respuestas mediante parentComment | source_ref: PRD:FR-13
  - Campos de entidad Comment: article, author, content, parentComment, isActive | source_ref: PRD:LIT-24
- acceptance_criteria:
  - US-05-03-AC-01 [happy_path]: given: un usuario autenticado | when: publica un comentario en un artículo Published | then: el comentario se publica de forma inmediata sin aprobación previa (FR-13-AC-01)
  - US-05-03-AC-02 [happy_path]: given: un comentario existente | when: un usuario con permiso responde | then: se crea una respuesta vinculada mediante parentComment y se visualiza en el hilo (FR-13-AC-02)
  - US-05-03-AC-03 [auth_unauthorized]: given: un visitante sin sesión válida | when: intenta publicar un comentario | then: la operación es denegada por la capa de Guards
  - US-05-03-AC-04 [validation_error]: given: un comentario con contenido vacío o sobre un artículo que no está Published | when: se procesa la petición | then: la validación la rechaza con un error claro
  - US-05-03-AC-05 [system_failure]: given: la base de datos no responde | when: se intenta publicar un comentario | then: la petición falla con error controlado sin dejar comentarios parciales
- fallback_behavior:
  - RSK-01: los comentarios se publican sin aprobación previa; la mitigación es la moderación posterior (US-04-04-BE) y las notificaciones inmediatas (US-05-04-BE)
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-13
  - nfr: —
  - jtbd: JTBD-02
  - rsk: RSK-01
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-05-04-BE: Notificaciones internas con contador de no leídas
- tag: BE
- personas: P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: generación de notificaciones internas al crearse un comentario (para el autor del artículo y los editores/admins) con mensaje descriptivo en español, y endpoints para consultar el contador de no leídas y marcarlas como leídas (isRead)
  - out: la campanita en la barra de navegación (US-05-04-FE), notificaciones por email o canales externos (no declarados en el brief)
- business_rules:
  - BR-01: given: un Author, Editor o Admin | when: se crea un comentario en un artículo | then: se genera una notificación interna para el autor del artículo y los editores/admins, con mensaje descriptivo en español
  - BR-02: given: un usuario con notificaciones | when: consulta la campanita | then: obtiene el contador de notificaciones no leídas y puede marcarlas como leídas (isRead)
- sourced_constraints:
  - Campos de entidad Notification: recipient, type, referenceId, message, isRead | source_ref: PRD:LIT-25
  - Notificaciones internas inmediatas a autores y editores como mitigación de RSK-01 | source_ref: PRD:RSK-01
- acceptance_criteria:
  - US-05-04-AC-01 [happy_path]: given: un Author, Editor o Admin | when: se crea un comentario en un artículo | then: se genera una notificación interna para el autor del artículo y los editores/admins, con mensaje descriptivo en español (FR-15-AC-01)
  - US-05-04-AC-02 [happy_path]: given: un usuario con notificaciones | when: consulta sus notificaciones vía API | then: obtiene el contador de no leídas y puede marcarlas como leídas (isRead) (FR-15-AC-02)
  - US-05-04-AC-03 [auth_unauthorized]: given: una petición de notificaciones sin sesión válida | when: se procesa | then: es denegada por la capa de Guards; cada usuario solo accede a sus propias notificaciones
  - US-05-04-AC-04 [system_failure]: given: la base de datos no responde al crearse un comentario | when: se intenta generar la notificación | then: el comentario se publica y el fallo de notificación se gestiona sin bloquear la creación del comentario
- fallback_behavior:
  - RSK-01: la notificación inmediata a autores y editores permite reaccionar rápido ante comentarios inapropiados
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-15
  - nfr: —
  - jtbd: JTBD-02, JTBD-03
  - rsk: RSK-01
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-05-04-FE: Campanita de notificaciones en la barra de navegación
- tag: FE
- personas: P-01, P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: campanita de notificaciones en la barra de navegación con contador de no leídas y acción de marcarlas como leídas
  - out: la generación de notificaciones del backend (US-05-04-BE), el detalle de comentarios (US-06-04-FE)
- business_rules:
  - BR-01: given: un usuario con notificaciones | when: accede a la campanita en la barra de navegación | then: visualiza el contador de notificaciones no leídas y puede marcarlas como leídas (isRead)
- sourced_constraints:
  - Campanita: componente de notificaciones internas en la barra de navegación con contador de no leídas | source_ref: PRD:TERM-12
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-05-04-AC-01 [happy_path]: given: un usuario autenticado con notificaciones | when: accede a la campanita | then: visualiza el contador de notificaciones no leídas y puede marcarlas como leídas (FR-15-AC-02)
  - US-05-04-AC-02 [visual_states]: given: la campanita | when: hay notificaciones no leídas, se marcan como leídas o no hay notificaciones | then: la interfaz refleja en español el contador actualizado, la confirmación y el estado sin notificaciones (FR-25-AC-01)
  - US-05-04-AC-03 [api_network_error]: given: el backend no responde al consultar o actualizar notificaciones | when: se procesa la operación | then: se muestra un error claro en español y el contador mantiene su valor anterior
  - US-05-04-AC-04 [auth_unauthorized]: given: un visitante sin sesión | when: se renderiza la barra de navegación | then: la campanita no se muestra o redirige al inicio de sesión
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-15, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-02, JTBD-03
  - rsk: RSK-01
  - asm: —
  - kpi: —
- assumptions: none
- status: complete
