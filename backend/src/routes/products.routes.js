import { Router } from "express";
import { crearProductsController } from "../controllers/products.controller.js";
import { productInputSchema } from "../dtos/product.dto.js";
import { requiereJson, validarCuerpo, validarId } from "../middlewares/validate.js";
import { metodoNoPermitido } from "../middlewares/errors.js";

export function crearProductsRouter(productsRepository) {
  const router = Router();
  const controller = crearProductsController(productsRepository);

  router.route("/")
    .get(controller.getProducts)
    .post(requiereJson, validarCuerpo(productInputSchema), controller.createProduct)
    .all(metodoNoPermitido(["GET", "POST"]));

  router.route("/:id")
    .get(validarId, controller.getProductById)
    .put(validarId, requiereJson, validarCuerpo(productInputSchema), controller.updateProduct)
    .delete(validarId, controller.deleteProduct)
    .all(metodoNoPermitido(["GET", "PUT", "DELETE"]));

  return router;
}
