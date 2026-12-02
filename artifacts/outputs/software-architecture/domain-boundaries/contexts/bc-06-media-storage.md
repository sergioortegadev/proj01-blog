# Sistema de Gestión de Blog (Headless CMS + SSR) — BC-06: Media Storage (Almacenamiento de imágenes)

bc_id: BC-06
subdomain: Generic
capability: Subida, validación y almacenamiento de imágenes abstraído
fr_ids: [FR-21]
version: 1.0.0
session: proj-01
date: 2026-12-01T16:14:14Z
language: es
status: complete

---

## Ubiquitous Language

| term | definition | usage_in_context |
|------|------------|------------------|
| Imagen (Image) | Archivo de portada, contenido enriquecido o avatar con límite de 2 MB | FR-21, LIT-08 |
| StorageService | Interfaz de almacenamiento (patrón Adapter/Strategy) que abstrae el proveedor de archivos | FR-21, TERM-13 |
| Ruta física (Physical Path) | /images/YYYY/MM/DD/<uuid>.<ext> | LIT-10 |
| Límite de tamaño (Size Limit) | 2 MB máximo por imagen, validado en Frontend y Backend | LIT-08, NFR-06 |
| Validación MIME | Rechazo de archivos con MIME type no permitido | FR-23-AC-03 |
| Migración preparada (Prepared Migration) | La interfaz deja preparada la migración futura a AWS S3 sin tocar la lógica de negocio | FR-21, RSK-04 |

## Aggregate Roots

### Aggregate: StoredImage (Imagen almacenada)
- identity: imageId (uuid; LIT-10)
- invariants:
  - INV-01: ninguna imagen supera 2 MB (LIT-08) — source: FR-21-AC-01, NFR-06
  - INV-02: el MIME type del archivo pertenece al conjunto permitido (FR-23-AC-03)
  - INV-03: toda imagen se almacena en /images/YYYY/MM/DD/<uuid>.<ext> a través de la interfaz StorageService (LIT-10) — source: FR-21-AC-02
  - INV-04: el rechazo por tamaño excedido usa 400 Bad Request / 413 Payload Too Large (LIT-09) — source: FR-21-AC-01
- consistency_rules: la validación (tamaño + MIME) y el almacenamiento ocurren en la misma operación de subida; la ruta física se deriva de la fecha de subida
- lifecycle: creado por subida validada; referenciado por artículos (BC-02) y perfiles (BC-01); la migración a otro proveedor no altera el contrato

## Entities

| entity | description | identity | aggregate |
|--------|-------------|----------|-----------|
| StoredImage | Archivo de imagen almacenado con su ruta física | imageId (uuid) | StoredImage |
| UploadRequest | Petición de subida con validación de tamaño y MIME | uploadRequestId | StoredImage |

## Value Objects

| value_object | description | attributes | immutable: yes |
|--------------|-------------|------------|----------------|
| ImageSizeLimit | Límite de tamaño por imagen | 2 MB (LIT-08) | yes |
| StoragePath | Ruta física de almacenamiento | /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) | yes |
| MimeType | Tipo MIME permitido del archivo | conjunto permitido | yes |
| OversizeErrorCode | Códigos de error por imagen excedida | 400 Bad Request / 413 Payload Too Large (LIT-09) | yes |

## Domain Events

| event | direction | description | payload_fields |
|-------|-----------|-------------|----------------|
| ImageUploaded | produced | Imagen de hasta 2 MB almacenada vía StorageService | imageId, storagePath, mimeType, sizeBytes |
| ImageUploadRejected | produced | Subida rechazada por tamaño o MIME | uploadRequestId, reason, errorCode |

None consumed from other contexts identified from current requirements.

## Domain Services

| service | responsibility | stateless: yes |
|--------|----------------|----------------|
| ImageValidationService | Valida tamaño (2 MB) y MIME en Frontend y Backend | yes |
| StorageService | Interfaz Adapter/Strategy que abstrae el proveedor de archivos (local hoy, AWS S3 a futuro) | yes |

## Repositories

| repository | manages_aggregate | operations |
|------------|-------------------|------------|
| ImageRepository | StoredImage | save, findByImageId, delete |

## Validation Responsibilities

| type | layer | examples |
|------|-------|----------|
| Structural (API) | API | validación de tamaño (2 MB) y MIME en Frontend y Backend; rechazo 400/413 (LIT-09) |
| Business Rules (Domain) | Domain | límite de 2 MB por imagen, conjunto de MIME permitidos, ruta física derivada de la fecha |

## Consistency Boundaries

- Internal consistency: la validación y el almacenamiento son atómicos por subida
- External sync: ninguna — este BC expone rutas de imagen; los consumidores (BC-02, BC-01) referencian la ruta por identificador
- Transaction scope: una imagen por transacción; el almacenamiento físico es la operación de persistencia

## Domain Model Diagram (C4 PlantUML)

```plantuml
@startuml
!include <C4/C4_Component>
skinparam backgroundColor white
LAYOUT_WITH_LEGEND()
title Media Storage - Domain Model [Figure DM-06]

Container_Boundary(bc06, "Media Storage") {
  Component(agg, "StoredImage (Aggregate Root)", "Domain Model", "Imagen con ruta física y validación") #999999
  Component(vo, "StoragePath", "Value Object", "Ruta /images/YYYY/MM/DD/<uuid>.<ext>") #999999
  Component(svc, "ImageValidationService", "Service", "Valida tamaño 2 MB y MIME") #6db33f
  Component(svc2, "StorageService", "Service", "Interfaz Adapter/Strategy de almacenamiento") #6db33f
  Component(repo, "ImageRepository", "Data Access", "Registro de imágenes almacenadas") #999999
}

Rel(agg, repo, "persisted by")
Rel(svc, agg, "validates")
Rel(svc2, agg, "stores")

@enduml
```

## Event Flow Sequences

```plantuml
@startuml
skinparam backgroundColor white
title Media Storage - Subida validada de imagen [Figure EF-08]

participant "Author" as author
participant "Media Storage" as bc06
database "Local File Store" as store

author -> bc06: Upload Image (portada / contenido / avatar)
bc06 -> bc06: Validate size (2 MB) + MIME
bc06 -> store: Store at /images/YYYY/MM/DD/<uuid>.<ext>
bc06 --> author: ImageUploaded (storagePath)

@enduml
```

## Context-Specific NFRs

| nfr_id | category | target | source |
|--------|----------|--------|--------|
| NFR-06 | performance | 2 MB máximo por imagen (portada, contenido y avatar), validado en Frontend y Backend | PRD:NFR-06 |
| KPI-02 | security | 100% de subidas validadas en tamaño y MIME | PRD:KPI-02 |
| NFR-05 | security | validación MIME/tamaño en 100% de subidas de archivos | PRD:NFR-05 |
| NFR-02 | scalability | 1K TPS (derived-default: Generic) | derived-default |
| NFR-03 | availability | 99.5% (derived-default: Generic) | derived-default |

## Team Ownership

- suggested_team: Equipo de plataforma (backend)
- expertise_required: gestión de archivos, patrones Adapter/Strategy, validación de uploads

## Gherkin Specifications

```gherkin
Feature: Subida de imágenes con límite de 2 MB (FR-21)

  Scenario: Subida válida (Happy Path)
    Given una imagen de hasta 2 MB
    When se sube
    Then se almacena en /images/YYYY/MM/DD/<uuid>.<ext> a través de la interfaz StorageService

  Scenario: Imagen que excede el límite (Unhappy Path)
    Given una imagen de más de 2 MB
    When se intenta subir
    Then el frontend informa el límite, valida el peso antes de subir y muestra un error; el backend rechaza la petición con 400 Bad Request / 413 Payload Too Large
```

```gherkin
Feature: Validación MIME de archivos (FR-23-AC-03)

  Scenario: Archivo con MIME no permitido (Unhappy Path)
    Given un archivo con MIME type no permitido
    When se intenta subir
    Then la subida es rechazada por validación MIME/tamaño
```
