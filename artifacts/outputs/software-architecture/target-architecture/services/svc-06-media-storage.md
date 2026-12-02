# Sistema de Gestión de Blog — SVC-06: Media Storage

## service_card

| Attribute | Value |
|---|---|
| service_id | SVC-06-BE |
| bounded_context | BC-06: Media Storage |
| subdomain_type | Generic |
| responsibility | Validación y almacenamiento de imágenes abstraído tras la interfaz StorageService (patrón Adapter/Strategy) |
| api_contract | /api/v1/images (POST subida multipart, GET servido estático) — REST/HTTP; ruta física /images/YYYY/MM/DD/<uuid>.<ext> (LIT-10) |
| data_ownership | StoredImage (registro de imágenes en colección propia del store documental compartido, ADR-005); archivos en volumen persistente local |
| dependencies | Ninguna upstream (Open Host Service hacia SVC-02-BE y SVC-01-BE) |
| technology_stack | NestJS 12.x, MongoDB 9.x + Mongoose 9.x (registro), almacenamiento local en volumen Docker detrás de StorageService (Adapter/Strategy, ADR-012; preparado para AWS S3), class-validator + validación MIME |
| nfr_targets | Límite 2 MB por imagen (NFR-06, LIT-08); validación MIME/tamaño 100% (KPI-02); 1K TPS; 99.5% disponibilidad (derived-default, OQ-6fe32970); volúmenes persistentes (RSK-04); upload logs |
| team_ownership | Equipo de plataforma |

## horizontal_slicing

- [SVC-06-BE]: Validación MIME + 2 MB, almacenamiento vía interfaz StorageService (Adapter local hoy, S3 a futuro), registro de imágenes, exposición de rutas a consumidores

No hybrid services.

## gherkin_scenarios

### happy_path

```gherkin
Scenario: Subida de imagen válida
  Given una imagen de portada de hasta 2 MB con MIME permitido
  When se sube a través de la interfaz StorageService
  Then se almacena en /images/YYYY/MM/DD/<uuid>.<ext> y se registra en el store
  And la ruta queda disponible para el editor y el perfil
```

### unhappy_path

```gherkin
Scenario: Imagen que excede el límite
  Given una imagen de más de 2 MB o con MIME no permitido
  When se intenta subir
  Then el backend rechaza la petición con 400 Bad Request / 413 Payload Too Large
  And el sistema permanece consistente sin almacenar el archivo
```

## dependency_map

| depends_on | relationship_type | protocol | data_exchanged |
|---|---|---|---|
| — (upstream provider) | Open Host Service (upstream) | REST/HTTP | Rutas de imagen hacia SVC-02-BE (editor/portada) y SVC-01-BE (avatar) |

Traces: FR-21; NFR-06, KPI-02; RSK-04; LIT-08, LIT-09, LIT-10; BD-04; AG-01/OQ-5fa313b6 (StorageService precede al editor en la construcción).
