import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { productsApi, normalizarError } from "../api/products.js";
import { useCatalogStore } from "../store/useCatalogStore.js";
import ProductForm from "../components/ProductForm.jsx";
import ProductCard from "../components/ProductCard.jsx";

// HU03 · Página de producto: carga por ID y edita con PUT.
// "Último dato confirmado" solo cambia cuando la API responde 200.
export default function ProductPage() {
  const { id } = useParams();
  const actualizarProducto = useCatalogStore((s) => s.actualizarProducto);
  const [confirmado, setConfirmado] = useState(null);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;
    productsApi
      .getById(id)
      .then((producto) => activo && setConfirmado(producto))
      .catch((err) => activo && setError(normalizarError(err)));
    return () => {
      activo = false;
    };
  }, [id]);

  async function guardar(datos) {
    setAviso("");
    const resultado = await actualizarProducto(confirmado.id, datos);
    if (resultado.ok) {
      setConfirmado(resultado.producto);
      setVersion((v) => v + 1);
      setAviso("Cambios guardados correctamente.");
    }
    return resultado;
  }

  if (error) {
    return (
      <>
        <p className="estado error" role="alert">{error.message} (HTTP {error.status || "sin conexión"})</p>
        <Link className="boton" to="/">Volver al catálogo</Link>
      </>
    );
  }
  if (!confirmado) return <p className="estado">Cargando producto...</p>;

  return (
    <>
      <header>
        <h1>Editar producto #{confirmado.id}</h1>
        <p>Modifica los datos y guarda el formulario completo.</p>
      </header>
      {aviso && <p className="estado exito" role="status">{aviso}</p>}
      <div className="edicion">
        <ProductForm key={version} inicial={confirmado} textoBoton="Guardar cambios" onGuardar={guardar} />
        <aside>
          <h3>Último dato confirmado</h3>
          <ProductCard producto={confirmado} />
        </aside>
      </div>
    </>
  );
}
