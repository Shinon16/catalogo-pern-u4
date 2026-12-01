# Códigos de error de la API

Todas las fallas responden con un código HTTP estándar y el mismo formato JSON, para que el frontend y quien use la API sepan **por qué** falló:

```json
{
  "error": {
    "status": 404,
    "code": "ROUTE_NOT_FOUND",
    "message": "No existe la ruta GET /api/productos"
  }
}
```

- `status`: el código HTTP (igual al de la respuesta).
- `code`: identificador fijo y legible del error (no cambia aunque cambie el mensaje).
- `message`: explicación en español para el usuario.
- `details` (opcional): lista de campos inválidos (se usará en las validaciones con Zod de HU02 y HU03).

| HTTP | `code` | Cuándo ocurre | Por qué ese código |
|------|--------|---------------|--------------------|
| 400 Bad Request | `INVALID_JSON` | El cuerpo enviado no es un JSON válido | El error es del cliente: la petición está mal formada |
| 400 Bad Request | `VALIDATION_ERROR` | El DTO no pasa Zod: nombre vacío, precio no positivo o con más de 2 decimales, URL inválida, campos faltantes o extra | El cliente envió datos que no cumplen las reglas; `details` dice qué campo falló |
| 400 Bad Request | `INVALID_ID` | `:id` no es un entero positivo (`abc`, `0`, `-3`, `1.5`) | El identificador de la URL está mal formado |
| 400 Bad Request | `CONSTRAINT_VIOLATION` | PostgreSQL rechaza el dato por una restricción (CHECK, rango, NOT NULL) | Segunda barrera: la base protege la integridad aunque falle otra validación |
| 404 Not Found | `ROUTE_NOT_FOUND` | La ruta no existe | El recurso solicitado no existe en la API |
| 404 Not Found | `PRODUCT_NOT_FOUND` | El producto con ese id no existe (editar, consultar o eliminar) | El recurso concreto no existe |
| 405 Method Not Allowed | `METHOD_NOT_ALLOWED` | La ruta existe pero el método no (p. ej. `PATCH`); incluye la cabecera `Allow` | Indica qué métodos sí acepta la ruta |
| 413 Payload Too Large | `PAYLOAD_TOO_LARGE` | El cuerpo supera 100 kB | Protege al servidor de peticiones demasiado grandes |
| 415 Unsupported Media Type | `UNSUPPORTED_MEDIA_TYPE` | POST/PUT sin `Content-Type: application/json` | La API solo entiende JSON |
| 500 Internal Server Error | `INTERNAL_ERROR` | Falla inesperada del servidor | Error del servidor; no se exponen detalles internos al cliente |
| 503 Service Unavailable | `DATABASE_UNAVAILABLE` | PostgreSQL no responde (caído, sin red, credenciales) | El servicio está temporalmente no disponible; el cliente puede reintentar |

Respuestas de éxito: **200** (consultar, editar, eliminar) y **201 Created** con cabecera `Location` (alta).

Ejemplo de error de validación:

```json
{
  "error": {
    "status": 400,
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos",
    "details": [
      { "field": "price", "message": "El precio debe ser mayor que 0" },
      { "field": "image", "message": "La imagen debe ser una URL válida que empiece con http:// o https://" }
    ]
  }
}
```

Códigos que se agregarán en INV01 (login y roles): **401** `UNAUTHORIZED` (sin sesión) y **403** `FORBIDDEN` (sin permiso).

El manejo está centralizado en `backend/src/middlewares/errors.js` y la validación en `backend/src/middlewares/validate.js` y `backend/src/dtos/product.dto.js`.
