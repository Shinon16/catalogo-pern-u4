# Entrega 2 · CRUD completo y probado (HU02, HU03, HU04)

## HU02 · Registrar un producto
- `POST /api/products` con DTO de entrada (`name`, `price`, `image`) validado con **Zod** (`backend/src/dtos/product.dto.js`).
- Nombre: se quitan espacios y no puede quedar vacío. Precio: número positivo, máximo 2 decimales. Imagen: URL `http(s)`. Campos extra: rechazados.
- Consulta parametrizada `INSERT ... RETURNING`. Respuesta **201** con cabecera `Location`.
- React: formulario en `/productos/nuevo`; muestra el error de cada campo que devuelve la API.

**Aceptación:** alta válida → 201, aparece en la lista y persiste al recargar ✅ · precio inválido desde Postman → 400 y no crea registro ✅

## HU03 · Editar un producto
- `GET /api/products/:id` carga el producto; `PUT /api/products/:id` guarda el formulario completo.
- React: página `/productos/:id` con el formulario y la tarjeta **"Último dato confirmado"**, que solo cambia cuando la API responde 200.

**Aceptación:** edición válida → 200 y persiste al recargar ✅ · id inexistente → 404 ✅ · si falla, la vista muestra el error y conserva el último dato confirmado ✅

## HU04 · Eliminar un producto
- `DELETE /api/products/:id` devuelve el producto eliminado.
- React: botón **Eliminar** con ventana de confirmación (Cancelar / Sí, eliminar).

**Aceptación:** cancelar conserva el producto ✅ · confirmar → 200 y desaparece, también tras recargar ✅ · id que ya no existe → 404 ✅ · caso automatizado ✅

## Pruebas
| Tipo | Comando | Resultado |
|------|---------|-----------|
| Jest + Supertest (unitarias e integración con PostgreSQL) | `npm test` | 51/51 |
| Postman / Newman (flujo CRUD encadenado con `productId`) | `npm run test:postman` | 27 peticiones, 60/60 aserciones |

Evidencias en [`evidencias/entrega2/`](evidencias/entrega2/). Códigos de error en [api-errores.md](api-errores.md).

## Liberaciones
| Historia | Rama | Etiqueta |
|----------|------|----------|
| HU02 | `feature/hu02-alta` | `u4-j2` |
| HU03 | `feature/hu03-editar` | `u4-j3` |
| HU04 | `feature/hu04-eliminar` | `u4-j4` |
