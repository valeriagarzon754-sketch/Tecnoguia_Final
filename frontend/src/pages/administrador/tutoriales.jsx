import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { BookOpen, Clock, Home, HelpCircle, Laptop, Trash2, Users } from "lucide-react";
import { adminFetch, SLUG_RE } from "./adminApi";
import "../../styles/administrador/administrador.css";

const FORM_VACIO = { slug: "", titulo: "", descripcion: "", icono: "", orden: 0 };

export default function AdminTutoriales() {
  const [tutoriales, setTutoriales] = useState([]);
  const [form, setForm] = useState(FORM_VACIO);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = () =>
    adminFetch("/admin/tutoriales")
      .then(setTutoriales)
      .catch((e) => setError(e.message));

  useEffect(() => {
    cargar();
  }, []);

  const cambiar = (campo) => (e) =>
    setForm((f) => ({
      ...f,
      [campo]: campo === "orden" ? Number(e.target.value) : e.target.value,
    }));

  async function crear(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!SLUG_RE.test(form.slug)) {
      setError("El slug solo puede tener minúsculas, números, guiones y guion bajo.");
      return;
    }

    try {
      await adminFetch("/admin/tutoriales", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          descripcion: form.descripcion || null,
          icono: form.icono || null,
        }),
      });
      setMensaje(`Tutorial "${form.titulo}" creado.`);
      setForm(FORM_VACIO);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(t) {
    if (!confirm(`¿Eliminar "${t.titulo}"? Se borrará el progreso de los usuarios en este tutorial.`)) return;
    try {
      await adminFetch(`/admin/tutoriales/${t.id}`, { method: "DELETE" });
      setMensaje("Tutorial eliminado.");
      cargar();
    } catch (err) {
      setError(err.message);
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
          <NavLink to="/administrador" end className="admin-nav-link"><Home size={18} /> Inicio</NavLink>
          <NavLink to="/administrador/usuarios" className="admin-nav-link"><Users size={18} /> Usuarios</NavLink>
          <NavLink to="/administrador/actividades" className="admin-nav-link"><Clock size={18} /> Actividades</NavLink>
          <NavLink to="/administrador/tutoriales" className="admin-nav-link"><BookOpen size={18} /> Tutoriales</NavLink>
          <NavLink to="/administrador/quizzes" className="admin-nav-link"><HelpCircle size={18} /> Quizzes</NavLink>
        </nav>
      </aside>

      <main className="admin-contenido">
        <section className="admin-card admin-encabezado">
          <h1>Tutoriales</h1>
          <p>Crea y elimina tutoriales para los usuarios.</p>
        </section>

        {error && <p className="admin-error">{error}</p>}
        {mensaje && <p>{mensaje}</p>}

        <section className="admin-card">
          <h2>Nuevo tutorial</h2>
          <form onSubmit={crear} style={{ display: "grid", gap: 10 }}>
            <input placeholder="Slug (ej: linkedin)" value={form.slug} onChange={cambiar("slug")} required maxLength={50} />
            <input placeholder="Título" value={form.titulo} onChange={cambiar("titulo")} required maxLength={150} />
            <input placeholder="Descripción" value={form.descripcion} onChange={cambiar("descripcion")} maxLength={255} />
            <input placeholder="Icono (emoji)" value={form.icono} onChange={cambiar("icono")} maxLength={10} />
            <input type="number" placeholder="Orden" value={form.orden} onChange={cambiar("orden")} />
            <button type="submit" className="admin-btn-oscuro">Crear tutorial</button>
          </form>
        </section>

        <section className="admin-card">
          <h2>Tutoriales existentes</h2>
          <table className="admin-tabla">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Icono</th>
                <th>Título</th>
                <th>Slug</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tutoriales.map((t) => (
                <tr key={t.id}>
                  <td>{t.orden}</td>
                  <td>{t.icono}</td>
                  <td>{t.titulo}</td>
                  <td>{t.slug}</td>
                  <td>
                    <button type="button" onClick={() => eliminar(t)} title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {tutoriales.length === 0 && (
                <tr>
                  <td colSpan="5">No hay tutoriales todavía.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}