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

  async findById(id) {
    const filas = await query(`SELECT ${COLUMNAS} FROM products WHERE id = $1`, [id]);
    return filas[0] ? aProducto(filas[0]) : null;
  },

  async update(id, { name, price, image }) {
    const filas = await query(
      `UPDATE products SET name = $1, price = $2, image = $3 WHERE id = $4 RETURNING ${COLUMNAS}`,
      [name, price, image, id]
    );
    return filas[0] ? aProducto(filas[0]) : null;
  },

  async remove(id) {
    const filas = await query(`DELETE FROM products WHERE id = $1 RETURNING ${COLUMNAS}`, [id]);
    return filas[0] ? aProducto(filas[0]) : null;
  },

  async create({ name, price, image }) {
    const filas = await query(
      `INSERT INTO products (name, price, image) VALUES ($1, $2, $3) RETURNING ${COLUMNAS}`,
      [name, price, image]
    );
    return aProducto(filas[0]);
  }
};
