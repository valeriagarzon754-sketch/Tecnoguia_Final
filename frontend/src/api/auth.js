import api from "./axios.js";

export async function iniciarSesion({ telefono, contrasena }) {
  const { data } = await api.post("/auth/login", { telefono, contrasena });
  localStorage.setItem("token", data.access_token);
  return data;
}
