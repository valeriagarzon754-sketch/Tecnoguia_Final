import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../../styles/aplicaciones.css";

function LogoApp({ tipo }) {
  switch (tipo) {
    case "instagram":
      return (
        <div className="apps-icono-svg" style={{ background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </div>
      );
    case "facebook":
      return (
        <div className="apps-icono-svg" style={{ background: "#1877F2" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </div>
      );
    case "whatsapp":
      return (
        <div className="apps-icono-svg" style={{ background: "#25D366" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        </div>
      );
    case "youtube":
      return (
        <div className="apps-icono-svg" style={{ background: "#FF0000" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
            <polygon points="9 7 18 12 9 17 9 7" />
          </svg>
        </div>
      );
    case "tiktok":
      return (
        <div className="apps-icono-svg" style={{ background: "#0f172a" }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#25F4EE" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="apps-icono-svg" style={{ background: "#34A853" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
      );
  }
}

const APLICACIONES = [
  {
    id: "instagram",
    nombre: "Instagram",
    categoria: "Fotografía y Familia",
    descripcion: "Comparte fotografías, videos e historias con familiares y amigos.",
    pasosDetallados: [
      "Cómo abrir cuenta: Toca el ícono multicolor y regístrate con tu número de celular y una contraseña.",
      "Cómo subir una foto: Toca el símbolo más (+) abajo, selecciona tu imagen de la galería, añade descripción y presiona compartir.",
      "Cómo cambiar tu foto de perfil: Ve a tu perfil tocando el ícono de la persona abajo a la derecha y selecciona 'Editar perfil'.",
      "Cómo buscar familiares: Usa la lupa abajo, escribe el nombre de tu familiar y presiona el botón azul 'Seguir'.",
      "Cómo dar 'Me gusta': Toca dos veces rápido sobre cualquier foto para enviar un corazón rojo de agrado."
    ],
    baseHistorica: {
      "2010": "Año de su creación en San Francisco, California. Logró 25,000 usuarios en su primer día.",
      "2012": "Mark Zuckerberg (Facebook) compró Instagram por 1,000 millones de dólares cuando solo tenía 13 empleados.",
      "2016": "Se lanzaron las 'Historias' (Stories), revolucionando la forma de compartir momentos efímeros.",
      "2020": "Se introdujo 'Reels' para competir con videos cortos en todo el mundo."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: Si deseas actualizar o cambiar tu imagen personal visible para los demás en tu cuenta, ¿qué sección debes visitar primero?",
        opciones: [
          "Ir a tu perfil y seleccionar la opción de 'Editar perfil'",
          "Apagar el teléfono y reiniciar el módem de casa",
          "Escribir un estado de texto largo sin imagen"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Excelente razonamiento! El menú de perfil es el centro de control de tu identidad."
      },
      {
        pregunta: "🧠 Desafío 2: ¿Cuál es el gesto rápido para indicar que te encanta una fotografía en la pantalla principal?",
        opciones: [
          "Tocar dos veces rápido sobre la foto para enviar un corazón",
          "Agitar fuertemente el teléfono celular",
          "Cerrar la sesión de usuario inmediatamente"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Muy bien! El doble toque activa el 'Me gusta' de forma instantánea."
      }
    ]
  },
  {
    id: "facebook",
    nombre: "Facebook",
    categoria: "Red Social y Comunidad",
    descripcion: "Comunícate con amigos, comparte publicaciones y participa en diferentes grupos.",
    pasosDetallados: [
      "Cómo iniciar sesión: Ingresa con tu número de celular y tu contraseña personal.",
      "Cómo publicar una foto o saludo: Toca el recuadro superior '¿Qué estás pensando?', escribe tu mensaje o toca 'Foto/video' para adjuntar una imagen.",
      "Cómo cambiar tu foto de perfil: Entra a tu perfil personal, toca tu foto actual y selecciona 'Actualizar foto de perfil'.",
      "Cómo buscar amigos de antaño: Utiliza la barra de lupa superior escribiendo el nombre de tus excompañeros de escuela o vecinos.",
      "Cómo enviar una solicitud: Al encontrar a tu conocido, presiona el botón 'Agregar a amigos'.",
      "Cómo bloquear un contacto molesto: Entra al perfil de esa persona, toca los tres puntos (...) y selecciona 'Bloquear'."
    ],
    baseHistorica: {
      "2004": "Fundado en un dormitorio universitario en Harvard por Mark Zuckerberg y compañeros.",
      "2008": "Se habilitó oficialmente la versión en idioma español, facilitando su expansión global masiva.",
      "2012": "Alcanzó la cifra histórica de 1,000 millones de usuarios activos conectados alrededor del mundo.",
      "2021": "La empresa matriz cambió su nombre corporativo a Meta para enfocar sus esfuerzos en el metaverso."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: Si un perfil desconocido y sin fotos te escribe pidiendo dinero urgente por mensaje privado, ¿qué acción demuestra mayor destreza digital?",
        opciones: [
          "Bloquear inmediatamente al usuario y reportar el perfil por sospecha de estafa",
          "Enviar el dinero solicitado de inmediato por transferencia",
          "Compartirle tus contraseñas personales de banco"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Impecable! La prevención y el bloqueo de perfiles sospechosos son vitales para una navegación segura."
      },
      {
        pregunta: "🧠 Desafío 2: ¿Dónde debes pulsar en la pantalla de inicio para redactar un saludo o compartir un pensamiento con tus contactos?",
        opciones: [
          "En el recuadro superior que indica '¿Qué estás pensando?'",
          "En la sección de apagado del dispositivo",
          "Llamando al soporte técnico de red"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Correcto! Ese recuadro es el punto de partida para tus publicaciones."
      }
    ]
  },
  {
    id: "whatsapp",
    nombre: "WhatsApp",
    categoria: "Mensajes y Videollamadas",
    descripcion: "Envía mensajes, realiza llamadas y videollamadas gratis desde tu celular.",
    pasosDetallados: [
      "Cómo enviar un mensaje: Abre la app, toca el botón verde de chat, elige un contacto y escribe tu texto.",
      "Cómo mandar una nota de voz (audio): Mantén presionado el botón del micrófono verde abajo a la derecha y habla con tranquilidad.",
      "Cómo enviar una foto: Toca el ícono del clip 📎 dentro de un chat, selecciona 'Galería' y escoge la foto que deseas compartir.",
      "Cómo hacer una videollamada: Entra al chat de tu familiar y toca el ícono con forma de cámara de video arriba a la derecha.",
      "Cómo cambiar tu foto de perfil: Ve a Configuración / Ajustes, toca sobre tu nombre y tu foto actual para cambiarla."
    ],
    baseHistorica: {
      "2009": "Creado por Jan Koum y Brian Acton, inicialmente ideado para mostrar estados de disponibilidad.",
      "2014": "Adquirido por Facebook por una cifra récord de 19,000 millones de dólares.",
      "2016": "Se implementó el cifrado de extremo a extremo para garantizar total privacidad en los mensajes.",
      "2017": "Se introdujo la función de estados de 24 horas y videollamadas grupales."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: ¿Qué función te permite escuchar la voz de un familiar en tiempo real sin tener que teclear palabras?",
        opciones: [
          "Mantener presionado el botón del micrófono para enviar una nota de voz",
          "Reiniciar la aplicación de contactos",
          "Cambiar el fondo de pantalla del chat"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Muy bien! Las notas de voz facilitan la comunicación cálida y rápida sin esfuerzo."
      },
      {
        pregunta: "🧠 Desafío 2: Si quieres conversar viendo en vivo la cara de tu nieto que vive lejos, ¿qué ícono debes tocar dentro del chat?",
        opciones: [
          "El ícono con forma de cámara de video",
          "El ícono de una calculadora",
          "El botón de salir de la aplicación"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Exacto! La videollamada conecta video y audio en tiempo real."
      }
    ]
  },
  {
    id: "youtube",
    nombre: "YouTube",
    categoria: "Videos, Música y Tutoriales",
    descripcion: "Encuentra videos educativos, noticias, música, recetas y entretenimiento.",
    pasosDetallados: [
      "Cómo buscar un video: Toca la lupa en la esquina superior derecha y escribe el tema musical o receta que deseas.",
      "Cómo buscar hablando: Toca el ícono del micrófono junto a la barra de búsqueda y di en voz alta tu petición.",
      "Cómo poner pantalla completa: Toca el ícono de los cuatro ángulos pequeños en la esquina del video para verlo en grande.",
      "Cómo suscribirse a un canal: Presiona el botón rojo 'Suscribirse' para no perderte ningún video nuevo de tu creador favorito."
    ],
    baseHistorica: {
      "2005": "Se publicó el primer video de la historia titulado 'Me at the zoo' grabado en un zoológico.",
      "2006": "Google adquirió la plataforma por 1,650 millones de dólares.",
      "2012": "El fenómeno musical 'Gangnam Style' rompió récords al superar 1,000 millones de reproducciones."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: Si te cuesta digitar letras en el celular y deseas buscar un tutorial de cocina, ¿qué herramienta debes activar en YouTube?",
        opciones: [
          "El botón del micrófono para realizar una búsqueda dictada por voz",
          "El botón de apagar el teléfono",
          "La sección de compras en línea"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Correcto! La búsqueda por voz está diseñada para hacer la tecnología accesible."
      },
      {
        pregunta: "🧠 Desafío 2: ¿Qué botón debes presionar para seguir a un canal educativo y recibir sus nuevos videos?",
        opciones: [
          "El botón rojo 'Suscribirse'",
          "El botón de eliminar historial",
          "El botón de cerrar sesión"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Muy bien! Suscribirse te mantiene conectado a tus contenidos preferidos."
      }
    ]
  },
  {
    id: "tiktok",
    nombre: "TikTok",
    categoria: "Videos Cortos y Entretenimiento",
    descripcion: "Descubre videos cortos de entretenimiento, información y aprendizaje.",
    pasosDetallados: [
      "Cómo ver videos: Abre la app y disfruta de los videos cortos que se reproducen de inmediato.",
      "Cómo cambiar de video: Desliza tu dedo suavemente hacia arriba en la pantalla táctil.",
      "Cómo buscar contenidos de interés: Toca la lupa superior y escribe temas de salud, jardinería o humor.",
      "Cómo guardar favoritos: Toca el ícono del corazón a la derecha para almacenar tus videos preferidos."
    ],
    baseHistorica: {
      "2016": "Lanzamiento original en China bajo el nombre inicial de Douyin.",
      "2018": "Fusión con la plataforma Musical.ly, consolidando su expansión internacional masiva.",
      "2021": "Superó los 1,000 millones de usuarios activos mensuales en todo el planeta."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: ¿Qué movimiento físico en la pantalla táctil te permite avanzar al siguiente video corto?",
        opciones: [
          "Deslizar el dedo hacia arriba",
          "Agitar el dispositivo con fuerza",
          "Pulsar el botón de inicio del teléfono"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Excelente! El deslizamiento vertical es el gesto característico."
      },
      {
        pregunta: "🧠 Desafío 2: ¿Para qué sirve tocar el ícono del corazón a la derecha de un video?",
        opciones: [
          "Para guardarlo en tus favoritos y demostrar que te gustó",
          "Para bloquear permanentemente la aplicación",
          "Para cambiar el volumen del timbre"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Correcto! El corazón almacena y premia el contenido que disfrutas."
      }
    ]
  },
  {
    id: "maps",
    nombre: "Google Maps",
    categoria: "Ubicación y Rutas Seguras",
    descripcion: "Encuentra direcciones, lugares de interés y planifica tus rutas de manera sencilla.",
    pasosDetallados: [
      "Cómo buscar una dirección: Toca la barra superior de búsqueda y escribe el sitio o lugar de destino.",
      "Cómo trazar una ruta: Presiona el botón azul 'Cómo llegar' para calcular el mejor camino.",
      "Cómo iniciar la navegación guiada: Presiona 'Iniciar' para activar la voz del asistente GPS que te orientará paso a paso.",
      "Cómo compartir tu ubicación: Toca tu punto azul en el mapa y selecciona 'Compartir ubicación' con un familiar."
    ],
    baseHistorica: {
      "2005": "Google estrenó Maps como un servicio web de mapas interactivos.",
      "2008": "Se lanzó la aplicación móvil con navegación GPS gratuita que transformó los desplazamientos urbanos.",
      "2020": "Se incorporaron vistas en 3D hiperrealistas y recomendaciones ecológicas."
    },
    retosDestreza: [
      {
        pregunta: "🧠 Desafío 1: Una vez escrita la dirección de un hospital o farmacia en Google Maps, ¿qué botón activa el guiado de ruta?",
        opciones: [
          "Cómo llegar",
          "Borrar historial de búsqueda",
          "Cambiar idioma del mapa"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Perfecto! 'Cómo llegar' es el comando principal de tránsito y navegación."
      },
      {
        pregunta: "🧠 Desafío 2: ¿Qué función te permite enviar tu posición exacta en tiempo real a un familiar mientras viajas?",
        opciones: [
          "Compartir ubicación",
          "Apagar el GPS del celular",
          "Desinstalar mapas"
        ],
        respuestaCorrecta: 0,
        explicacion: "¡Muy bien! Compartir ubicación brinda tranquilidad y seguridad en tus trayectos."
      }
    ]
  }
];

export default function Aplicaciones() {
  const [appSeleccionada, setAppSeleccionada] = useState(null);
  const [pestanaActiva, setPestanaActiva] = useState("guia");
  const [busquedaPasos, setBusquedaPasos] = useState("");
  const [busquedaYt, setBusquedaYt] = useState("");
  const [anoInput, setAnoInput] = useState(""); // Limpio por defecto
  
  // Estados para el minireto con tiempo de 7 segundos y rotación de preguntas
  const [indiceReto, setIndiceReto] = useState(0);
  const [opcionDestreza, setOpcionDestreza] = useState(null);
  const [tiempoRestante, setTiempoRestante] = useState(7);
  const [tiempoAgotado, setTiempoAgotado] = useState(false);

  useEffect(() => {
    let timer;
    if (appSeleccionada && pestanaActiva === "destreza" && opcionDestreza === null && !tiempoAgotado) {
      setTiempoRestante(7);
      timer = setInterval(() => {
        setTiempoRestante((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setTiempoAgotado(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [appSeleccionada, pestanaActiva, indiceReto, opcionDestreza, tiempoAgotado]);

  function abrirModal(app) {
    setAppSeleccionada(app);
    setPestanaActiva("guia");
    setBusquedaPasos("");
    setBusquedaYt(`como usar ${app.nombre} paso a paso adultos mayores`);
    setAnoInput(""); // Vacío para que el usuario busque libremente
    setIndiceReto(0);
    setOpcionDestreza(null);
    setTiempoRestante(7);
    setTiempoAgotado(false);
  }

  function reiniciarReto() {
    if (!appSeleccionada) return;
    const totalRetos = appSeleccionada.retosDestreza.length;
    setIndiceReto((prev) => (prev + 1) % totalRetos); // Pasa a la siguiente pregunta del banco
    setOpcionDestreza(null);
    setTiempoRestante(7);
    setTiempoAgotado(false);
  }

  function buscarEnYouTube(e) {
    e.preventDefault();
    if (!busquedaYt.trim()) return;
    const urlYt = `https://www.youtube.com/results?search_query=${encodeURIComponent(busquedaYt)}`;
    window.open(urlYt, "_blank");
  }

  function imprimirGuia() {
    setPestanaActiva("guia");
    setTimeout(() => {
      window.print();
    }, 150);
  }

  // Filtrar pasos según el buscador interno
  const pasosFiltrados = appSeleccionada
    ? appSeleccionada.pasosDetallados.filter((paso) =>
        paso.toLowerCase().includes(busquedaPasos.toLowerCase())
      )
    : [];

  // Buscar el dato histórico por año ingresado libremente
  const obtenerDatoHistorico = () => {
    if (!appSeleccionada || !anoInput.trim()) return "Escribe un año en el buscador de arriba (ej. 2004, 2010, 2016) para consultar su registro histórico.";
    const hist = appSeleccionada.baseHistorica;
    if (hist[anoInput.trim()]) {
      return hist[anoInput.trim()];
    }
    const encontrado = Object.keys(hist).find((a) => a.includes(anoInput.trim()));
    if (encontrado) {
      return hist[encontrado];
    }
    return `No hay registros exactos para el año ${anoInput} en ${appSeleccionada.nombre}. Intenta con otro año relevante de su trayectoria.`;
  };

  const retoActual = appSeleccionada ? appSeleccionada.retosDestreza[indiceReto] : null;

  return (
    <div className="apps-pagina">
      <header className="apps-header">
        <div className="apps-marca">
          <div className="apps-logo">📱</div>
          <div>
            <h1>TecnoGuía</h1>
            <span>Inclusión Digital para Adultos Mayores</span>
          </div>
        </div>

        <Link to="/inicio-usuario" className="apps-btn-volver">
          ← Volver al inicio
        </Link>
      </header>

      <section className="apps-hero">
        <small>Guía digital interactiva</small>
        <h2>Aplicaciones populares</h2>
        <p>
          Toca cualquier aplicación para abrir su guía detallada, buscar tutoriales en YouTube,
          consultar datos históricos por año, resolver retos de destreza mental con cronómetro o imprimir tu ficha en PDF.
        </p>
      </section>

      <main className="apps-contenedor">
        {APLICACIONES.map((app, indice) => (
          <article
            key={app.id}
            className="apps-card"
            onClick={() => abrirModal(app)}
          >
            <div>
              <span className="apps-numero">{String(indice + 1).padStart(2, "0")}</span>
              <LogoApp tipo={app.id} />
              <h3>{app.nombre}</h3>
              <div className="apps-linea" />
              <p>{app.descripcion}</p>
            </div>

            <div className="apps-card-accion">
              <span>Explorar guía y funciones</span>
              <span>Abrir →</span>
            </div>
          </article>
        ))}
      </main>

      <footer className="apps-footer">
        © 2026 TecnoGuía · Inclusión Digital para Adultos Mayores
      </footer>

      {/* Modal Interactivo Completo */}
      {appSeleccionada && (
        <div className="modal-overlay" onClick={() => setAppSeleccionada(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setAppSeleccionada(null)} title="Cerrar">
              ✕
            </button>

            <div className="modal-top">
              <LogoApp tipo={appSeleccionada.id} />
              <div>
                <h2>{appSeleccionada.nombre}</h2>
                <span className="modal-badge">{appSeleccionada.categoria}</span>
              </div>
            </div>

            {/* Navegación por pestañas */}
            <div className="modal-tabs">
              <button
                type="button"
                className={`modal-tab ${pestanaActiva === "guia" ? "activo" : ""}`}
                onClick={() => setPestanaActiva("guia")}
              >
                📋 Paso a paso con buscador
              </button>
              <button
                type="button"
                className={`modal-tab ${pestanaActiva === "video" ? "activo" : ""}`}
                onClick={() => setPestanaActiva("video")}
              >
                🔍 Buscador de YouTube
              </button>
              <button
                type="button"
                className={`modal-tab ${pestanaActiva === "curioso" ? "activo" : ""}`}
                onClick={() => setPestanaActiva("curioso")}
              >
                💡 Buscador Histórico por Año
              </button>
              <button
                type="button"
                className={`modal-tab ${pestanaActiva === "destreza" ? "activo" : ""}`}
                onClick={() => {
                  setPestanaActiva("destreza");
                  setTiempoRestante(7);
                  setTiempoAgotado(false);
                }}
              >
                🧠 Destreza Mental (7s)
              </button>
            </div>

            {/* Contenido dinámico según pestaña */}
            <div className="tab-panel">
              {pestanaActiva === "guia" && (
                <div>
                  <p style={{ color: "#475569", marginBottom: "12px", fontSize: "14px" }}>
                    Escribe qué deseas hacer (ej: <em>foto</em>, <em>audio</em>, <em>perfil</em>, <em>amigos</em>) para filtrar la guía que vas a imprimir:
                  </p>

                  <input
                    type="text"
                    className="filtro-pasos-input"
                    placeholder="🔍 Escribe una función (foto, audio, perfil...)"
                    value={busquedaPasos}
                    onChange={(e) => setBusquedaPasos(e.target.value)}
                  />

                  <ul className="pasos-lista">
                    {pasosFiltrados.length > 0 ? (
                      pasosFiltrados.map((paso, idx) => (
                        <li key={idx}>
                          <span className="paso-num">{idx + 1}</span>
                          <span>{paso}</span>
                        </li>
                      ))
                    ) : (
                      <p style={{ color: "#94a3b8", textAlign: "center", padding: "20px" }}>
                        No hay resultados para ese término. Intenta buscar otra palabra clave.
                      </p>
                    )}
                  </ul>
                </div>
              )}

              {pestanaActiva === "video" && (
                <div>
                  <div className="buscador-youtube-box">
                    <h3>🎬 Buscador directo en YouTube</h3>
                    <p>Escribe aquí mismo qué deseas buscar sobre {appSeleccionada.nombre} y te llevaremos directo a los mejores videos explicativos:</p>
                    <form onSubmit={buscarEnYouTube} className="buscador-input-group">
                      <input
                        type="text"
                        className="buscador-input"
                        value={busquedaYt}
                        onChange={(e) => setBusquedaYt(e.target.value)}
                        placeholder="Ej. Cómo subir una foto, enviar audio..."
                      />
                      <button type="submit" className="btn-buscar-yt">
                        Buscar en YouTube ↗
                      </button>
                    </form>
                  </div>
                  <div className="ejemplo-visual">
                    <strong>🖼️ Utilidad en tu vida diaria:</strong>
                    <p style={{ marginTop: "6px" }}>{appSeleccionada.descripcion}</p>
                  </div>
                </div>
              )}

              {pestanaActiva === "curioso" && (
                <div>
                  <p style={{ color: "#475569", marginBottom: "12px", fontSize: "14px" }}>
                    Escribe libremente el año que te interese consultar de {appSeleccionada.nombre}:
                  </p>

                  <div className="buscador-anos-box">
                    <input
                      type="text"
                      className="input-ano"
                      value={anoInput}
                      onChange={(e) => setAnoInput(e.target.value)}
                      placeholder="Escribe un año (ej. 2010, 2012)..."
                    />
                  </div>

                  <div className="sugerencias-anos">
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Sugerencias:</span>
                    {Object.keys(appSeleccionada.baseHistorica).map((ano) => (
                      <button
                        key={ano}
                        type="button"
                        className="chip-ano"
                        onClick={() => setAnoInput(ano)}
                      >
                        {ano}
                      </button>
                    ))}
                  </div>

                  <div className="curioso-box">
                    <h4>📅 Archivo Histórico:</h4>
                    <p>{obtenerDatoHistorico()}</p>
                  </div>
                </div>
              )}

              {pestanaActiva === "destreza" && retoActual && (
                <div className="destreza-contenedor">
                  <div className="destreza-header-flex">
                    <span className="destreza-nivel">Agilidad Cognitiva</span>
                    <span className="destreza-timer">
                      {tiempoAgotado ? "⏱️ ¡Tiempo agotado!" : `⏱️ Tiempo: ${tiempoRestante}s`}
                    </span>
                  </div>

                  <p className="destreza-pregunta">{retoActual.pregunta}</p>

                  <div className="destreza-opciones">
                    {retoActual.opciones.map((opcion, idx) => {
                      let claseExtra = "";
                      if (opcionDestreza !== null || tiempoAgotado) {
                        if (idx === retoActual.respuestaCorrecta) {
                          claseExtra = "correcto";
                        } else if (idx === opcionDestreza) {
                          claseExtra = "incorrecto";
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={opcionDestreza !== null || tiempoAgotado}
                          className={`destreza-opcion ${claseExtra}`}
                          onClick={() => {
                            if (!tiempoAgotado) setOpcionDestreza(idx);
                          }}
                        >
                          {opcion}
                        </button>
                      );
                    })}
                  </div>

                  {tiempoAgotado && opcionDestreza === null && (
                    <div className="destreza-feedback tiempo-agotado">
                      ❌ ¡Fallido! Se agotaron los 7 segundos para responder. ¡Inténtalo de nuevo!
                    </div>
                  )}

                  {opcionDestreza !== null && (
                    <div className={`destreza-feedback ${opcionDestreza === retoActual.respuestaCorrecta ? "" : "tiempo-agotado"}`}>
                      {opcionDestreza === retoActual.respuestaCorrecta
                        ? `🎉 ¡Excelente destreza mental! ${retoActual.explicacion}`
                        : `❌ ¡Fallido! Respuesta incorrecta. ${retoActual.explicacion}`}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn-reiniciar-reto"
                    onClick={reiniciarReto}
                  >
                    🔄 Siguiente Pregunta / Reiniciar
                  </button>
                </div>
              )}
            </div>

            {/* Botones inferiores: Imprimir/PDF y Cerrar */}
            <div className="modal-acciones">
              <button type="button" className="btn-imprimir" onClick={imprimirGuia}>
                🖨️ Imprimir / Guardar PDF filtrado
              </button>
              <button type="button" className="btn-listo" onClick={() => setAppSeleccionada(null)}>
                ✓ Cerrar guía
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}