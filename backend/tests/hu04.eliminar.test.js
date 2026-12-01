// HU04 · Eliminar un producto (DELETE /api/products/:id) con repositorio simulado.
import request from "supertest";
import { crearRepositorioFalso, appCon, silenciarErrores } from "./helpers.js";

silenciarErrores();

const productos = [
  { id: 1, name: "Audífonos", price: 899, image: "https://example.com/a.jpg" },
  { id: 2, name: "Reloj", price: 1499.5, image: "https://example.com/r.jpg" }
];

describe("HU04 · DELETE /api/products/:id", () => {
  test("confirmar la baja responde 200 y devuelve el producto eliminado", async () => {
    const res = await request(appCon(crearRepositorioFalso(productos))).delete("/api/products/2");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(productos[1]);
  });

  test("el producto eliminado ya no aparece en la lista", async () => {
    const app = appCon(crearRepositorioFalso(productos));
    await request(app).delete("/api/products/2");
    const lista = await request(app).get("/api/products");
    expect(lista.body.data.map((p) => p.id)).toEqual([1]);
  });

  test("si el id ya no existe responde 404 (por ejemplo, al borrar dos veces)", async () => {
    const app = appCon(crearRepositorioFalso(productos));
    await request(app).delete("/api/products/2");
    const segunda = await request(app).delete("/api/products/2");
    expect(segunda.status).toBe(404);
    expect(segunda.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  test("un id inválido responde 400 y no intenta borrar", async () => {
    const repo = crearRepositorioFalso(productos);
    const res = await request(appCon(repo)).delete("/api/products/abc");
    expect(res.status).toBe(400);
    expect(repo.remove).not.toHaveBeenCalled();
  });

  test("DELETE sobre la colección completa no está permitido (405)", async () => {
    const res = await request(appCon(crearRepositorioFalso(productos))).delete("/api/products");
    expect(res.status).toBe(405);
  });
});
