# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-04: User Interactions (Interacciones de usuario)

bc_id: BC-04
subdomain: Supporting
capability: Likes, favoritos, comentarios y notificaciones internas
fr_ids: [FR-11, FR-12, FR-13, FR-15]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Like | Preferencia de un usuario autenticado sobre un artículo Published; máximo 1 por usuario y artículo | FR-11, ASM-04 |
| Favorito (Favorite) | Artículo Published guardado en la lista personal del usuario | FR-12 |
| Comentario (Comment) | Publicación inmediata sin aprobación previa, con respuestas vía parentComment | FR-13, LIT-24 |
| Hilo (Thread) | Cadena de respuestas vinculadas mediante parentComment | FR-13-AC-02 |
| Notificación (Notification) | Mensaje interno (campanita) con recipient, type, referenceId, message, isRead | FR-15, LIT-25, TERM-12 |
| Campanita | Componente de notificaciones en la barra de navegación con contador de no leídas | TERM-12, FR-15-AC-02 |
| isRead | Marca de notificación leída | LIT-25, FR-15-AC-02 |

## Aggregate Roots

### Aggregate: Interaction (Interacción)
- identity: interactionId (usuario + artículo + tipo de interacción)
- invariants:
  - INV-01: un mismo usuario no puede dar más de 1 like al mismo artículo (FR-11-AC-01) — source: brief §5.1 (ASM-04: colección intermedia usuario-artículo)
  - INV-02: likes, favoritos y comentarios solo aplican a artículos Published (FR-11/12/13 depends_on FR-06)
  - INV-03: un artículo guardado como favorito desaparece de la lista cuando pasa a Archived o es eliminado (FR-12-AC-02)
  - INV-04: toda notificación tiene recipient, type, referenceId, message e isRead (LIT-25) — source: FR-15
- consistency_rules: el like y su contador se actualizan en la misma transacción; el filtrado de favoritos por estado se evalúa en cada lectura
- lifecycle: creado por el usuario autenticado; el like y el favorito son reversibles; el comentario se elimina por soft delete (moderación de BC-03)

### Aggregate: Comment (Comentario)
- identity: commentId
- invariants:
  - INV-05: el comentario se publica de forma inmediata sin aprobación previa (FR-13-AC-01) — source: brief §5.2
  - INV-06: una respuesta se vincula mediante parentComment y se visualiza en el hilo (FR-13-AC-02)
  - INV-07: la eliminación de un comentario es soft delete (isActive: false) preservando el hilo (FR-14-AC-01, LIT-24)
- consistency_rules: el comentario pertenece a un artículo Published; el hilo (parentComment) preserva integridad referencial
- lifecycle: creado por usuario autenticado; moderado (respondido/eliminado) por Author/Editor/Admin de BC-03

### Aggregate: Notification (Notificación)
- identity: notificationId
- invariants:
  - INV-08: al crearse un comentario se genera notificación para el autor del artículo y los editores/admins con mensaje descriptivo en español (FR-15-AC-01)
  - INV-09: la notificación tiene recipient, type, referenceId, message, isRead (LIT-25)
- consistency_rules: el contador de no leídas se deriva de las notificaciones con isRead: false del destinatario
- lifecycle: creada al publicarse un comentario; marcada como leída por el destinatario

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| Like | Registro de like usuario-artículo (colección intermedia, ASM-04) | userId + articleId | Interaction |
| Favorite | Registro de favorito usuario-artículo | userId + articleId | Interaction |
| Comment | Comentario con hilo de respuestas | commentId | Comment |
| Notification | Notificación interna con contador de no leídas | notificationId | Notification |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| InteractionType | Tipo de interacción | {like, favorite, comment} | yes |
| ParentComment | Referencia al comentario padre en el hilo | commentId | yes |
| NotificationType | Tipo de notificación | {comment_created} | yes |
| ReadState | Estado de lectura de la notificación | {isRead: boolean} | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| ArticleLiked | produced | Usuario autenticado dio like a un artículo Published | userId, articleId, likeCount |
| ArticleUnliked | produced | Usuario quitó su like | userId, articleId, likeCount |
| ArticleFavorited | produced | Usuario guardó un artículo Published en favoritos | userId, articleId |
| ArticleUnfavorited | produced | Usuario quitó un artículo de favoritos | userId, articleId |
| CommentCreated | produced | Comentario publicado de forma inmediata con respuestas vía parentComment | commentId, articleId, authorId, parentComment |
| NotificationCreated | produced | Notificación interna generada para autor y editores/admins | notificationId, recipient, type, referenceId, message, isRead |
| NotificationRead | produced | Usuario marcó notificaciones como leídas | notificationId, userId, isRead |

Consumed: ArticlePublished / ArticleArchived / ArticleDeactivated (de BC-02) — el filtrado de favoritos por estado reacciona a cambios de estado del artículo; CommentModerated (de BC-03) — la moderación opera sobre este contexto vía contrato.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| LikePolicyService | Garantiza 1 like por usuario y artículo (colección intermedia, ASM-04) | yes |
| FavoritesFilterService | Filtra la lista de favoritos por estado del artículo (solo Published visibles) | yes |
| NotificationDispatcher | Genera notificaciones al crearse comentarios, con mensaje descriptivo en español | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| InteractionRepository | Interaction | findLike, addLike, removeLike, addFavorite, removeFavorite, listFavoritesByUser |
| CommentRepository | Comment | findByArticle, findThread, save, softDelete |
| NotificationRepository | Notification | findByRecipient, countUnread, markAsRead, save |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | presencia de contenido de comentario, validación estricta de DTOs, referencia válida de parentComment |
| Business Rules (Domain) | Domain | 1 like por usuario y artículo (ASM-04), interacción solo sobre artículos Published, notificación inmediata sin aprobación previa, filtrado de favoritos por estado |

## Consistency Boundaries

- Internal consistency: la garantía de 1 like por usuario es transaccional dentro del agregado Interaction; el hilo de comentarios es consistente dentro del agregado Comment
- External sync: los favoritos reaccionan al estado del artículo (BC-02) mediante eventos; la moderación (BC-03) opera sobre comentarios vía contrato; las notificaciones se disparan al crearse comentarios (FR-15 depends_on FR-13)
- Transaction scope: una interacción o un comentario por transacción; la notificación se genera en el mismo flujo del comentario (consistencia eventual aceptable para la campanita)

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title User Interactions - Domain Model [Figure DM-04]

Container_Boundary(bc04, "User Interactions") {
  Component(agg, "Interaction (Aggregate Root)", "Domain Model", "Likes y favoritos con garantía 1 por usuario") #6db33f
  Component(agg2, "Comment (Aggregate Root)", "Domain Model", "Comentarios inmediatos con hilos") #6db33f
  Component(agg3, "Notification (Aggregate Root)", "Domain Model", "Notificaciones internas con isRead") #6db33f
  Component(vo, "ParentComment", "Value Object", "Referencia al comentario padre del hilo") #999999
  Component(svc, "LikePolicyService", "Service", "Garantiza 1 like por usuario y artículo") #6db33f
  Component(svc2, "NotificationDispatcher", "Service", "Genera notificaciones al crearse comentarios") #6db33f
  Component(repo, "InteractionRepository", "Data Access", "Persistencia de likes y favoritos") #999999
  Component(repo2, "CommentRepository", "Data Access", "Persistencia de comentarios") #999999
  Component(repo3, "NotificationRepository", "Data Access", "Persistencia de notificaciones") #999999
}

Rel(agg, repo, "persisted by")
Rel(agg2, repo2, "persisted by")
Rel(agg3, repo3, "persisted by")
Rel(agg2, vo, "references")
Rel(svc, agg, "enforces policy on")
Rel(svc2, agg3, "creates")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title User Interactions - Comentario y notificación [Figure EF-04]

participant "Usuario autenticado" as user
participant "User Interactions" as bc04
queue "Async Channel" as channel
participant "Identity & Access" as bc01

user -> bc04: Post Comment (article Published)
bc04 -> bc04: Publish immediately (no approval)
bc04 -> channel: Publish CommentCreated
channel -> bc04: Receive CommentCreated
bc04 -> bc01: Resolve recipients (article author, editors, admins)
bc04 -> bc04: Create Notification (isRead=false)

@enduml
```

```plantuml
@startuml
skinparam backgroundColor white
title User Interactions - Filtrado de favoritos por estado [Figure EF-05]

participant "Content Authoring" as bc02
queue "Async Channel" as channel
participant "User Interactions" as bc04

bc02 -> channel: Publish ArticleArchived
channel -> bc04: Receive ArticleArchived
bc04 -> bc04: Filter favorites (only Published visible)

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-04 | usability | Mobile-First y UI en español en las vistas de interacción | PRD:NFR-04 |
| NFR-02 | scalability | 5K TPS (derived-default: Supporting) | derived-default |
| NFR-03 | availability | 99.9% (derived-default: Supporting) | derived-default |

## Team Ownership

- suggested_team: Equipo de interacción (backend + frontend)
- expertise_required: modelado de interacciones, consistencia de contadores, notificaciones en tiempo casi real

## Gherkin Specifications

```gherkin
Feature: Likes con garantía de 1 por usuario (FR-11)

  Scenario: Like único por usuario (Happy Path)
    Given un usuario autenticado (Reader, Author, Editor o Admin)
    When da like a un artículo Published
    Then el like se registra y el contador se incrementa; un mismo usuario no puede dar más de 1 like al mismo artículo

  Scenario: Like duplicado (Unhappy Path)
    Given un usuario que ya dio like a un artículo
    When intenta dar otro like al mismo artículo
    Then la operación es rechazada y el contador no se duplica
```

```gherkin
Feature: Comentarios inmediatos con hilos (FR-13)

  Scenario: Publicación inmediata con respuesta (Happy Path)
    Given un usuario autenticado
    When publica un comentario en un artículo Published
    Then el comentario se publica de forma inmediata sin aprobación previa y admite respuestas vía parentComment

  Scenario: Comentario sobre artículo no publicado (Unhappy Path)
    Given un artículo en estado Draft o Archived
    When se intenta publicar un comentario
    Then la operación es rechazada porque solo se comenta sobre artículos Published
```
