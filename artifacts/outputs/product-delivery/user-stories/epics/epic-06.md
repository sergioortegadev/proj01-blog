# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-06: Sitio público SSR
epic: EPIC-06
priority: must_have
complexity: L
personas: P-01 (Reader (Lector)), P-02 (Author (Autor))
rsk_refs: —
asm_refs: ASM-02 (Reader es el rol de mayor volumen y el consumidor principal de las vistas públicas)
source_frs: FR-17, FR-18, FR-19, FR-20
nfr_dod: NFR-01 (búsqueda en tiempo real percibida desde 3 caracteres; umbral de latencia pendiente OQ-7e602052), NFR-04 (Mobile-First y UI en español en todas las vistas públicas; estándar pendiente OQ-e9c34972)
literal_refs: LIT-12, LIT-13, LIT-14, LIT-15, LIT-16, LIT-17
fallback_refs: PI-E01, PI-E04

---

## US-06-01-FE: Portada con destacados 70/15/15 y feed reciente
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: portada pública SSR con la sección destacada (3 artículos, distribución horizontal 70%/15%/15% en desktop y columna apilada en móvil, con imagen grande, título truncado a 1 línea y bajada a 2 líneas) y el feed de los últimos 5 artículos publicados
  - out: la selección de destacados del backend (US-04-03-BE), listado paginado (US-06-02-FE), pie de página legal (EPIC-09)
- business_rules:
  - BR-01: given: la portada pública | when: se renderiza la sección destacada | then: muestra los 3 artículos destacados con distribución horizontal 70%/15%/15% en desktop (1.º, 2.º y 3.º) y columna apilada en móvil, con imagen grande, título truncado a 1 línea y bajada truncada a 2 líneas
- sourced_constraints:
  - Distribución de destacados en desktop: 70% / 15% / 15% | source_ref: PRD:LIT-12
  - Truncado de tarjetas destacadas: título 1 línea, bajada 2 líneas | source_ref: PRD:LIT-13
  - Tamaño del feed reciente de portada: 5 artículos | source_ref: PRD:LIT-14
  - Solo artículos Published (con isActive: true) visibles públicamente | source_ref: PRD:LIT-16
- acceptance_criteria:
  - US-06-01-AC-01 [happy_path]: given: la portada pública | when: se renderiza | then: muestra la sección destacada (3 artículos según FR-09) y debajo el feed con los últimos 5 artículos publicados (FR-18-AC-01)
  - US-06-01-AC-02 [visual_states]: given: la portada | when: se visualiza en móvil o no hay destacados curados | then: los destacados se adaptan a columna apilada (Mobile-First) y la sección muestra un estado vacío claro en español (FR-18-AC-02, FR-25-AC-01)
  - US-06-01-AC-03 [api_network_error]: given: el backend no responde al renderizar la portada | when: se procesa la petición SSR | then: la página muestra un error controlado en español sin romper el render del resto de secciones disponibles
  - US-06-01-AC-04 [visual_states]: given: las tarjetas destacadas | when: se renderizan en desktop | then: respetan la distribución 70%/15%/15% con título truncado a 1 línea y bajada a 2 líneas (FR-09-AC-02, LIT-12, LIT-13)
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-18, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01
  - rsk: —
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete

---

## US-06-02-FE: Listado paginado de artículos con filtros por Categoría y Tags
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: vista "Todos los artículos" con listado paginado de artículos Published ordenados del más reciente al más antiguo, y filtros por Categoría y Tags
  - out: el buscador dinámico (US-06-03-FE), la lógica de consulta del backend (US-03-01-BE), el detalle del artículo (US-06-04-FE)
- business_rules:
  - BR-01: given: el listado de artículos | when: se aplican controles de filtrado | then: se puede filtrar por Categoría y Tags
- sourced_constraints:
  - Solo artículos Published (con isActive: true) visibles públicamente | source_ref: PRD:LIT-16
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-06-02-AC-01 [happy_path]: given: un visitante | when: accede a "Todos los artículos" | then: visualiza un listado paginado de artículos Published ordenados del más reciente al más antiguo (FR-19-AC-01)
  - US-06-02-AC-02 [happy_path]: given: el listado de artículos | when: se aplican controles de filtrado | then: se puede filtrar por Categoría y Tags (FR-19-AC-02)
  - US-06-02-AC-03 [visual_states]: given: el listado | when: se aplica un filtro sin resultados, se cambia de página o no hay artículos publicados | then: la interfaz muestra en español el estado vacío, la paginación y los filtros activos (FR-25-AC-01)
  - US-06-02-AC-04 [api_network_error]: given: el backend no responde al paginar o filtrar | when: se procesa la petición | then: se muestra un error claro en español y el listado mantiene su estado anterior
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-19, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01
  - rsk: —
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete

---

## US-06-03-FE: Buscador dinámico en la barra de navegación
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: buscador dinámico en la barra de navegación que se activa a partir de 3 caracteres y muestra sugerencias/resultados en tiempo real
  - out: el listado de artículos (US-06-02-FE), la lógica de búsqueda del backend (US-03-01-BE), umbral de latencia comprometido (pendiente OQ-7e602052)
- business_rules:
  - BR-01: given: un visitante o usuario autenticado | when: escribe 3 caracteres en el buscador | then: se activa y muestra sugerencias/resultados en tiempo real
  - BR-02: given: el buscador | when: se escribe menos de 3 caracteres | then: no se activa la búsqueda dinámica
- sourced_constraints:
  - Umbral de activación del buscador dinámico: 3 caracteres | source_ref: PRD:LIT-15
  - Búsqueda en tiempo real percibida desde 3 caracteres, sin umbral de latencia comprometido | source_ref: PRD:NFR-01
- acceptance_criteria:
  - US-06-03-AC-01 [happy_path]: given: un visitante o usuario autenticado | when: escribe 3 caracteres en el buscador | then: se activa y muestra sugerencias/resultados en tiempo real (FR-20-AC-01)
  - US-06-03-AC-02 [validation_error]: given: el buscador | when: se escribe menos de 3 caracteres | then: no se activa la búsqueda dinámica (FR-20-AC-02)
  - US-06-03-AC-03 [visual_states]: given: el buscador | when: se escriben 3 o más caracteres sin coincidencias, o la búsqueda devuelve resultados | then: la interfaz muestra en español el estado sin resultados o los resultados en tiempo real (FR-25-AC-01)
  - US-06-03-AC-04 [api_network_error]: given: el backend no responde durante una búsqueda | when: se procesa la petición | then: se muestra un error claro en español sin bloquear la navegación
- fallback_behavior:
  - NFR-01: sin umbral de latencia comprometido; búsqueda en tiempo real percibida sin SLA de latencia (OQ-7e602052)
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-20, FR-25
  - nfr: NFR-01, NFR-04
  - jtbd: JTBD-01
  - rsk: —
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete

---

## US-06-04-FE: Detalle de artículo público con like, favoritos y comentarios
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: página de detalle de artículo público (SSR) con el contenido publicado, contador y acción de like, botón de favorito y sección de comentarios con hilos de respuestas
  - out: la lógica de likes/favoritos/comentarios del backend (US-05-01-BE, US-05-02-BE, US-05-03-BE), moderación (US-04-04-BE), 404 para no publicados (US-06-06-FE)
- business_rules:
  - BR-01: given: un usuario autenticado | when: da like, guarda como favorito o comenta en el detalle de un artículo Published | then: la interacción se refleja de inmediato en la página
- sourced_constraints:
  - Solo artículos Published (con isActive: true) visibles públicamente | source_ref: PRD:LIT-16
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-06-04-AC-01 [happy_path]: given: un visitante o usuario autenticado | when: accede al detalle de un artículo Published | then: visualiza el contenido y puede dar like, guardar en favoritos y comentar (con respuestas) si tiene sesión (FR-11-AC-01, FR-12-AC-01, FR-13-AC-01)
  - US-06-04-AC-02 [visual_states]: given: el detalle del artículo | when: se da like, se guarda como favorito, se publica un comentario o se intenta comentar sin sesión | then: la interfaz refleja en español el estado actualizado de cada interacción y las llamadas a la acción correspondientes (FR-25-AC-01)
  - US-06-04-AC-04 [api_network_error]: given: el backend no responde al cargar el artículo o al enviar una interacción | when: se procesa la petición | then: se muestra un error claro en español sin perder la interacción en curso
  - US-06-04-AC-03 [auth_unauthorized]: given: un visitante sin sesión | when: intenta dar like, guardar en favoritos o comentar | then: se le solicita iniciar sesión con un mensaje claro en español
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-11, FR-12, FR-13, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01, JTBD-02
  - rsk: RSK-01
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete

---

## US-06-05-FE: Perfil público de creador
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: página de perfil público de creador (SSR) con foto, nombre y apellido, biografía y el listado de sus artículos en estado Published
  - out: edición del perfil propio (US-01-06-FE), administración de usuarios (EPIC-02)
- business_rules:
  - BR-01: given: un visitante o usuario autenticado | when: accede al perfil público de un Author, Editor o Admin | then: visualiza foto de perfil, nombre y apellido, biografía y el listado de sus artículos en estado Published
- sourced_constraints:
  - Perfil público con foto, nombre y apellido, biografía y artículos Published | source_ref: PRD:FR-17
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-06-05-AC-01 [happy_path]: given: un visitante o usuario autenticado | when: accede al perfil público de un Author, Editor o Admin | then: visualiza foto de perfil, nombre y apellido, biografía y el listado de sus artículos en estado Published (FR-17-AC-01)
  - US-06-05-AC-02 [visual_states]: given: el perfil público | when: el creador no tiene artículos publicados o el perfil no existe | then: la interfaz muestra en español el estado vacío o la página de no encontrado (FR-25-AC-01)
  - US-06-05-AC-03 [api_network_error]: given: el backend no responde al renderizar el perfil | when: se procesa la petición SSR | then: la página muestra un error controlado en español
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-17, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01, JTBD-03
  - rsk: —
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete

---

## US-06-06-FE: 404 para contenido no publicado
- tag: FE
- personas: P-01, P-02
- platforms: react-nextjs
- scope:
  - in: comportamiento de la página 404 Not Found para el acceso directo por URL a artículos Draft, Archived o eliminados (isActive: false)
  - out: la lógica de visibilidad del backend (US-03-01-BE), páginas de error genéricas distintas de la de artículo no publicado
- business_rules:
  - BR-01: given: un artículo en estado Draft, Archived o eliminado (isActive: false) | when: se accede por URL directa | then: el frontend devuelve una página 404 Not Found
- sourced_constraints:
  - Solo Published (con isActive: true) visible públicamente | source_ref: PRD:LIT-16
  - Acceso directo a artículo no publicado: 404 Not Found | source_ref: PRD:LIT-17
- acceptance_criteria:
  - US-06-06-AC-01 [happy_path]: given: un artículo en estado Published con isActive: true | when: se accede por su URL | then: la página de detalle se renderiza correctamente (FR-06-AC-02 lado permitido, LIT-16)
  - US-06-06-AC-02 [validation_error]: given: un artículo en estado Draft, Archived o eliminado (isActive: false) | when: se accede por URL directa | then: el frontend devuelve una página 404 Not Found (FR-06-AC-02, LIT-17)
  - US-06-06-AC-03 [visual_states]: given: la página 404 | when: se renderiza | then: muestra un mensaje claro en español con navegación de vuelta al sitio (FR-25-AC-01)
  - US-06-06-AC-04 [api_network_error]: given: el backend no responde al resolver un artículo | when: se procesa la petición SSR | then: se muestra un error controlado en español en lugar de un contenido roto
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-06, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01
  - rsk: —
  - asm: ASM-02
  - kpi: —
- assumptions: none
- status: complete
