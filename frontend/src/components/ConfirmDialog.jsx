// Ventana de confirmación accesible (no usa window.confirm).
export default function ConfirmDialog({ titulo, mensaje, textoConfirmar, onConfirmar, onCancelar, procesando }) {
  return (
    <div className="fondo-modal" role="presentation" onClick={onCancelar}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="titulo-modal" onClick={(e) => e.stopPropagation()}>
        <h2 id="titulo-modal">{titulo}</h2>
        <p>{mensaje}</p>
        <div className="acciones">
          <button type="button" className="boton" onClick={onCancelar} disabled={procesando} autoFocus>Cancelar</button>
          <button type="button" className="boton peligro-lleno" onClick={onConfirmar} disabled={procesando}>
            {procesando ? "Eliminando..." : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
