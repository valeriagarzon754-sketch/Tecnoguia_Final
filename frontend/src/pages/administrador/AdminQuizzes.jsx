import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { BookOpen, Clock, Home, HelpCircle, Laptop, Users } from "lucide-react";
import { adminFetch, SLUG_RE } from "./adminApi";
import "../../styles/administrador/administrador.css";

const RESPUESTA_VACIA = { texto: "", es_correcta: false };

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [quizSlug, setQuizSlug] = useState("");
  const [tema, setTema] = useState("");
  const [orden, setOrden] = useState(1);
  const [texto, setTexto] = useState("");
  const [explicacion, setExplicacion] = useState("");
  const [respuestas, setRespuestas] = useState([{ ...RESPUESTA_VACIA }, { ...RESPUESTA_VACIA }]);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = () =>
    adminFetch("/admin/quizzes")
      .then(setQuizzes)
      .catch((e) => setError(e.message));

  useEffect(() => {
    cargar();
  }, []);

  // Si el quiz ya existe, sugiere el siguiente número de pregunta
  function elegirQuiz(slug) {
    setQuizSlug(slug);
    const existente = quizzes.find((q) => q.quiz_slug === slug);
    setOrden(existente ? existente.total_preguntas + 1 : 1);
  }

  function cambiarRespuesta(i, valor) {
    setRespuestas((rs) => rs.map((r, idx) => (idx === i ? { ...r, texto: valor } : r)));
  }

  function marcarCorrecta(i) {
    setRespuestas((rs) => rs.map((r, idx) => ({ ...r, es_correcta: idx === i })));
  }

  function quitarRespuesta(i) {
    setRespuestas((rs) => rs.filter((_, idx) => idx !== i));
  }

  function limpiarPregunta() {
    setTexto("");
    setExplicacion("");
    setRespuestas([{ ...RESPUESTA_VACIA }, { ...RESPUESTA_VACIA }]);
    setOrden((o) => o + 1);
  }

  async function guardar(e, agregarOtra) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!SLUG_RE.test(quizSlug)) {
      setError("El slug del quiz solo puede tener minúsculas, números, guiones y guion bajo.");
      return;
    }
    if (respuestas.length < 2) {
      setError("Cada pregunta necesita al menos 2 respuestas.");
      return;
    }
    if (respuestas.some((r) => !r.texto.trim())) {
      setError("Todas las respuestas deben tener texto.");
      return;
    }
    if (respuestas.filter((r) => r.es_correcta).length !== 1) {
      setError("Marca exactamente una respuesta como correcta.");
      return;
    }

    try {
      await adminFetch("/admin/preguntas", {
        method: "POST",
        body: JSON.stringify({
          quiz_slug: quizSlug,
          tema,
          orden,
          texto,
          explicacion,
          respuestas: respuestas.map((r, i) => ({
            texto: r.texto.trim(),
            es_correcta: r.es_correcta,
            orden: i + 1,
          })),
        }),
      });

      setMensaje(`Pregunta ${orden} guardada en "${quizSlug}".`);
      await cargar();

      if (agregarOtra) {
        limpiarPregunta();
      } else {
        setQuizSlug("");
        setTema("");
        setOrden(1);
        limpiarPregunta();
        setOrden(1);
      }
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
          <h1>Quizzes</h1>
          <p>Agrega preguntas a un quiz existente o crea uno nuevo escribiendo un slug nuevo.</p>
        </section>

        {error && <p className="admin-error">{error}</p>}
        {mensaje && <p>{mensaje}</p>}

        <section className="admin-card">
          <h2>Nueva pregunta</h2>
          <form onSubmit={(e) => guardar(e, false)} style={{ display: "grid", gap: 10 }}>
            <input
              list="quizzes-existentes"
              placeholder="Slug del quiz (ej: seguridad_digital)"
              value={quizSlug}
              onChange={(e) => elegirQuiz(e.target.value)}
              required
              maxLength={50}
            />
            <datalist id="quizzes-existentes">
              {quizzes.map((q) => (
                <option key={q.quiz_slug} value={q.quiz_slug}>
                  {q.total_preguntas} preguntas
                </option>
              ))}
            </datalist>

            <input placeholder="Tema (ej: LinkedIn)" value={tema} onChange={(e) => setTema(e.target.value)} required maxLength={50} />
            <input type="number" min={0} placeholder="Número de pregunta" value={orden} onChange={(e) => setOrden(Number(e.target.value))} required />
            <textarea placeholder="Texto de la pregunta" value={texto} onChange={(e) => setTexto(e.target.value)} required rows={2} />
            <textarea placeholder="Explicación (se muestra al responder)" value={explicacion} onChange={(e) => setExplicacion(e.target.value)} required rows={2} />

            <fieldset style={{ display: "grid", gap: 8 }}>
              <legend>Respuestas (marca la correcta)</legend>
              {respuestas.map((r, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="radio"
                    name="correcta"
                    checked={r.es_correcta}
                    onChange={() => marcarCorrecta(i)}
                    title="Respuesta correcta"
                  />
                  <input
                    placeholder={`Respuesta ${i + 1}`}
                    value={r.texto}
                    onChange={(e) => cambiarRespuesta(i, e.target.value)}
                    maxLength={255}
                    style={{ flex: 1 }}
                  />
                  <button type="button" onClick={() => quitarRespuesta(i)} disabled={respuestas.length <= 2} title="Quitar">
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setRespuestas([...respuestas, { ...RESPUESTA_VACIA }])}
                disabled={respuestas.length >= 6}
              >
                + Agregar respuesta
              </button>
            </fieldset>

            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="admin-btn-oscuro" onClick={(e) => guardar(e, true)}>
                Guardar y agregar otra
              </button>
              <button type="submit" className="admin-btn-oscuro">
                Guardar y terminar
              </button>
            </div>
          </form>
        </section>

        <section className="admin-card">
          <h2>Quizzes existentes</h2>
          <table className="admin-tabla">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Preguntas</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map((q) => (
                <tr key={q.quiz_slug}>
                  <td>{q.quiz_slug}</td>
                  <td>{q.total_preguntas}</td>
                </tr>
              ))}
              {quizzes.length === 0 && (
                <tr>
                  <td colSpan="2">No hay quizzes todavía.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}