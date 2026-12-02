# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-01: Identity & Access (Acceso e Identidad)

bc_id: BC-01
subdomain: Supporting
capability: Autenticación, registro, cuentas y perfiles
fr_ids: [FR-01, FR-02, FR-03, FR-04, FR-05, FR-16]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Cuenta (Account) | Registro de usuario con email único, credenciales, rol y estado | FR-01, FR-03, FR-05 |
| Rol (Role) | Nivel jerárquico de permisos: Reader, Author, Editor, Admin | LIT-01, FR-05 |
| Estado de cuenta (Account Status) | Active o Inactive; solo Active inicia sesión | LIT-02, FR-01-AC-02 |
| Sesión (Session) | Par de tokens JWT emitidos en cookies HTTP-only (access_token / refresh_token) | FR-01, LIT-20 |
| Política de contraseñas (Password Policy) | Regla de doble capa: 8+ caracteres, mayúscula, minúscula, número y símbolo permitido | FR-02, LIT-04, LIT-05 |
| Registro público (Public Registration) | Alta libre de cualquier visitante con rol Reader por defecto | FR-03, LIT-07 |
| Seed idempotente (Idempotent Seed) | Script de inicialización que crea el admin por defecto sin duplicar datos | FR-04, TERM-09, TERM-15 |
| Perfil propio (Own Profile) | Datos visibles del usuario autenticado: nombre, apellido, descripción, foto | FR-16 |
| Soft Delete (Cuenta) | Desactivación lógica de cuenta (estado Inactive) preservando integridad referencial | FR-05-AC-03, TERM-08 |

## Aggregate Roots

### Aggregate: Account (Cuenta)
- identity: accountId (email único como identificador natural; LIT-22)
- invariants:
  - INV-01: el email es único en el sistema (LIT-22: email único) — source: FR-05, brief §5.1
  - INV-02: el rol pertenece al enum {Reader, Author, Editor, Admin} (LIT-01) — source: FR-05-AC-02
  - INV-03: el estado es {Active, Inactive} (LIT-02); una cuenta Inactive no puede iniciar sesión (FR-01-AC-02, FR-05-AC-03)
  - INV-04: toda contraseña cumple la política (8+ caracteres, mayúscula, minúscula, número, símbolo de LIT-05) validada en Frontend y Backend (FR-02-AC-01)
  - INV-05: el rol por defecto en registro público es Reader (LIT-07) (FR-03-AC-01)
- consistency_rules: cambios de rol y estado son transacciones internas del agregado; la denegación de sesión a cuentas Inactive se evalúa en cada intento de login
- lifecycle: creado por registro público (Reader) o por seed idempotente (Admin); modificado por cambio de rol/estado (Admin) o por el propio usuario (perfil); nunca borrado físicamente (soft delete)

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| Account | Cuenta de usuario con credenciales, rol y estado | email único | Account |
| Profile | Datos visibles del usuario (firstName, lastName, bio, avatarUrl) | pertenece 1:1 a Account | Account |
| SeedAdmin | Usuario administrador semilla creado por el script idempotente | email admin@correo.com (LIT-06) | Account |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| Email | Identificador único de cuenta | dirección | yes |
| PasswordHash | Hash robusto de contraseña (bcrypt o argon2, ASM-03) | hash | yes |
| Role | Nivel jerárquico de permisos | {Reader, Author, Editor, Admin} | yes |
| AccountStatus | Estado de la cuenta | {Active, Inactive} | yes |
| PasswordPolicy | Regla de complejidad aplicada en doble capa | minLength: 8, símbolos LIT-05 | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| AccountRegistered | produced | Cuenta nueva creada por registro público con rol Reader | accountId, email, role, status |
| AccountRoleChanged | produced | Admin cambió el rol de una cuenta | accountId, previousRole, newRole |
| AccountDeactivated | produced | Admin desactivó una cuenta (estado Inactive) | accountId, deactivatedBy |
| AccountReactivated | produced | Admin reactivó una cuenta (estado Active) | accountId, reactivatedBy |
| ProfileUpdated | produced | Usuario autenticado editó su perfil (datos o foto) | accountId, changedFields |

None consumed from other contexts identified from current requirements.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| PasswordPolicyService | Valida la política de contraseñas en doble capa (Frontend y Backend) | yes |
| SessionService | Emite y valida sesiones JWT en cookies HTTP-only compatibles con SSR | yes |
| SeedService | Crea el usuario administrador semilla de forma idempotente | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| AccountRepository | Account | findByEmail, findById, listWithSearchAndFilter, save, changeRole, changeStatus |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | formato de email, presencia de campos, tamaño de foto ≤ 2 MB (LIT-08) |
| Business Rules (Domain) | Domain | política de contraseñas (LIT-04/LIT-05), unicidad de email, denegación de sesión a cuentas Inactive, rol por defecto Reader |

## Consistency Boundaries

- Internal consistency: unicidad de email, rol y estado dentro del agregado Account; transición de estado y emisión de sesión en la misma transacción
- External sync: ninguna — este BC no replica datos de otros contextos; expone identidad vía contratos
- Transaction scope: una cuenta por transacción; el seed idempotente es una transacción propia re-ejecutable

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Identity & Access - Domain Model [Figure DM-01]

Container_Boundary(bc01, "Identity & Access") {
  Component(agg, "Account (Aggregate Root)", "Domain Model", "Cuenta con email único, rol y estado") #1168bd
  Component(entity, "Profile", "Domain Model", "Datos visibles del usuario") #6db33f
  Component(vo, "PasswordPolicy", "Value Object", "Regla de complejidad de doble capa") #999999
  Component(svc, "PasswordPolicyService", "Service", "Valida política de contraseñas") #6db33f
  Component(svc2, "SessionService", "Service", "Emite sesiones JWT en cookies HTTP-only") #6db33f
  Component(svc3, "SeedService", "Service", "Seed idempotente del admin") #6db33f
  Component(repo, "AccountRepository", "Data Access", "Persistencia de cuentas") #999999
}

Rel(agg, entity, "contains")
Rel(agg, repo, "persisted by")
Rel(svc, agg, "operates on")
Rel(svc2, agg, "authenticates")
Rel(svc3, agg, "creates")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Identity & Access - Registro público y sesión [Figure EF-01]

participant "Visitante" as visitor
participant "Identity & Access" as bc01
database "Account Store" as store

visitor -> bc01: Register (email, password)
bc01 -> store: Persist Account (role=Reader, status=Active)
bc01 --> visitor: AccountRegistered

visitor -> bc01: Login (email, password)
bc01 -> store: Verify credentials + status
bc01 --> visitor: Session (JWT cookies HTTP-only)

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-04 | usability | Mobile-First y UI en español en vistas de autenticación y perfil; estándar de accesibilidad pendiente (OQ-e9c34972) | PRD:NFR-04 |
| NFR-05 | security | hashing robusto de contraseñas; política validada en Frontend y Backend | PRD:NFR-05 (derived-default: Supporting) |
| NFR-02 | scalability | 5K TPS (derived-default: Supporting) | derived-default |
| NFR-03 | availability | 99.9% (derived-default: Supporting) | derived-default |

## Team Ownership

- suggested_team: Equipo de plataforma (backend) + equipo frontend compartido
- expertise_required: seguridad de autenticación (JWT, cookies HTTP-only), gestión de identidades, validación en doble capa

## Gherkin Specifications

```gherkin
Feature: Inicio de sesión seguro (FR-01)

  Scenario: Sesión exitosa para cuenta Active (Happy Path)
    Given un usuario registrado con credenciales válidas y estado Active
    When inicia sesión con email y password
    Then el sistema emite sesión JWT en cookies HTTP-only y otorga acceso

  Scenario: Denegación para cuenta Inactive (Unhappy Path)
    Given un usuario en estado Inactive con credenciales válidas
    When intenta iniciar sesión
    Then el acceso es denegado y se muestra un mensaje claro indicando que la cuenta se encuentra inactiva
```

```gherkin
Feature: Registro público con rol Reader (FR-03)

  Scenario: Alta de visitante (Happy Path)
    Given cualquier visitante del sitio
    When se registra libremente con una contraseña que cumple la política
    Then se crea una cuenta nueva con rol Reader y estado Active

  Scenario: Contraseña que no cumple la política (Unhappy Path)
    Given un formulario de registro
    When se introduce una contraseña con menos de 8 caracteres o sin símbolo permitido
    Then la validación la rechaza en Frontend y Backend y muestra los requisitos
```
