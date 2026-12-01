import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Activity, CheckCircle2, Clock, Home, Laptop, LogOut, Users } from "lucide-react";
import "../../styles/administrador/administrador.css";

import { API_URL } from "../../api/config.js";

export default function Actividades() {
  const navigate = useNavigate();
  const [actividades, setActividades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/");
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    fetch(`${API_URL}/admin/actividades`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) return cerrarSesion();
        if (res.status === 403) return navigate("/inicio-usuario");
        if (!res.ok) throw new Error("Error al cargar");
        setActividades(await res.json());
      })
      .catch(() => setError("No se pudieron cargar las actividades."))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <Laptop size={28} />
          <span>TecnoGuía</span>
        </div>

        <nav className="admin-nav">
          <NavLink to="/administrador" end className="admin-nav-link">
            <Home size={18} /> Inicio
          </NavLink>
          <NavLink to="/administrador/usuarios" className="admin-nav-link">
            <Users size={18} /> Usuarios
          </NavLink>
          <NavLink to="/administrador/actividades" className="admin-nav-link">
            <Clock size={18} /> Actividades
          </NavLink>
        </nav>

        <button type="button" className="admin-nav-link admin-salir" onClick={cerrarSesion}>
          <LogOut size={18} /> Cerrar sesión
        </button>
      </aside>

      <main className="admin-contenido">
        <section className="admin-card">
          <h1 className="admin-titulo-actividades">
            <Clock size={24} /> Actividades recientes
          </h1>

          {error && <p className="admin-error">{error}</p>}

          <table className="admin-tabla">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Actividad</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {actividades.map((a, i) => (
                <tr key={i}>
                  <td>{a.usuario}</td>
                  <td className="admin-texto-suave">{a.correo}</td>
                  <td>
                    <span className="admin-actividad">
                      <CheckCircle2 size={16} className="admin-icono-ok" /> {a.accion}
                    </span>
                  </td>
                  <td>{a.fecha}</td>
                  <td className="admin-hora">{a.hora}</td>
                  <td>
                    <span className="admin-pill">
                      <Activity size={12} /> Completado
                    </span>
                  </td>
                </tr>
              ))}

              {cargando && (
                <tr>
                  <td colSpan="6">Cargando actividades...</td>
                </tr>
              )}
              {!cargando && actividades.length === 0 && (
                <tr>
                  <td colSpan="6">No hay actividades registradas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}