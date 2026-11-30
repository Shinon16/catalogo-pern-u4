# HU01 · Consultar el catálogo

> Como visitante, quiero ver los productos disponibles para conocer su nombre, precio e imagen.

## Flujo de la consulta (React → Express → PostgreSQL)

```text
React (App.jsx)                Express (API REST)                      PostgreSQL (Neon)
───────────────                ──────────────────                      ─────────────────
useEffect al cargar  ──GET /api/products──▶  products.routes.js
                                              └─▶ products.controller.js
                                                   getProducts()  ──SELECT id, name, price, image──▶ tabla products
                                                                  ◀────────── filas ──────────────
                     ◀── 200 { data: [...] } ──  convierte price a número
setProductos(data)
muestra nombre, precio e imagen
(o "no hay productos" si data = [])
```

1. **React** monta `App` y en `useEffect` llama con **Axios** a `GET ${VITE_API_URL}/api/products`.
2. **Express** recibe la petición. `cors` solo permite el origen de React (`FRONTEND_ORIGIN`), `helmet` agrega encabezados de seguridad y `morgan` registra método, ruta y código HTTP.
3. La ruta `products.routes.js` delega en el controlador `getProducts`.
4. El controlador ejecuta la consulta con `@neondatabase/serverless` contra la tabla `products` en **Neon**.
5. Express responde `200` con `{ "data": [ ... ] }`. Si la tabla está vacía responde `200` con `{ "data": [] }`. Si falla la base responde `500` con un mensaje de error.
6. React guarda la lista en el estado y muestra cada producto. Mientras carga muestra "Cargando productos..."; con la lista vacía, "Por el momento no hay productos disponibles"; si hay error, un mensaje de error.

## Preparar la base de datos

```bash
cd backend
cp .env.example .env          # y pegar el DATABASE_URL de Neon
npm install
npm run db:schema             # crea la tabla products (database/schema.sql)
npm run db:seed               # inserta 2 productos de ejemplo (database/seed.sql)
```

## Pruebas de aceptación

| # | Caso | Cómo se prueba | Resultado esperado | Evidencia |
|---|------|----------------|--------------------|-----------|
| 1 | Dos productos en PostgreSQL | `npm run db:seed` y luego Postman → *HU01 - Consultar catálogo* | `200` y `data` con 2 productos | `evidencias/hu01/01-postman-dos-productos.png` |
| 2 | React muestra ambos | Abrir el frontend (`npm run dev`) | Se ven nombre, precio e imagen de los 2 | `evidencias/hu01/02-react-catalogo.png` |
| 3 | Tabla vacía (API) | `npm run db:reset` y repetir la petición en Postman | `200` y `{ "data": [] }` | `evidencias/hu01/03-postman-vacio.png` |
| 4 | Tabla vacía (React) | Recargar el frontend | Mensaje "Por el momento no hay productos disponibles." | `evidencias/hu01/04-react-vacio.png` |
| 5 | Registros en PostgreSQL | Consola SQL de Neon: `SELECT * FROM products;` | Se ven los 2 registros | `evidencias/hu01/05-neon-registros.png` |

La colección de Postman está en `docs/postman/catalogo-pern.postman_collection.json` (Importar → archivo). Incluye pruebas automáticas que revisan el código 200 y la forma de cada producto.

Después de las capturas de los casos 3 y 4, volver a cargar los datos con `npm run db:seed`.
