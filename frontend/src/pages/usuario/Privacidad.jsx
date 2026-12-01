import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/EscudoPrivacidad.css";

const TARJETAS = [
  {
    id: "publico",
    icono: "🌍",
    titulo: "Público",
    badge: "⚠️ Precaución",
    badgeClase: "alerta",
    nivelEscudo: 20,
    contenido:
      "Cualquier persona en internet puede ver tu publicación, incluso desconocidos fuera de tu lista de contactos.",
    espectadores: [
      { nombre: "Tu Hija / Familia", emoji: "👩", puedeVer: true },
      { nombre: "Amigos Cercanos", emoji: "👴", puedeVer: true },
      { nombre: "Desconocido en Internet", emoji: "🕵️", puedeVer: true, peligro: true },
    ],
    consejo: "Evita publicar direcciones, teléfonos o datos personales en modo Público.",
  },
  {
    id: "amigos",
    icono: "👥",
    titulo: "Solo Amigos",
    badge: "✅ Recomendado",
    badgeClase: "seguro",
    nivelEscudo: 75,
    contenido:
      "Únicamente las personas que has aceptado como amigos pueden ver tus publicaciones. Es la opción ideal para el día a día.",
    espectadores: [
      { nombre: "Tu Hija / Familia", emoji: "👩", puedeVer: true },
      { nombre: "Amigos Cercanos", emoji: "👴", puedeVer: true },
      { nombre: "Desconocido en Internet", emoji: "🕵️", puedeVer: false },
    ],
    consejo: "Ideal para compartir momentos con personas de confianza; si es tu dirección, revisa bien quién está en tu lista.",
  },
  {
    id: "yo",
    icono: "🔒",
    titulo: "Solo Yo",
    badge: "🛡️ Máxima Seguridad",
    badgeClase: "privado",
    nivelEscudo: 100,
    contenido:
      "Guarda información de forma privada para que únicamente tú puedas verla. Funciona como un cuaderno personal con llave.",
    espectadores: [
      { nombre: "Tu Hija / Familia", emoji: "👩", puedeVer: false },
      { nombre: "Amigos Cercanos", emoji: "👴", puedeVer: false },
      { nombre: "Desconocido en Internet", emoji: "🕵️", puedeVer: false },
    ],
    consejo: "Úsalo para guardar notas personales, ubicaciones privadas o recordatorios importantes.",
  },
  {
    id: "revisar",
    icono: "⚙️",
    titulo: "Revisa tu Privacidad",
    badge: "💡 Buen Hábito",
    badgeClase: "tip",
    nivelEscudo: 85,
    contenido:
      "Entra periódicamente a la configuración de tus redes sociales y verifica quién puede ver tus fotos y datos personales.",
    espectadores: [
      { nombre: "Tu Hija / Familia", emoji: "👩", puedeVer: true },
      { nombre: "Amigos Cercanos", emoji: "👴", puedeVer: true },
      { nombre: "Desconocido en Internet", emoji: "🕵️", puedeVer: false },
    ],
    consejo: "Revisa quién puede ver tus publicaciones y ubicación cada cierto tiempo.",
  },
];

const FOTOS_RAPIDAS = [
  { label: "Sin foto", emoji: "💬" },
  { label: "Foto familiar", emoji: "👨‍👩‍👧‍👦" },
  { label: "Paseo / Parque", emoji: "🌳📸" },
  { label: "Cumpleaños", emoji: "🎂🎉" },
  { label: "Mascota", emoji: "🐶❤️" },
  { label: "Nota / Receta", emoji: "📝🩺" },
];

const PALABRAS_UBICACION = [
  "direccion",
  "dirección",
  "ubicacion",
  "ubicación",
  "localizacion",
  "localización",
  "casa",
  "calle",
  "carrera",
  "cra",
  "barrio",
  "vivo en",
];

const PALABRAS_SENSIBLES = [
  ...PALABRAS_UBICACION,
  "telefono",
  "teléfono",
  "celular",
  "cedula",
  "cédula",
  "clave",
  "contraseña",
  "contrasena",
  "banco",
  "tarjeta",
  "cita medica",
  "cita médica",
  "formula",
  "fórmula",
  "eps",
];

const PREGUNTAS_RETO = [
  {
    pregunta:
      "Quieres subir una foto de tu fiesta de cumpleaños para que la vean tus hijos y nietos, pero no desconocidos. ¿Qué eliges?",
    opciones: [
      { id: "publico", texto: "🌍 Público", correcta: false },
      { id: "amigos", texto: "👥 Solo Amigos", correcta: true },
      { id: "yo", texto: "🔒 Solo Yo", correcta: false },
    ],
    explicacion:
      "¡Exacto! 'Solo Amigos' permite que tu familia disfrute la foto sin exponerla a extraños.",
  },
  {
    pregunta:
      "Quieres guardar una foto de la fórmula médica o una nota personal solo para ti. ¿Qué opción usas?",
    opciones: [
      { id: "publico", texto: "🌍 Público", correcta: false },
      { id: "amigos", texto: "👥 Solo Amigos", correcta: false },
      { id: "yo", texto: "🔒 Solo Yo", correcta: true },
    ],
    explicacion:
      "¡Muy bien! Con 'Solo Yo' nadie más podrá ver tus notas o documentos personales.",
  },
  {
    pregunta:
      "Si publicas una foto frente a tu casa donde se ve la dirección en modo 'Público', ¿qué ocurre?",
    opciones: [
      { id: "nadie", texto: "Solo la ven tus vecinos", correcta: false },
      {
        id: "todos",
        texto: "Cualquier desconocido en internet puede ver dónde vives",
        correcta: true,
      },
    ],
    explicacion:
      "¡Correcto! En modo Público no hay filtro: cualquier persona en el mundo puede verla.",
  },
];

export default function Privacidad() {
  const navigate = useNavigate();
  const [seleccionada, setSeleccionada] = useState(TARJETAS[1]);
  const [exploradas, setExploradas] = useState(["amigos"]);
  const [hablandoId, setHablandoId] = useState(null);
  const [letraGrande, setLetraGrande] = useState(false);

  // Prompt de publicación directa
  const [textoPersonalizado, setTextoPersonalizado] = useState(
    "¡Hoy compartiendo un almuerzo delicioso con mi familia!"
  );
  const [fotoPersonalizada, setFotoPersonalizada] = useState(FOTOS_RAPIDAS[1]);

  const [disparandoSimulacion, setDisparandoSimulacion] = useState(false);
  const [simulacionActiva, setSimulacionActiva] = useState(true);

  // Estados del Mini Reto Interactivo
  const [modoReto, setModoReto] = useState(false);
  const [indicePregunta, setIndicePregunta] = useState(0);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  const [puntaje, setPuntaje] = useState(0);
  const [retoTerminado, setRetoTerminado] = useState(false);

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  const seleccionarTarjeta = (tarjeta) => {
    setSeleccionada(tarjeta);
    setSimulacionActiva(true);
    if (!exploradas.includes(tarjeta.id)) {
      setExploradas([...exploradas, tarjeta.id]);
    }
  };

  const lanzarSimulacion = () => {
    setDisparandoSimulacion(false);
    setSimulacionActiva(true);
    requestAnimationFrame(() => {
      setDisparandoSimulacion(true);
      setTimeout(() => setDisparandoSimulacion(false), 1100);
    });
  };

  const manejarEnvioPrompt = (e) => {
    e.preventDefault();
    lanzarSimulacion();
  };

  const leerEnVozAlta = (e, tarjeta) => {
    e.stopPropagation();
    window.speechSynthesis.cancel();

    if (hablandoId === tarjeta.id) {
      setHablandoId(null);
      return;
    }

    const texto = `${tarjeta.titulo}. ${tarjeta.contenido} Consejo: ${tarjeta.consejo}`;
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = "es-ES";
    utterance.rate = 0.92;
    utterance.onend = () => setHablandoId(null);

    setHablandoId(tarjeta.id);
    window.speechSynthesis.speak(utterance);
  };

  const manejarRespuesta = (opcion) => {
    if (respuestaUsuario) return;
    setRespuestaUsuario(opcion);
    if (opcion.correcta) {
      setPuntaje((prev) => prev + 1);
    }
  };

  const siguientePregunta = () => {
    if (indicePregunta + 1 < PREGUNTAS_RETO.length) {
      setIndicePregunta((prev) => prev + 1);
      setRespuestaUsuario(null);
    } else {
      setRetoTerminado(true);
    }
  };

  const reiniciarReto = () => {
    setIndicePregunta(0);
    setRespuestaUsuario(null);
    setPuntaje(0);
    setRetoTerminado(false);
    setModoReto(true);
  };

  // Análisis del texto y tipo de publicación
  const textoMinuscula = textoPersonalizado.toLowerCase();
  const hablaDeUbicacion = PALABRAS_UBICACION.some((p) => textoMinuscula.includes(p));
  const detectoPalabraSensible = PALABRAS_SENSIBLES.some((p) => textoMinuscula.includes(p));
  const esContenidoSensible =
    detectoPalabraSensible || fotoPersonalizada.label === "Nota / Receta";

  const riesgoAlto = seleccionada.id === "publico" && esContenidoSensible;
  const esPrivadoTotal = seleccionada.id === "yo";

  const textoActualPost =
    textoPersonalizado.trim() || "Escribe aquí lo que publicarías en Facebook...";

  // Imagen simulada según el modo y si menciona ubicación
  const obtenerVistaImagenModo = () => {
    if (hablaDeUbicacion) {
      if (seleccionada.id === "publico") {
        return {
          escenaEmoji: "🗺️⚠️",
          tituloVista: "Así se vería en PÚBLICO (Ubicación expuesta)",
          detalleVista:
            "Cualquier persona en internet puede ver dónde queda tu casa o ubicación.",
          estiloClase: "vista-peligro",
        };
      }
      if (seleccionada.id === "yo") {
        return {
          escenaEmoji: "🔒🗺️",
          tituloVista: "Así se vería en SOLO YO (Ubicación oculta)",
          detalleVista:
            "Solo tú puedes leer esta nota privada; nadie más ve tu dirección.",
          estiloClase: "vista-privada",
        };
      }
      return {
        escenaEmoji: "👥📍",
        tituloVista: `Así se vería en ${seleccionada.titulo.toUpperCase()}`,
        detalleVista:
          "Solo tus contactos agregados pueden ver este mensaje. Ten cuidado con compartir tu dirección exacta.",
        estiloClase: "vista-amigos",
      };
    }

    if (seleccionada.id === "publico") {
      return {
        escenaEmoji: `${fotoPersonalizada.emoji} 🌍`,
        tituloVista: "Así se vería en PÚBLICO",
        detalleVista:
          "Aparece abierta para cualquier persona que visite tu perfil o busque en internet.",
        estiloClase: "vista-peligro",
      };
    }
    if (seleccionada.id === "yo") {
      return {
        escenaEmoji: `🔒 ${fotoPersonalizada.emoji}`,
        tituloVista: "Así se vería en SOLO YO",
        detalleVista:
          "Guardada en tu espacio privado: no aparece en el muro de amigos ni de desconocidos.",
        estiloClase: "vista-privada",
      };
    }
    return {
      escenaEmoji: `${fotoPersonalizada.emoji} 👥`,
      tituloVista: `Así se vería en ${seleccionada.titulo.toUpperCase()}`,
      detalleVista:
        "Visible únicamente para las personas que aceptaste como amigos en tu cuenta.",
      estiloClase: "vista-amigos",
    };
  };

  const vistaModo = obtenerVistaImagenModo();

  // Explicación contextual sin forzar "foto familiar" cuando habla de dirección
  const obtenerExplicacionContexto = () => {
    if (hablaDeUbicacion) {
      if (seleccionada.id === "publico") {
        return "Como elegiste PÚBLICO y mencionaste ubicación o casa, cualquier extraño en internet puede saber dónde vives.";
      }
      if (seleccionada.id === "yo") {
        return "Como elegiste SOLO YO, tu dirección o ubicación queda guardada solo para ti.";
      }
      return "Como elegiste SOLO AMIGOS, solo tus contactos agregados ven el mensaje; evita publicar direcciones exactas en redes.";
    }
    return seleccionada.consejo;
  };

  const etiquetaAlcance = hablaDeUbicacion
    ? "📍 Ubicación / Casa"
    : fotoPersonalizada.label;

  return (
    <div className={`escudo-pagina ${letraGrande ? "letra-grande" : ""}`}>
      <header className="escudo-encabezado">
        <div className="escudo-barra-superior">
          <button
            type="button"
            className="escudo-btn-volver"
            onClick={() => navigate("/inicio-usuario")}
          >
            ← Volver al Inicio
          </button>

          <div className="escudo-medidor-escudo" title="Nivel de protección actual">
            <span>🛡️ Defensa del Escudo:</span>
            <div className="medidor-pill">
              <div
                className="medidor-fill"
                style={{ width: `${seleccionada.nivelEscudo}%` }}
              />
            </div>
            <strong>{seleccionada.nivelEscudo}%</strong>
          </div>

          <button
            type="button"
            className={`btn-accesibilidad ${letraGrande ? "activo" : ""}`}
            onClick={() => setLetraGrande(!letraGrande)}
          >
            {letraGrande ? "🔍 Letra Normal" : "🔍 Agrandar Letra"}
          </button>
        </div>

        <h1>🛡️ Escudo de Privacidad Interactivo</h1>
        <p>
          Escribe tu publicación de prueba, elige un modo arriba y presiona{" "}
          <strong>“Probar Publicación”</strong> para ver cómo aparece y quién puede verla.
        </p>

        {/* BARRA DE PROGRESO */}
        <div className="escudo-progreso-box">
          <div className="progreso-texto">
            <span>
              Opciones exploradas: <strong>{exploradas.length} de 4</strong>
            </span>
            {exploradas.length === 4 && (
              <span className="progreso-completo">🎉 ¡Todas exploradas!</span>
            )}
          </div>
          <div className="progreso-barra">
            <div
              className="progreso-relleno"
              style={{ width: `${(exploradas.length / 4) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="escudo-layout-interactivo">
        {/* PESTAÑAS DE MODO */}
        <div className="escudo-tabs">
          <button
            type="button"
            className={`escudo-tab ${!modoReto ? "activa" : ""}`}
            onClick={() => setModoReto(false)}
          >
            🧪 1. Simulador Interactivo
          </button>
          <button
            type="button"
            className={`escudo-tab reto ${modoReto ? "activa" : ""}`}
            onClick={() => setModoReto(true)}
          >
            🎯 2. Practicar con un Mini Reto
          </button>
        </div>

        {!modoReto ? (
          <>
            {/* CUADRÍCULA 2x2 */}
            <div className="escudo-contenedor">
              {TARJETAS.map((t) => {
                const esActiva = seleccionada.id === t.id;
                const fueExplorada = exploradas.includes(t.id);
                return (
                  <section
                    key={t.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={esActiva}
                    onClick={() => seleccionarTarjeta(t)}
                    onKeyDown={(e) => e.key === "Enter" && seleccionarTarjeta(t)}
                    className={`escudo-tarjeta ${esActiva ? "activa" : ""}`}
                  >
                    <div className="escudo-tarjeta-header">
                      <div className="escudo-icono">{t.icono}</div>
                      <div className="escudo-titulos">
                        <div className="escudo-badges-fila">
                          <span className={`escudo-badge ${t.badgeClase}`}>{t.badge}</span>
                          {fueExplorada && <span className="badge-visto">✓ Visto</span>}
                        </div>
                        <h3>{t.titulo}</h3>
                      </div>
                      <button
                        type="button"
                        className={`escudo-btn-audio ${hablandoId === t.id ? "hablando" : ""}`}
                        onClick={(e) => leerEnVozAlta(e, t)}
                      >
                        {hablandoId === t.id ? "⏹️ Detener" : "🔊 Escuchar"}
                      </button>
                    </div>

                    <p className="escudo-descripcion">{t.contenido}</p>

                    <div className="escudo-indicador-clic">
                      {esActiva
                        ? "✨ Seleccionado en el simulador"
                        : "👆 Toca para probar esta opción"}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* SIMULADOR INTERACTIVO CON UN SOLO BOTÓN "PROBAR PUBLICACIÓN" */}
            <aside
              className={`escudo-simulador ${riesgoAlto ? "modo-alerta" : ""} ${
                esPrivadoTotal ? "modo-blindado" : ""
              }`}
              aria-live="polite"
            >
              <div className="simulador-cabecera-top">
                <div className="simulador-cabecera">
                  <span
                    className={`simulador-icono ${
                      disparandoSimulacion ? "pulso-radar" : ""
                    }`}
                  >
                    {seleccionada.icono}
                  </span>
                  <div>
                    <span className="simulador-etiqueta">
                      LABORATORIO DE PRIVACIDAD · PRUEBA SEGURA (NO SE PUBLICA EN INTERNET)
                    </span>
                    <h4>
                      Modo: "{seleccionada.titulo}" · Defensa {seleccionada.nivelEscudo}%
                    </h4>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-lanzar-simulacion"
                  onClick={lanzarSimulacion}
                >
                  🚀 Probar Publicación
                </button>
              </div>

              {/* CAJA DE ESCRITURA DIRECTA */}
              <form className="prompt-publicacion-box" onSubmit={manejarEnvioPrompt}>
                <label htmlFor="input-prompt-post" className="prompt-ayuda">
                  Escribe aquí lo que pondrías en tu publicación (por ejemplo, una foto o un
                  mensaje) y elige un tipo de imagen si deseas:
                </label>
                <textarea
                  id="input-prompt-post"
                  rows={2}
                  maxLength={220}
                  className="prompt-textarea"
                  value={textoPersonalizado}
                  onChange={(e) => {
                    setTextoPersonalizado(e.target.value);
                    setSimulacionActiva(true);
                  }}
                  placeholder="Ej: ¡Hoy paseando con mis nietos en el parque!"
                />

                <div className="selector-chips compactos">
                  {FOTOS_RAPIDAS.map((f) => (
                    <button
                      key={f.label}
                      type="button"
                      className={`chip-contenido ${
                        fotoPersonalizada.label === f.label ? "seleccionado" : ""
                      }`}
                      onClick={() => {
                        setFotoPersonalizada(f);
                        setSimulacionActiva(true);
                      }}
                    >
                      {f.emoji} {f.label}
                    </button>
                  ))}
                </div>
              </form>

              {/* ALERTA DINÁMICA SI HAY RIESGO */}
              {riesgoAlto && (
                <div className="alerta-riesgo-banner" role="alert">
                  <div>
                    <strong>
                      ⚠️ ¡Cuidado! Estás probando datos sensibles (como ubicación, dirección o
                      información personal) en modo PÚBLICO.
                    </strong>
                    <p>
                      Cualquier desconocido en internet podría ver este dato. Cambia a un modo más
                      seguro para protegerte.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-corregir-rapido"
                    onClick={() =>
                      seleccionarTarjeta(
                        fotoPersonalizada.label === "Nota / Receta" ? TARJETAS[2] : TARJETAS[1]
                      )
                    }
                  >
                    {fotoPersonalizada.label === "Nota / Receta"
                      ? "🔒 Cambiar a Solo Yo"
                      : "👥 Cambiar a Solo Amigos"}
                  </button>
                </div>
              )}

              <div className="simulador-grid-visual">
                {/* PUBLICACIÓN CON IMAGEN DE VISTA PREVIA SEGÚN EL MODO */}
                <div
                  className={`simulador-post-card ${
                    disparandoSimulacion ? "onda-activa" : ""
                  }`}
                >
                  {disparandoSimulacion && <span className="radar-anillo" aria-hidden="true" />}
                  <div className="post-autor">
                    <span className="post-avatar">👤</span>
                    <div>
                      <strong>Tu Perfil (Simulación segura)</strong>
                      <span className="post-privacidad-pill">
                        {seleccionada.icono} {seleccionada.titulo}
                      </span>
                    </div>
                  </div>
                  <p className="post-texto">{textoActualPost}</p>
                  <div className={`post-imagen-simulada ${vistaModo.estiloClase}`}>
                    <span className="vista-escena-emoji">{vistaModo.escenaEmoji}</span>
                    <strong className="vista-titulo">{vistaModo.tituloVista}</strong>
                    <small>
                      {simulacionActiva
                        ? vistaModo.detalleVista
                        : "Presiona 'Probar Publicación' para ver el resultado"}
                    </small>
                  </div>
                </div>

                {/* ESPECTADORES CON EXPLICACIÓN COHERENTE */}
                <div className="simulador-espectadores">
                  <h5>👀 Resultado del alcance ({etiquetaAlcance})</h5>
                  <div className="lista-espectadores">
                    {seleccionada.espectadores.map((esp, idx) => (
                      <div
                        key={idx}
                        className={`espectador-item ${
                          esp.puedeVer
                            ? esp.peligro
                              ? "peligro"
                              : "permitido"
                            : "bloqueado"
                        } ${disparandoSimulacion ? "animar-entrada" : ""}`}
                      >
                        <div className="espectador-info">
                          <span className="espectador-emoji">{esp.emoji}</span>
                          <span>{esp.nombre}</span>
                        </div>
                        <span className="espectador-estado">
                          {esp.puedeVer
                            ? esp.peligro
                              ? "⚠️ ¡Lo ve!"
                              : "✅ Puede verlo"
                            : "🔒 Bloqueado"}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="simulador-consejo-final">
                    <strong>💡 Explicación:</strong> {obtenerExplicacionContexto()}
                  </div>
                </div>
              </div>
            </aside>
          </>
        ) : (
          /* MODO MINI RETO PRÁCTICO */
          <section className="escudo-reto-contenedor">
            {!retoTerminado ? (
              <div className="reto-tarjeta">
                <div className="reto-progreso">
                  Pregunta {indicePregunta + 1} de {PREGUNTAS_RETO.length}
                </div>
                <h2 className="reto-pregunta">
                  {PREGUNTAS_RETO[indicePregunta].pregunta}
                </h2>

                <div className="reto-opciones">
                  {PREGUNTAS_RETO[indicePregunta].opciones.map((op) => {
                    let claseExtra = "";
                    if (respuestaUsuario) {
                      if (op.correcta) claseExtra = "correcta";
                      else if (respuestaUsuario.id === op.id) claseExtra = "incorrecta";
                    }
                    return (
                      <button
                        key={op.id}
                        type="button"
                        disabled={!!respuestaUsuario}
                        className={`reto-btn-opcion ${claseExtra}`}
                        onClick={() => manejarRespuesta(op)}
                      >
                        {op.texto}
                      </button>
                    );
                  })}
                </div>

                {respuestaUsuario && (
                  <div
                    className={`reto-feedback ${
                      respuestaUsuario.correcta ? "ok" : "error"
                    }`}
                  >
                    <p>
                      <strong>
                        {respuestaUsuario.correcta
                          ? "🎉 ¡Excelente!"
                          : "💡 ¡Buen intento!"}
                      </strong>{" "}
                      {PREGUNTAS_RETO[indicePregunta].explicacion}
                    </p>
                    <button
                      type="button"
                      className="reto-btn-siguiente"
                      onClick={siguientePregunta}
                    >
                      {indicePregunta + 1 < PREGUNTAS_RETO.length
                        ? "Siguiente Pregunta →"
                        : "Ver mi Resultado 🏆"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="reto-resultado">
                <span className="resultado-trofeo">🏆</span>
                <h2>¡Felicitaciones!</h2>
                <p>
                  Acertaste{" "}
                  <strong>
                    {puntaje} de {PREGUNTAS_RETO.length}
                  </strong>{" "}
                  situaciones de privacidad. Ya sabes cómo proteger tu información
                  en internet.
                </p>
                <div className="resultado-acciones">
                  <button
                    type="button"
                    className="reto-btn-siguiente"
                    onClick={reiniciarReto}
                  >
                    🔄 Volver a Practicar
                  </button>
                  <button
                    type="button"
                    className="escudo-btn-volver"
                    onClick={() => setModoReto(false)}
                  >
                    🛡️ Volver al Simulador
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="escudo-pie">
        © 2026 TecnoGuía | Inclusión Digital para Adultos Mayores
      </footer>
    </div>
  );
}