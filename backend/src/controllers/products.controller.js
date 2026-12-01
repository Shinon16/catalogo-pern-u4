// Controladores de productos.
// Reciben el repositorio por parámetro (inyección de dependencias) para poder
// probarlos con un repositorio falso sin tocar la base de datos.

import { HttpError } from "../utils/http-error.js";

const noEncontrado = (id) =>
  new HttpError(404, "PRODUCT_NOT_FOUND", `No existe un producto con id ${id}`);

export function crearProductsController(productsRepository) {
  return {
    // HU01 · GET /api/products -> 200 { data: [...] }
    async getProducts(req, res, next) {
      try {
        const products = await productsRepository.findAll();
        res.status(200).json({ data: products });
      } catch (error) {
        next(error);
      }
    },

    // HU02 · POST /api/products -> 201 { data: producto }
    // req.body ya llega validado por Zod (middleware validarCuerpo)
    async createProduct(req, res, next) {
      try {
        const product = await productsRepository.create(req.body);
        res.status(201).location(`/api/products/${product.id}`).json({ data: product });
      } catch (error) {
        next(error);
      }
    },

    // HU03 · GET /api/products/:id -> 200 { data } | 404
    async getProductById(req, res, next) {
      try {
        const product = await productsRepository.findById(req.productId);
        if (!product) throw noEncontrado(req.productId);
        res.status(200).json({ data: product });
      } catch (error) {
        next(error);
      }
    },

    // HU03 · PUT /api/products/:id -> 200 { data } | 404 (guarda el formulario completo)
    async updateProduct(req, res, next) {
      try {
        const product = await productsRepository.update(req.productId, req.body);
        if (!product) throw noEncontrado(req.productId);
        res.status(200).json({ data: product });
      } catch (error) {
        next(error);
      }
    },

    // HU04 · DELETE /api/products/:id -> 200 { data: producto eliminado } | 404
    async deleteProduct(req, res, next) {
      try {
        const product = await productsRepository.remove(req.productId);
        if (!product) throw noEncontrado(req.productId);
        res.status(200).json({ data: product, message: `Se eliminó el producto ${product.id}` });
      } catch (error) {
        next(error);
      }
    }
  };
}
