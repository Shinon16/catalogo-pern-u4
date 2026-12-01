import { query } from "../db.js";

// Acceso a datos de la tabla products.
// El controlador no conoce SQL: solo llama a estas funciones.
// Todas las consultas son parametrizadas ($1, $2...) para evitar inyección SQL.

function aProducto(fila) {
  return {
    id: fila.id,
    name: fila.name,
    price: Number(fila.price),
    image: fila.image
  };
}

const COLUMNAS = "id, name, price, image";

export const productsRepository = {
  async findAll() {
    const filas = await query(`SELECT ${COLUMNAS} FROM products ORDER BY id ASC`);
    return filas.map(aProducto);
  },

  async create({ name, price, image }) {
    const filas = await query(
      `INSERT INTO products (name, price, image) VALUES ($1, $2, $3) RETURNING ${COLUMNAS}`,
      [name, price, image]
    );
    return aProducto(filas[0]);
  }
};
