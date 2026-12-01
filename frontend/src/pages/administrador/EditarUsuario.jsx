import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { Clock, Home, Laptop, LogOut, Mail, Smartphone, Save, ArrowLeft, UserCog, UserRound, CheckCircle2, Users } from "lucide-react";
import "../../styles/administrador/administrador.css";
import "../../styles/administrador/editar.css";

import { API_URL } from "../../api/config.js";

export default function EditarUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [estado, setEstado] = useState("activo");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/");
  }

  function cabeceras() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    };
  }

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/");
      return;
    }

    fetch(`${API_URL}/admin/usuarios/${id}`, { headers: cabeceras() })
      .then(async (res) => {
        if (res.status === 401) return cerrarSesion();
        if (res.status === 403) return navigate("/inicio-usuario");
        if (res.status === 404) throw new Error("El usuario no existe.");
        if (!res.ok) throw new Error("No se pudo cargar el usuario.");

        const { usuario } = await res.json();
        setNombre(usuario.nombre);
        setCorreo(usuario.correo);
        setTelefono(usuario.telefono ? usuario.telefono.replace("+57", "") : "");
        setEstado(usuario.estado);
      })
      .catch((err) => setMensaje({ tipo: "error", texto: err.message }))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    setMensaje({ tipo: "", texto: "" });

    try {
      const res = await fetch(`${API_URL}/admin/usuarios/${id}`, {
        method: "PUT",
        headers: cabeceras(),
        body: JSON.stringify({ nombre, correo, estado, telefono }),
      });
      const datos = await res.json();

      if (!res.ok) {
        setMensaje({ tipo: "error", texto: datos.detail || "No se pudo guardar." });
        return;
      }

      setMensaje({ tipo: "exito", texto: "Cambios guardados correctamente." });
      setTimeout(() => navigate(`/administrador/usuarios/${id}`), 1200);
    } catch {
      setMensaje({ tipo: "error", texto: "No hay conexión con el servidor." });
    } finally {
      setGuardando(false);
    }
  }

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
              <UserCog size={32} /> Editar Usuario
            </h1>
            <p>Actualice la información del usuario.</p>
          </div>
        </section>

        <section className="admin-card editar-card">
          {cargando ? (
            <p>Cargando usuario...</p>
          ) : (
            <form onSubmit={guardar} className="editar-form">
              <label className="editar-etiqueta" htmlFor="nombre">
                <UserRound size={16} /> Nombre
              </label>
              <input
                id="nombre"
                className="editar-input"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />

              <label className="editar-etiqueta" htmlFor="correo">
                <Mail size={16} /> Correo
              </label>
              <input
                id="correo"
                type="email"
                className="editar-input"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />

              <label className="editar-etiqueta" htmlFor="telefono">
                <Smartphone size={16} /> Celular (para iniciar sesión)
              </label>
              <input
                id="telefono"
                type="tel"
                inputMode="numeric"
                className="editar-input"
                placeholder="300 123 4567"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))}
              />

              <label className="editar-etiqueta" htmlFor="estado">
                <CheckCircle2 size={16} /> Estado
              </label>
              <select
                id="estado"
                className="editar-input"
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>

              {mensaje.texto && (
                <p className={mensaje.tipo === "error" ? "admin-error" : "admin-exito"}>
                  {mensaje.texto}
                </p>
              )}

              <div className="editar-acciones">
                <button type="submit" className="editar-btn-guardar" disabled={guardando}>
                  <Save size={16} /> {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  className="editar-btn-volver"
                  onClick={() => navigate(`/administrador/usuarios/${id}`)}
                >
                  <ArrowLeft size={16} /> Volver
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}