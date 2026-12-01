import { useNavigate } from "react-router-dom";
import { useCatalogStore } from "../store/useCatalogStore.js";
import ProductForm from "../components/ProductForm.jsx";

// HU02 · Registrar un producto
export default function NewProductPage() {
  const crearProducto = useCatalogStore((s) => s.crearProducto);
  const navigate = useNavigate();

  async function guardar(datos) {
    const resultado = await crearProducto(datos);
    if (resultado.ok) navigate("/", { state: { aviso: `Se registró "${resultado.producto.name}"` } });
    return resultado;
  }

  return (
    <>
      <header>
        <h1>Nuevo producto</h1>
        <p>Registra un producto para que aparezca en el catálogo.</p>
      </header>
      <ProductForm textoBoton="Registrar producto" onGuardar={guardar} />
    </>
  );
}
