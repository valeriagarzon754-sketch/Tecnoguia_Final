import { API_URL } from "./config.js";

export async function apiFetch(ruta, opciones = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/";
  }
  return res;
}