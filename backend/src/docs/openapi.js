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

const validationError = {
  description: "Datos inválidos (validación con Zod)",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
      example: {
        error: {
          status: 400,
          code: "VALIDATION_ERROR",
          message: "Los datos enviados no son válidos",
          details: [{ field: "price", message: "El precio debe ser mayor que 0" }]
        }
      }
    }
  }
};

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
      },
      post: {
        tags: ["Productos"],
        summary: "HU02 · Registrar un producto",
        description:
          "Crea un producto. El cuerpo se valida con Zod (DTO): `name` texto no vacío (se quitan espacios), " +
          "`price` número positivo con máximo 2 decimales, `image` URL http(s). No se aceptan otros campos.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductInput" },
              example: { name: "Teclado mecánico", price: 1250.5, image: "https://example.com/teclado.jpg" }
            }
          }
        },
        responses: {
          201: {
            description: "Producto creado. La cabecera Location apunta al nuevo recurso.",
            content: { "application/json": { example: { data: { id: 3, name: "Teclado mecánico", price: 1250.5, image: "https://example.com/teclado.jpg" } } } }
          },
          400: validationError,
          405: errorSchema(405, "METHOD_NOT_ALLOWED", "El método no está permitido en esta ruta"),
          415: errorSchema(415, "UNSUPPORTED_MEDIA_TYPE", "El cuerpo debe enviarse como application/json"),
          500: errorSchema(500, "INTERNAL_ERROR", "Ocurrió un error interno en el servidor"),
          503: errorSchema(503, "DATABASE_UNAVAILABLE", "La base de datos no está disponible. Intenta más tarde")
        }
      }
    },
    "/api/products/{id}": {
      parameters: [
        { name: "id", in: "path", required: true, description: "Identificador del producto (entero positivo)", schema: { type: "integer", minimum: 1 } }
      ],
      get: {
        tags: ["Productos"],
        summary: "HU03 · Consultar un producto por id",
        responses: {
          200: {
            description: "Producto encontrado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } }
          },
          400: errorSchema(400, "INVALID_ID", "El id del producto no es válido"),
          404: errorSchema(404, "PRODUCT_NOT_FOUND", "No existe un producto con id 999"),
          503: errorSchema(503, "DATABASE_UNAVAILABLE", "La base de datos no está disponible. Intenta más tarde")
        }
      },
      put: {
        tags: ["Productos"],
        summary: "HU03 · Editar un producto (formulario completo)",
        description: "Reemplaza name, price e image. Se exigen los tres campos con las mismas reglas del alta.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" }, example: { name: "Audífonos con cancelación de ruido", price: 1099, image: "https://example.com/a2.jpg" } } }
        },
        responses: {
          200: {
            description: "Producto actualizado",
            content: { "application/json": { schema: { type: "object", properties: { data: { $ref: "#/components/schemas/Product" } } } } }
          },
          400: validationError,
          404: errorSchema(404, "PRODUCT_NOT_FOUND", "No existe un producto con id 999"),
          415: errorSchema(415, "UNSUPPORTED_MEDIA_TYPE", "El cuerpo debe enviarse como application/json"),
          503: errorSchema(503, "DATABASE_UNAVAILABLE", "La base de datos no está disponible. Intenta más tarde")
        }
      },
      delete: {
        tags: ["Productos"],
        summary: "HU04 · Eliminar un producto",
        responses: {
          200: {
            description: "Producto eliminado (se devuelve el registro borrado)",
            content: { "application/json": { example: { data: { id: 2, name: "Reloj inteligente", price: 1499.5, image: "https://example.com/reloj.jpg" }, message: "Se eliminó el producto 2" } } }
          },
          400: errorSchema(400, "INVALID_ID", "El id del producto no es válido"),
          404: errorSchema(404, "PRODUCT_NOT_FOUND", "No existe un producto con id 2"),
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
      ProductInput: {
        type: "object",
        additionalProperties: false,
        required: ["name", "price", "image"],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 255, example: "Teclado mecánico" },
          price: { type: "number", exclusiveMinimum: 0, maximum: 99999999.99, multipleOf: 0.01, example: 1250.5 },
          image: { type: "string", format: "uri", maxLength: 500, pattern: "^https?://", example: "https://example.com/teclado.jpg" }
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
