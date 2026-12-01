import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { Activity, Clock, Home, Laptop, LogOut, Mail, User, Users, CalendarDays, Pencil, ArrowLeft } from "lucide-react";
import "../../styles/administrador/administrador.css";

import { API_URL } from "../../api/config.js";

export default function DetalleUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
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

    fetch(`${API_URL}/admin/usuarios/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) return cerrarSesion();
        if (res.status === 403) return navigate("/inicio-usuario");
        if (res.status === 404) throw new Error("El usuario no existe.");
        if (!res.ok) throw new Error("No se pudo cargar el usuario.");

        const datos = await res.json();
        setUsuario(datos.usuario);
        setActividades(datos.actividades);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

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
          <div className="admin-titulo-seccion">
            <h1>
              <User size={32} /> Detalle del Usuario
            </h1>
          </div>
        </section>

        {cargando && <p>Cargando...</p>}
        {error && <p className="admin-error">{error}</p>}

        {usuario && (
          <>
            <section className="admin-card detalle-cabecera">
              <div className="detalle-avatar">
                <User size={56} />
              </div>

              <div className="detalle-info">
                <h2>{usuario.nombre}</h2>
                <p>
                  <strong><Mail size={14} /> Correo:</strong> {usuario.correo}
                </p>
                <p>
                  <strong>Estado:</strong>{" "}
                  <span className={usuario.estado === "activo" ? "admin-pill" : "admin-pill admin-pill--inactivo"}>
                    {usuario.estado === "activo" ? "Activo" : "Inactivo"}
                  </span>
                </p>
                <p>
                  <strong><CalendarDays size={14} /> Fecha de registro:</strong> {usuario.fechaRegistro}
                </p>

                <div className="detalle-botones">
                  <button
                    type="button"
                    className="editar-btn-guardar"
                    onClick={() => navigate(`/administrador/usuarios/${id}/editar`)}
                  >
                    <Pencil size={16} /> Editar
                  </button>
                  <button
                    type="button"
                    className="editar-btn-volver"
                    onClick={() => navigate("/administrador/usuarios")}
                  >
                    <ArrowLeft size={16} /> Volver
                  </button>
                </div>
              </div>
            </section>

            <section className="admin-card">
              <h2 className="detalle-subtitulo">Historial de actividades</h2>
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Actividad</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {actividades.map((a, i) => (
                    <tr key={i}>
                      <td>
                        <Clock size={14} className="detalle-icono" /> {a.accion}
                      </td>
                      <td>{a.fecha}</td>
                      <td>{a.hora}</td>
                      <td>
                        <span className="admin-pill">
                          <Activity size={12} /> Completado
                        </span>
                      </td>
                    </tr>
                  ))}
                  {actividades.length === 0 && (
                    <tr>
                      <td colSpan="4">Este usuario no tiene actividades.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
}