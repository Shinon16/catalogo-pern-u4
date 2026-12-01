// HU02 · Registrar un producto (POST /api/products) con repositorio simulado.
import request from "supertest";
import { crearRepositorioFalso, appCon, productoValido, silenciarErrores } from "./helpers.js";

silenciarErrores();

describe("HU02 · POST /api/products", () => {
  test("un alta válida responde 201, devuelve el producto y la cabecera Location", async () => {
    const repo = crearRepositorioFalso();
    const res = await request(appCon(repo)).post("/api/products").send(productoValido);
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ id: 1, ...productoValido });
    expect(res.headers.location).toBe("/api/products/1");
  });

  test("el producto creado aparece después en la lista", async () => {
    const app = appCon(crearRepositorioFalso());
    await request(app).post("/api/products").send(productoValido);
    const lista = await request(app).get("/api/products");
    expect(lista.body.data).toHaveLength(1);
    expect(lista.body.data[0].name).toBe(productoValido.name);
  });

  test("quita los espacios del nombre antes de guardar", async () => {
    const repo = crearRepositorioFalso();
    const res = await request(appCon(repo)).post("/api/products").send({ ...productoValido, name: "   Mouse   " });
    expect(res.status).toBe(201);
    expect(repo.create).toHaveBeenCalledWith({ ...productoValido, name: "Mouse" });
  });

  const invalidos = [
    ["nombre vacío", { name: "" }, "name"],
    ["nombre solo con espacios", { name: "    " }, "name"],
    ["precio negativo", { price: -10 }, "price"],
    ["precio cero", { price: 0 }, "price"],
    ["precio como texto", { price: "100" }, "price"],
    ["precio con más de 2 decimales", { price: 10.123 }, "price"],
    ["URL de imagen inválida", { image: "no-es-url" }, "image"],
    ["imagen con protocolo no permitido", { image: "ftp://example.com/a.jpg" }, "image"]
  ];

  test.each(invalidos)("%s responde 400 y NO crea el registro", async (_caso, cambio, campo) => {
    const repo = crearRepositorioFalso();
    const res = await request(appCon(repo)).post("/api/products").send({ ...productoValido, ...cambio });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details.map((d) => d.field)).toContain(campo);
    expect(repo.create).not.toHaveBeenCalled();
  });

  test("faltan campos obligatorios -> 400 con un detalle por campo", async () => {
    const res = await request(appCon(crearRepositorioFalso())).post("/api/products").send({});
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(["image", "name", "price"]);
  });

  test("un campo extra (por ejemplo id) -> 400", async () => {
    const res = await request(appCon(crearRepositorioFalso())).post("/api/products").send({ ...productoValido, id: 99 });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe("id");
  });

  test("un cuerpo que no es JSON -> 415", async () => {
    const res = await request(appCon(crearRepositorioFalso()))
      .post("/api/products").set("Content-Type", "text/plain").send("name=Mouse");
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe("UNSUPPORTED_MEDIA_TYPE");
  });

  test("un método no permitido en /api/products -> 405 con cabecera Allow", async () => {
    const res = await request(appCon(crearRepositorioFalso())).patch("/api/products");
    expect(res.status).toBe(405);
    expect(res.headers.allow).toBe("GET, POST");
  });
});
