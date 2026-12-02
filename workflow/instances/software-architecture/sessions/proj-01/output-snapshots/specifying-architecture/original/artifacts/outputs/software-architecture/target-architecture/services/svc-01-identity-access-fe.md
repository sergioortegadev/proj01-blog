# Sistema de Gestión de Blog — SVC-01-FE: Identity & Access Frontend

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-01-FE |
| bounded_context | BC-01: Identity & Access |
| subdomain_type | Supporting |
| responsibility | Vistas de autenticación, registro y perfil propio (datos, avatar, cambio de contraseña) para los 4 roles jerárquicos |
| api_contract | Rutas Next.js: /login, /registro, /perfil; consume /api/v1/auth, /api/v1/users, /api/v1/profile — REST/HTTP con cookies HTTP-only |
| data_ownership | None (stateless) |
| dependencies | SVC-01-BE (Customer-Supplier downstream) |
| technology_stack | Next.js 16.x App Router, Tailwind CSS 4.x, TypeScript |
| nfr_targets | Política de contraseñas validada en doble capa (FR-02); Mobile-First y UI en español (NFR-04, OQ-e9c34972); foto de perfil hasta 2 MB (NFR-06) |
| team_ownership | Equipo de plataforma |

## horizontal_slicing

- [SVC-01-FE]: Presentación de autenticación, registro y perfil; validación de política de contraseñas en cliente; interacción con cookies HTTP-only

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Registro público con rol Reader
  Given un visitante del sitio
  When se registra con email y contraseña que cumple la política
  Then se crea una cuenta con rol Reader y estado Active y la sesión se establece vía cookies HTTP-only
```

### unhappy_path

```gherkin
Scenario: Contraseña que no cumple la política
  Given un formulario de registro o cambio de contraseña
  When se introduce una contraseña sin mayúscula, número o símbolo permitido
  Then la validación la rechaza en Frontend y Backend mostrando los requisitos explícitamente
  And el sistema permanece consistente sin crear la cuenta
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| SVC-01-BE | Customer-Supplier (downstream) | REST/HTTP + cookies HTTP-only | Credenciales, tokens de sesión, datos de perfil |

Traces: FR-01, FR-02, FR-03, FR-16; NFR-04; LIT-04, LIT-05, LIT-20, LIT-22.
