# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-02: Administración de usuarios
epic: EPIC-02
priority: must_have
complexity: S
personas: P-04 (Admin)
rsk_refs: —
asm_refs: ASM-01 (Nivel de competencia técnica de los usuarios)
source_frs: FR-05
nfr_dod: NFR-04 (Mobile-First y UI en español en la administración de usuarios; estándar pendiente OQ-e9c34972)
literal_refs: LIT-01, LIT-02, LIT-22
fallback_refs: PI-E04

---

## US-02-01-BE: API de administración de usuarios (listar, cambiar rol, activar/desactivar)
- tag: BE
- personas: P-04
- platforms: node-typescript
- scope:
  - in: endpoints de administración de usuarios para el Admin: listado con búsqueda y filtro por rol/estado, cambio de rol entre los 4 niveles jerárquicos y desactivación/reactivación de cuentas (soft delete)
  - out: creación manual de usuarios por el Admin (fuera de alcance del epic), recuperación de contraseña (fuera de alcance, brief §4.1), vistas de administración (US-02-02-FE)
- business_rules:
  - BR-01: given: un usuario Admin | when: cambia el rol de una cuenta entre Reader, Author, Editor y Admin | then: el nuevo rol se aplica y persiste
  - BR-02: given: un usuario Admin | when: desactiva una cuenta (estado Inactive) | then: esa cuenta no puede iniciar sesión y puede ser reactivada (estado Active) por el Admin
- sourced_constraints:
  - Roles de usuario: Admin, Editor, Author, Reader | source_ref: PRD:LIT-01
  - Estados de cuenta: Active, Inactive | source_ref: PRD:LIT-02
  - Campos de entidad User: email (único), passwordHash, firstName, lastName, bio, avatarUrl, role, status, favorites | source_ref: PRD:LIT-22
- acceptance_criteria:
  - US-02-01-AC-01 [happy_path]: given: un usuario Admin autenticado | when: accede a la administración de usuarios vía API | then: obtiene el listado de todos los usuarios registrados con búsqueda y filtro por rol/estado (FR-05-AC-01)
  - US-02-01-AC-02 [happy_path]: given: un usuario Admin | when: cambia el rol de una cuenta entre Reader, Author, Editor y Admin | then: el nuevo rol se aplica y persiste (FR-05-AC-02)
  - US-02-01-AC-03 [auth_unauthorized]: given: un usuario autenticado sin rol Admin | when: intenta listar usuarios, cambiar un rol o cambiar el estado de una cuenta | then: la operación es denegada por el Guard de roles
  - US-02-01-AC-04 [validation_error]: given: un cambio de rol o estado con un valor fuera del enum permitido o sobre una cuenta inexistente | when: se procesa la petición | then: la validación estricta de DTOs la rechaza con un error claro
  - US-02-01-AC-05 [system_failure]: given: la base de datos no responde | when: se intenta listar o modificar un usuario | then: la petición falla con error controlado sin dejar la cuenta en estado inconsistente
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-05
  - nfr: —
  - jtbd: JTBD-05
  - rsk: —
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete

---

## US-02-02-FE: Vista de administración de usuarios con buscador y filtros
- tag: FE
- personas: P-04
- platforms: react-nextjs
- scope:
  - in: vista de administración de usuarios con listado, buscador y filtros por rol/estado, y controles para cambiar rol y activar/desactivar cuentas
  - out: la lógica de permisos del backend (US-02-01-BE), gestión del propio perfil (US-01-06-FE), creación manual de usuarios (fuera de alcance del epic)
- business_rules:
  - BR-01: given: un Admin | when: desactiva una cuenta desde la interfaz | then: la cuenta queda en estado Inactive, no puede iniciar sesión y puede ser reactivada desde la misma vista
- sourced_constraints:
  - Roles de usuario: Admin, Editor, Author, Reader | source_ref: PRD:LIT-01
  - Interfaz completamente en español | source_ref: PRD:FR-25
  - Mobile-First con Tailwind CSS | source_ref: PRD:constraint.technical
- acceptance_criteria:
  - US-02-02-AC-01 [happy_path]: given: un usuario Admin autenticado | when: accede a la administración de usuarios | then: visualiza el listado de todos los usuarios registrados con buscador y filtro por rol/estado (FR-05-AC-01)
  - US-02-02-AC-02 [visual_states]: given: el listado de usuarios | when: se cambia un rol, se desactiva o reactiva una cuenta, o no hay resultados de búsqueda | then: la interfaz refleja en español el nuevo rol/estado, la confirmación de la acción y el estado vacío (FR-05-AC-02, FR-05-AC-03, FR-25-AC-01)
  - US-02-02-AC-03 [api_network_error]: given: el backend no responde al listar o aplicar una acción | when: se procesa la operación | then: se muestra un error claro en español y el listado mantiene su estado anterior
  - US-02-02-AC-04 [auth_unauthorized]: given: un usuario sin rol Admin | when: intenta acceder a la vista de administración de usuarios | then: el acceso es denegado con un mensaje claro en español
- fallback_behavior:
  - NFR-04: sin estándar de accesibilidad comprometido; Mobile-First y español sin certificación formal (OQ-e9c34972)
- dod: code_review, visual_qa, responsive, accessibility
- traceability:
  - fr: FR-05, FR-25
  - nfr: NFR-04
  - jtbd: JTBD-05
  - rsk: —
  - asm: ASM-01
  - kpi: —
- assumptions: none
- status: complete
