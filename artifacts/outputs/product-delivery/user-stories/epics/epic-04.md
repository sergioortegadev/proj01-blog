# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-04: Curación editorial y taxonomías
epic: EPIC-04
priority: must_have
complexity: M
personas: P-03 (Editor), P-04 (Admin)
rsk_refs: RSK-01 (Comentarios sin aprobación previa exponen contenido inapropiado al público)
asm_refs: —
source_frs: FR-09, FR-10, FR-14
nfr_dod: NFR-04 (Mobile-First y UI en español en las vistas de curación; estándar pendiente OQ-e9c34972)
literal_refs: LIT-11, LIT-21, LIT-24, LIT-26
fallback_refs: —

---

## US-04-01-BE: API de taxonomías (Categorías y Tags) con soft delete
- tag: BE
- personas: P-03, P-04
- platforms: node-typescript
- scope:
  - in: API CRUD de Categorías y Tags con name, slug único y description, y eliminación lógica (soft delete, isActive)
  - out: vistas de gestión (US-04-02-FE), asignación de taxonomías a artículos (US-03-01-BE), render de filtros públicos (EPIC-06)
- business_rules:
  - BR-01: given: un Editor o Admin | when: gestiona Categorías y Tags | then: puede crear, leer, actualizar y eliminar (soft delete) cada taxonomía con name, slug único y description
- sourced_constraints:
  - Campos de entidad Category/Tag: name, slug (único), description, isActive | source_ref: PRD:LIT-26
  - Soft delete como eliminación lógica preservando la integridad referencial | source_ref: PRD:TERM-08
- acceptance_criteria:
  - US-04-01-AC-01 [happy_path]: given: un Editor o Admin | when: gestiona Categorías y Tags | then: puede crear, leer, actualizar y eliminar (soft delete) cada taxonomía con name, slug único y description (FR-10-AC-01)
  - US-04-01-AC-02 [validation_error]: given: una creación o edición con slug duplicado, campos ausentes o tipos incorrectos | when: se procesa la petición | then: la validación estricta de DTOs la rechaza con un error claro
  - US-04-01-AC-03 [auth_unauthorized]: given: un usuario sin rol Editor o Admin | when: intenta crear, actualizar o eliminar una taxonomía | then: la operación es denegada por el Guard de roles
  - US-04-01-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta crear o actualizar una taxonomía | then: la petición falla con error controlado sin dejar la taxonomía en estado inconsistente
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-10
  - nfr: —
  - jtbd: JTBD-04
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-04-02-FE: Vistas de gestión de Categorías y Tags
- tag: FE
- personas: P-03, P-04
- platforms: react-nextjs
- scope:
  - in: vistas de gestión CRUD de Categorías y Tags con name, slug y description, y eliminación lógica desde la interfaz
  - out: la lógica de validación del backend (US-04-01-BE), asignación de taxonomías en el editor de artículos (US-03-03-FE)
- business_rules:
  - BR-01: given: un Editor o Admin | when: elimina una Categoría o Tag | then: la eliminación es lógica (soft delete) y la interfaz lo refleja
- sourced_constraints:
  - Campos de entidad Category/Tag: name, slug (único), description, isActive | source_ref: PRD:LIT-26
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-04-02-AC-01 [happy_path]: given: un Editor o Admin | when: crea, edita o elimina (soft delete) una Categoría o Tag desde la interfaz | then: la operación se completa y el listado la refleja (FR-10-AC-01)
  - US-04-02-AC-02 [visual_states]: given: las vistas de gestión de taxonomías | when: se intenta guardar un slug duplicado o campo vacío, se elimina una taxonomía o no hay elementos | then: la interfaz muestra en español los errores de validación, la confirmación y el estado vacío (FR-25-AC-01)
  - US-04-02-AC-03 [api_network_error]: given: el backend no responde al listar o guardar una taxonomía | when: se procesa la operación | then: se muestra un error claro en español sin perder los datos del formulario
  - US-04-02-AC-04 [auth_unauthorized]: given: un usuario sin rol Editor o Admin | when: intenta acceder a las vistas de gestión de taxonomías | then: el acceso es denegado con un mensaje claro en español
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-10, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-04
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-04-03-BE: Asignación de los 3 artículos destacados (featuredPosition)
- tag: BE
- personas: P-03, P-04
- platforms: node-typescript
- scope:
  - in: API de selección de destacados que asigna exactamente 3 artículos publicados a las posiciones 1, 2 y 3 (featuredPosition) sobre artículos en estado Published
  - out: render de la portada pública (EPIC-06), gestión del ciclo de vida de artículos (US-03-01-BE)
- business_rules:
  - BR-01: given: un Editor o Admin | when: usa el selector de destacados | then: asigna exactamente 3 artículos publicados a las posiciones destacadas 1, 2 y 3 (featuredPosition)
  - BR-02: given: un artículo no publicado | when: se intenta asignar a una posición destacada | then: la asignación es rechazada
- sourced_constraints:
  - Posiciones destacadas de portada: 1, 2, 3 (featuredPosition) | source_ref: PRD:LIT-11
  - Estados de artículo para featuredPosition: 1 | 2 | 3 | null | source_ref: PRD:LIT-21
  - Solo artículos Published pueden ser destacados | source_ref: PRD:FR-09
- acceptance_criteria:
  - US-04-03-AC-01 [happy_path]: given: un Editor o Admin | when: usa el selector de destacados en la gestión de artículos | then: asigna exactamente 3 artículos publicados a las posiciones destacadas 1, 2 y 3 (featuredPosition) (FR-09-AC-01)
  - US-04-03-AC-02 [validation_error]: given: un intento de asignar a una posición destacada un artículo que no está Published, o de asignar una posición fuera de 1/2/3 o duplicada | when: se procesa la petición | then: la operación es rechazada con un error claro
  - US-04-03-AC-03 [auth_unauthorized]: given: un usuario sin rol Editor o Admin | when: intenta asignar destacados | then: la operación es denegada por el Guard de roles
  - US-04-03-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta asignar destacados | then: la petición falla con error controlado sin dejar posiciones destacadas inconsistentes
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-09
  - nfr: —
  - jtbd: JTBD-04
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-04-04-BE: Moderación de comentarios (responder y eliminar)
- tag: BE
- personas: P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: endpoints de moderación que permiten a Author, Editor y Admin responder o eliminar (soft delete) comentarios en cualquier artículo
  - out: creación de comentarios por usuarios (US-05-03-BE), notificaciones (US-05-04-BE), vistas de moderación (no se define vista dedicada; opera desde la gestión de artículos)
- business_rules:
  - BR-01: given: un Author, Editor o Admin | when: modera comentarios (responder o eliminar) en cualquier artículo | then: puede responder o eliminar (soft delete) comentarios en cualquier artículo
- sourced_constraints:
  - Campos de entidad Comment: article, author, content, parentComment, isActive | source_ref: PRD:LIT-24
  - Moderación posterior (responder o eliminar con soft delete) como mitigación de RSK-01 | source_ref: PRD:RSK-01
- acceptance_criteria:
  - US-04-04-AC-01 [happy_path]: given: un Author, Editor o Admin | when: modera comentarios (responder o eliminar) en cualquier artículo | then: puede responder o eliminar (soft delete) comentarios en cualquier artículo (FR-14-AC-01)
  - US-04-04-AC-02 [auth_unauthorized]: given: un usuario Reader o sin sesión válida | when: intenta responder o eliminar un comentario de un artículo ajeno | then: la operación es denegada por el Guard de roles
  - US-04-04-AC-03 [validation_error]: given: una respuesta con contenido vacío o sobre un comentario inexistente/inactivo | when: se procesa la petición | then: la validación la rechaza con un error claro
  - US-04-04-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta responder o eliminar un comentario | then: la petición falla con error controlado sin dejar el comentario en estado inconsistente
- fallback_behavior:
  - RSK-01: la moderación posterior (responder o eliminar con soft delete) mitiga la exposición de contenido inapropiado sin aprobación previa
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-14
  - nfr: —
  - jtbd: JTBD-04
  - rsk: RSK-01
  - asm: —
  - kpi: —
- assumptions: none
- status: complete
