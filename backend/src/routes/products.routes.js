import { Router } from "express";
import { crearProductsController } from "../controllers/products.controller.js";

export function crearProductsRouter(productsRepository) {
  const router = Router();
  const controller = crearProductsController(productsRepository);

  router.get("/", controller.getProducts);

  return router;
}
