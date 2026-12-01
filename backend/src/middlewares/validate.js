import { HttpError } from "../utils/http-error.js";
import { detallesDeValidacion } from "../dtos/product.dto.js";

// Exige que el cuerpo sea JSON (si no, 415 Unsupported Media Type)
export function requiereJson(req, res, next) {
  if (!req.is("application/json")) {
    return next(new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "El cuerpo debe enviarse como application/json"));
  }
  next();
}

// Valida req.body con un esquema de Zod. Si pasa, deja en req.body el DTO limpio.
export function validarCuerpo(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body ?? {});
    if (!resultado.success) {
      return next(new HttpError(400, "VALIDATION_ERROR", "Los datos enviados no son válidos", detallesDeValidacion(resultado.error)));
    }
    req.body = resultado.data;
    next();
  };
}
