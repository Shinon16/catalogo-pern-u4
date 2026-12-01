// Controladores de productos.
// Reciben el repositorio por parámetro (inyección de dependencias) para poder
// probarlos con un repositorio falso sin tocar la base de datos.

export function crearProductsController(productsRepository) {
  return {
    // GET /api/products -> 200 { data: [...] }
    async getProducts(req, res, next) {
      try {
        const products = await productsRepository.findAll();
        res.status(200).json({ data: products });
      } catch (error) {
        next(error);
      }
    }
  };
}
