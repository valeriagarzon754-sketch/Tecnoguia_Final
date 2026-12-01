import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import "../../styles/AdivinaApp.css";

// Cada app tiene un logo (emoji sobre su color) y su nombre correcto
const APPS = [
  { nombre: "WhatsApp", logo: "💬", color: "#25D366" },
  { nombre: "Facebook", logo: "f", color: "#1877F2" },
  { nombre: "Instagram", logo: "📸", color: "linear-gradient(45deg,#f09433,#dc2743,#bc1888)" },
  { nombre: "YouTube", logo: "▶", color: "#FF0000" },
  { nombre: "TikTok", logo: "♪", color: "#000000" },
  { nombre: "Google Maps", logo: "📍", color: "#34A853" },
  { nombre: "Gmail", logo: "✉️", color: "#EA4335" },
  { nombre: "Netflix", logo: "N", color: "#E50914" },
  { nombre: "Spotify", logo: "🎵", color: "#1DB954" },
  { nombre: "Zoom", logo: "🎥", color: "#2D8CFF" },
];

const OPCIONES_POR_PREGUNTA = 4;

// Crea las preguntas: la app correcta más 3 distractores al azar, todo mezclado
function crearPreguntas() {
  return APPS.map((app) => {
    const distractores = APPS.filter((a) => a.nombre !== app.nombre)
      .sort(() => Math.random() - 0.5)
      .slice(0, OPCIONES_POR_PREGUNTA - 1);
    const opciones = [app.nombre, ...distractores.map((d) => d.nombre)].sort(
      () => Math.random() - 0.5
    );
    return { app, opciones };
  }).sort(() => Math.random() - 0.5);
}

export default function AdivinaApp() {
  const navigate = useNavigate();

  const [preguntas, setPreguntas] = useState(crearPreguntas);
  const [indice, setIndice] = useState(0);
  const [puntos, setPuntos] = useState(0);
  const [seleccion, setSeleccion] = useState(null); // opción elegida en la pregunta actual
  const [terminado, setTerminado] = useState(false);

  const total = preguntas.length;
  const pregunta = preguntas[indice];
  const respondida = seleccion !== null;
  const acerto = seleccion === pregunta?.app.nombre;

  function responder(opcion) {
    if (respondida) return;
    setSeleccion(opcion);
    if (opcion === pregunta.app.nombre) setPuntos((p) => p + 10);
  }

  function siguiente() {
    if (indice < total - 1) {
      setIndice((i) => i + 1);
      setSeleccion(null);
      return;
    }
    setTerminado(true);
    apiFetch("/progreso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tutorial: "adivina_app",
        estado: "completado",
        porcentaje: 100,
        puntaje: puntos,
      }),
    }).catch(() => {});
  }

  function reiniciar() {
    setPreguntas(crearPreguntas());
    setIndice(0);
    setPuntos(0);
    setSeleccion(null);
    setTerminado(false);
  }

  const maxPuntos = total * 10;
  const progreso = terminado ? 100 : ((indice + (respondida ? 1 : 0)) / total) * 100;

  return (
    <div className="app-pagina">
      <header className="app-encabezado">
        <button type="button" className="app-btn-volver" onClick={() => navigate("/usuario/juegos")}>
          ← Volver a juegos
        </button>
        <div className="app-titulo">
          <div className="app-icono-titulo">📱</div>
          <h1>Adivina la App</h1>
          <p>¿Reconoces estas aplicaciones?</p>
        </div>
      </header>

      <main className="app-contenido">
        <section className="app-progreso">
          <div className="app-progreso-texto">
            <span>
              {terminado ? `Pregunta ${total} de ${total}` : `Pregunta ${indice + 1} de ${total}`}
            </span>
            <strong>{puntos} puntos</strong>
          </div>
          <div className="app-barra">
            <div className="app-barra-relleno" style={{ width: `${progreso}%` }} />
          </div>
        </section>

        {!terminado ? (
          <section className="app-juego">
            <p className="app-pregunta">¿Qué aplicación es esta?</p>

            <div
              className="app-logo"
              style={{ background: pregunta.app.color }}
              aria-label="Logo de la aplicación"
            >
              <span className={pregunta.app.logo.length > 2 ? "app-logo-texto" : ""}>
                {pregunta.app.logo}
              </span>
            </div>

            <div className="app-opciones">
              {pregunta.opciones.map((opcion) => {
                let clase = "app-opcion";
                if (respondida) {
                  clase += " bloqueada";
                  if (opcion === pregunta.app.nombre) clase += " correcta";
                  else if (opcion === seleccion) clase += " incorrecta";
                }
                return (
                  <button
                    key={opcion}
                    type="button"
                    className={clase}
                    onClick={() => responder(opcion)}
                    disabled={respondida}
                  >
                    {opcion}
                  </button>
                );
              })}
            </div>

            {respondida && (
              <div className={`app-feedback ${acerto ? "ok" : "error"}`}>
                {acerto
                  ? "✅ ¡Correcto!"
                  : `❌ Era ${pregunta.app.nombre}.`}
              </div>
            )}

            {respondida && (
              <button type="button" className="app-btn-siguiente" onClick={siguiente}>
                {indice === total - 1 ? "Ver resultado" : "Siguiente"}
              </button>
            )}
          </section>
        ) : (
          <section className="app-resultado">
            <h2>¡Terminaste! 🎉</h2>
            <p className="app-puntaje">
              {puntos} / {maxPuntos} puntos
            </p>
            <p>
              {puntos === maxPuntos
                ? "🏆 ¡Perfecto! Reconoces todas las aplicaciones."
                : puntos >= maxPuntos / 2
                ? "👏 ¡Buen trabajo! Sigue practicando."
                : "💡 Puedes repasar y volver a intentarlo."}
            </p>
            <button type="button" className="app-btn-siguiente" onClick={reiniciar}>
              🔄 Jugar de nuevo
            </button>
          </section>
        )}
      </main>
    </div>
  );
}