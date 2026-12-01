import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCatalogStore } from "../store/useCatalogStore.js";
import ProductCard from "../components/ProductCard.jsx";

export default function CatalogPage() {
  const { productos, cargando, error, cargarProductos } = useCatalogStore();

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  return (
    <>
      <header>
        <h1>Catálogo de productos</h1>
        <p>Conoce nuestros productos disponibles.</p>
      </header>

      {cargando && <p className="estado">Cargando productos...</p>}
      {error && <p className="estado error" role="alert">{error.message} (HTTP {error.status || "sin conexión"})</p>}

      {!cargando && !error && productos.length === 0 && (
        <p className="estado vacio">Por el momento no hay productos disponibles.</p>
      )}
      {!cargando && !error && productos.length > 0 && (
        <p className="contador">{productos.length} producto(s) en el catálogo</p>
      )}

      <section>
        {productos.map((producto) => (
          <ProductCard key={producto.id} producto={producto}>
            <Link className="boton" to={`/productos/${producto.id}`}>Editar</Link>
          </ProductCard>
        ))}
      </section>
    </>
  );
}
