const formatoPrecio = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export default function ProductCard({ producto, children }) {
  return (
    <article>
      <img src={producto.image} alt={producto.name} />
      <h2>{producto.name}</h2>
      <p className="precio">{formatoPrecio.format(producto.price)}</p>
      {children && <div className="acciones">{children}</div>}
    </article>
  );
}
