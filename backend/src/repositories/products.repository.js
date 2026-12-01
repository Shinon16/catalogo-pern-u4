import { query } from "../db.js";

// Acceso a datos de la tabla products.
// El controlador no conoce SQL: solo llama a estas funciones.

function aProducto(fila) {
  return {
    id: fila.id,
    name: fila.name,
    price: Number(fila.price),
    image: fila.image
  };
}

export const productsRepository = {
  async findAll() {
    const filas = await query(
      "SELECT id, name, price, image FROM products ORDER BY id ASC"
    );
    return filas.map(aProducto);
  }
};
