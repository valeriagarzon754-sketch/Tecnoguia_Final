import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Volume2, Lightbulb, Search, X } from "lucide-react";
import { DICCIONARIO, CATEGORIAS } from "../../data/diccionario.js";
import { ILUSTRACIONES } from "../../components/usuario/Ilustraciones.jsx";
import "../../styles/Traductor.css";
const SUGERENCIAS = ["WiFi", "VPN", "WhatsApp", "Phishing", "😂"];

const norm = (texto) =>
  texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function Traductor() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todos");

  const texto = busqueda.trim();
  const q = norm(texto);
  const hayBusqueda = texto !== "" || categoria !== "Todos";

  const resultados = useMemo(() => {
    if (!hayBusqueda) return [];

    return DICCIONARIO
      .filter((item) => {
        if (categoria !== "Todos" && item.categoria !== categoria) return false;
        if (!q) return true;
        // Solo buscamos en el término, sus alias y el emoji
        return (
          norm(item.termino).includes(q) ||
          item.alias.some((a) => norm(a).includes(q)) ||
          (item.emoji && item.emoji.includes(texto))
        );
      })
      // Primero los que empiezan con la palabra buscada
      .sort((a, b) => {
        const ea = norm(a.termino).startsWith(q) ? 0 : 1;
        const eb = norm(b.termino).startsWith(q) ? 0 : 1;
        return ea - eb;
      });
  }, [texto, q, categoria, hayBusqueda]);

  const mensaje = !hayBusqueda
    ? "Escribe una palabra o elige una categoría para ver su significado."
    : resultados.length
      ? `${resultados.length} resultado(s) encontrado(s).`
      : "No encontramos esa palabra. Prueba con WiFi, VPN o WhatsApp.";

  function leer(item) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${item.termino}. ${item.definicion} ${item.explicacion}`);
    u.lang = "es-CO";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="trad-pagina">
      <header className="trad-encabezado">
        <h1>🔤 Traductor Tecnológico</h1>
        <p>Escribe una palabra de tecnología o un emoji y descubre qué significa, con ejemplos de la vida diaria.</p>
        <button type="button" className="trad-btn-volver" onClick={() => navigate("/inicio-usuario")}>
          ← Volver al Inicio
        </button>
      </header>

      <main className="trad-contenedor">
        <div className="trad-buscador">
          <Search size={18} className="trad-buscador__icono" aria-hidden="true" />
          <input
            type="text"
            placeholder="Ejemplo: WhatsApp, WiFi, VPN, 😂"
            autoComplete="off"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar una palabra o emoji"
          />
          {busqueda && (
            <button type="button" className="trad-buscador__limpiar" onClick={() => setBusqueda("")} aria-label="Borrar búsqueda">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="trad-sugerencias">
          <span>Prueba con:</span>
          {SUGERENCIAS.map((s) => (
            <button key={s} type="button" className="trad-chip" onClick={() => setBusqueda(s)}>
              {s}
            </button>
          ))}
        </div>

        <div className="trad-categorias" role="tablist" aria-label="Categorías">
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={categoria === c}
              className={`trad-categoria${categoria === c ? " trad-categoria--activa" : ""}`}
              onClick={() => setCategoria(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <p className="trad-mensaje">{mensaje}</p>

        {hayBusqueda && resultados.length > 0 && (
          <div className="trad-grid">
            {resultados.map((item) => {
              const Ilustracion = item.ilustracion ? ILUSTRACIONES[item.ilustracion] : null;
              return (
                <article key={item.id} className="trad-tarjeta">
                  <div className="trad-tarjeta__ilustracion">
                    {item.emoji ? (
                      <span className="trad-emoji" aria-hidden="true">{item.emoji}</span>
                    ) : (
                      Ilustracion && <Ilustracion />
                    )}
                  </div>

                  <span className="trad-badge">{item.categoria}</span>
                  <h2>{item.termino}</h2>
                  <p className="trad-tarjeta__definicion">{item.definicion}</p>
                  <p className="trad-tarjeta__explicacion">{item.explicacion}</p>

                  <div className="trad-tarjeta__ejemplo">
                    <strong>Ejemplo:</strong> {item.ejemplo}
                  </div>

                  <div className="trad-tarjeta__dato">
                    <Lightbulb size={16} aria-hidden="true" />
                    <span>
                      <strong>¿Sabías que?</strong> {item.datoCurioso}
                    </span>
                  </div>

                  <button type="button" className="trad-btn-leer" onClick={() => leer(item)}>
                    <Volume2 size={16} /> Escuchar
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}