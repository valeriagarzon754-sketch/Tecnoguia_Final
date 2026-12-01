import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Settings } from "lucide-react";
import "../../styles/configuracion.css";

const CLAVE = "configuracion";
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

  // Guarda y aplica cada cambio
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(config));
    document.documentElement.style.fontSize = `${config.tamanoTexto}%`;
    document.body.classList.toggle("modo-oscuro", config.modoOscuro);
  }, [config]);

  function cambiar(campo, valor) {
    setConfig((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function cambiarTamano(delta) {
    const nuevo = Math.min(160, Math.max(80, config.tamanoTexto + delta));
    cambiar("tamanoTexto", nuevo);
  }

  const opciones = [
    { campo: "modoOscuro", titulo: "Modo oscuro", descripcion: "Fondo oscuro, más cómodo en la noche." },
    { campo: "comandosVoz", titulo: "Activar comandos de voz", descripcion: "Podrás hablarle a TecnoIA en vez de escribir." },
    { campo: "leerEnVoz", titulo: "Leer respuestas en voz alta", descripcion: "TecnoGuía leerá las respuestas automáticamente." },
    { campo: "notificaciones", titulo: "Notificaciones", descripcion: "Avisos de recordatorios y novedades." },
  ];

  return (
    <div className="config-pagina">
      <header className="config-encabezado">
        <h1>
          <Settings size={32} /> Configuración de TecnoGuía
        </h1>
        <p>Personaliza tu experiencia en la plataforma.</p>
      </header>

      <main className="config-contenido">
        <button type="button" className="config-btn-volver" onClick={() => navigate("/inicio-usuario")}>
          ← Volver al Inicio
        </button>

        <h2 className="config-titulo">Configuración</h2>
        <p className="config-subtitulo">Personaliza las opciones según tus preferencias.</p>

        <div className="config-card">
          <div className="config-fila">
            <div>
              <strong>Tamaño de texto</strong>
              <p>Ajusta la letra de toda la aplicación a tu gusto.</p>
            </div>
            <div className="config-tamano">
              <button type="button" onClick={() => cambiarTamano(-10)} aria-label="Reducir texto">
                <Minus size={16} />
              </button>
              <span>{config.tamanoTexto}%</span>
              <button type="button" onClick={() => cambiarTamano(10)} aria-label="Aumentar texto">
                <Plus size={16} />
              </button>
            </div>
          </div>

          {opciones.map((o) => (
            <div key={o.campo} className="config-fila">
              <div>
                <strong>{o.titulo}</strong>
                <p>{o.descripcion}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config[o.campo]}
                className={`config-switch ${config[o.campo] ? "config-switch--on" : ""}`}
                onClick={() => cambiar(o.campo, !config[o.campo])}
              >
                <span className="config-switch-bola" />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}