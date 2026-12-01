import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalogStore } from "../store/useCatalogStore.js";
import ProductCard from "../components/ProductCard.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

export default function CatalogPage() {
  const { productos, cargando, error, cargarProductos, eliminarProducto } = useCatalogStore();
  const [porEliminar, setPorEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  // HU04 · baja confirmada
  async function confirmarBaja() {
    setEliminando(true);
    const resultado = await eliminarProducto(porEliminar.id);
    setEliminando(false);
    setMensaje(
      resultado.ok
        ? { tipo: "exito", texto: `Se eliminó "${porEliminar.name}".` }
        : { tipo: "error", texto: `${resultado.error.message} (HTTP ${resultado.error.status || "sin conexión"})` }
    );
    setPorEliminar(null);
  }

  return (
    <>
      <header>
        <h1>Catálogo de productos</h1>
        <p>Conoce nuestros productos disponibles.</p>
      </header>

      {mensaje && <p className={`estado ${mensaje.tipo}`} role="status">{mensaje.texto}</p>}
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
            <button type="button" className="boton peligro" onClick={() => { setMensaje(null); setPorEliminar(producto); }}>
              Eliminar
            </button>
          </ProductCard>
        ))}
      </section>

      {porEliminar && (
        <ConfirmDialog
          titulo="¿Eliminar producto?"
          mensaje={`Se eliminará "${porEliminar.name}" del catálogo. Esta acción no se puede deshacer.`}
          textoConfirmar="Sí, eliminar"
          procesando={eliminando}
          onConfirmar={confirmarBaja}
          onCancelar={() => setPorEliminar(null)}
        />
      )}
    </>
  );
}
