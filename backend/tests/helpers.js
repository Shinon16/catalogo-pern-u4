import { jest } from "@jest/globals";
import { createApp } from "../src/app.js";

// Repositorio falso en memoria para probar la API sin base de datos.
export function crearRepositorioFalso(iniciales = []) {
  let productos = iniciales.map((p) => ({ ...p }));
  let siguienteId = productos.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  return {
    findAll: jest.fn(async () => productos.map((p) => ({ ...p }))),
    findById: jest.fn(async (id) => productos.find((p) => p.id === id) ?? null),
    create: jest.fn(async (datos) => {
      const nuevo = { id: siguienteId++, ...datos };
      productos.push(nuevo);
      return { ...nuevo };
    }),
    update: jest.fn(async (id, datos) => {
      const i = productos.findIndex((p) => p.id === id);
      if (i === -1) return null;
      productos[i] = { id, ...datos };
      return { ...productos[i] };
    }),
    remove: jest.fn(async (id) => {
      const i = productos.findIndex((p) => p.id === id);
      if (i === -1) return null;
      return productos.splice(i, 1)[0];
    })
  };
}

export function appCon(repositorio) {
  return createApp({ productsRepository: repositorio });
}

export const productoValido = {
  name: "Teclado mecánico",
  price: 1250.5,
  image: "https://example.com/teclado.jpg"
};

// Evita ensuciar la salida con los console.error esperados del manejador de errores
export function silenciarErrores() {
  beforeAll(() => jest.spyOn(console, "error").mockImplementation(() => {}));
  afterAll(() => console.error.mockRestore());
}
