import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Volume2, VolumeX, Lightbulb, Award, Smartphone } from "lucide-react";
import { apiFetch } from "../../api/cliente.js";
import { useVoz } from "../../hooks/voz.js";
import "../../styles/QuizRedes.css";

const QUIZ_SLUG = "quiz_redes_sociales";
const CLAVE_MEJOR_PUNTAJE = "tecnoguia_mejor_puntaje_redes";
const REDES_ORDEN = ["Instagram", "Facebook", "TikTok", "WhatsApp", "YouTube"];

const PREGUNTAS = [
  // INSTAGRAM
  {
    red: "Instagram",
    escena: { app: "Instagram", remitente: "Inicio", mensaje: "Fotos, videos cortos e historias de familiares" },
    texto: "¿Para qué sirve principalmente Instagram?",
    pista: "Piense en lo que comparte su familia o nietos cuando suben momentos del día a día.",
    opciones: [
      "Para compartir fotos, videos e historias",
      "Para hacer únicamente llamadas telefónicas",
      "Para crear documentos de Word",
      "Para instalar programas en el computador",
    ],
    correcta: 0,
    explicacion: "Instagram es una red social que permite compartir fotos, videos, historias y otros contenidos.",
  },
  {
    red: "Instagram",
    escena: { app: "Instagram · Historias", remitente: "Círculo superior", mensaje: "Foto del día visible por un tiempo limitado" },
    texto: "¿Qué es una historia de Instagram?",
    pista: "Es un contenido rápido del momento que no queda fijo para siempre en el muro.",
    opciones: [
      "Un mensaje privado permanente",
      "Una publicación que normalmente desaparece después de 24 horas",
      "Una contraseña de la cuenta",
      "Una llamada telefónica",
    ],
    correcta: 1,
    explicacion: "Las historias permiten compartir fotos o videos que normalmente permanecen visibles durante 24 horas.",
  },
  {
    red: "Instagram",
    escena: { app: "Mensaje Directo", remitente: "Cuenta no seguida", mensaje: "¡Hola! ¿Me pasas tu número, dirección o clave para enviarte algo?" },
    texto: "¿Qué debes hacer si una cuenta desconocida te pide información personal por Instagram?",
    pista: "Sus datos privados y claves nunca se entregan a desconocidos por chat.",
    opciones: [
      "Enviar toda la información",
      "Compartir tu contraseña",
      "No compartir información personal y verificar quién es",
      "Enviar una fotografía de tus documentos",
    ],
    correcta: 2,
    explicacion: "Es importante proteger los datos personales y no compartir información privada con personas desconocidas.",
  },
  {
    red: "Instagram",
    escena: { app: "Perfil Sospechoso", remitente: "Cuenta dudosa", mensaje: "Envía enlaces raros o insiste en pedir datos" },
    texto: "¿Qué puedes hacer si encuentras una cuenta sospechosa en Instagram?",
    pista: "Instagram tiene herramientas para cortar el contacto y avisar sobre cuentas problemáticas.",
    opciones: [
      "Dar tus datos personales",
      "Reportarla y bloquearla si es necesario",
      "Enviar dinero",
      "Compartir tu contraseña",
    ],
    correcta: 1,
    explicacion: "Instagram permite reportar y bloquear cuentas que puedan ser sospechosas o que incumplan las normas.",
  },
  // FACEBOOK
  {
    red: "Facebook",
    escena: { app: "Facebook", remitente: "Muro de inicio", mensaje: "Espacio para conectar con familia, amigos y grupos" },
    texto: "¿Para qué sirve Facebook?",
    opciones: [
      "Para comunicarse y compartir publicaciones",
      "Para reparar computadores automáticamente",
      "Para crear contraseñas",
      "Para aumentar la velocidad de Internet",
    ],
    correcta: 0,
    explicacion: "Facebook permite comunicarse con otras personas, compartir publicaciones, fotos, videos y otros contenidos.",
  },
  {
    red: "Facebook",
    escena: { app: "Notificación Facebook", remitente: "Solicitud nueva", mensaje: "Quiere agregarte a su lista de contactos en la red social" },
    texto: "¿Qué significa enviar una solicitud de amistad en Facebook?",
    pista: "Es pedir permiso para conectarse y ver o compartir dentro de la red social.",
    opciones: [
      "Enviar una contraseña",
      "Solicitar conectar con otra persona en la red social",
      "Comprar un producto",
      "Eliminar una cuenta",
    ],
    correcta: 1,
    explicacion: "Una solicitud de amistad permite pedirle a otra persona que se conecte contigo en Facebook.",
  },
  {
    red: "Facebook",
    escena: { app: "Nueva publicación", remitente: "Privacidad del post", mensaje: "Público · Amigos · Solo yo" },
    texto: "¿Qué debes revisar antes de compartir una publicación en Facebook?",
    pista: "Antes de publicar, conviene elegir el público que podrá leer o ver lo que subes.",
    opciones: [
      "Quién podrá verla",
      "El color del teléfono",
      "La velocidad del WiFi",
      "La batería del celular",
    ],
    correcta: 0,
    explicacion: "Antes de publicar es recomendable revisar la configuración de privacidad y quién podrá ver el contenido.",
  },
  {
    red: "Facebook",
    escena: { app: "Messenger / Post", remitente: "Premio inesperado", mensaje: "¡Ganaste un premio! Paga aquí un envío o escribe tu clave." },
    texto: "Si una persona desconocida en Facebook te ofrece un premio y te pide dinero para recibirlo, ¿qué debes hacer?",
    pista: "Ningún regalo real exige pagar dinero ni entregar claves por un mensaje.",
    opciones: [
      "Enviar el dinero",
      "Compartir tus datos bancarios",
      "Desconfiar y no enviar dinero",
      "Enviar tu contraseña",
    ],
    correcta: 2,
    explicacion: "Los premios inesperados que solicitan dinero pueden ser una señal de estafa. No envíes dinero ni información privada.",
  },
  // TIKTOK
  {
    red: "TikTok",
    escena: { app: "TikTok", remitente: "Para ti", mensaje: "Reproducción continua deslizando hacia arriba" },
    texto: "¿Qué tipo de contenido es especialmente conocido en TikTok?",
    pista: "Son clips rápidos y dinámicos que duran poco tiempo.",
    opciones: [
      "Videos cortos",
      "Documentos de texto únicamente",
      "Correos electrónicos",
      "Hojas de cálculo",
    ],
    correcta: 0,
    explicacion: "TikTok es conocido principalmente por sus videos cortos, aunque también ofrece otros tipos de contenido.",
  },
  {
    red: "TikTok",
    escena: { app: "Video en TikTok", remitente: "Botones a la derecha", mensaje: "❤️ · 💬 · ↗️" },
    texto: "¿Qué puedes hacer cuando encuentras un video que te gusta en TikTok?",
    pista: "Busque el botón que expresa agrado o cariño hacia el video.",
    opciones: [
      "Dar Me gusta",
      "Compartir tu contraseña",
      "Enviar dinero obligatoriamente",
      "Eliminar tu cuenta",
    ],
    correcta: 0,
    explicacion: "Puedes utilizar el botón de Me gusta para indicar que un video te ha gustado.",
  },
  {
    red: "TikTok",
    escena: { app: "Bandeja TikTok", remitente: "Usuario desconocido", mensaje: "Te envía un mensaje raro pidiendo datos o favores" },
    texto: "¿Qué debes hacer si un desconocido te envía un mensaje sospechoso por TikTok?",
    pista: "Lo más seguro es no dar información y usar las opciones de seguridad de la app.",
    opciones: [
      "Compartir información personal",
      "Ignorarlo, bloquearlo o reportarlo si es necesario",
      "Enviar dinero",
      "Dar tu contraseña",
    ],
    correcta: 1,
    explicacion: "Ante mensajes sospechosos, evita compartir información personal y utiliza las opciones de bloqueo o reporte.",
  },
  {
    red: "TikTok",
    escena: { app: "Ajustes TikTok", remitente: "Cuenta y privacidad", mensaje: "Decide quién ve tus videos y quién puede enviarte mensajes" },
    texto: "¿Por qué es importante revisar la privacidad de una cuenta de TikTok?",
    pista: "Sirve para cuidar tu espacio digital y elegir con quién interactúas.",
    opciones: [
      "Para controlar quién puede interactuar contigo y ver determinado contenido",
      "Para aumentar el tamaño del celular",
      "Para cargar más rápido la batería",
      "Para cambiar el número telefónico",
    ],
    correcta: 0,
    explicacion: "Las opciones de privacidad ayudan a controlar diferentes aspectos de quién puede interactuar contigo y acceder a tu contenido.",
  },
  // WHATSAPP
  {
    red: "WhatsApp",
    escena: { app: "WhatsApp", remitente: "Chat familiar", mensaje: "Textos, notas de voz, fotos, llamadas y videollamadas" },
    texto: "¿Para qué sirve WhatsApp?",
    pista: "Es la aplicación que se usa a diario para hablar y mandar mensajes con familia y amigos.",
    opciones: [
      "Para enviar mensajes y realizar llamadas",
      "Para reparar el celular",
      "Para crear páginas web automáticamente",
      "Para aumentar la memoria del teléfono",
    ],
    correcta: 0,
    explicacion: "WhatsApp permite enviar mensajes y realizar llamadas de voz y video, además de compartir contenido.",
  },
  {
    red: "WhatsApp",
    escena: { app: "Lista de chats", remitente: "Nuevo mensaje", mensaje: "Elija a quién quiere escribir o llamar" },
    texto: "¿Qué necesitas normalmente para iniciar una conversación con un contacto en WhatsApp?",
    pista: "Es el primer paso sencillo antes de escribir o mandar una nota de voz.",
    opciones: [
      "Seleccionar el contacto y abrir el chat",
      "Compartir tu contraseña",
      "Comprar un computador",
      "Crear otra cuenta de correo",
    ],
    correcta: 0,
    explicacion: "Puedes seleccionar un contacto de tu lista y abrir el chat para comenzar a escribirle.",
  },
  {
    red: "WhatsApp",
    escena: { app: "WhatsApp · Número nuevo", remitente: "+57 310 *** **44", mensaje: "Mira este enlace urgente y entra ya..." },
    texto: "¿Qué debes hacer si recibes un mensaje de WhatsApp de un número desconocido con un enlace sospechoso?",
    pista: "No toque enlaces de desconocidos sin confirmar primero por un medio confiable.",
    opciones: [
      "Abrirlo inmediatamente",
      "Compartirlo con todos tus contactos",
      "No abrirlo y verificar la información por un medio confiable",
      "Enviar tu contraseña",
    ],
    correcta: 2,
    explicacion: "Los enlaces inesperados pueden ser riesgosos. Es mejor no abrirlos y verificar la información mediante un canal confiable.",
  },
  {
    red: "WhatsApp",
    escena: { app: "Chat no deseado", remitente: "Número molesto", mensaje: "Insiste en escribir sin que usted lo haya pedido" },
    texto: "¿Qué puedes hacer si alguien te molesta constantemente por WhatsApp?",
    pista: "Puede impedir que esa persona siga escribiéndole y reportar el abuso.",
    opciones: [
      "Compartir tu contraseña",
      "Bloquear el contacto y reportarlo si es necesario",
      "Enviar dinero",
      "Dar más información personal",
    ],
    correcta: 1,
    explicacion: "WhatsApp permite bloquear contactos y reportarlos cuando sea necesario.",
  },
  // YOUTUBE
  {
    red: "YouTube",
    escena: { app: "YouTube", remitente: "Reproductor", mensaje: "Música, recetas, noticias y tutoriales en video" },
    texto: "¿Para qué sirve principalmente YouTube?",
    pista: "Piense en cuando busca una canción, una receta o un video explicativo.",
    opciones: [
      "Para ver y compartir videos",
      "Para enviar dinero",
      "Para reparar computadores",
      "Para crear contraseñas automáticamente",
    ],
    correcta: 0,
    explicacion: "YouTube es una plataforma donde las personas pueden ver, compartir y publicar videos.",
  },
  {
    red: "YouTube",
    escena: { app: "YouTube · Arriba", remitente: "Icono de lupa 🔍", mensaje: "Escriba el tema o canción que desea encontrar" },
    texto: "¿Cómo puedes encontrar un video específico en YouTube?",
    pista: "El icono de la lupa sirve justamente para buscar.",
    opciones: [
      "Utilizando la barra de búsqueda",
      "Compartiendo tu contraseña",
      "Apagando el celular",
      "Eliminando la aplicación",
    ],
    correcta: 0,
    explicacion: "La barra de búsqueda permite escribir palabras relacionadas con el video que deseas encontrar.",
  },
  {
    red: "YouTube",
    escena: { app: "Canal de YouTube", remitente: "Botón Suscribirse", mensaje: "Siga sus canales favoritos y entérese de nuevos videos" },
    texto: "¿Qué significa suscribirse a un canal de YouTube?",
    pista: "Es seguir un canal que le gusta para tenerlo a la mano.",
    opciones: [
      "Seguir un canal para encontrar más fácilmente su contenido",
      "Comprar obligatoriamente un celular",
      "Dar tu contraseña",
      "Eliminar el canal",
    ],
    correcta: 0,
    explicacion: "Al suscribirte a un canal puedes seguir su contenido y recibir información sobre nuevas publicaciones según la configuración de tu cuenta.",
  },
  {
    red: "YouTube",
    escena: { app: "Comentario / Anuncio", remitente: "Oferta dudosa", mensaje: "¡Reclame un bono aquí dejando sus datos o dinero!" },
    texto: "Si un video de YouTube ofrece un premio y te pide datos personales o dinero, ¿qué debes hacer?",
    pista: "Las ofertas que piden dinero o datos personales por un premio merecen desconfianza.",
    opciones: [
      "Enviar inmediatamente el dinero",
      "Compartir tus datos",
      "Desconfiar y verificar la información antes de actuar",
      "Enviar tu contraseña",
    ],
    correcta: 2,
    explicacion: "Las ofertas inesperadas que solicitan dinero o información personal pueden ser una señal de estafa. Verifica la información antes de actuar.",
  },
];

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function generarIntento(cantidad) {
  const indicesMezclados = mezclar(PREGUNTAS.map((_, i) => i)).slice(0, cantidad);
  const ordenOpciones = PREGUNTAS.map((p) => mezclar(p.opciones.map((_, i) => i)));
  return { orden: indicesMezclados, ordenOpciones };
}

function obtenerInsignia(puntaje, total) {
  const porcentaje = Math.round((puntaje / total) * 100);
  if (porcentaje >= 85) {
    return {
      titulo: "🛡️ Guardián Digital Experto",
      detalle: "Reconoce funciones y protege su información con seguridad.",
    };
  }
  if (porcentaje >= 55) {
    return {
      titulo: "🌟 Navegante en Ascenso",
      detalle: "Ya domina lo esencial y está cada vez más seguro al usar sus redes.",
    };
  }
  return {
    titulo: "🌱 Aprendiz Valiente",
    detalle: "Cada intento suma experiencia. Repase los tutoriales y vuelva a intentarlo.",
  };
}

function mensajePorPuntaje(puntaje, total) {
  if (puntaje === total) {
    return "🏆 ¡Excelente! Respondiste correctamente todas las preguntas. Dominas muy bien estos temas.";
  }
  const porcentaje = Math.round((puntaje / total) * 100);
  if (porcentaje >= 80) return "🌟 ¡Muy buen trabajo! Tienes un excelente conocimiento de las redes sociales.";
  if (porcentaje >= 60) return "👏 ¡Buen trabajo! Con un poco más de práctica podrás seguir mejorando.";
  if (porcentaje >= 40) return "📚 Vas por buen camino. Te recomendamos repasar los tutoriales.";
  return "💡 Te recomendamos revisar nuevamente los tutoriales y volver a intentarlo.";
}

export default function Quiz({ modoOscuro = false }) {
  const navigate = useNavigate();
  const { hablar, callar, hablando, soportado: vozSoportada } = useVoz();

  const [cantidadPreguntas, setCantidadPreguntas] = useState(20);
  const total = cantidadPreguntas;

  const [intento, setIntento] = useState(() => generarIntento(20));
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState(() => Array(20).fill(null));
  const [pistaVisible, setPistaVisible] = useState(false);
  const [comodinesRestantes, setComodinesRestantes] = useState(2);
  const [ocultasPorPregunta, setOcultasPorPregunta] = useState(() =>
    Array.from({ length: 20 }, () => new Set())
  );
  const [racha, setRacha] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [finalizado, setFinalizado] = useState(false);
  const [puntaje, setPuntaje] = useState(0);
  const [mejorAnterior, setMejorAnterior] = useState(0);
  const [mejorPuntaje, setMejorPuntaje] = useState(0);
  const [guardadoOk, setGuardadoOk] = useState(null);

  useEffect(() => {
    setMejorPuntaje(parseInt(localStorage.getItem(CLAVE_MEJOR_PUNTAJE) || "0", 10));
  }, []);

  useEffect(() => {
    setPistaVisible(false);
    callar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, finalizado, pausado]);

  function reiniciarConCantidad(nuevaCantidad) {
    callar();
    setCantidadPreguntas(nuevaCantidad);
    setIntento(generarIntento(nuevaCantidad));
    setIndice(0);
    setRespuestas(Array(nuevaCantidad).fill(null));
    setPistaVisible(false);
    setComodinesRestantes(2);
    setOcultasPorPregunta(Array.from({ length: nuevaCantidad }, () => new Set()));
    setRacha(0);
    setPausado(false);
    setPuntaje(0);
    setFinalizado(false);
    setGuardadoOk(null);
  }

  const qIndex = intento.orden[indice];
  const pregunta = PREGUNTAS[qIndex];
  const opcionesMostradas = useMemo(
    () =>
      intento.ordenOpciones[qIndex].map((original) => ({
        texto: pregunta.opciones[original],
        original,
      })),
    [intento, qIndex, pregunta]
  );

  const elegida = respuestas[indice];
  const respondida = elegida !== null;
  const ocultasActuales = ocultasPorPregunta[indice] || new Set();
  const porcentaje = Math.round((indice / total) * 100);

  function leerPreguntaEnVoz() {
    if (hablando) {
      callar();
      return;
    }
    const locucion = `${pregunta.texto}. Opciones: ${opcionesMostradas.map((o) => o.texto).join(". ")}`;
    hablar(locucion);
  }

  function usarComodin5050() {
    if (respondida || pausado || comodinesRestantes <= 0 || ocultasActuales.size > 0) return;
    const posicionesIncorrectas = opcionesMostradas
      .map((op, pos) => (op.original !== pregunta.correcta ? pos : -1))
      .filter((pos) => pos !== -1);
    const aOcultar = new Set(mezclar(posicionesIncorrectas).slice(0, 2));

    setOcultasPorPregunta((prev) => {
      const copia = [...prev];
      copia[indice] = aOcultar;
      return copia;
    });
    setComodinesRestantes((c) => c - 1);
  }

  function seleccionar(posicionMostrada) {
    if (respondida || pausado || ocultasActuales.has(posicionMostrada)) return;
    const esCorrecta = opcionesMostradas[posicionMostrada].original === pregunta.correcta;
    setRespuestas((prev) => {
      const nuevas = [...prev];
      nuevas[indice] = posicionMostrada;
      return nuevas;
    });
    setRacha((r) => (esCorrecta ? r + 1 : 0));
    if (vozSoportada) {
      hablar(esCorrecta ? `¡Correcto! ${pregunta.explicacion}` : `Atención. ${pregunta.explicacion}`);
    }
  }

  function anterior() {
    if (indice > 0) setIndice((i) => i - 1);
  }

  function siguiente() {
    if (indice < total - 1) {
      setIndice((i) => i + 1);
      return;
    }
    const aciertos = respuestas.reduce((acc, r, pos) => {
      const q = PREGUNTAS[intento.orden[pos]];
      const original = intento.ordenOpciones[intento.orden[pos]][r];
      return original === q.correcta ? acc + 1 : acc;
    }, 0);
    setPuntaje(aciertos);
    setFinalizado(true);
    guardarMejor(aciertos);
    guardarResultadoServidor(aciertos);
  }

  function guardarMejor(nuevo) {
    const anterior = parseInt(localStorage.getItem(CLAVE_MEJOR_PUNTAJE) || "0", 10);
    setMejorAnterior(anterior);
    if (nuevo > anterior) {
      localStorage.setItem(CLAVE_MEJOR_PUNTAJE, String(nuevo));
      setMejorPuntaje(nuevo);
    } else {
      setMejorPuntaje(anterior);
    }
  }

  async function guardarResultadoServidor(nuevo) {
    try {
      const [resultado, progreso] = await Promise.all([
        apiFetch("/quiz", {
          method: "POST",
          body: JSON.stringify({ quiz_slug: QUIZ_SLUG, puntaje: nuevo, total_preguntas: total }),
        }),
        apiFetch("/progreso", {
          method: "POST",
          body: JSON.stringify({ tutorial: QUIZ_SLUG, estado: "completado", porcentaje: 100, puntaje: nuevo }),
        }),
      ]);
      setGuardadoOk(resultado.ok && progreso.ok);
    } catch {
      setGuardadoOk(false);
    }
  }

  function reintentar() {
    reiniciarConCantidad(cantidadPreguntas);
  }

  const diagnosticoRedes = useMemo(() => {
    if (!finalizado) return [];
    const stats = {};
    REDES_ORDEN.forEach((red) => {
      stats[red] = { red, total: 0, ok: 0 };
    });

    intento.orden.forEach((qIdx, pos) => {
      const p = PREGUNTAS[qIdx];
      const r = respuestas[pos];
      if (!stats[p.red]) stats[p.red] = { red: p.red, total: 0, ok: 0 };
      stats[p.red].total += 1;
      if (r !== null && intento.ordenOpciones[qIdx][r] === p.correcta) {
        stats[p.red].ok += 1;
      }
    });

    return Object.values(stats).filter((s) => s.total > 0);
  }, [finalizado, intento, respuestas]);

  const insignia = useMemo(() => obtenerInsignia(puntaje, total), [puntaje, total]);

  return (
    <div className={`quiz-pagina ${modoOscuro ? "modo-oscuro" : ""}`}>
      <header className="quiz-header">
        <h1>📝 Quiz de Redes Sociales</h1>
        <p>Pon a prueba lo que aprendiste sobre Instagram, Facebook, TikTok, WhatsApp y YouTube.</p>

        <div className="quiz-header-controles">
          <button
            type="button"
            className="quiz-btn-volver"
            onClick={() => navigate("/usuario/tutoriales")}
          >
            ← Volver a Tutoriales
          </button>

          {!finalizado && (
            <div className="quiz-modo-selector" role="group" aria-label="Cantidad de preguntas">
              <button
                type="button"
                className={cantidadPreguntas === 10 ? "quiz-modo-btn activo" : "quiz-modo-btn"}
                onClick={() => reiniciarConCantidad(10)}
              >
                ⚡ Reto Rápido (10)
              </button>
              <button
                type="button"
                className={cantidadPreguntas === 20 ? "quiz-modo-btn activo" : "quiz-modo-btn"}
                onClick={() => reiniciarConCantidad(20)}
              >
                📚 Completo (20)
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="quiz-contenedor">
        {!finalizado ? (
          <>
            <div className="quiz-progreso-info">
              <span>
                Pregunta {indice + 1} de {total} · <span className="quiz-chip-red">{pregunta.red}</span>
              </span>
              <span className="quiz-racha">{racha > 1 ? `🔥 Racha: ${racha}` : ""}</span>

              <div className="quiz-herramientas-pregunta">
                {vozSoportada && (
                  <button
                    type="button"
                    className={hablando ? "quiz-btn-herramienta activo" : "quiz-btn-herramienta"}
                    onClick={leerPreguntaEnVoz}
                  >
                    {hablando ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    {hablando ? "Detener" : "Escuchar"}
                  </button>
                )}

                <button
                  type="button"
                  className={pistaVisible ? "quiz-btn-herramienta activo" : "quiz-btn-herramienta"}
                  disabled={respondida || pausado}
                  onClick={() => setPistaVisible((v) => !v)}
                >
                  <Lightbulb size={14} /> Pista
                </button>

                <button
                  type="button"
                  className="quiz-btn-5050"
                  disabled={respondida || pausado || comodinesRestantes <= 0 || ocultasActuales.size > 0}
                  onClick={usarComodin5050}
                >
                  🪄 50/50 ({comodinesRestantes})
                </button>
              </div>
            </div>

            <div
              className="quiz-barra"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={porcentaje}
            >
              <div className="quiz-barra-relleno" style={{ width: `${porcentaje}%` }} />
            </div>

            {pausado ? (
              <section className="quiz-tarjeta quiz-pausa" aria-live="polite">
                <h2>⏸️ Quiz en pausa</h2>
                <p>Tu avance está guardado. Cuando estés listo, continúa.</p>
                <button type="button" className="quiz-boton" onClick={() => setPausado(false)}>
                  ▶ Continuar
                </button>
              </section>
            ) : (
              <section className="quiz-tarjeta">
                {pregunta.escena && (
                  <div className="quiz-escena-celular" aria-label="Situación en pantalla">
                    <Smartphone size={15} aria-hidden="true" />
                    <strong>{pregunta.escena.app}:</strong>
                    <span>{pregunta.escena.mensaje}</span>
                  </div>
                )}

                <h2 className="quiz-pregunta">
                  {indice + 1}. {pregunta.texto}
                </h2>

                {pistaVisible && !respondida && (
                  <div className="quiz-pista-caja">
                    💡 <strong>Pista amable:</strong> {pregunta.pista}
                  </div>
                )}

                <div role="radiogroup" aria-label="Opciones de respuesta">
                  {opcionesMostradas.map((op, pos) => {
                    const eliminada = ocultasActuales.has(pos);
                    let clases = "quiz-opcion";
                    if (eliminada) clases += " eliminada-5050";
                    if (respondida) {
                      clases += " deshabilitada";
                      if (op.original === pregunta.correcta) clases += " correcta";
                      else if (pos === elegida) clases += " incorrecta";
                    }
                    return (
                      <label key={`${qIndex}-${pos}`} className={clases}>
                        <input
                          type="radio"
                          name={`pregunta-${indice}`}
                          value={pos}
                          checked={elegida === pos}
                          onChange={() => seleccionar(pos)}
                          disabled={respondida || eliminada}
                        />
                        <span>{op.texto}</span>
                        {eliminada && <small className="quiz-etiqueta-5050">Descartada</small>}
                      </label>
                    );
                  })}
                </div>

                {respondida && (
                  <div
                    role="status"
                    className={`quiz-explicacion mostrar ${
                      opcionesMostradas[elegida].original === pregunta.correcta ? "acierto" : "error"
                    }`}
                  >
                    {pregunta.explicacion}
                  </div>
                )}
              </section>
            )}

            {!pausado && (
              <div className="quiz-acciones quiz-acciones-varias">
                <button
                  type="button"
                  className="quiz-boton secundario"
                  onClick={anterior}
                  disabled={indice === 0}
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  className="quiz-boton secundario"
                  onClick={() => setPausado(true)}
                >
                  ⏸ Pausar
                </button>
                <button
                  type="button"
                  className="quiz-boton"
                  disabled={!respondida}
                  onClick={siguiente}
                >
                  {indice === total - 1 ? "Finalizar" : "Siguiente →"}
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="quiz-tarjeta quiz-resultado">
            <div className="quiz-insignia-badge">
              <Award size={18} aria-hidden="true" />
              <span>{insignia.titulo}</span>
            </div>
            <h2>¡Quiz completado! 🎉</h2>
            <div className="quiz-puntaje">
              {puntaje}/{total}
            </div>
            <p>{mensajePorPuntaje(puntaje, total)}</p>
            <p className="quiz-insignia-sub">{insignia.detalle}</p>

            <div className="quiz-diagnostico-redes" aria-label="Diagnóstico por red social">
              {diagnosticoRedes.map((item) => (
                <div key={item.red} className="quiz-diag-item">
                  <strong>{item.red}</strong>
                  <span>
                    {item.ok}/{item.total}
                  </span>
                </div>
              ))}
            </div>

            <p className="quiz-mejor-puntaje">
              {puntaje > mejorAnterior && mejorAnterior > 0
                ? `🎉 ¡Nuevo mejor puntaje! Antes: ${mejorAnterior}/${total}`
                : puntaje > mejorAnterior
                ? "🎉 ¡Este es tu primer mejor puntaje!"
                : `🏆 Tu mejor puntaje es ${mejorPuntaje}/${total}`}
            </p>
            {guardadoOk === false && (
              <p className="quiz-aviso">
                No se pudo guardar el resultado en el servidor. Revisa tu conexión.
              </p>
            )}
            <div className="quiz-acciones-varias">
              <button type="button" className="quiz-boton" onClick={reintentar}>
                Volver a intentar
              </button>
              <button
                type="button"
                className="quiz-boton secundario"
                onClick={() => navigate("/usuario/tutoriales")}
              >
                Repasar tutoriales
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="quiz-footer">© 2026 TecnoGuía | Inclusión Digital para Adultos Mayores</footer>
    </div>
  );
}