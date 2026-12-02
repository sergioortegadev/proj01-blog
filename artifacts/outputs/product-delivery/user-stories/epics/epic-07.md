# Sistema de Gestión de Blog (Headless CMS + SSR) — EPIC-07: Almacenamiento de imágenes
epic: EPIC-07
priority: must_have
complexity: M
personas: P-02 (Author (Autor)), P-03 (Editor), P-04 (Admin)
rsk_refs: RSK-04 (Pérdida de imágenes por dependencia de volumen local)
asm_refs: —
source_frs: FR-21
nfr_dod: NFR-06 (2 MB máximo por imagen validado en Frontend y Backend), NFR-05 (validación MIME/tamaño en 100% de subidas de archivos)
literal_refs: LIT-08, LIT-09, LIT-10
fallback_refs: —

---

## US-07-01-BE: Subida y almacenamiento de imágenes vía StorageService con límite 2 MB
- tag: BE
- personas: P-02, P-03, P-04
- platforms: node-typescript
- scope:
  - in: subida de imágenes (portada, contenido enriquecido y avatares) con validación de tamaño (2 MB) y MIME en el backend, almacenamiento en la ruta física /images/YYYY/MM/DD/<uuid>.<ext> y la interfaz StorageService (patrón Adapter/Strategy) preparada para migrar a AWS S3 sin tocar la lógica de negocio
  - out: migración efectiva a AWS S3 (fuera de alcance, brief §5.2), validación de cliente en los formularios (US-01-06-FE, US-03-03-FE), CI/CD externo
- business_rules:
  - BR-01: given: una imagen de más de 2 MB | when: se intenta subir | then: el backend rechaza la petición con 400 Bad Request / 413 Payload Too Large
  - BR-02: given: una imagen de hasta 2 MB con MIME permitido | when: se sube | then: se almacena en /images/YYYY/MM/DD/<uuid>.<ext> a través de la interfaz StorageService
- sourced_constraints:
  - Límite de tamaño de imagen: 2 MB | source_ref: PRD:LIT-08
  - Códigos de error por imagen excedida: 400 Bad Request / 413 Payload Too Large | source_ref: PRD:LIT-09
  - Ruta física de almacenamiento: /images/YYYY/MM/DD/<uuid>.<ext> | source_ref: PRD:LIT-10
  - Interfaz StorageService (patrón Adapter/Strategy) preparada para AWS S3 sin modificar la lógica de negocio | source_ref: PRD:FR-21
  - Validación MIME/tamaño en 100% de subidas de archivos | source_ref: PRD:NFR-05
- acceptance_criteria:
  - US-07-01-AC-01 [happy_path]: given: una imagen de hasta 2 MB con MIME permitido | when: se sube | then: se almacena en /images/YYYY/MM/DD/<uuid>.<ext> a través de la interfaz StorageService (FR-21-AC-02)
  - US-07-01-AC-02 [validation_error]: given: una imagen de más de 2 MB | when: se intenta subir | then: el backend rechaza la petición con 400 Bad Request / 413 Payload Too Large (FR-21-AC-01, LIT-09)
  - US-07-01-AC-03 [validation_error]: given: un archivo con MIME type no permitido | when: se intenta subir | then: la subida es rechazada por validación MIME/tamaño (FR-23-AC-03)
  - US-07-01-AC-04 [system_failure]: given: el volumen de almacenamiento no está disponible | when: se intenta subir una imagen | then: la petición falla con error controlado sin dejar archivos parciales ni estado corrupto
  - US-07-01-AC-05 [auth_unauthorized]: given: una petición de subida sin sesión válida o sin el rol requerido | when: se procesa | then: es denegada por la capa de Guards
- fallback_behavior:
  - RSK-04: volúmenes persistentes de Docker y abstracción StorageService permiten migrar a AWS S3 sin cambiar la lógica de negocio
- dod: code_review, unit_tests, integration_tests, security_scan, error_handling
- traceability:
  - fr: FR-21, FR-23
  - nfr: NFR-05, NFR-06
  - jtbd: JTBD-03
  - rsk: RSK-04
  - asm: —
  - kpi: KPI-02
- assumptions: none
- status: complete
