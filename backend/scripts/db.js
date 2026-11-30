// Prepara la base de datos (Neon o PostgreSQL local) a partir de los archivos SQL.
// Uso:
//   npm run db:schema   -> crea la tabla products
//   npm run db:seed     -> inserta los dos productos de ejemplo
//   npm run db:reset    -> borra todos los productos (para probar el catálogo vacío)
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { query } from "../src/db.js";

const accion = process.argv[2];
const archivos = {
  schema: "database/schema.sql",
  seed: "database/seed.sql"
};

async function ejecutarArchivo(ruta) {
  const contenido = await readFile(new URL(`../${ruta}`, import.meta.url), "utf8");
  const sentencias = contenido
    .split("\n")
    .filter((linea) => !linea.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const sentencia of sentencias) {
    await query(sentencia);
  }
}

try {
  if (accion === "reset") {
    await query("TRUNCATE TABLE products RESTART IDENTITY");
    console.log("Tabla products vacía.");
  } else if (archivos[accion]) {
    await ejecutarArchivo(archivos[accion]);
    console.log(`Listo: ${archivos[accion]}`);
  } else {
    console.error("Acción no válida. Usa: schema, seed o reset");
    process.exitCode = 1;
  }
} catch (error) {
  console.error("Error al preparar la base de datos:", error.message);
  process.exitCode = 1;
} finally {
  process.exit();
}
