# Sistema de Gestión de Blog — SVC-01: Identity & Access

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-01-BE / SVC-01-FE |
| bounded_context | BC-01: Identity & Access |
| subdomain_type | Supporting |
| responsibility | Domain logic de cuentas, sesiones y perfiles (BE); vistas de autenticación, registro y perfil (FE) |
| api_contract | /api/v1/auth (login, logout, refresh), /api/v1/users (registro público), /api/v1/profile (GET/PUT propio, cambio de contraseña), /api/v1/admin/users (listar, cambiar rol, activar/desactivar) — REST/HTTP, JSON |
| data_ownership | Account, Profile, SeedAdmin (colecciones separadas en el store documental compartido, ADR-005) |
| dependencies | Ninguna upstream (provee identidad a SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE vía Customer-Supplier) |
| technology_stack | NestJS 12.x (BE), Next.js 16.x App Router (FE), MongoDB 9.x + Mongoose 9.x, argon2id 0.45.x (parámetros OWASP m=19 MiB, t=2, p=1), @nestjs/jwt + passport-jwt (cookies HTTP-only), class-validator, pino 10.x |
| nfr_targets | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default, OQ-6fe32970); hashing robusto argon2id (ADR-007, resuelve ASM-03); política de contraseñas doble capa (FR-02); soft delete de cuentas; logs de autenticación (ADR-09) |
| team_ownership | Equipo de plataforma |

## horizontal_slicing

- [SVC-01-BE]: Domain logic de cuentas, sesiones, roles y perfiles; hashing argon2id; emisión/validación de JWT en cookies HTTP-only; seed idempotente del admin; persistencia
- [SVC-01-FE]: Vistas de login, registro y perfil propio; validación de política de contraseñas en cliente; presentación (Mobile-First, español)

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Inicio de sesión exitoso
  Given un usuario registrado con credenciales válidas y estado Active
  When inicia sesión con email y password
  Then el sistema emite sesión JWT en cookies HTTP-only y otorga acceso
```

### unhappy_path

```gherkin
Scenario: Cuenta inactiva intenta iniciar sesión
  Given un usuario en estado Inactive con credenciales válidas
  When intenta iniciar sesión
  Then el acceso es denegado con un mensaje claro indicando que la cuenta se encuentra inactiva
  And el sistema permanece consistente sin emitir tokens
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| — (upstream provider) | Customer-Supplier (upstream) | REST/HTTP | Identidad autenticada (rol, estado de cuenta) hacia SVC-02-BE, SVC-03-BE, SVC-04-BE, SVC-05-FE |

Traces: FR-01..FR-05, FR-16; RSK-03, RSK-05; ASM-03 (resuelta por ADR-007: argon2id); OQ-cb3636f5 (experiencia de equipo, EA-01), OQ-f7962195 (argon2id), OQ-e9c34972 (accesibilidad).
