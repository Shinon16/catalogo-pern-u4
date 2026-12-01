import { useState } from "react";

const VACIO = { name: "", price: "", image: "" };

// Validación en el cliente (la misma regla que Zod en la API).
// Ayuda al usuario, pero la API SIEMPRE vuelve a validar.
function validar({ name, price, image }) {
  const errores = {};
  if (!name.trim()) errores.name = "El nombre no puede estar vacío";
  const precio = Number(price);
  if (price === "" || Number.isNaN(precio)) errores.price = "El precio debe ser un número";
  else if (precio <= 0) errores.price = "El precio debe ser mayor que 0";
  if (!/^https?:\/\/\S+$/i.test(image.trim())) errores.image = "La imagen debe ser una URL que empiece con http:// o https://";
  return errores;
}

export default function ProductForm({ inicial = VACIO, textoBoton, onGuardar, validarEnCliente = true }) {
  const [valores, setValores] = useState({
    name: inicial.name ?? "",
    price: inicial.price === undefined || inicial.price === "" ? "" : String(inicial.price),
    image: inicial.image ?? ""
  });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setValores({ ...valores, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setErrorGeneral(null);
    const erroresCliente = validarEnCliente ? validar(valores) : {};
    setErrores(erroresCliente);
    if (Object.keys(erroresCliente).length > 0) return;

    setEnviando(true);
    const datos = { name: valores.name, price: Number(valores.price), image: valores.image.trim() };
    const resultado = await onGuardar(datos);
    setEnviando(false);

    if (!resultado.ok) {
      const porCampo = {};
      for (const d of resultado.error.details) porCampo[d.field] = d.message;
      setErrores(porCampo);
      setErrorGeneral(`${resultado.error.message} (HTTP ${resultado.error.status || "sin conexión"})`);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      {errorGeneral && <p className="estado error" role="alert">{errorGeneral}</p>}

      <label>
        Nombre
        <input name="name" value={valores.name} onChange={cambiar} placeholder="Ej. Teclado mecánico" aria-invalid={!!errores.name} />
        {errores.name && <span className="campo-error">{errores.name}</span>}
      </label>

      <label>
        Precio (MXN)
        <input name="price" type="number" step="0.01" value={valores.price} onChange={cambiar} placeholder="Ej. 1250.50" aria-invalid={!!errores.price} />
        {errores.price && <span className="campo-error">{errores.price}</span>}
      </label>

      <label>
        URL de la imagen
        <input name="image" value={valores.image} onChange={cambiar} placeholder="https://..." aria-invalid={!!errores.image} />
        {errores.image && <span className="campo-error">{errores.image}</span>}
      </label>

      {valores.image.trim() && !errores.image && (
        <img className="vista-previa" src={valores.image.trim()} alt="Vista previa" />
      )}

      <button type="submit" className="boton primario" disabled={enviando}>
        {enviando ? "Guardando..." : textoBoton}
      </button>
    </form>
  );
}
