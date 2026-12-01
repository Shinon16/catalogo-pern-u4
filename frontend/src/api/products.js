import axios from "axios";

// Cliente HTTP de la API del catálogo (Axios).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const http = axios.create({
  baseURL: `${API_URL}/api/products`,
  headers: { "Content-Type": "application/json" }
});

// Convierte cualquier error de Axios en { status, code, message, details }
export function normalizarError(error) {
  if (error.response) {
    const { status, data } = error.response;
    return {
      status,
      code: data?.error?.code ?? "HTTP_ERROR",
      message: data?.error?.message ?? "Error al comunicarse con la API",
      details: data?.error?.details ?? []
    };
  }
  return {
    status: 0,
    code: "NETWORK_ERROR",
    message: "No se pudo conectar con la API. Revisa que el servidor esté encendido.",
    details: []
  };
}

export const productsApi = {
  list: async () => (await http.get("/")).data.data,
  create: async (producto) => (await http.post("/", producto)).data.data,
  getById: async (id) => (await http.get(`/${id}`)).data.data,
  update: async (id, producto) => (await http.put(`/${id}`, producto)).data.data,
  remove: async (id) => (await http.delete(`/${id}`)).data.data
};
