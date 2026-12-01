// Controladores de productos.
// Reciben el repositorio por parámetro (inyección de dependencias) para poder
// probarlos con un repositorio falso sin tocar la base de datos.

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
    }
  };
}
