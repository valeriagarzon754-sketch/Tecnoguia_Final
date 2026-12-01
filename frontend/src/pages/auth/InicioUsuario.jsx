import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/inicio-usuario.css";

const BOTPRESS_INJECT_URL = "https://cdn.botpress.cloud/webchat/v5.0/inject.js";
const BOTPRESS_CONFIG_URL = "https://cdn.botpress.cloud/webchat/v5.0/inject.js";

const MODULOS_PRINCIPALES = [
  { titulo: "Tutoriales", descripcion: "Aprende a usar las redes sociales paso a paso.", icono: "📚", ruta: "/usuario/tutoriales" },
  { titulo: "Quiz", descripcion: "Pon a prueba lo que has aprendido.", icono: "🧠", ruta: "/usuario/quiz" },
];

const MODULOS_LATERALES = [
  { titulo: "Aplicaciones", descripcion: "Descubre apps útiles para tu día a día.", icono: "📱", ruta: "/usuario/aplicaciones" },
  { titulo: "Emergencia", descripcion: "Contacta rápidamente a familiares.", icono: "☎️", ruta: "/usuario/emergencia" },
  { titulo: "Configuración", descripcion: "Personaliza la aplicación a tu gusto.", icono: "⚙️", ruta: "/usuario/configuracion" },
  { titulo: "Traductor", descripcion: "Entiende las palabras de internet.", icono: "📖", ruta: "/usuario/traductor" },
  { titulo: "Detector de enlaces", descripcion: "Aprende a identificar links falsos con el semáforo web.", icono: "🚦", ruta: "/usuario/detector" },
  { titulo: "Evita estafas", descripcion: "Conoce los trucos más comunes para protegerte.", icono: "⚠️", ruta: "/usuario/estafas" },
  { titulo: "Escudo de privacidad", descripcion: "Aprende quién puede ver tus fotos y lo que compartes.", icono: "🛡️", ruta: "/usuario/privacidad" },
  { titulo: "Radio TecnoIA", descripcion: "Escucha episodios sobre redes sociales y tecnología.", icono: "📻", ruta: "/usuario/radio" },
  { titulo: "Juegos", descripcion: "Disfruta de juegos educativos sobre tecnología.", icono: "🎮", ruta: "/usuario/juegos" },
  { titulo: "Mapa", descripcion: "Encuentra lugares de interés y servicios cercanos.", icono: "🗺️", ruta: "/usuario/mapa" },
];

export default function InicioUsuario() {
  const navigate = useNavigate();

  // Guardia: si no hay sesión, no se muestra el dashboard
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const inject = document.createElement("script");
    inject.src = BOTPRESS_INJECT_URL;
    inject.async = true;

    inject.onload = () => {
      const config = document.createElement("script");
      config.src = BOTPRESS_CONFIG_URL;
      config.async = true;
      config.dataset.botpressConfig = "true";
      document.body.appendChild(config);
    };

    document.body.appendChild(inject);

    return () => {
      // Al salir de la pantalla, quitamos los scripts y el widget
      document
        .querySelectorAll('script[src*="botpress"], script[src*="bpcontent"]')
        .forEach((s) => s.remove());
      document
        .querySelectorAll("#bp-web-widget, #bp-web-widget-container")
        .forEach((el) => el.remove());
    };
  }, []);

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/", { replace: true });
  }

  return (
    <div className="dashboard-container">
      {/* Header Superior */}
      <header className="dashboard-header">
        <div>
          <span className="header-brand">TECNOGUÍA</span>
          <h1>Bienvenido a <span>TecnoGuía</span></h1>
          <p>Plataforma de apoyo tecnológico para adultos mayores.</p>
        </div>
        <button type="button" className="btn-cerrar" onClick={cerrarSesion}>
          🚪 Cerrar Sesión
        </button>
      </header>

      {/* Contenedor Principal */}
      <div className="dashboard-body">
        {/* Barra Lateral Izquierda */}
        <aside className="dashboard-sidebar" aria-label="Más herramientas">
          <p className="sidebar-title">Más herramientas</p>
          <div className="sidebar-menu">
            {MODULOS_LATERALES.map((modulo) => (
              <div
                className="sidebar-item"
                key={modulo.ruta}
                onClick={() => navigate(modulo.ruta)}
              >
                <span className="sidebar-icon">{modulo.icono}</span>
                <span>{modulo.titulo}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Panel Central */}
        <main className="dashboard-content">
          <div className="content-title">
            <h2>¿Qué deseas hacer hoy?</h2>
            <p>Selecciona una de las opciones principales para comenzar tu aprendizaje guiado.</p>
          </div>

          <div className="cards-grid">
            {MODULOS_PRINCIPALES.map((modulo) => (
              <div
                className="main-card"
                key={modulo.ruta}
                onClick={() => navigate(modulo.ruta)}
              >
                <div className="card-icon">{modulo.icono}</div>
                <h3>{modulo.titulo}</h3>
                <p>{modulo.descripcion}</p>
                <button className="card-btn">Abrir →</button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}