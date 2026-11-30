// Prepara la base de datos en Neon a partir de los archivos SQL.
// Uso:
//   npm run db:schema   -> crea la tabla products
//   npm run db:seed     -> inserta los dos productos de ejemplo
//   npm run db:reset    -> borra todos los productos (para probar el catálogo vacío)
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("Falta configurar DATABASE_URL en backend/.env");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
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
    await sql.query(sentencia);
  }
}

try {
  if (accion === "reset") {
    await sql.query("TRUNCATE TABLE products RESTART IDENTITY");
    console.log("Tabla products vacía.");
  } else if (archivos[accion]) {
    await ejecutarArchivo(archivos[accion]);
    console.log(`Listo: ${archivos[accion]}`);
  } else {
    console.error("Acción no válida. Usa: schema, seed o reset");
    process.exit(1);
  }
} catch (error) {
  console.error("Error al preparar la base de datos:", error.message);
  process.exit(1);
}
