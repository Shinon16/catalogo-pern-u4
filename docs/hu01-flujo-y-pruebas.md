# HU01 · Consultar el catálogo

> Como visitante, quiero ver los productos disponibles para conocer su nombre, precio e imagen.

## Flujo de la consulta (React → Express → PostgreSQL)

```text
React (App.jsx)              Express (API REST)                              PostgreSQL
───────────────              ──────────────────                              ──────────
useEffect al cargar ─GET /api/products─▶ app.js (helmet, cors, morgan, json)
                                          └▶ products.routes.js
                                              └▶ products.controller.js  getProducts()
                                                  └▶ products.repository.js findAll()
                                                      └▶ db.js query() ─SELECT id,name,price,image─▶ tabla products
                                                                       ◀──────── filas ────────────
                    ◀── 200 { data: [...] } ── (price convertido a número)
setProductos(data) → muestra nombre, precio e imagen
                     o "no hay productos" si data = []
                     o el mensaje de error si la API responde 4xx/5xx
```

1. **React** monta `App` y en `useEffect` llama con **Axios** a `GET ${VITE_API_URL}/api/products`.
2. **Express** recibe la petición. `helmet` agrega encabezados de seguridad, `cors` solo permite el origen de React (`FRONTEND_ORIGIN`) y `morgan` registra método, ruta, código y tiempo.
3. La **ruta** delega en el **controlador** `getProducts`, que pide los datos al **repositorio**.
4. El **repositorio** ejecuta una consulta parametrizada mediante `db.js` (Neon con `@neondatabase/serverless`, o PostgreSQL local con `pg` para pruebas).
5. Express responde **200** con `{ "data": [ ... ] }`; con la tabla vacía, **200** con `{ "data": [] }`.
6. Si algo falla, el controlador pasa el error al **manejador central** (`middlewares/errors.js`), que responde con un código estándar: 503 si la base no está disponible, 500 si es un error inesperado, 404 si la ruta no existe y 400 si el JSON está mal formado. Ver [api-errores.md](api-errores.md).
7. **React** guarda la lista en el estado. Muestra "Cargando productos...", el catálogo, "Por el momento no hay productos disponibles." o el mensaje de error con su código HTTP.

## Preparar la base de datos

```bash
cd backend
cp .env.example .env          # pegar el DATABASE_URL de Neon
npm install
npm run db:schema             # crea la tabla products (database/schema.sql)
npm run db:seed               # inserta 2 productos de ejemplo (database/seed.sql)
npm run db:reset              # vacía la tabla (para probar el catálogo vacío)
```

## Pruebas

| Tipo | Herramienta | Comando | Evidencia |
|------|-------------|---------|-----------|
| Automatizadas (API) | Jest + Supertest | `npm test` | `evidencias/hu01/10-jest-supertest.txt` |
| Manuales / colección | Postman (o Newman en terminal) | Importar `docs/postman/catalogo-pern.postman_collection.json` · `npm run test:postman` | `evidencias/hu01/05-…`, `06-…` |
| Documentación interactiva | Swagger UI | abrir `http://localhost:3000/api/docs` | `evidencias/hu01/04-swagger-ui.png` |
| Interfaz | Navegador | `npm run dev` en frontend | `evidencias/hu01/01-…`, `02-…`, `03-…` |

Las pruebas de integración con PostgreSQL real solo se ejecutan si existe `TEST_DATABASE_URL` (una base de **pruebas**, porque vacían la tabla).

## Criterios de aceptación

| # | Criterio | Resultado | Evidencia |
|---|----------|-----------|-----------|
| 1 | Con dos productos en PostgreSQL la API responde 200 | ✅ 200 con 2 productos | Newman, Jest, `09-respuestas-http.txt` |
| 2 | React muestra ambos (nombre, precio, imagen) | ✅ | `01-react-dos-productos.png` |
| 3 | Con la tabla vacía la API responde 200 con `data: []` | ✅ | Newman vacío, Jest, `09-respuestas-http.txt` |
| 4 | La vista muestra un estado vacío | ✅ | `02-react-catalogo-vacio.png` |
| 5 | Fallas con código estándar (400, 404, 500, 503) | ✅ | Jest, Newman, `03-react-error-503.png` |
