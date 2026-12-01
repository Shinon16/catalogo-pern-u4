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
| 404 Not Found | `ROUTE_NOT_FOUND` | La ruta o el método no existen | El recurso solicitado no existe en la API |
| 413 Payload Too Large | `PAYLOAD_TOO_LARGE` | El cuerpo supera 100 kB | Protege al servidor de peticiones demasiado grandes |
| 500 Internal Server Error | `INTERNAL_ERROR` | Falla inesperada del servidor | Error del servidor; no se exponen detalles internos al cliente |
| 503 Service Unavailable | `DATABASE_UNAVAILABLE` | PostgreSQL no responde (caído, sin red, credenciales) | El servicio está temporalmente no disponible; el cliente puede reintentar |

Códigos que se agregarán en las siguientes historias:

| HTTP | `code` | Historia |
|------|--------|----------|
| 201 Created | — | HU02: alta correcta |
| 400 Bad Request | `VALIDATION_ERROR` | HU02/HU03: nombre vacío, precio no positivo, URL inválida (Zod) |
| 404 Not Found | `PRODUCT_NOT_FOUND` | HU03/HU04: el id no existe |
| 401 / 403 | `UNAUTHORIZED` / `FORBIDDEN` | INV01: sin sesión / sin permiso |

El manejo está centralizado en `backend/src/middlewares/errors.js`.
