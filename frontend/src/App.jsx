import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import CatalogPage from "./pages/CatalogPage.jsx";
import NewProductPage from "./pages/NewProductPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import "./App.css";

function Aviso() {
  const { state } = useLocation();
  return state?.aviso ? <p className="estado exito" role="status">{state.aviso}</p> : null;
}

function App() {
  return (
    <>
      <nav className="barra">
        <NavLink to="/" end>Catálogo</NavLink>
        <NavLink to="/productos/nuevo">+ Nuevo producto</NavLink>
      </nav>
      <main>
        <Aviso />
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/productos/nuevo" element={<NewProductPage />} />
          <Route path="/productos/:id" element={<ProductPage />} />
          <Route path="*" element={<p className="estado error">Página no encontrada (404)</p>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
