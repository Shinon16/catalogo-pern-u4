// HU03 · Editar un producto (GET /api/products/:id y PUT /api/products/:id) con repositorio simulado.
import request from "supertest";
import { crearRepositorioFalso, appCon, productoValido, silenciarErrores } from "./helpers.js";

silenciarErrores();

const existente = { id: 1, name: "Audífonos", price: 899, image: "https://example.com/a.jpg" };

describe("HU03 · GET /api/products/:id", () => {
  test("un id existente responde 200 con el producto", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).get("/api/products/1");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(existente);
  });

  test("un id inexistente responde 404 PRODUCT_NOT_FOUND", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).get("/api/products/999");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  test.each(["abc", "0", "-3", "1.5", "99999999999"])("un id inválido (%s) responde 400 INVALID_ID", async (id) => {
    const repo = crearRepositorioFalso([existente]);
    const res = await request(appCon(repo)).get(`/api/products/${id}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_ID");
    expect(repo.findById).not.toHaveBeenCalled();
  });
});

describe("HU03 · PUT /api/products/:id", () => {
  test("una edición válida responde 200 y el cambio persiste", async () => {
    const app = appCon(crearRepositorioFalso([existente]));
    const res = await request(app).put("/api/products/1").send(productoValido);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: 1, ...productoValido });
    const otraVez = await request(app).get("/api/products/1");
    expect(otraVez.body.data.name).toBe(productoValido.name);
  });

  test("un id inexistente responde 404", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).put("/api/products/999").send(productoValido);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  test("datos inválidos responden 400 y no modifican el producto", async () => {
    const repo = crearRepositorioFalso([existente]);
    const app = appCon(repo);
    const res = await request(app).put("/api/products/1").send({ ...productoValido, price: -1 });
    expect(res.status).toBe(400);
    expect(repo.update).not.toHaveBeenCalled();
    const sinCambios = await request(app).get("/api/products/1");
    expect(sinCambios.body.data).toEqual(existente);
  });

  test("PUT exige el formulario completo: un cuerpo parcial responde 400", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).put("/api/products/1").send({ name: "Solo nombre" });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(["image", "price"]);
  });

  test("un id inválido responde 400 antes de validar el cuerpo", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).put("/api/products/abc").send(productoValido);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_ID");
  });

  test("un método no permitido en /api/products/:id -> 405", async () => {
    const res = await request(appCon(crearRepositorioFalso([existente]))).patch("/api/products/1");
    expect(res.status).toBe(405);
    expect(res.headers.allow).toBe("GET, PUT, DELETE");
  });
});
