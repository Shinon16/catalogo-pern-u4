# Catálogo de productos PERN

Proyecto de Ingeniería de Software (TecNM Celaya, Unidad 4). Aplicación para consultar, crear, editar y eliminar productos de un catálogo.

| Componente | Responsabilidad |
|------------|-----------------|
| React + Vite + Axios + React Router + Zustand | Presenta el catálogo y los formularios; Zustand comparte el estado del catálogo |
| API REST en Express | Recibe la petición, valida, ejecuta la operación y responde JSON |
| PostgreSQL en Neon | Almacena los productos y aplica las restricciones del esquema |

## Estructura

```text
backend/
  database/schema.sql   esquema de la tabla products
  database/seed.sql     dos productos de ejemplo
  scripts/db.js         prepara la base (schema, seed, reset)
  src/app.js            aplicación Express (middlewares, rutas, errores)
  src/server.js         arranca el servidor
  src/db.js             conexión (Neon o PostgreSQL local), consultas parametrizadas
  src/routes/           rutas REST
  src/controllers/      controladores
  src/repositories/     acceso a datos (SQL)
  src/dtos/             DTO de entrada validado con Zod
  src/middlewares/      validación (Zod, id, JSON) y manejo central de errores
  src/docs/openapi.js   documentación OpenAPI (Swagger)
  tests/                pruebas Jest + Supertest
frontend/               React + Vite
  src/api/              cliente Axios de la API
  src/store/            estado del catálogo (Zustand)
  src/pages/            catálogo, alta y página de producto (React Router)
  src/components/       tarjeta, formulario y confirmación
docs/                   flujo, pruebas de aceptación, colección de Postman y evidencias
```

## Equipo

- Acosta Alvarez Alexis
- Alejos Macías Pablo Alexander
- Moreno Medrano Paul
- Páramo Bautista Christian Raúl

Docente: José Guillermo Fierro Mendoza

## Requisitos

- Node.js 20 o superior y npm
- Una base de datos PostgreSQL en [Neon](https://neon.tech) (o PostgreSQL local para pruebas: `DATABASE_URL=postgresql://usuario:clave@localhost:5432/catalogo`)

## Variables de entorno

**backend/.env** (copiar de `backend/.env.example`)

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Cadena de conexión de Neon (`postgresql://...?sslmode=require`) |
| `PORT` | Puerto de la API (por defecto `3000`) |
| `FRONTEND_ORIGIN` | Origen permitido por CORS (por defecto `http://localhost:5173`) |

**frontend/.env** (copiar de `frontend/.env.example`)

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL base de la API (por defecto `http://localhost:3000`) |

Los archivos `.env` no se suben a Git.

## Preparar PostgreSQL

```bash
cd backend
npm install
npm run db:schema   # crea la tabla products
npm run db:seed     # inserta dos productos de ejemplo
# npm run db:reset  # vacía la tabla (para probar el catálogo vacío)
```

## Ejecutar en local

Terminal 1 (API):

```bash
cd backend
npm run dev
```

Terminal 2 (interfaz):

```bash
cd frontend
npm install
npm run dev
```

Abrir la dirección que muestra Vite (normalmente http://localhost:5173).

## Endpoints

| Método | Ruta | Historia | Descripción | Respuestas |
|--------|------|----------|-------------|------------|
| GET | `/health` | — | Comprueba que la API funciona | 200 |
| GET | `/api/docs` | — | Documentación interactiva (Swagger UI) | 200 |
| GET | `/api/products` | HU01 | Lista los productos | 200, 503 |
| POST | `/api/products` | HU02 | Registra un producto (validado con Zod) | 201, 400, 415, 503 |
| GET | `/api/products/:id` | HU03 | Consulta un producto | 200, 400, 404, 503 |
| PUT | `/api/products/:id` | HU03 | Edita un producto (formulario completo) | 200, 400, 404, 415, 503 |
| DELETE | `/api/products/:id` | HU04 | Elimina un producto | 200, 400, 404, 503 |

Cuerpo de POST y PUT (DTO validado con Zod): `name` texto no vacío (se quitan espacios, máx. 255), `price` número mayor que 0 con máximo 2 decimales, `image` URL `http://` o `https://` (máx. 500). Cualquier otro campo se rechaza.

Los errores siempre responden `{ "error": { "status", "code", "message" } }`. Lista completa en [docs/api-errores.md](docs/api-errores.md).

## Documentación de la API (Swagger)

Con el backend encendido abrir **http://localhost:3000/api/docs**. Desde ahí se puede probar cada endpoint con *Try it out*.

## Pruebas

```bash
cd backend
npm test               # Jest + Supertest
npm run test:postman   # colección de Postman con Newman (la API debe estar encendida)
```

Para incluir las pruebas de integración con PostgreSQL real, definir `TEST_DATABASE_URL` con una base de **pruebas** (estas pruebas vacían la tabla).

La colección de Postman está en `docs/postman/catalogo-pern.postman_collection.json` (Postman → Import).

## Historias y liberaciones

| Jornada | Historia | Etiqueta | Documentación |
|---------|----------|----------|---------------|
| 1 | HU01 · Consultar catálogo | `u4-j1` | [docs/hu01-flujo-y-pruebas.md](docs/hu01-flujo-y-pruebas.md) |
| 2 | HU02 · Dar de alta | `u4-j2` | [docs/entrega2-crud-y-pruebas.md](docs/entrega2-crud-y-pruebas.md) |
| 3 | HU03 · Editar | `u4-j3` | [docs/entrega2-crud-y-pruebas.md](docs/entrega2-crud-y-pruebas.md) |
| 4 | HU04 · Eliminar | `u4-j4` | [docs/entrega2-crud-y-pruebas.md](docs/entrega2-crud-y-pruebas.md) |
| 5 | HU05 · Catálogo publicado | `u4-j5` | pendiente |
