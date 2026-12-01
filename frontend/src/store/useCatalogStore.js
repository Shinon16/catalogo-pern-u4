import { create } from "zustand";
import { productsApi, normalizarError } from "../api/products.js";

// Estado compartido del catálogo (Zustand).
// Solo se actualiza con datos CONFIRMADOS por la API: si una operación falla,
// el catálogo conserva el último dato confirmado.
export const useCatalogStore = create((set) => ({
  productos: [],
  cargando: false,
  error: null,

  cargarProductos: async () => {
    set({ cargando: true, error: null });
    try {
      const productos = await productsApi.list();
      set({ productos, cargando: false });
    } catch (error) {
      set({ error: normalizarError(error), cargando: false });
    }
  },

  // HU02 · devuelve { ok, producto } o { ok:false, error }
  crearProducto: async (datos) => {
    try {
      const producto = await productsApi.create(datos);
      set((estado) => ({ productos: [...estado.productos, producto] }));
      return { ok: true, producto };
    } catch (error) {
      return { ok: false, error: normalizarError(error) };
    }
  },

  // HU03 · solo reemplaza el producto en el catálogo si la API confirmó el cambio
  actualizarProducto: async (id, datos) => {
    try {
      const producto = await productsApi.update(id, datos);
      set((estado) => ({
        productos: estado.productos.map((p) => (p.id === producto.id ? producto : p))
      }));
      return { ok: true, producto };
    } catch (error) {
      return { ok: false, error: normalizarError(error) };
    }
  },

  // HU04 · quita el producto del catálogo solo si la API confirmó la baja
  eliminarProducto: async (id) => {
    try {
      await productsApi.remove(id);
      set((estado) => ({ productos: estado.productos.filter((p) => p.id !== id) }));
      return { ok: true };
    } catch (error) {
      const detalle = normalizarError(error);
      // Si ya no existía (404), también lo quitamos de la vista
      if (detalle.status === 404) {
        set((estado) => ({ productos: estado.productos.filter((p) => p.id !== id) }));
      }
      return { ok: false, error: detalle };
    }
  }
}));
