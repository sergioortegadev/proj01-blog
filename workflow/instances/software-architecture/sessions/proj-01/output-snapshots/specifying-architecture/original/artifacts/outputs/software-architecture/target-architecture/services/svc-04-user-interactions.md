# Sistema de Gestión de Blog — SVC-04: User Interactions

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-04-BE |
| bounded_context | BC-04: User Interactions |
| subdomain_type | Supporting |
| responsibility | Likes (1 por usuario), favoritos con filtrado por estado, comentarios con hilos y notificaciones internas |
| api_contract | /api/v1/articles/{id}/likes (POST/DELETE), /api/v1/favorites (GET/POST/DELETE), /api/v1/comments (POST con parentComment, GET por artículo), /api/v1/notifications (GET contador, PUT marcar leídas) — REST/HTTP, JSON, DTOs con class-validator |
| data_ownership | Interaction (Like, Favorite), Comment, Notification (colecciones propias en el store documental compartido, ADR-005; índice único {user, article} para likes, ASM-04 resuelta por ADR-005) |
| dependencies | SVC-02-BE (Customer-Supplier, solo artículos Published, async), SVC-03-BE (Customer-Supplier upstream, moderación vía contrato, sync), SVC-01-BE (identidad, sync) |
| technology_stack | NestJS 12.x, MongoDB 9.x + Mongoose 9.x, class-validator, EventEmitter2 (CommentCreated → NotificationCreated in-process), pino 10.x |
| nfr_targets | p99 < 200ms; 5K TPS; 99.9% disponibilidad (derived-default, OQ-6fe32970); interacciones solo autenticadas (NFR-05); soft delete de comentarios; contador de notificaciones no leídas |
| team_ownership | Equipo de interacción |

## horizontal_slicing

- [SVC-04-BE]: Lógica de likes con garantía 1 por usuario (colección intermedia con índice único), favoritos con filtrado automático por estado del artículo, comentarios inmediatos con hilos (parentComment), notificaciones por política in-process

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Like único por usuario
  Given un usuario autenticado y un artículo en estado Published
  When el usuario da like al artículo
  Then el like se registra y el contador se incrementa
  And un segundo intento de like del mismo usuario es rechazado por el índice único
```

### unhappy_path

```gherkin
Scenario: Comentario sobre artículo no publicado
  Given un usuario autenticado y un artículo en estado Archived
  When intenta publicar un comentario
  Then el sistema rechaza la operación porque las interacciones solo aplican a artículos Published
  And el sistema permanece consistente sin crear el comentario ni notificaciones
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| SVC-02-BE | Customer-Supplier (downstream) | Evento in-process (ArticlePublished/ArticleArchived) + REST | Estado de artículos para filtrado de favoritos |
| SVC-03-BE | Customer-Supplier (upstream de moderación) | REST/HTTP (contrato de moderación) | Comentarios a moderar |
| SVC-01-BE | Customer-Supplier (downstream) | REST/HTTP | Identidad del usuario autenticado |

Traces: FR-11, FR-12, FR-13, FR-15; ASM-04 (resuelta por ADR-005); RSK-01; LIT-24, LIT-25.
