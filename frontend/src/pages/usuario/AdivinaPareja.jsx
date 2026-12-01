import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import "../../styles/AdivinaPareja.css";

// Pares de conceptos: cada tema tiene una carta con el emoji y otra con el nombre
const PAREJAS = [
  { id: "wifi", emoji: "📶", texto: "WiFi" },
  { id: "correo", emoji: "📧", texto: "Correo" },
  { id: "clave", emoji: "🔑", texto: "Contraseña" },
  { id: "nube", emoji: "☁️", texto: "Nube" },
  { id: "video", emoji: "🎬", texto: "Video" },
  { id: "chat", emoji: "💬", texto: "Mensaje" },
  { id: "foto", emoji: "📷", texto: "Foto" },
  { id: "buscar", emoji: "🔍", texto: "Buscar" },
];

function crearCartas() {
  const cartas = PAREJAS.flatMap((p) => [
    { uid: `${p.id}-a`, par: p.id, contenido: p.emoji },
    { uid: `${p.id}-b`, par: p.id, contenido: p.texto },
  ]);
  // Mezcla con Fisher-Yates
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

export default function AdivinaPareja() {
  const navigate = useNavigate();

  const [cartas, setCartas] = useState(crearCartas);
  const [volteadas, setVolteadas] = useState([]); // uids de las cartas boca arriba
  const [encontradas, setEncontradas] = useState([]); // ids de parejas acertadas
  const [movimientos, setMovimientos] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);

  const completado = encontradas.length === PAREJAS.length;

  // Compara las dos cartas volteadas
  useEffect(() => {
    if (volteadas.length !== 2) return undefined;

    const [a, b] = volteadas.map((uid) => cartas.find((c) => c.uid === uid));
    setBloqueado(true);

    if (a.par === b.par) {
      setEncontradas((prev) => [...prev, a.par]);
      setVolteadas([]);
      setBloqueado(false);
      return undefined;
    }

    const id = setTimeout(() => {
      setVolteadas([]);
      setBloqueado(false);
    }, 900);
    return () => clearTimeout(id);
  }, [volteadas, cartas]);

  // Guarda el progreso al completar
  useEffect(() => {
    if (!completado) return;
    apiFetch("/progreso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tutorial: "adivina_pareja",
        estado: "completado",
        porcentaje: 100,
        puntaje: movimientos,
      }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completado]);

  function tocarCarta(carta) {
    if (bloqueado || completado) return;
    if (volteadas.includes(carta.uid)) return;
    if (encontradas.includes(carta.par)) return;
    if (volteadas.length === 2) return;

    setVolteadas((prev) => [...prev, carta.uid]);
    if (volteadas.length === 1) setMovimientos((m) => m + 1);
  }

  function reiniciar() {
    setCartas(crearCartas());
    setVolteadas([]);
    setEncontradas([]);
    setMovimientos(0);
    setBloqueado(false);
  }

  return (
    <div className="pareja-pagina">
      <header className="pareja-encabezado">
        <button type="button" className="pareja-btn-volver" onClick={() => navigate("/usuario/juegos")}>
          ← Volver a juegos
        </button>
        <div className="pareja-titulo">
          <div className="pareja-icono-titulo">🎴</div>
          <h1>Adivina la Pareja</h1>
          <p>Encuentra todas las parejas.</p>
        </div>
      </header>

      <main className="pareja-contenido">
        <section className="pareja-stats">
          <div className="pareja-stat">
            <span>Movimientos</span>
            <strong>{movimientos}</strong>
          </div>
          <div className="pareja-stat">
            <span>Parejas</span>
            <strong className="pareja-verde">
              {encontradas.length} / {PAREJAS.length}
            </strong>
          </div>
        </section>

        <section className="pareja-tablero">
          {cartas.map((carta) => {
            const estaVolteada = volteadas.includes(carta.uid) || encontradas.includes(carta.par);
            const esEncontrada = encontradas.includes(carta.par);
            return (
              <button
                key={carta.uid}
                type="button"
                className={`pareja-carta ${estaVolteada ? "volteada" : ""} ${esEncontrada ? "encontrada" : ""}`}
                onClick={() => tocarCarta(carta)}
                aria-label={estaVolteada ? carta.contenido : "Carta oculta"}
              >
                <div className="pareja-carta-interior">
                  <div className="pareja-cara pareja-frente">?</div>
                  <div className="pareja-cara pareja-atras">{carta.contenido}</div>
                </div>
              </button>
            );
          })}
        </section>

        {completado && (
          <div className="pareja-mensaje">
            <p>🏆 ¡Lo lograste! Encontraste todas las parejas en {movimientos} movimientos.</p>
          </div>
        )}

        <div className="pareja-reiniciar">
          <button type="button" className="pareja-btn-reiniciar" onClick={reiniciar}>
            🔄 Reiniciar juego
          </button>
        </div>
      </main>
    </div>
  );
}