import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Clock, Eye, Home, Laptop, LogOut, Pencil, Users } from "lucide-react";
import "../../styles/administrador/administrador.css";

import { API_URL } from "../../api/config.js";

export default function UsuariosAdmin() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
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

    fetch(`${API_URL}/admin/usuarios`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("usuario");
          navigate("/");
          return;
        }
        if (res.status === 403) return navigate("/inicio-usuario");
        if (!res.ok) throw new Error("Error al cargar");
        setUsuarios(await res.json());
      })
      .catch(() => setError("No se pudieron cargar los usuarios."))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Filtra por nombre o correo, sin distinguir mayúsculas ni acentos
  const usuariosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return usuarios;
    return usuarios.filter(
      (u) =>
        u.nombre.toLowerCase().includes(texto) ||
        u.correo.toLowerCase().includes(texto)
    );
  }, [busqueda, usuarios]);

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
              <Users size={32} /> Gestión de Usuarios
            </h1>
            <p>Administra los usuarios registrados en TecnoGuía.</p>
          </div>

          <input
            type="search"
            className="admin-buscador"
            placeholder="Buscar usuario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          {error && <p className="admin-error">{error}</p>}

          <table className="admin-tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Estado</th>
                <th>Fecha registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((u) => (
                <tr key={u.id}>
                  <td className="admin-celda-id">{u.id}</td>
                  <td>{u.nombre}</td>
                  <td>{u.telefono || u.correo}</td>
                  <td>
                    <span className={u.estado === "activo" ? "admin-pill" : "admin-pill admin-pill--inactivo"}>
                      {u.estado === "activo" ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>{u.fechaRegistro}</td>
                  <td>
                    <div className="admin-acciones">
                      <button
                        type="button"
                        className="admin-btn-suave"
                        onClick={() => navigate(`/administrador/usuarios/${u.id}/editar`)}
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        type="button"
                        className="admin-btn-suave admin-btn-gris"
                        onClick={() => navigate(`/administrador/usuarios/${u.id}`)}
                      >
                        <Eye size={14} /> Ver
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {cargando && (
                <tr>
                  <td colSpan="6">Cargando usuarios...</td>
                </tr>
              )}
              {!cargando && usuariosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6">No se encontraron usuarios.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}