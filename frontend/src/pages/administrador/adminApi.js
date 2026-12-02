import { API_URL } from "../../api/config.js";
export { API_URL };

export const SLUG_RE = /^[a-z0-9_-]+$/;

export async function adminFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/";
    throw new Error("Sesión expirada");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const detalle = Array.isArray(data.detail)
      ? data.detail.map((d) => d.msg).join(", ")
      : data.detail;
    throw new Error(detalle || `Error ${res.status}`);
  }

  return res.status === 204 ? null : res.json();
}