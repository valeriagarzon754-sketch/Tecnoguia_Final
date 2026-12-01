import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import "../../styles/SopaLetras.css";

const PALABRAS = ["WIFI", "INTERNET", "VIRUS", "CORREO", "CLAVE", "APP", "VIDEO", "REDES"];
const TAMANO = 10;
const TIEMPO_INICIAL = 120;
const PUNTOS_POR_PALABRA = 10;
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// derecha, abajo, diagonal abajo-derecha, diagonal abajo-izquierda
const DIRECCIONES = [[0, 1], [1, 0], [1, 1], [1, -1]];

const clave = (r, c) => `${r}-${c}`;

function generarJuego() {
  let grid;
  let posiciones;

  // Repite hasta lograr colocar todas las palabras
  do {
    grid = Array.from({ length: TAMANO }, () => Array(TAMANO).fill(""));
    posiciones = {};

    for (const palabra of PALABRAS) {
      for (let intento = 0; intento < 300; intento++) {
        const [dr, dc] = DIRECCIONES[Math.floor(Math.random() * DIRECCIONES.length)];
        const r = Math.floor(Math.random() * TAMANO);
        const c = Math.floor(Math.random() * TAMANO);
        const finR = r + dr * (palabra.length - 1);
        const finC = c + dc * (palabra.length - 1);
        if (finR < 0 || finR >= TAMANO || finC < 0 || finC >= TAMANO) continue;

        const celdas = [];
        let libre = true;
        for (let i = 0; i < palabra.length; i++) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          if (grid[rr][cc] && grid[rr][cc] !== palabra[i]) {
            libre = false;
            break;
          }
          celdas.push({ r: rr, c: cc });
        }
        if (!libre) continue;

        celdas.forEach(({ r: rr, c: cc }, i) => {
          grid[rr][cc] = palabra[i];
        });
        posiciones[palabra] = celdas;
        break;
      }
    }
  } while (Object.keys(posiciones).length < PALABRAS.length);

  // Rellena los espacios vacíos con letras al azar
  for (let r = 0; r < TAMANO; r++) {
    for (let c = 0; c < TAMANO; c++) {
      if (!grid[r][c]) grid[r][c] = LETRAS[Math.floor(Math.random() * LETRAS.length)];
    }
  }

  return { grid, posiciones };
}

function formatearTiempo(segundos) {
  const s = Math.max(segundos, 0);
  const min = String(Math.floor(s / 60)).padStart(2, "0");
  const seg = String(s % 60).padStart(2, "0");
  return `${min}:${seg}`;
}

export default function SopaLetras() {
  const navigate = useNavigate();

  const [juego, setJuego] = useState(generarJuego);
  const [encontradas, setEncontradas] = useState([]);
  const [inicio, setInicio] = useState(null);
  const [tiempo, setTiempo] = useState(TIEMPO_INICIAL);
  const [terminado, setTerminado] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  const ganado = encontradas.length === PALABRAS.length;
  const jugando = !ganado && !terminado;
  const puntos = encontradas.length * PUNTOS_POR_PALABRA;

  // Cuenta regresiva
  useEffect(() => {
    if (!jugando) return undefined;
    const id = setInterval(() => setTiempo((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  // Se acaba el tiempo
  useEffect(() => {
    if (jugando && tiempo <= 0) {
      setTerminado(true);
      setInicio(null);
      setMensaje({ tipo: "error", texto: "Se acabó el tiempo. ¡Puedes intentarlo otra vez!" });
    }
  }, [tiempo, jugando]);

  // Celdas que ya pertenecen a una palabra encontrada
  const celdasEncontradas = useMemo(() => {
    const set = new Set();
    encontradas.forEach((p) => juego.posiciones[p].forEach(({ r, c }) => set.add(clave(r, c))));
    return set;
  }, [encontradas, juego]);

  function tocarCelda(r, c) {
    if (!jugando || celdasEncontradas.has(clave(r, c))) return;

    if (!inicio) {
      setInicio({ r, c });
      setMensaje({ tipo: "", texto: "" });
      return;
    }

    if (inicio.r === r && inicio.c === c) {
      setInicio(null);
      return;
    }

    const largoR = Math.abs(r - inicio.r);
    const largoC = Math.abs(c - inicio.c);
    const enLinea = largoR === 0 || largoC === 0 || largoR === largoC;

    if (!enLinea) {
      setInicio({ r, c });
      setMensaje({ tipo: "error", texto: "Las palabras van en línea recta. Empieza de nuevo desde esta letra." });
      return;
    }

    const dr = Math.sign(r - inicio.r);
    const dc = Math.sign(c - inicio.c);
    const pasos = Math.max(largoR, largoC);
    const seleccion = [];
    for (let i = 0; i <= pasos; i++) {
      seleccion.push(clave(inicio.r + dr * i, inicio.c + dc * i));
    }
    const ida = seleccion.join("|");
    const vuelta = [...seleccion].reverse().join("|");

    const palabra = PALABRAS.find(
      (p) =>
        !encontradas.includes(p) &&
        [juego.posiciones[p].map(({ r: pr, c: pc }) => clave(pr, pc)).join("|")].some(
          (ruta) => ruta === ida || ruta === vuelta
        )
    );

    setInicio(null);

    if (!palabra) {
      setMensaje({ tipo: "error", texto: "Esa selección no es una palabra de la lista. Intenta de nuevo." });
      return;
    }

    const nuevas = [...encontradas, palabra];
    setEncontradas(nuevas);

    if (nuevas.length === PALABRAS.length) {
      setMensaje({ tipo: "ok", texto: "🏆 ¡Excelente! Encontraste todas las palabras." });
      apiFetch("/progreso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tutorial: "sopa_letras",
          estado: "completado",
          porcentaje: 100,
          puntaje: nuevas.length * PUNTOS_POR_PALABRA,
        }),
      }).catch(() => {});
    } else {
      setMensaje({ tipo: "ok", texto: `¡Muy bien! Encontraste "${palabra}".` });
    }
  }

  function reiniciar() {
    setJuego(generarJuego());
    setEncontradas([]);
    setInicio(null);
    setTiempo(TIEMPO_INICIAL);
    setTerminado(false);
    setMensaje({ tipo: "", texto: "" });
  }

  const celdas = juego.grid.flatMap((fila, r) =>
    fila.map((letra, c) => {
      const k = clave(r, c);
      const clases = ["sopa-celda"];
      if (celdasEncontradas.has(k)) clases.push("encontrada");
      if (inicio && inicio.r === r && inicio.c === c) clases.push("seleccionada");
      return (
        <button key={k} type="button" className={clases.join(" ")} onClick={() => tocarCelda(r, c)}>
          {letra}
        </button>
      );
    })
  );

  return (
    <div className="sopa-pagina">
      <header className="sopa-encabezado">
        <button type="button" className="sopa-btn-volver" onClick={() => navigate("/usuario/juegos")}>
          ← Volver a juegos
        </button>
        <div className="sopa-titulo">
          <span className="sopa-icono-titulo">🔎</span>
          <h1>Sopa de Letras</h1>
          <p>Encuentra todas las palabras relacionadas con tecnología.</p>
        </div>
      </header>

      <main className="sopa-contenido">
        <section className="sopa-stats">
          <div className="sopa-stat">
            <span>Puntos</span>
            <strong>{puntos}</strong>
          </div>
          <div className="sopa-stat">
            <span>Palabras</span>
            <strong>
              {encontradas.length} / {PALABRAS.length}
            </strong>
          </div>
          <div className="sopa-stat">
            <span>Tiempo</span>
            <strong className={tiempo <= 20 && jugando ? "sopa-alerta" : ""}>
              {formatearTiempo(tiempo)}
            </strong>
          </div>
        </section>

        <section className="sopa-juego">
          <div className="sopa-tablero-caja">
            <div className="sopa-tablero">{celdas}</div>
            <p className="sopa-ayuda">Haz clic en la primera y última letra de una palabra.</p>
          </div>

          <aside className="sopa-lista">
            <h2>Palabras</h2>
            <div className="sopa-palabras">
              {PALABRAS.map((p) => (
                <div key={p} className={`sopa-palabra ${encontradas.includes(p) ? "encontrada" : ""}`}>
                  {p}
                </div>
              ))}
            </div>

            {mensaje.texto && <div className={`sopa-mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>}

            {(ganado || terminado) && (
              <button type="button" className="sopa-btn-jugar" onClick={reiniciar}>
                Jugar de nuevo
              </button>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}