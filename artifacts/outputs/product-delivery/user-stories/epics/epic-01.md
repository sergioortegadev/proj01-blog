# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-01: Autenticación y cuentas
epic: EPIC-01
priority: must_have
complexity: L
personas: P-01 (Reader (Lector)), P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
rsk_refs: RSK-03 (Credenciales de administrador semilla conocidas por defecto), RSK-05 (Ausencia de flujo de recuperación de contraseña)
asm_refs: ASM-03 (Elección de bcrypt o argon2 para hashing de contraseñas), ASM-01 (Nivel de competencia técnica de los usuarios)
source_frs: FR-01, FR-02, FR-03, FR-04, FR-16
nfr_dod: NFR-04 (Mobile-First y UI en español en autenticación y perfil; estándar de accesibilidad pendiente OQ-e9c34972)
literal_refs: LIT-01, LIT-02, LIT-04, LIT-05, LIT-06, LIT-07, LIT-08, LIT-20, LIT-22
fallback_refs: PI-E04

---

## US-01-01-BE: Inicio de sesión con JWT en cookies HTTP-only
- tag: BE
- personas: P-01, P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: inicio y cierre de sesión con email y contraseña, emisión de sesión JWT en cookies HTTP-only (access_token/refresh_token) compatibles con SSR, verificación del estado de la cuenta
  - out: registro público (US-01-02-BE), seed del administrador (US-01-03-BE), vistas de autenticación (US-01-04-FE), recuperación de contraseña (fuera de alcance, brief §4.1)
- business_rules:
  - BR-01: given: un usuario con estado Active y credenciales válidas | when: inicia sesión | then: se emite sesión JWT en cookies HTTP-only y se otorga acceso
  - BR-02: given: un usuario con estado Inactive | when: intenta iniciar sesión con credenciales válidas | then: el acceso es denegado con un mensaje claro indicando que la cuenta se encuentra inactiva
- sourced_constraints:
  - Sesión JWT en cookies HTTP-only access_token / refresh_token compatibles con SSR de Next.js | source_ref: PRD:LIT-20
  - Estados de cuenta Active / Inactive | source_ref: PRD:LIT-02
  - Hashing robusto de contraseñas con bcrypt o argon2 | source_ref: PRD:ASM-03
- acceptance_criteria:
  - US-01-01-AC-01 [happy_path]: given: un usuario registrado con credenciales válidas y estado Active | when: inicia sesión con email y password | then: el sistema emite sesión JWT en cookies HTTP-only y otorga acceso (FR-01-AC-01)
  - US-01-01-AC-02 [auth_unauthorized]: given: credenciales inválidas | when: se intenta iniciar sesión | then: el acceso es denegado (FR-01-AC-03)
  - US-01-01-AC-03 [validation_error]: given: un usuario en estado Inactive con credenciales válidas | when: intenta iniciar sesión | then: el acceso es denegado con un mensaje claro indicando que la cuenta se encuentra inactiva (FR-01-AC-02)
  - US-01-01-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta iniciar sesión | then: la petición falla con error controlado sin exponer detalles internos del sistema
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-01
  - nfr: —
  - jtbd: JTBD-01, JTBD-02
  - rsk: —
  - asm: ASM-03
  - kpi: —
- assumptions: none
- status: complete

---

## US-01-02-BE: Registro público con rol Reader por defecto
- tag: BE
- personas: P-01
- platforms: node-typescript
- scope:
  - in: endpoint de registro público que crea una cuenta con rol Reader y estado Active, aplicando la política de contraseñas en el backend
  - out: asignación de otros roles en el registro (solo Admin cambia roles, EPIC-02), vistas de registro (US-01-04-FE), recuperación de contraseña
- business_rules:
  - BR-01: given: cualquier visitante | when: se registra con datos válidos | then: se crea una cuenta con rol Reader y estado Active
  - BR-02: given: un intento de registro | when: la contraseña no cumple la política (mínimo 8 caracteres, mayúscula, minúscula, número y símbolo del conjunto permitido) | then: el registro es rechazado en el backend
- sourced_constraints:
  - Rol por defecto en registro público: Reader | source_ref: PRD:LIT-07
  - Política de contraseñas: mínimo 8 caracteres, mayúscula, minúscula, número y símbolo | source_ref: PRD:LIT-04
  - Conjunto de símbolos permitidos en contraseña | source_ref: PRD:LIT-05
  - Validación de política de contraseñas obligatoria en Frontend y Backend | source_ref: PRD:FR-02
- acceptance_criteria:
  - US-01-02-AC-01 [happy_path]: given: cualquier visitante del sitio | when: se registra libremente con datos válidos | then: se crea una cuenta nueva con rol Reader y estado Active (FR-03-AC-01)
  - US-01-02-AC-02 [validation_error]: given: un intento de registro con una contraseña de menos de 8 caracteres, sin mayúscula, sin minúscula, sin número o sin símbolo del conjunto permitido | when: se procesa la petición | then: la validación de política de contraseñas la rechaza en el Backend (FR-02-AC-01)
  - US-01-02-AC-03 [auth_unauthorized]: given: un intento de registro con un email ya existente | when: se procesa la petición | then: el registro es rechazado con un error claro sin exponer datos de la cuenta existente
  - US-01-02-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta registrar un usuario | then: la petición falla con error controlado sin dejar registros parciales
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-02, FR-03
  - nfr: —
  - jtbd: JTBD-02
  - rsk: —
  - asm: —
  - kpi: —
- assumptions: none
- status: complete

---

## US-01-03-BE: Seed idempotente del usuario administrador
- tag: BE
- personas: P-04
- platforms: node-typescript
- scope:
  - in: script de seed ejecutado al inicializar la base de datos que crea el usuario administrador por defecto de forma idempotente
  - out: gestión de otros usuarios (EPIC-02), cambio de contraseña del admin tras el primer arranque (US-01-05-BE)
- business_rules:
  - BR-01: given: la base de datos se inicializa por primera vez | when: se ejecuta el seed | then: se crea el usuario administrador con email admin@correo.com, contraseña Pass1234! y rol Admin
  - BR-02: given: la base de datos ya fue inicializada | when: se re-ejecuta el comando de arranque completo | then: el seed no duplica el usuario administrador
- sourced_constraints:
  - Credenciales del usuario administrador semilla: admin@correo.com / Pass1234! | source_ref: PRD:LIT-06
  - Script de seed ejecutado al inicializar la base de datos por primera vez, idempotente | source_ref: PRD:FR-04
- acceptance_criteria:
  - US-01-03-AC-01 [happy_path]: given: la base de datos se inicializa por primera vez | when: se ejecuta el script de seed | then: se crea el usuario administrador por defecto con email admin@correo.com, contraseña Pass1234! y rol Admin (FR-04-AC-01)
  - US-01-03-AC-02 [idempotency]: given: la base de datos ya fue inicializada | when: se vuelve a ejecutar el comando de arranque completo | then: el seed no duplica el usuario administrador (FR-04-AC-02)
  - US-01-03-AC-03 [auth_unauthorized]: given: el arranque del stack ejecuta el seed con credenciales conocidas | when: se revisan los logs y la configuración de arranque | then: las credenciales del administrador semilla no se exponen en los logs (mitigación de RSK-03)
  - US-01-03-AC-04 [system_failure]: given: la base de datos no está disponible durante el arranque | when: el seed intenta ejecutarse | then: el fallo se reporta de forma clara y la re-ejecución posterior completa la inicialización sin estado corrupto
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-04
  - nfr: —
  - jtbd: JTBD-06
  - rsk: RSK-03
  - asm: —
  - kpi: KPI-03
- assumptions: none
- status: complete

---

## US-01-04-FE: Vistas de inicio de sesión y registro con guía de política de contraseñas
- tag: FE
- personas: P-01, P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: vistas de inicio de sesión y registro en español, con los requisitos de contraseña mostrados explícitamente y mensajes de error claros para cuenta inactiva o credenciales inválidas
  - out: lógica de emisión de sesión (US-01-01-BE), recuperación de contraseña (fuera de alcance, brief §4.1), administración de usuarios (EPIC-02)
- business_rules:
  - BR-01: given: un formulario de registro o cambio de contraseña | when: se muestra la interfaz | then: los requisitos de contraseña se muestran explícitamente al usuario
- sourced_constraints:
  - La interfaz muestra explícitamente los requisitos durante registro o cambio de clave | source_ref: PRD:FR-02
  - Interfaz y mensajes de validación/error completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-01-04-AC-01 [happy_path]: given: un visitante | when: completa el formulario de registro o inicia sesión con credenciales válidas | then: la operación se completa y accede a la plataforma (FR-01-AC-01, FR-03-AC-01)
  - US-01-04-AC-02 [visual_states]: given: un formulario de registro o inicio de sesión | when: se introduce una contraseña inválida, se usan credenciales inválidas o la cuenta está inactiva | then: la interfaz muestra en español el estado correspondiente (requisitos de contraseña, error de credenciales, cuenta inactiva) (FR-01-AC-02, FR-02-AC-02, FR-25-AC-01)
  - US-01-04-AC-03 [api_network_error]: given: el backend no responde al enviar el formulario | when: se procesa el envío | then: se muestra un mensaje de error claro en español sin perder los datos introducidos
  - US-01-04-AC-04 [validation_error]: given: una contraseña con menos de 8 caracteres, sin mayúscula, sin minúscula, sin número o sin símbolo permitido | when: se valida en el formulario | then: la validación de Frontend la rechaza antes de enviarla al backend (FR-02-AC-01)
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; se aplica Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-01, FR-02, FR-03, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-01, JTBD-02
  - rsk: RSK-05
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete

---

## US-01-05-BE: Gestión de perfil propio (datos, avatar y contraseña)
- tag: BE
- personas: P-01, P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: endpoints de perfil propio para editar nombre, apellido, descripción y foto (límite 2 MB, con posibilidad de eliminarla), y cambiar la contraseña validada contra la política con hashing robusto
  - out: administración de otros usuarios (EPIC-02), perfil público de creador (EPIC-06), subida de imágenes (US-07-01-BE)
- business_rules:
  - BR-01: given: un usuario autenticado de cualquier rol | when: edita su perfil | then: puede cambiar nombre, apellido, descripción y foto de perfil (límite 2 MB) y eliminar la foto
  - BR-02: given: un usuario autenticado | when: cambia su contraseña | then: la nueva contraseña se valida contra la política (FR-02) y se almacena con hashing robusto
- sourced_constraints:
  - Campos de entidad User: email (único), passwordHash, firstName, lastName, bio, avatarUrl, role, status, favorites | source_ref: PRD:LIT-22
  - Límite de tamaño de imagen: 2 MB | source_ref: PRD:LIT-08
- acceptance_criteria:
  - US-01-05-AC-01 [happy_path]: given: un usuario autenticado de cualquier rol | when: edita su perfil | then: puede cambiar nombre, apellido, descripción y foto de perfil (límite 2 MB) y eliminar la foto (FR-16-AC-01)
  - US-01-05-AC-02 [validation_error]: given: un usuario autenticado | when: cambia su contraseña a una que no cumple la política (menos de 8 caracteres, sin mayúscula, minúscula, número o símbolo permitido) | then: el backend la rechaza; una contraseña válida se almacena con hashing robusto (FR-16-AC-02, FR-02-AC-01)
  - US-01-05-AC-03 [auth_unauthorized]: given: una petición de edición de perfil sin sesión válida | when: se procesa | then: es denegada por la capa de Guards
  - US-01-05-AC-04 [system_failure]: given: la base de datos no responde | when: se intenta guardar un cambio de perfil | then: la petición falla con error controlado sin dejar el perfil en estado inconsistente
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-02, FR-16
  - nfr: NFR-06
  - jtbd: JTBD-02
  - rsk: RSK-03
  - asm: ASM-03
  - kpi: —
- assumptions: none
- status: complete

---

## US-01-06-FE: Vista Mi Perfil con edición de datos, avatar y contraseña
- tag: FE
- personas: P-01, P-02, P-03, P-04
- platforms: react-nextjs
- scope:
  - in: vista Mi Perfil con formulario de edición de nombre, apellido, descripción y foto (2 MB), y formulario de cambio de contraseña con guía de la política
  - out: perfiles públicos de otros usuarios (EPIC-06), administración de usuarios (EPIC-02), recuperación de contraseña (fuera de alcance, brief §4.1)
- business_rules:
  - BR-01: given: un usuario autenticado | when: accede a Mi Perfil | then: visualiza y puede editar sus datos, su foto y su contraseña con los requisitos mostrados en español
- sourced_constraints:
  - Límite de 2 MB para la foto de perfil | source_ref: PRD:LIT-08
  - Interfaz y mensajes completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-01-06-AC-01 [happy_path]: given: un usuario autenticado | when: edita nombre, apellido, descripción o foto y guarda | then: los cambios se aplican y se confirman en la interfaz (FR-16-AC-01)
  - US-01-06-AC-02 [visual_states]: given: la vista Mi Perfil | when: se introduce una contraseña inválida, una foto mayor de 2 MB o se guarda con éxito | then: la interfaz muestra en español los requisitos de contraseña, el error de tamaño y la confirmación de éxito (FR-02-AC-02, FR-25-AC-01)
  - US-01-06-AC-03 [api_network_error]: given: el backend no responde al guardar el perfil | when: se procesa el guardado | then: se muestra un error claro en español sin perder los datos del formulario
  - US-01-06-AC-04 [validation_error]: given: una foto de perfil de más de 2 MB | when: se intenta subir | then: el frontend informa el límite y valida el peso antes de subir (FR-21-AC-01 lado cliente, NFR-06)
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-02, FR-16, FR-25
  - nfr: NFR-04, NFR-06
  - jtbd: JTBD-02
  - rsk: RSK-03
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete
