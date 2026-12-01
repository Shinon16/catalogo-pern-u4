import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Convierte un error de Axios en un mensaje claro para el usuario.
function mensajeDeError(error) {
  if (error.response) {
    const { status, data } = error.response;
    const detalle = data?.error?.message || "Error al consultar el catálogo";
    return `${detalle} (HTTP ${status})`;
  }
  return "No se pudo conectar con la API. Revisa que el servidor esté encendido.";
}

const formatoPrecio = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN"
});

function App() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function obtenerProductos() {
      try {
        const respuesta = await axios.get(`${API_URL}/api/products`);
        setProductos(respuesta.data.data);
      } catch (err) {
        setError(mensajeDeError(err));
      } finally {
        setCargando(false);
      }
    }

    obtenerProductos();
  }, []);

  return (
    <main>
      <header>
        <h1>Catálogo de productos</h1>
        <p>Conoce nuestros productos disponibles.</p>
      </header>

      {cargando && <p className="estado">Cargando productos...</p>}
      {error && <p className="estado error" role="alert">{error}</p>}

      {!cargando && !error && productos.length === 0 && (
        <p className="estado vacio">Por el momento no hay productos disponibles.</p>
      )}

      {!cargando && !error && productos.length > 0 && (
        <p className="contador">{productos.length} producto(s) en el catálogo</p>
      )}

      <section>
        {productos.map((producto) => (
          <article key={producto.id}>
            <img src={producto.image} alt={producto.name} />
            <h2>{producto.name}</h2>
            <p className="precio">{formatoPrecio.format(producto.price)}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
