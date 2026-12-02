# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-03: Ciclo de vida y redacción de artículos
epic: EPIC-03
priority: must_have
complexity: L
personas: P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
rsk_refs: RSK-02 (Contenido malicioso (XSS) a través del editor enriquecido)
asm_refs: ASM-01 (Nivel de competencia técnica de los usuarios)
source_frs: FR-06, FR-07, FR-08
nfr_dod: NFR-05 (100% del contenido del editor sanitizado contra XSS antes de persistir; validación estricta de DTOs), NFR-04 (Mobile-First y UI en español en el Backoffice de redacción; estándar pendiente OQ-e9c34972)
literal_refs: LIT-03, LIT-16, LIT-17, LIT-23
fallback_refs: PI-E04

---

## US-03-01-BE: CRUD de artículos con ciclo de vida Draft/Published/Archived
- tag: BE
- personas: P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: API CRUD de artículos con estados Draft, Published y Archived con transiciones libres en cualquier dirección según permisos, slug autogenerado y editable, soft delete (isActive) y alcance por rol (Author solo lo propio; Editor/Admin la totalidad)
  - out: editor WYSIWYG (US-03-03-FE), sanitización XSS (US-03-02-BE), selección de destacados (EPIC-04), subida de imágenes (EPIC-07)
- business_rules:
  - BR-01: given: un Author, Editor o Admin | when: crea o edita un artículo | then: puede asignar y cambiar su estado entre Draft, Published y Archived en cualquier dirección según permisos
  - BR-02: given: un Author | when: accede a la gestión de artículos vía API | then: visualiza y gestiona únicamente sus propios artículos; un Editor o Admin gestiona la totalidad
- sourced_constraints:
  - Estados de artículo: Draft, Published, Archived | source_ref: PRD:LIT-03
  - Campos de entidad Article: title, slug (único), excerpt, content, coverImageUrl, author, category, tags, status, isActive, featuredPosition, likes, publishedAt, createdAt, updatedAt | source_ref: PRD:LIT-23
  - Roles jerárquicos Admin, Editor, Author, Reader | source_ref: PRD:LIT-01
- acceptance_criteria:
  - US-03-01-AC-01 [happy_path]: given: un Author, Editor o Admin | when: crea o edita un artículo | then: puede asignar y cambiar su estado entre Draft, Published y Archived en cualquier dirección según permisos (FR-06-AC-01)
  - US-03-01-AC-02 [auth_unauthorized]: given: un Author | when: intenta gestionar (editar, cambiar estado o eliminar) un artículo ajeno | then: la operación es denegada; un Editor o Admin sí puede gestionar la totalidad (FR-08-AC-01, FR-08-AC-02)
  - US-03-01-AC-03 [validation_error]: given: un payload de creación/edición con slug duplicado, campos ausentes o tipos incorrectos | when: se procesa | then: la validación estricta de DTOs lo rechaza con un error claro
  - US-03-01-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta crear o actualizar un artículo | then: la petición falla con error controlado sin dejar el artículo en estado inconsistente
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-06, FR-08
  - nfr: NFR-05
  - jtbd: JTBD-03
  - rsk: —
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete

---

## US-03-02-BE: Sanitización XSS del contenido del editor antes de persistir
- tag: BE
- personas: P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: sanitización obligatoria del HTML/JSON proveniente del editor enriquecido en el pipeline de guardado de artículos, antes de persistir
  - out: la interfaz del editor (US-03-03-FE), validación MIME/tamaño de imágenes (US-07-01-BE), Guards de roles (US-08-03-BE)
- business_rules:
  - BR-01: given: contenido proveniente del editor enriquecido | when: se guarda el artículo | then: el HTML/JSON es sanitizado para prevenir XSS antes de persistir
- sourced_constraints:
  - Sanitización de HTML del editor enriquecido para prevenir XSS antes de persistir | source_ref: PRD:FR-07, PRD:FR-23
  - 100% del contenido de editor enriquecido sanitizado contra XSS antes de persistir | source_ref: PRD:NFR-05
- acceptance_criteria:
  - US-03-02-AC-01 [happy_path]: given: contenido legítimo del editor enriquecido | when: se guarda el artículo | then: el contenido se persiste preservando el formato enriquecido esperado (FR-07-AC-02 lado permitido)
  - US-03-02-AC-02 [validation_error]: given: contenido HTML malicioso en el editor enriquecido (scripts, atributos de evento u otros vectores XSS) | when: se guarda un artículo | then: el HTML es sanitizado para prevenir XSS antes de persistir (FR-07-AC-02, FR-23-AC-01, KPI-01)
  - US-03-02-AC-03 [system_failure]: given: el servicio de sanitización no está disponible | when: se intenta guardar un artículo | then: el guardado falla de forma controlada sin persistir contenido sin sanitizar
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-07, FR-23
  - nfr: NFR-05
  - jtbd: JTBD-03
  - rsk: RSK-02
  - asm: —
  - kpi: KPI-01
- assumptions: none
- status: complete

---

## US-03-03-FE: Formulario de redacción con editor WYSIWYG
- tag: FE
- personas: P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: formulario de redacción/edición con editor WYSIWYG que permite definir título, bajada, contenido enriquecido, imagen de portada, categoría, tags, slug (autogenerado y editable) y estado
  - out: lógica de guardado y sanitización del backend (US-03-01-BE, US-03-02-BE), subida de imágenes (US-07-01-BE), consola de gestión (US-03-04-FE)
- business_rules:
  - BR-01: given: un Author, Editor o Admin | when: redacta un artículo en el formulario con editor WYSIWYG | then: puede definir título, bajada, contenido enriquecido, imagen de portada, categoría, tags, slug y estado
- sourced_constraints:
  - Editor WYSIWYG con soporte para carga de imágenes, imagen de portada, categoría, tags, slug autogenerado y editable, y selector de estado | source_ref: PRD:FR-07
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-03-03-AC-01 [happy_path]: given: un Author, Editor o Admin | when: redacta un artículo en el formulario con editor WYSIWYG | then: puede definir título, bajada, contenido enriquecido, imagen de portada, categoría, tags, slug y estado (FR-07-AC-01)
  - US-03-03-AC-02 [visual_states]: given: el formulario de redacción | when: se guarda con campos obligatorios vacíos, se supera el límite de imagen o el guardado tiene éxito | then: la interfaz muestra en español los errores de validación, el límite de imagen y la confirmación de éxito (FR-25-AC-01)
  - US-03-03-AC-03 [api_network_error]: given: el backend no responde al guardar el artículo | when: se procesa el guardado | then: se muestra un error claro en español sin perder el contenido redactado
  - US-03-03-AC-04 [validation_error]: given: una imagen de portada de más de 2 MB | when: se intenta subir desde el editor | then: el frontend informa el límite y valida el peso antes de subir (FR-21-AC-01 lado cliente, NFR-06)
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-07, FR-25
  - nfr: NFR-04, NFR-06
  - jtbd: JTBD-03
  - rsk: RSK-02
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete

---

## US-03-04-FE: Consola de gestión de artículos con alcance por rol
- tag: FE
- personas: P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: consola de gestión de artículos con listado filtrado por alcance de rol (Author ve solo lo propio; Editor/Admin ven todo) y acciones rápidas de cambio de estado, edición y soft delete
  - out: el formulario de redacción (US-03-03-FE), la lógica de permisos del backend (US-03-01-BE), selección de destacados (EPIC-04)
- business_rules:
  - BR-01: given: un artículo en el listado de gestión | when: se aplican acciones rápidas | then: se puede cambiar el estado en cualquier dirección, editar o desactivar (soft delete)
- sourced_constraints:
  - Alcance por rol: Author gestiona solo lo propio; Editor/Admin la totalidad | source_ref: PRD:FR-08
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-03-04-AC-01 [happy_path]: given: un Author | when: accede a la gestión de artículos | then: visualiza y gestiona únicamente sus propios artículos; un Editor o Admin visualiza y gestiona la totalidad, con acciones rápidas de estado, edición y soft delete (FR-08-AC-01, FR-08-AC-02, FR-08-AC-03)
  - US-03-04-AC-02 [visual_states]: given: el listado de gestión | when: se cambia el estado, se desactiva un artículo o no hay artículos que mostrar | then: la interfaz refleja en español el nuevo estado, la confirmación de la acción y el estado vacío (FR-25-AC-01)
  - US-03-04-AC-03 [api_network_error]: given: el backend no responde al listar o aplicar una acción | when: se procesa la operación | then: se muestra un error claro en español y el listado mantiene su estado anterior
  - US-03-04-AC-04 [auth_unauthorized]: given: un Author | when: intenta una acción sobre un artículo ajeno desde la interfaz | then: la acción no está disponible y el backend deniega la operación (FR-08-AC-01)
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-06, FR-08, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-03
  - rsk: —
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete
