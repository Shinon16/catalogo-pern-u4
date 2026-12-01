// Pruebas de la API con un repositorio FALSO (no usa base de datos).
// Verifican códigos HTTP y forma de las respuestas de HU01.
import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../src/app.js";

const dosProductos = [
  { id: 1, name: "Audífonos inalámbricos", price: 899, image: "https://example.com/a.jpg" },
  { id: 2, name: "Reloj inteligente", price: 1499.5, image: "https://example.com/b.jpg" }
];

// Evita ensuciar la salida con los console.error esperados del manejador de errores
beforeAll(() => jest.spyOn(console, "error").mockImplementation(() => {}));
afterAll(() => console.error.mockRestore());

function appCon(findAll) {
  return createApp({ productsRepository: { findAll } });
}

describe("HU01 · GET /api/products (repositorio simulado)", () => {
  test("con dos productos responde 200 y los dos productos", async () => {
    const res = await request(appCon(async () => dosProductos)).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toEqual({ data: dosProductos });
  });

  test("con la tabla vacía responde 200 con data: []", async () => {
    const res = await request(appCon(async () => [])).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [] });
  });

  test("si la base de datos no está disponible responde 503", async () => {
    const caida = Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" });
    const res = await request(appCon(async () => { throw caida; })).get("/api/products");
    expect(res.status).toBe(503);
    expect(res.body.error).toMatchObject({ status: 503, code: "DATABASE_UNAVAILABLE" });
  });

  test("ante un error inesperado responde 500 sin exponer detalles internos", async () => {
    const res = await request(appCon(async () => { throw new Error("detalle secreto"); })).get("/api/products");
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe("INTERNAL_ERROR");
    expect(JSON.stringify(res.body)).not.toMatch(/detalle secreto/);
  });
});

describe("Errores generales de la API", () => {
  const app = appCon(async () => []);

  test("una ruta inexistente responde 404 con el formato estándar", async () => {
    const res = await request(app).get("/api/productos");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { status: 404, code: "ROUTE_NOT_FOUND", message: "No existe la ruta GET /api/productos" }
    });
  });

  test("un JSON mal formado responde 400", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Content-Type", "application/json")
      .send("{ name: ");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });

  test("GET /health responde 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
  });

  test("la documentación OpenAPI está publicada en /api/docs.json", async () => {
    const res = await request(app).get("/api/docs.json");
    expect(res.status).toBe(200);
    expect(res.body.paths).toHaveProperty("/api/products");
  });

  test("CORS permite el origen del frontend", async () => {
    const res = await request(app).get("/api/products").set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
});
