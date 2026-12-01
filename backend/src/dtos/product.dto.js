import { z } from "zod";

// DTO de entrada de un producto: define QUÉ campos y de QUÉ tipo
// pueden cruzar la interfaz HTTP. Cualquier otro campo se rechaza (strictObject).

const PRECIO_MAXIMO = 99999999.99; // límite de NUMERIC(10, 2)

export const productInputSchema = z
  .strictObject({
    name: z
      .string({ error: "El nombre es obligatorio y debe ser texto" })
      .trim()
      .min(1, { error: "El nombre no puede estar vacío" })
      .max(255, { error: "El nombre admite como máximo 255 caracteres" }),
    price: z
      .number({ error: "El precio es obligatorio y debe ser un número" })
      .positive({ error: "El precio debe ser mayor que 0" })
      .max(PRECIO_MAXIMO, { error: `El precio no puede ser mayor que ${PRECIO_MAXIMO}` })
      .refine((valor) => Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-6, {
        error: "El precio admite como máximo 2 decimales"
      }),
    image: z
      .string({ error: "La imagen es obligatoria y debe ser una URL" })
      .trim()
      .max(500, { error: "La URL de la imagen admite como máximo 500 caracteres" })
      .pipe(z.url({ protocol: /^https?$/, error: "La imagen debe ser una URL válida que empiece con http:// o https://" }))
  }, {
    error: (issue) =>
      issue.code === "unrecognized_keys"
        ? `Campo no permitido: ${issue.keys.join(", ")}. Solo se aceptan name, price e image`
        : undefined
  });

// Parámetro :id de la URL: entero positivo dentro del rango de SERIAL
export const productIdSchema = z.coerce
  .number({ error: "El id debe ser un número" })
  .int({ error: "El id debe ser un número entero" })
  .positive({ error: "El id debe ser mayor que 0" })
  .max(2147483647, { error: "El id está fuera de rango" });

// Convierte los errores de Zod en una lista sencilla: [{ field, message }]
export function detallesDeValidacion(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || (issue.keys ? issue.keys.join(", ") : "body"),
    message: issue.message
  }));
}
