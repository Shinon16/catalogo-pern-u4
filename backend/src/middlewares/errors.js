import { HttpError } from "../utils/http-error.js";

// Errores de red/conexión con la base de datos -> 503 Service Unavailable
const ERRORES_DE_CONEXION = new Set([
  "ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "EAI_AGAIN", "ECONNRESET", "57P01", "3D000", "28P01"
]);

function esErrorDeConexion(error) {
  const causa = error.sourceError?.cause ?? error.cause ?? {};
  return (
    ERRORES_DE_CONEXION.has(error.code) ||
    ERRORES_DE_CONEXION.has(causa.code) ||
    /Error connecting to database|fetch failed/i.test(error.message)
  );
}

// 405 cuando la ruta existe pero el método HTTP no está permitido
export function metodoNoPermitido(permitidos) {
  return (req, res, next) => {
    res.set("Allow", permitidos.join(", "));
    next(new HttpError(405, "METHOD_NOT_ALLOWED", `El método ${req.method} no está permitido en ${req.originalUrl}. Permitidos: ${permitidos.join(", ")}`));
  };
}

// 404 para cualquier ruta que no exista
export function rutaNoEncontrada(req, res, next) {
  next(new HttpError(404, "ROUTE_NOT_FOUND", `No existe la ruta ${req.method} ${req.originalUrl}`));
}

// Manejador central: todas las respuestas de error tienen la misma forma
// { "error": { "status": 404, "code": "ROUTE_NOT_FOUND", "message": "..." } }
// eslint-disable-next-line no-unused-vars
export function manejarErrores(error, req, res, next) {
  let respuesta;

  if (error instanceof HttpError) {
    respuesta = error;
  } else if (error.type === "entity.parse.failed") {
    respuesta = new HttpError(400, "INVALID_JSON", "El cuerpo de la petición no es un JSON válido");
  } else if (error.type === "entity.too.large") {
    respuesta = new HttpError(413, "PAYLOAD_TOO_LARGE", "El cuerpo de la petición es demasiado grande");
  } else if (error.code === "23514" || error.code === "22003" || error.code === "23502") {
    // La base de datos rechazó el dato por una restricción (CHECK, rango numérico o NOT NULL)
    respuesta = new HttpError(400, "CONSTRAINT_VIOLATION", "La base de datos rechazó los datos por no cumplir las restricciones del esquema");
  } else if (esErrorDeConexion(error)) {
    console.error("Base de datos no disponible:", error.message);
    respuesta = new HttpError(503, "DATABASE_UNAVAILABLE", "La base de datos no está disponible. Intenta más tarde");
  } else {
    console.error("Error inesperado:", error);
    respuesta = new HttpError(500, "INTERNAL_ERROR", "Ocurrió un error interno en el servidor");
  }

  const cuerpo = {
    error: {
      status: respuesta.status,
      code: respuesta.code,
      message: respuesta.message
    }
  };
  if (respuesta.details) {
    cuerpo.error.details = respuesta.details;
  }

  res.status(respuesta.status).json(cuerpo);
}
