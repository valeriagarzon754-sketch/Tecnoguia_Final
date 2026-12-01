import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Check,
  Minus,
  Mic,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Type,
  Volume2,
} from "lucide-react";
import "../../styles/configuracion.css";

const CLAVE = "configuracion";
const MIN = 80;
const MAX = 160;
const PASO = 10;

const PREDETERMINADA = {
  tamanoTexto: 100,
  modoOscuro: false,
  comandosVoz: true,
  leerEnVoz: false,
  notificaciones: false,
};

function cargarPreferencias() {
  try {
    return { ...PREDETERMINADA, ...JSON.parse(localStorage.getItem(CLAVE)) };
  } catch {
    return PREDETERMINADA;
  }
}

export default function Configuracion() {
  const navigate = useNavigate();
  const [config, setConfig] = useState(cargarPreferencias);
  const [toast, setToast] = useState(false);
  const primeraVez = useRef(true);

  // Guarda y aplica cada cambio
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(config));
    document.documentElement.style.fontSize = `${config.tamanoTexto}%`;
    document.body.classList.toggle("modo-oscuro", config.modoOscuro);

    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    setToast(true);
    const t = setTimeout(() => setToast(false), 1600);
    return () => clearTimeout(t);
  }, [config]);

  function cambiar(campo, valor) {
    setConfig((anterior) => ({ ...anterior, [campo]: valor }));

    if (campo === "notificaciones" && valor && "Notification" in window) {
      if (Notification.permission === "default") Notification.requestPermission();
    }
  }

  function cambiarTamano(delta) {
    const nuevo = Math.min(MAX, Math.max(MIN, config.tamanoTexto + delta));
    cambiar("tamanoTexto", nuevo);
  }

  function probarVoz() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const frase = new SpeechSynthesisUtterance("Hola, así suena TecnoGuía.");
    frase.lang = "es-CO";
    frase.rate = 0.9;
    window.speechSynthesis.speak(frase);
  }

  function restablecer() {
    setConfig(PREDETERMINADA);
  }

  const progreso = ((config.tamanoTexto - MIN) / (MAX - MIN)) * 100;

  const opciones = [
    {
      campo: "modoOscuro",
      icono: <Moon size={20} />,
      titulo: "Modo oscuro",
      descripcion: "Fondo oscuro, más cómodo en la noche.",
    },
    {
      campo: "comandosVoz",
      icono: <Mic size={20} />,
      titulo: "Activar comandos de voz",
      descripcion: "Podrás hablarle a TecnoIA en vez de escribir.",
    },
    {
      campo: "leerEnVoz",
      icono: <Volume2 size={20} />,
      titulo: "Leer respuestas en voz alta",
      descripcion: "TecnoGuía leerá las respuestas automáticamente.",
      extra: true,
    },
    {
      campo: "notificaciones",
      icono: <Bell size={20} />,
      titulo: "Notificaciones",
      descripcion: "Avisos de recordatorios y novedades.",
    },
  ];

  return (
    <div className={`config-pagina ${config.modoOscuro ? "config-pagina--oscuro" : ""}`}>
      <header className="config-encabezado">
        <div className="config-encabezado-icono">
          <Settings size={28} />
        </div>
        <h1>Configuración de TecnoGuía</h1>
        <p>Personaliza tu experiencia en la plataforma.</p>
      </header>

      <main className="config-contenido">
        <div className="config-cabecera">
          <button type="button" className="config-btn-volver" onClick={() => navigate("/inicio-usuario")}>
            <ArrowLeft size={18} /> Volver al inicio
          </button>
          <button type="button" className="config-btn-reset" onClick={restablecer}>
            <RotateCcw size={16} /> Restablecer
          </button>
        </div>

        <h2 className="config-titulo">Configuración</h2>
        <p className="config-subtitulo">Cada cambio se aplica al instante.</p>

        {/* Vista previa en vivo */}
        <div className="config-vista">
          <span className="config-vista-etiqueta">Vista previa</span>
          <p className="config-vista-texto">Así se verá tu texto en TecnoGuía.</p>
        </div>

        <div className="config-card">
          {/* Tamaño de texto */}
          <div className="config-fila">
            <div className="config-info">
              <span className="config-icono">
                <Type size={20} />
              </span>
              <div>
                <strong>Tamaño de texto</strong>
                <p>Ajusta la letra de toda la aplicación a tu gusto.</p>
              </div>
            </div>

            <div className="config-tamano">
              <button
                type="button"
                onClick={() => cambiarTamano(-PASO)}
                disabled={config.tamanoTexto <= MIN}
                aria-label="Reducir texto"
              >
                <Minus size={16} />
              </button>
              <div className="config-tamano-centro">
                <span>{config.tamanoTexto}%</span>
                <div className="config-barra">
                  <div className="config-barra-relleno" style={{ width: `${progreso}%` }} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => cambiarTamano(PASO)}
                disabled={config.tamanoTexto >= MAX}
                aria-label="Aumentar texto"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {opciones.map((o) => (
            <div key={o.campo} className="config-fila">
              <div className="config-info">
                <span className="config-icono">{o.icono}</span>
                <div>
                  <strong>{o.titulo}</strong>
                  <p>{o.descripcion}</p>
                  {o.extra && (
                    <button type="button" className="config-probar" onClick={probarVoz}>
                      <Play size={13} /> Probar voz
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={config[o.campo]}
                aria-label={o.titulo}
                className={`config-switch ${config[o.campo] ? "config-switch--on" : ""}`}
                onClick={() => cambiar(o.campo, !config[o.campo])}
              >
                <span className="config-switch-bola" />
              </button>
            </div>
          ))}
        </div>
      </main>

      <div className={`config-toast ${toast ? "config-toast--visible" : ""}`} role="status">
        <Check size={16} /> Cambios guardados
      </div>
    </div>
  );
}