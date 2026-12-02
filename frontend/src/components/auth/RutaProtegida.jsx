import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";

export default function RutaProtegida({ rol }) {
  const token = localStorage.getItem("token");
  const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

  // Si el navegador restaura la página desde caché (botón atrás), vuelve a revisar la sesión
  useEffect(() => {
    const alRestaurar = (e) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", alRestaurar);
    return () => window.removeEventListener("pageshow", alRestaurar);
  }, []);

  if (!token || !usuario) {
    return <Navigate to="/" replace />;
  }
  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}