// Pruebas de integración contra un PostgreSQL REAL.
// Se ejecutan solo si existe TEST_DATABASE_URL (por ejemplo una base local o una rama de Neon para pruebas).
// ¡No usar la base de producción! Estas pruebas vacían la tabla products.
import request from "supertest";
import { readFile } from "node:fs/promises";

const URL_PRUEBAS = process.env.TEST_DATABASE_URL;
const describeSiHayBase = URL_PRUEBAS ? describe : describe.skip;

describeSiHayBase("API con PostgreSQL real", () => {
  let app;
  let query;

  async function ejecutarArchivo(ruta) {
    const texto = await readFile(new URL(`../${ruta}`, import.meta.url), "utf8");
    const sentencias = texto.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n")
      .split(";").map((s) => s.trim()).filter(Boolean);
    for (const s of sentencias) await query(s);
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = URL_PRUEBAS;
    ({ query } = await import("../src/db.js"));
    const { createApp } = await import("../src/app.js");
    app = createApp();
    await ejecutarArchivo("database/schema.sql");
  });

  beforeEach(async () => {
    await query("TRUNCATE TABLE products RESTART IDENTITY");
  });

  test("con dos productos en PostgreSQL la API responde 200 y ambos", async () => {
    await ejecutarArchivo("database/seed.sql");
    const res = await request(app).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toEqual({
      id: 1,
      name: "Audífonos inalámbricos",
      price: 899,
      image: expect.stringMatching(/^https:\/\//)
    });
    expect(typeof res.body.data[1].price).toBe("number");
  });

  test("con la tabla vacía responde 200 con data: []", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [] });
  });

  test("el esquema rechaza un precio no positivo (restricción CHECK)", async () => {
    await expect(
      query("INSERT INTO products (name, price, image) VALUES ($1, $2, $3)", ["X", -5, "https://example.com/x.jpg"])
    ).rejects.toThrow();
  });

  test("HU02 · un alta válida responde 201 y persiste en PostgreSQL", async () => {
    const res = await request(app).post("/api/products")
      .send({ name: "  Monitor 24 pulgadas ", price: 3299.99, image: "https://example.com/monitor.jpg" });
    expect(res.status).toBe(201);
    const filas = await query("SELECT name, price FROM products WHERE id = $1", [res.body.data.id]);
    expect(filas[0]).toEqual({ name: "Monitor 24 pulgadas", price: "3299.99" });
  });

  test("HU02 · un precio inválido responde 400 y no crea registro", async () => {
    const res = await request(app).post("/api/products")
      .send({ name: "Mouse", price: -5, image: "https://example.com/mouse.jpg" });
    expect(res.status).toBe(400);
    const filas = await query("SELECT COUNT(*)::int AS total FROM products");
    expect(filas[0].total).toBe(0);
  });

  test("HU03 · una edición válida responde 200 y el cambio persiste al consultar de nuevo", async () => {
    await ejecutarArchivo("database/seed.sql");
    const res = await request(app).put("/api/products/1")
      .send({ name: "Audífonos con cancelación de ruido", price: 1099, image: "https://example.com/a2.jpg" });
    expect(res.status).toBe(200);
    const otraVez = await request(app).get("/api/products/1");
    expect(otraVez.body.data).toEqual({ id: 1, name: "Audífonos con cancelación de ruido", price: 1099, image: "https://example.com/a2.jpg" });
  });

  test("HU03 · editar un id inexistente responde 404", async () => {
    const res = await request(app).put("/api/products/12345")
      .send({ name: "X", price: 1, image: "https://example.com/x.jpg" });
    expect(res.status).toBe(404);
  });

  test("HU04 · eliminar responde 200, lo quita de PostgreSQL y también después de recargar", async () => {
    await ejecutarArchivo("database/seed.sql");
    const res = await request(app).delete("/api/products/2");
    expect(res.status).toBe(200);
    const lista = await request(app).get("/api/products");
    expect(lista.body.data.map((p) => p.id)).toEqual([1]);
    const filas = await query("SELECT COUNT(*)::int AS total FROM products WHERE id = 2");
    expect(filas[0].total).toBe(0);
  });

  test("HU04 · eliminar un id que ya no existe responde 404", async () => {
    const res = await request(app).delete("/api/products/2");
    expect(res.status).toBe(404);
  });
});
