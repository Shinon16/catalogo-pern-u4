// Especificación OpenAPI 3 de la API del catálogo.
// Se muestra en http://localhost:3000/api/docs (Swagger UI).

const errorSchema = (status, code, message) => ({
  description: message,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
      example: { error: { status, code, message } }
    }
  }
});

export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "API Catálogo de productos PERN",
    version: "1.0.0",
    description:
      "API REST del catálogo (Express + PostgreSQL en Neon). " +
      "Todas las respuestas son JSON. Los errores siempre tienen la forma " +
      "`{ error: { status, code, message } }` y usan códigos HTTP estándar."
  },
  servers: [{ url: "http://localhost:3000", description: "Local" }],
  tags: [
    { name: "Sistema", description: "Estado del servidor" },
    { name: "Productos", description: "Catálogo de productos" }
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Sistema"],
        summary: "Comprobar que la API está en línea",
        responses: {
          200: {
            description: "La API responde",
            content: {
              "application/json": {
                example: { message: "Backend funcionando correctamente" }
              }
            }
          }
        }
      }
    },
    "/api/products": {
      get: {
        tags: ["Productos"],
        summary: "HU01 · Consultar el catálogo",
        description:
          "Devuelve todos los productos ordenados por id. Si la tabla está vacía responde 200 con `data: []`.",
        responses: {
          200: {
            description: "Lista de productos (puede estar vacía)",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/Product" } }
                  }
                },
                examples: {
                  conProductos: {
                    summary: "Dos productos",
                    value: {
                      data: [
                        { id: 1, name: "Audífonos inalámbricos", price: 899, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" },
                        { id: 2, name: "Reloj inteligente", price: 1499.5, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" }
                      ]
                    }
                  },
                  vacio: { summary: "Catálogo vacío", value: { data: [] } }
                }
              }
            }
          },
          500: errorSchema(500, "INTERNAL_ERROR", "Ocurrió un error interno en el servidor"),
          503: errorSchema(503, "DATABASE_UNAVAILABLE", "La base de datos no está disponible. Intenta más tarde")
        }
      }
    }
  },
  components: {
    schemas: {
      Product: {
        type: "object",
        required: ["id", "name", "price", "image"],
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Audífonos inalámbricos" },
          price: { type: "number", format: "float", minimum: 0.01, example: 899 },
          image: { type: "string", format: "uri", example: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" }
        }
      },
      Error: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              status: { type: "integer", example: 404 },
              code: { type: "string", example: "ROUTE_NOT_FOUND" },
              message: { type: "string", example: "No existe la ruta GET /api/productos" },
              details: { type: "array", items: { type: "object" } }
            }
          }
        }
      }
    },
    responses: {
      NotFound: errorSchema(404, "ROUTE_NOT_FOUND", "No existe la ruta solicitada")
    }
  }
};
