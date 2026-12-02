# Sistema de Gestión de Blog — SVC-05: Public Discovery

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-05-FE |
| bounded_context | BC-05: Public Discovery |
| subdomain_type | Core |
| responsibility | Sitio público SSR: portada con destacados y feed reciente, listado paginado con filtros, buscador dinámico, perfil público de creador |
| api_contract | Rutas SSR Next.js: / (portada), /articulos (listado paginado + filtros por categoría/tag), /articulos/{slug} (detalle), /autores/{slug} (perfil público), /buscar (resultados); consume read models REST /api/v1 del backend como BFF de lectura (ADR-011) |
| data_ownership | None (read model) — proyecciones de solo lectura de BC-02/BC-03/BC-04 consumidas vía REST (BD-02, CQRS-lite) |
| dependencies | SVC-02-BE (read models de artículos, async/eventual), SVC-03-BE (destacados, async), SVC-04-BE (interacciones vía read models), SVC-01-BE (validación de sesión, sync) |
| technology_stack | Next.js 16.x App Router SSR, Tailwind CSS 4.x, TypeScript, pino 10.x (logs SSR) |
| nfr_targets | p99 < 100ms; 10K TPS; 99.95% disponibilidad (derived-default, Core, OQ-6fe32970); búsqueda en tiempo real percibida con umbral de 3 caracteres (NFR-01, LIT-15; latencia p99 pendiente, OQ-be74517a); visibilidad solo Published (LIT-16), 404 para no publicados (LIT-17); Mobile-First y español (NFR-04, OQ-e9c34972) |
| team_ownership | Equipo de experiencia pública |

## horizontal_slicing

- [SVC-05-FE]: Renderizado SSR de portada (destacados 70/15/15 desktop, columna apilada móvil, feed de 5), listado paginado, buscador dinámico, perfil público; sin estado propio (read model)

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Portada con destacados y feed reciente
  Given 3 artículos con featuredPosition asignada y artículos Published recientes
  When un visitante accede a la portada
  Then el SSR renderiza los 3 destacados (70%/15%/15% en desktop, columna apilada en móvil) y el feed de los últimos 5 artículos publicados
```

### unhappy_path

```gherkin
Scenario: Acceso directo a artículo no publicado
  Given un artículo en estado Draft, Archived o eliminado (isActive: false)
  When se accede por URL directa
  Then el frontend devuelve una página 404 Not Found
  And el sistema permanece consistente sin exponer contenido no publicado
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| SVC-02-BE | Customer-Supplier (downstream) | REST/HTTP (read models de artículos Published) | Artículos, listados, búsqueda |
| SVC-03-BE | Customer-Supplier (downstream) | Evento in-process → read model (destacados) | Selección de destacados |
| SVC-04-BE | Customer-Supplier (downstream) | REST/HTTP (interacciones sobre vistas públicas) | Likes, comentarios |
| SVC-01-BE | Customer-Supplier (downstream) | HTTP cookies (validación de sesión) | Identidad y perfil público |

Traces: FR-17, FR-18, FR-19, FR-20, FR-26; NFR-01, NFR-04; LIT-12..17; ASM-02; BD-02.
