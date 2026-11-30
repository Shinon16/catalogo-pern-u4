import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import pg from "pg";

// Cliente de base de datos.
// - Si DATABASE_URL apunta a Neon (*.neon.tech) se usa @neondatabase/serverless.
// - Si apunta a un PostgreSQL local (pruebas en local) se usa pg.
// Ambos se usan igual: query(texto, parametros) devuelve un arreglo de filas.
// Las consultas SIEMPRE son parametrizadas ($1, $2, ...) para evitar inyección SQL.

let ejecutar = null;

function crearCliente() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error("Falta configurar DATABASE_URL");
  }

  if (url.includes("neon.tech")) {
    const sql = neon(url);
    return (texto, parametros) => sql.query(texto, parametros);
  }

  const pool = new pg.Pool({ connectionString: url });
  // Si PostgreSQL se cae, el pool avisa con un evento "error".
  // Lo registramos para que el servidor NO se detenga; la siguiente consulta responderá 503.
  pool.on("error", (error) => {
    console.error("Conexión con PostgreSQL perdida:", error.message);
  });
  return async (texto, parametros) => (await pool.query(texto, parametros)).rows;
}

export async function query(texto, parametros = []) {
  if (!ejecutar) {
    ejecutar = crearCliente();
  }
  return ejecutar(texto, parametros);
}
