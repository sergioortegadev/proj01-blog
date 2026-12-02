# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-08: Infraestructura y seguridad transversal
epic: EPIC-08
priority: must_have
complexity: L
personas: P-04 (Admin)
rsk_refs: RSK-02 (Contenido malicioso (XSS) a través del editor enriquecido)
asm_refs: —
source_frs: FR-22, FR-23, FR-24
nfr_dod: NFR-05 (100% rutas protegidas por Guards de roles; validación estricta de DTOs), NFR-02 (capacidad, objetivo pendiente OQ-a82971d8), NFR-03 (disponibilidad, objetivo pendiente OQ-a6f5efd6)
literal_refs: LIT-18, LIT-19
fallback_refs: PI-E02, PI-E03

---

## US-08-01-INFRA: Arranque dockerizado del stack completo en un solo comando
- tag: INFRA
- personas: P-04
- platforms: node-typescript, react-nextjs
- scope:
  - in: orquestación del stack completo (base de datos, seed idempotente, API backend, frontend SSR) con volúmenes persistentes, levantable con un único comando en entorno limpio
  - out: migración efectiva a AWS S3 (fuera de alcance, brief §5.2), CI/CD externo (no declarado en el brief)
- business_rules:
  - BR-01: given: un entorno limpio sin contenedores previos | when: se ejecuta el comando de arranque LIT-18 | then: los 4 servicios (MongoDB, seed, backend, frontend) quedan en ejecución
  - BR-02: given: el stack ya fue inicializado | when: se re-ejecuta el comando de arranque | then: el seed no duplica datos y el stack arranca normalmente (idempotente)
- sourced_constraints:
  - Un único comando `docker-compose up --build` levanta MongoDB, seed idempotente, API NestJS y aplicación Next.js | source_ref: PRD:LIT-18
  - Volúmenes persistentes de Docker para la base de datos y las imágenes | source_ref: PRD:DEP-02, PRD:DEP-03
- acceptance_criteria:
  - US-08-01-AC-01 [happy_path]: given: el repositorio clonado en un entorno limpio | when: se ejecuta docker-compose up --build | then: MongoDB, el seed idempotente, la API backend y el frontend quedan en ejecución y accesibles (FR-22-AC-01, KPI-03)
  - US-08-01-AC-02 [idempotency]: given: el stack ya inicializado | when: se vuelve a ejecutar el comando de arranque completo | then: el seed no duplica datos y ningún servicio falla por datos preexistentes (FR-04-AC-02)
  - US-08-01-AC-03 [system_failure]: given: la base de datos no está disponible | when: el backend intenta iniciar o recibir peticiones | then: el fallo se reporta de forma clara y controlada sin dejar el servicio en estado corrupto
  - US-08-01-AC-04 [auth_unauthorized]: given: el arranque del stack ejecuta el seed con credenciales conocidas | when: se revisan los logs y la configuración de arranque | then: las credenciales del administrador semilla no se exponen en los logs (mitigación de RSK-03)
- fallback_behavior:
  - NFR-02: sin objetivo de capacidad; dimensionado para caso de estudio con carga moderada (OQ-a82971d8)
  - NFR-03: sin SLA comprometido; disponibilidad del despliegue local Docker sin objetivo de uptime (OQ-a6f5efd6)
- dod: code_review, plan_apply_verified, monitoring, rollback_tested
- traceability:
  - fr: FR-22
  - nfr: NFR-02, NFR-03
  - jtbd: JTBD-06
  - rsk: RSK-02
  - asm: —
  - kpi: KPI-03
- assumptions: none
- status: complete

---

## US-08-02-BE: Estructura modular desacoplada del backend NestJS
- tag: BE
- personas: P-04
- platforms: node-typescript
- scope:
  - in: esqueleto del backend organizado en los módulos desacoplados Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage, cada uno independiente y validable paso a paso
  - out: lógica de negocio de cada módulo (entregada por los epics funcionales), CI/CD externo
- business_rules:
  - BR-01: given: el backend implementado | when: se revisa su estructura | then: cada dominio funcional vive en su propio módulo desacoplado sin dependencias circulares entre módulos
- sourced_constraints:
  - Módulos desacoplados: Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage | source_ref: PRD:LIT-19
  - Repositorios independientes backend/ y frontend/ | source_ref: PRD:constraints.organizational
- acceptance_criteria:
  - US-08-02-AC-01 [happy_path]: given: el backend NestJS implementado | when: se implementa la estructura | then: se estructura en los módulos desacoplados Auth, Users, Articles, Taxonomies, Comments, Notifications, Storage (FR-24-AC-01)
  - US-08-02-AC-02 [system_failure]: given: la base de datos no responde | when: la API recibe una petición | then: responde con un error controlado sin exponer detalles internos y sin dejar de servir los módulos no afectados
  - US-08-02-AC-03 [auth_unauthorized]: given: una petición sin credenciales a un endpoint protegido del esqueleto | when: se procesa | then: es denegada por la capa de Guards (FR-23-AC-02)
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-24
  - nfr: NFR-05
  - jtbd: JTBD-06
  - rsk: RSK-02
  - asm: —
  - kpi: KPI-01
- assumptions: none
- status: complete

---

## US-08-03-BE: Guards de roles y validación estricta de DTOs transversales
- tag: BE
- personas: P-04
- platforms: node-typescript
- scope:
  - in: capa transversal de protección de rutas por rol (Guards) y validación estricta de DTOs en todos los endpoints, aplicable a los módulos del backend
  - out: la lógica de negocio específica de cada módulo (la entregan los epics funcionales), sanitización de contenido del editor (US-03-02-BE)
- business_rules:
  - BR-01: given: una petición a una ruta protegida | when: el usuario no tiene el rol requerido | then: el acceso es denegado antes de llegar a la lógica de negocio
  - BR-02: given: un payload que no cumple el DTO del endpoint | when: se recibe la petición | then: es rechazada con error de validación sin ejecutar la operación
- sourced_constraints:
  - 100% de rutas protegidas cubiertas por Guards de roles; validación estricta de DTOs en todos los endpoints | source_ref: PRD:NFR-05
  - Roles jerárquicos Admin, Editor, Author, Reader | source_ref: PRD:LIT-01
- acceptance_criteria:
  - US-08-03-AC-01 [happy_path]: given: un usuario autenticado con el rol requerido | when: accede a una ruta protegida | then: el Guard de roles otorga acceso y la operación se ejecuta (FR-23-AC-02 lado permitido)
  - US-08-03-AC-02 [auth_unauthorized]: given: una petición a una ruta protegida | when: el usuario no tiene el rol requerido o no presenta credenciales válidas | then: un Guard de roles deniega el acceso (FR-23-AC-02)
  - US-08-03-AC-03 [validation_error]: given: un payload con campos ausentes, con tipos incorrectos o fuera de rango | when: se envía a cualquier endpoint | then: la validación estricta de DTOs lo rechaza con un mensaje de error claro
  - US-08-03-AC-04 [system_failure]: given: la base de datos no responde durante una petición a una ruta protegida | when: se procesa la petición | then: la petición falla con error controlado sin exponer detalles internos del sistema
- fallback_behavior:
  - none
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-23
  - nfr: NFR-05
  - jtbd: JTBD-06
  - rsk: RSK-02
  - asm: —
  - kpi: KPI-01
- assumptions: none
- status: complete
