# Sistema de Gestión de Blog (Headless CMS + SSR) — UNIT-03: Security Architecture
unit_id: UNIT-03
services_covered: SVC-01-BE, SVC-01-FE, SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE, SVC-06-BE, SVC-07-BE
adr_refs: ADR-007, ADR-008, ADR-006, ADR-011

---

## specifications

### SPEC-03-01: Autenticación stateless con JWT en cookies HTTP-only
- scope: Sesión de usuario sin estado de servidor; tokens access/refresh en cookies HTTP-only compatibles con SSR
- services: SVC-01-BE, SVC-01-FE, SVC-05-FE
- technology: argon2id 0.45.x + @nestjs/jwt + passport-jwt | adr_ref: ADR-007
- configuration:
  - hashing: argon2id 0.45.x con parámetros OWASP (m=19 MiB, t=2, p=1) (ASM-03 resuelta; OQ-f7962195)
  - sesion: JWT access/refresh emitidos por @nestjs/jwt + passport-jwt; almacenados en cookies HTTP-only configuradas para SSR de Next.js y cliente en localhost y producción
  - politica_contrasenas: validación doble capa (Frontend y Backend, FR-02)
  - registro: toda cuenta nueva se crea como Reader por defecto (FR-03)
- nfr_refs: NFR-05
- status: complete
- source: ADR-007; foundation:security_controls; PRD:FR-01, FR-02, FR-03

### SPEC-03-02: Autorización por roles jerárquicos
- scope: Matriz de permisos por rol sobre los recursos del API
- services: SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE
- technology: NestJS Guards (RolesGuard) | adr_ref: ADR-008
- configuration:
  - jerarquia: Reader < Author < Editor < Admin
  - articulos: Author gestiona propios; Editor/Admin gestionan totales (FR-08)
  - moderacion: Author/Editor/Admin responden o eliminan comentarios (soft delete) (FR-14, RSK-01)
  - destacados: Editor/Admin seleccionan los 3 destacados (FR-09)
  - usuarios: solo Admin lista, cambia rol, desactiva/reactiva (FR-05)
  - interacciones: likes, favoritos y comentarios solo usuarios autenticados (FR-11, FR-12, FR-13)
- nfr_refs: NFR-05
- status: complete
- source: ADR-008; foundation:security_controls; PRD:FR-05, FR-08, FR-09, FR-14

### SPEC-03-03: Sanitización XSS en pipeline de guardado
- scope: Todo contenido de editor enriquecido se sanitiza antes de persistir; cobertura 100% (KPI-01)
- services: SVC-02-BE
- technology: sanitize-html | adr_ref: ADR-008
- configuration:
  - punto_de_control: pipeline de guardado de artículos (SanitizationPipeline) antes de persistir en colección Article
  - whitelist: sanitize-html whitelist estándar; sincronización con el editor WYSIWYG validada en implementación (EA-04, OQ-52dc6792)
  - cobertura: 100% del contenido de editor enriquecido; verificado por pruebas automatizadas en cada build (KPI-01)
  - riesgo: whitelist desincronizada degrada formato legítimo o deja pasar vectores XSS (RSK-02)
- nfr_refs: NFR-05
- status: complete
- source: ADR-008; foundation:security_controls; PRD:KPI-01, RSK-02

### SPEC-03-04: Validación de entrada y cabeceras
- scope: ValidationPipe global de DTOs y cabeceras de seguridad HTTP
- services: SVC-07-BE, todos los BE
- technology: class-validator + helmet | adr_ref: ADR-006, ADR-008
- configuration:
  - dto: ValidationPipe global en todos los endpoints /api/v1; rechazo 400 con errores tipados en español
  - helmet: cabeceras de seguridad HTTP en el API NestJS
  - cors: configurado para los orígenes del SSR y del backoffice (localhost y producción)
- nfr_refs: NFR-05
- status: complete
- source: ADR-006, ADR-008; foundation:security_controls

### SPEC-03-05: Validación de subidas de imágenes
- scope: Control MIME + tamaño en 100% de subidas (KPI-02)
- services: SVC-06-BE
- technology: validación MIME + límite 2 MB | adr_ref: ADR-008, ADR-012
- configuration:
  - limite: 2 MB máximo por imagen (portada, contenido enriquecido, foto de perfil); validado en Frontend y Backend
  - mime: solo tipos de imagen permitidos; rechazo 400 Bad Request / 413 Payload Too Large
  - cobertura: 100% de subidas validadas (KPI-02); pruebas unitarias/e2e de los endpoints
- nfr_refs: NFR-06
- status: complete
- source: ADR-008, ADR-012; PRD:NFR-06, KPI-02

### SPEC-03-06: Zonas de confianza y modelo de amenazas
- scope: Zonas de confianza del despliegue y amenazas cubiertas por controles
- services: SVC-05-FE, SVC-01-FE, SVC-07-BE
- technology: zonas External / Ingress / Application / Data | adr_ref: ADR-011, ADR-008
- configuration:
  - external: Reader/Author/Editor/Admin vía HTTPS
  - ingress: Next.js SSR (BFF de lectura) y backoffice SVC-01-FE
  - application: API NestJS /api/v1 + helmet; RolesGuard; ValidationPipe; SanitizationPipeline
  - data: MongoDB (colecciones por contexto) y volumen de imágenes; solo accesibles desde Application Zone
  - amenazas_cubiertas: XSS por editor (sanitización), acceso no autorizado (guards + JWT), DTO malicioso (validación estricta), subida maliciosa (MIME+2MB), cabeceras inseguras (helmet)
- nfr_refs: NFR-05
- status: complete
- source: foundation:security_controls (trust boundary); foundation:security diagram [Figure 8]; ADR-008, ADR-011

### SPEC-03-07: Credenciales semilla y ciclo de vida de cuentas
- scope: Riesgo de credenciales conocidas por defecto y controles de mitigación
- services: SVC-01-BE
- technology: seed idempotente + argon2id | adr_ref: ADR-007, ADR-010
- configuration:
  - seed: admin@correo.com / Pass1234! creado idempotentemente en el arranque (FR-04)
  - mitigacion: cambio de contraseña desde el perfil (FR-16) tras el primer arranque; política de contraseñas doble capa (FR-02)
  - reactivacion: el Admin reactiva cuentas desactivadas (FR-05); sin flujo de recuperación de contraseña (fuera de alcance, brief §4.1 - RSK-05)
- nfr_refs: NFR-05
- status: complete
- source: ADR-007, ADR-010; PRD:FR-04, FR-16, RSK-03, RSK-05

---

## patterns

| pattern_id | name | description | services | status | source |
|-----------|------|-------------|----------|--------|--------|
| PAT-03-01 | Seguridad transversal en 4 capas | sanitize-html pipeline + Guards de roles + ValidationPipe global + validación MIME/2MB; helmet en el API | todos | complete | ADR-008 |
| PAT-03-02 | Sesión stateless con cookies HTTP-only | JWT access/refresh en cookies HTTP-only; sin estado de sesión en servidor | SVC-01-BE, SVC-01-FE, SVC-05-FE | complete | ADR-007 |
| PAT-03-03 | Roles jerárquicos con Guards | Reader < Author < Editor < Admin; permisos por rol en artículos, moderación y usuarios | SVC-01-BE, SVC-02-BE, SVC-03-BE, SVC-04-BE | complete | ADR-008 |
| PAT-03-04 | Sanitización antes de persistir | El contenido del editor nunca toca el store sin pasar por sanitize-html | SVC-02-BE | complete | ADR-008; KPI-01 |
| PAT-03-05 | Trust boundary en 4 zonas | External / Ingress / Application / Data; el store solo accesible desde Application Zone | SVC-07-BE | complete | foundation:security_controls; ADR-011 |

---

## risks

| risk_id | description | likelihood | impact | mitigation | status |
|---------|-------------|------------|--------|------------|--------|
| RSK-02 | Contenido malicioso (XSS) a través del editor enriquecido | M | H | Sanitización obligatoria en pipeline antes de persistir (KPI-01); validación estricta de DTOs (ADR-008) | complete |
| RSK-03 | Credenciales de administrador semilla conocidas por defecto | H | H | Seed idempotente + cambio de contraseña desde el perfil (FR-16); mitigación operativa post-arranque | complete |
| RSK-03-01 | Whitelist de sanitize-html desincronizada con el editor WYSIWYG | M | M | Pruebas de regresión de formato; sincronización validada en implementación (EA-04, OQ-52dc6792) | complete |
| RSK-03-02 | Tokens JWT en cookies sin expiración de refresh configurada correctamente | L | M | Access/refresh con expiración diferenciada; logout revoca cookies; política de contraseñas doble capa (ADR-007) | complete |
