import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Juegos.css";

const JUEGOS = [
  {
    id: "sopa",
    icono: "🔎",
    colorIcono: "juegos-icono--azul",
    acentoClase: "juegos-card--azul",
    tag: "Vocabulario · ~4 min",
    titulo: "Sopa de Letras",
    descripcion:
      "Encuentra palabras clave escondidas relacionadas con la tecnología y demuestra cuánto has aprendido.",
    ruta: "/usuario/sopa-letras",
  },
  {
    id: "pareja",
    icono: "🎴",
    colorIcono: "juegos-icono--morado",
    acentoClase: "juegos-card--morado",
    tag: "Memoria · ~3 min",
    titulo: "Adivina la Pareja",
    descripcion:
      "Encuentra las cartas iguales y pon a prueba tu memoria mientras repasas los conceptos aprendidos.",
    ruta: "/usuario/adivina-pareja",
  },
  {
    id: "app",
    icono: null,
    colorIcono: "juegos-icono--verde",
    acentoClase: "juegos-card--verde",
    tag: "Reconocimiento · ~3 min",
    titulo: "Adivina la App",
    descripcion:
      "Relaciona cada logo con su nombre: YouTube, Facebook, WhatsApp, TikTok, Instagram y Google Maps.",
    ruta: "/usuario/adivina-app",
  },
];

const CUADRITOS = ["rojo", "azul", "verde", "amarillo"];

export default function Juegos() {
  const navigate = useNavigate();
  const [recomendadoId, setRecomendadoId] = useState(null);

  const [jugados] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tecnoguia_juegos_vistos") || "[]");
    } catch {
      return [];
    }
  });

  function irAJuego(juego) {
    try {
      const actualizados = jugados.includes(juego.id)
        ? jugados
        : [...jugados, juego.id];
      localStorage.setItem("tecnoguia_juegos_vistos", JSON.stringify(actualizados));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    navigate(juego.ruta);
  }

  function recomendarJuego() {
    const elegible = JUEGOS[Math.floor(Math.random() * JUEGOS.length)];
    setRecomendadoId(elegible.id);
  }

  const juegoRecomendado = JUEGOS.find((j) => j.id === recomendadoId);

  return (
    <div className="juegos-pagina">
      <header className="juegos-header">
        <div className="juegos-deco juegos-deco--arriba" />
        <div className="juegos-deco juegos-deco--abajo" />

        <div className="juegos-header-contenido">
          <button
            type="button"
            className="juegos-btn-volver"
            onClick={() => navigate("/inicio-usuario")}
          >
            <span>←</span> Volver al inicio
          </button>

          <div className="juegos-titulo-bloque">
            <div className="juegos-logo">🎮</div>
            <h1>Juegos TecnoGuía</h1>
            <p>
              Refuerza lo aprendido jugando con retos rápidos, claros y hechos para
              practicar a tu propio ritmo.
            </p>
          </div>
        </div>
      </header>

      <main className="juegos-contenedor">
        <div className="juegos-intro">
          <span className="juegos-etiqueta">Aprende jugando</span>
          <h2>¡Pon a prueba tus conocimientos!</h2>
          <p>
            Elige un reto o deja que te sugiramos uno para empezar hoy.
          </p>

          <div className="juegos-acciones-intro">
            <button
              type="button"
              className="juegos-btn-chispa"
              onClick={recomendarJuego}
            >
              ✨ Sugerir un juego para mí
            </button>
            <span className="juegos-contador-progreso">
              🏅 Retos explorados: <strong>{jugados.length} de {JUEGOS.length}</strong>
            </span>
          </div>

          {juegoRecomendado && (
            <div className="juegos-banner-sugerencia" role="status">
              <span>
                💡 Hoy te recomendamos <strong>{juegoRecomendado.titulo}</strong>.
              </span>
              <button
                type="button"
                className="juegos-link-directo"
                onClick={() => irAJuego(juegoRecomendado)}
              >
                Abrir ahora →
              </button>
            </div>
          )}
        </div>

        <div className="juegos-grid">
          {JUEGOS.map((juego) => {
            const esSugerido = juego.id === recomendadoId;
            const yaVisto = jugados.includes(juego.id);

            return (
              <article
                key={juego.id}
                className={`juegos-card ${juego.acentoClase} ${
                  esSugerido ? "juegos-card--sugerida" : ""
                }`}
              >
                <div className="juegos-card-top">
                  <div className={`juegos-icono ${juego.colorIcono}`}>
                    {juego.icono ?? (
                      <div className="juegos-cuadritos">
                        {CUADRITOS.map((c) => (
                          <span
                            key={c}
                            className={`juegos-cuadrito juegos-cuadrito--${c}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <span className="juegos-tag-meta">{juego.tag}</span>
                </div>

                <span
                  className={`juegos-estado ${
                    esSugerido
                      ? "juegos-estado--sugerido"
                      : yaVisto
                        ? "juegos-estado--visto"
                        : ""
                  }`}
                >
                  {esSugerido
                    ? "✨ Recomendado hoy"
                    : yaVisto
                      ? "✓ Ya explorado"
                      : "Sin empezar"}
                </span>

                <h2 className="juegos-card-titulo">{juego.titulo}</h2>
                <p className="juegos-card-texto">{juego.descripcion}</p>

                <button
                  type="button"
                  className="juegos-btn-jugar"
                  onClick={() => irAJuego(juego)}
                >
                  Jugar ahora <span>→</span>
                </button>
              </article>
            );
          })}
        </div>
      </main>

      <footer className="juegos-footer">
        © 2026 TecnoGuía · Inclusión Digital para Adultos Mayores
      </footer>
    </div>
  );
}