import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Clock,
  Home,
  Laptop,
  HelpCircle,
  BookOpen,
  LogOut,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import "../../styles/administrador/administrador.css";

import { API_URL } from "../../api/config.js";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [resumen, setResumen] = useState(null);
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

    fetch(`${API_URL}/admin/resumen`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) return cerrarSesion();
        if (res.status === 403) return navigate("/inicio-usuario");
        if (!res.ok) throw new Error("Error al cargar");
        setResumen(await res.json());
      })
      .catch(() => setError("No se pudo cargar el panel."))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const tarjetas = resumen
    ? [
        { titulo: "Usuarios registrados", valor: resumen.usuarios, icono: Users },
        { titulo: "Usuarios activos", valor: resumen.activos, icono: UserCheck },
        { titulo: "Actividades realizadas", valor: resumen.actividades, icono: TrendingUp },
        { titulo: "Administrador", valor: null, icono: ShieldCheck },
      ]
    : [];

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
          <NavLink to="/administrador/tutoriales" className="admin-nav-link">
            <Clock size={18} /> Tutoriales
          </NavLink>
          <NavLink to="/administrador/AdminQuizzes" className="admin-nav-link">
            <Clock size={18} /> Quizzes
          </NavLink>
        </nav>


        <button type="button" className="admin-nav-link admin-salir" onClick={cerrarSesion}>
          <LogOut size={18} /> Cerrar sesión
        </button>
      </aside>

      <main className="admin-contenido">
        <section className="admin-card admin-encabezado">
          <h1>Panel de Administración</h1>
          <p>Bienvenido administrador</p>
        </section>

        {error && <p className="admin-error">{error}</p>}

        <section className="admin-stats">
          {cargando && <p>Cargando...</p>}
          {tarjetas.map(({ titulo, valor, icono: Icono }) => (
            <article key={titulo} className="admin-stat">
              <div className="admin-stat-icono">
                <Icono size={24} />
              </div>
              <div>
                <span className="admin-stat-titulo">{titulo}</span>
                {valor !== null && <strong className="admin-stat-valor">{valor}</strong>}
              </div>
            </article>
          ))}
        </section>

        <section className="admin-card">
          <div className="admin-card-cabecera">
            <h2>
              <Clock size={20} /> Actividades recientes
            </h2>
            <button type="button" className="admin-btn-oscuro" onClick={() => navigate("/administrador/actividades")}>
              Ver todas
            </button>
          </div>

          <table className="admin-tabla">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Actividad</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {resumen?.recientes.map((a, i) => (
                <tr key={i}>
                  <td>{a.usuario}</td>
                  <td>{a.accion}</td>
                  <td>
                    {a.fecha} {a.hora}
                  </td>
                  <td>
                    <span className="admin-pill">
                      <Activity size={12} /> Completado
                    </span>
                  </td>
                </tr>
              ))}
              {resumen && resumen.recientes.length === 0 && (
                <tr>
                  <td colSpan="4">No hay actividades registradas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}