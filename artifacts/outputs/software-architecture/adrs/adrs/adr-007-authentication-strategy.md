---
adr: ADR-007
title: "Autenticación JWT en cookies HTTP-only con hashing argon2id y Passport"
status: Proposed
date: 2026-12-01
category: Authentication Strategy
scope: global
affected_contexts: [BC-01, BC-02, BC-03, BC-04, BC-05]
related_adrs: [ADR-001, ADR-003, ADR-006, ADR-008]
technology_subject: "argon2, @nestjs/jwt, passport-jwt, cookies HTTP-only"
---

# Sistema de Gestión de Blog (Headless CMS + SSR) — ADR-007: Authentication Strategy

## context

### forces
| id | description | source | impact_on_decision |
|----|-------------|--------|--------------------|
| FR-01 | Sesión JWT en cookies HTTP-only (access_token/refresh_token) | PRD | define el mecanismo de sesión; compatible con SSR (LIT-20) |
| FR-02 | Política de contraseñas validada en doble capa | PRD | el hashing se aplica tras la validación de política |
| FR-01-AC-02 | Cuenta Inactive no puede iniciar sesión | PRD | el flujo de login debe verificar estado además de credenciales |
| FR-16-AC-02 | Cambio de contraseña con hashing robusto | PRD | el algoritmo de hashing debe ser configurable y robusto |
| ASM-03 | El brief ofrece bcrypt o argon2 sin fijar uno | PRD | decisión técnica pendiente que esta ADR resuelve (OQ-aa00e354) |
| RSK-03 | Credenciales semilla conocidas por defecto | PRD | el hashing protege el hash almacenado; el cambio de clave (FR-16) mitiga el resto |

### constraints
| id | source | description |
|----|--------|-------------|
| C-JWT | PRD constraints.technical | tokens JWT en cookies HTTP-only (access_token/refresh_token) compatibles con SSR |
| C-POLICY | PRD FR-02 | política de contraseñas: 8+ caracteres, mayúscula, minúscula, número, símbolo (LIT-04/05) |

### assumptions_referenced
| id | source | description | confidence |
|----|--------|-------------|------------|
| ASM-03 | PRD | Elección de bcrypt o argon2 para hashing — resuelta aquí como argon2id | high |

### risks_referenced
| id | source | description | mitigation_in_this_adr |
|----|--------|-------------|------------------------|
| RSK-03 | PRD | Credenciales de administrador semilla conocidas | hashing robusto del hash almacenado; el Admin cambia la contraseña tras el primer arranque (FR-16) |
| RSK-05 | PRD | Ausencia de flujo de recuperación de contraseña | acknowledged — fuera de alcance (brief §4.1); la política de contraseñas reduce olvidos |

## decision
chosen: "argon2id (argon2@0.45.x) para hashing de contraseñas con parámetros OWASP (m=19 MiB, t=2, p=1); sesión JWT con @nestjs/jwt 12.x + passport-jwt 4.x; access_token y refresh_token en cookies HTTP-only, SameSite=Lax, Secure en producción"
rationale: "ASM-03 (OQ-2367b845/aa00e354) deja la elección a la fase de arquitectura: argon2id gana el Password Hashing Competition y resiste GPU/ASIC mejor que bcrypt a igual costo; el mecanismo de sesión (cookies HTTP-only, LIT-20) es mandatorio del brief"

### technology_assignments
| bc | technology | standard | rationale |
|----|-----------|----------|-----------|
| BC-01 | argon2@0.45.2 | hashing argon2id | FR-01, FR-16; parámetros OWASP 2024+ |
| BC-01 | @nestjs/jwt@12.0.5 + @nestjs/passport@12.0.2 + passport-jwt@4.0.1 | JWT RS256/HS256 | emisión y verificación de access/refresh tokens |
| BC-01 | cookies HTTP-only | access_token/refresh_token (LIT-20) | compatibilidad SSR de Next.js (FR-01) |
| BC-05 | lectura de cookies en SSR | HTTP-only cookies | validación de sesión en el servidor (FR-01) |

### prohibited
| item | rationale |
|------|-----------|
| Almacenar contraseñas con MD5/SHA1/SHA256 sin sal | criptográficamente inadecuado para contraseñas |
| Tokens JWT en localStorage | XSS puede leer localStorage; las cookies HTTP-only son el requisito (LIT-20) |
| Sesión por cookie firmada sin JWT | el brief exige tokens access_token/refresh_token (LIT-20) |

## alternatives
| id | name | pros | cons | cost | rejection_rationale |
|----|------|------|------|------|---------------------|
| ALT-1 | bcrypt@6.0.0 | estándar de facto, API simple | límite de 72 bytes; resistencia GPU inferior a argon2id | Low | ASM-03 ofrece ambas; argon2id supera en memoria dura |
| ALT-2 | scrypt (crypto nativo de Node) | sin dependencia externa | parámetros manuales, sin verificación integrada ni comunidad de auditoría | Low | menor madurez de auditoría que argon2id |
| ALT-3 | Sesiones opacas en store (sin JWT) | revocación inmediata | contradice el mandato JWT del brief (LIT-20) | Low | C-JWT del brief |

## consequences

### positive
| outcome | nfr_ref | evidence |
|---------|---------|----------|
| Hashing robusto resistente a GPU/ASIC | FR-01, FR-16 | argon2id con memoria 19 MiB por hash |
| Sesión compatible con SSR | FR-01 | cookies HTTP-only leídas por el servidor Next.js |
| Refresh token permite revocación de sesión | FR-05-AC-03 | cuenta desactivada → refresh denegado |

### negative
| trade_off | severity | mitigation |
|-----------|----------|------------|
| argon2id consume ~19 MiB por hash: picos de CPU en registro masivo | low | aceptado para carga moderada (OQ-6834c10c); hashing solo en registro/cambio de clave |
| Dependencia nativa (node-gyp) en build de contenedor | low | imagen base con toolchain de compilación |

### cost_impact
| cost_type | level | rationale |
|-----------|-------|-----------|
| Development | Low | librerías maduras |
| Infrastructure | Zero | sin servicios externos |
| Licensing | Zero | MIT/Apache |
| Training | Low | API estándar de Passport |

### quality_impact
| attribute | impact | notes |
|-----------|--------|-------|
| Performance | neutral | hashing solo en flujos de autenticación |
| Scalability | positive | JWT sin estado: sin lookup de sesión por request |
| Reliability | positive | revocación vía estado de cuenta (LIT-02) |
| Security | positive | argon2id + cookies HTTP-only + política doble capa (FR-02) |
| Maintainability | positive | Passport estándar de NestJS |

### complexity_and_risk
score: Low

| risk_type | description | likelihood | impact |
|-----------|-------------|------------|--------|
| Technical | incompatibilidad de la dependencia nativa argon2 con la imagen Docker | low | low |

### trigger_conditions
| condition | consequence |
|-----------|-------------|
| Se exige FIPS 140-3 en el entorno de despliegue | revisit — scrypt o PBKDF2 certificados |
| Se añade SSO corporativo | extend — federar con OIDC manteniendo cookies HTTP-only |

## diagrams

### flujo de autenticación
type: Sequence
title: "ADR-007 — Login con JWT en cookies HTTP-only [Figure ADR7-01]"

```plantuml
@startuml
skinparam backgroundColor white
title ADR-007 Authentication flow [Figure ADR7-01]
actor "Usuario" as user
participant "Next.js SSR" as web
participant "Auth Module" as auth
database "Document Store" as db

user -> web: POST /login (email, password)
web -> auth: POST /api/v1/auth/login
auth -> db: busca usuario por email
auth -> auth: argon2id verify(password, passwordHash)
auth -> auth: emite access_token + refresh_token
auth -> web: Set-Cookie HTTP-only (access_token, refresh_token)
web -> user: sesión establecida
user -> web: request a ruta protegida
web -> auth: GET con cookies HTTP-only
auth -> auth: passport-jwt valida token + estado Active
@enduml
```

## acceptance_criteria
| scenario | type | given | when | then |
|----------|------|-------|------|------|
| login-valido | happy | usuario Active con credenciales válidas | inicia sesión | recibe cookies HTTP-only con JWT y acceso concedido (FR-01-AC-01) |
| cuenta-inactiva | unhappy | usuario Inactive con credenciales válidas | intenta iniciar sesión | acceso denegado con mensaje claro (FR-01-AC-02) |
| hash-robusto | happy | cualquier contraseña almacenada | se inspecciona el campo passwordHash | contiene hash argon2id con parámetros OWASP, nunca texto plano |

## references
| source_id | type | description |
|-----------|------|-------------|
| FR-01, FR-02, FR-16 | requirement | autenticación, política de contraseñas, cambio de clave |
| ASM-03 | assumption | elección bcrypt/argon2 resuelta (OQ-aa00e354) |
| RSK-03, RSK-05 | risk | credenciales semilla y sin recuperación |
| LIT-20 | constraint | cookies access_token/refresh_token HTTP-only |
| BC-01 | context | Identity & Access |
