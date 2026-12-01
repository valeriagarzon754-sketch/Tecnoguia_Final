import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import "../../styles/QuizRedes.css";

const QUIZ_SLUG = "quiz_redes_sociales";
const CLAVE_MEJOR_PUNTAJE = "tecnoguia_mejor_puntaje_redes";

const PREGUNTAS = [
  // INSTAGRAM
  {
    texto: "¿Para qué sirve principalmente Instagram?",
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
    texto: "¿Qué es una historia de Instagram?",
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
    texto: "¿Qué debes hacer si una cuenta desconocida te pide información personal por Instagram?",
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
    texto: "¿Qué puedes hacer si encuentras una cuenta sospechosa en Instagram?",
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
    texto: "¿Qué significa enviar una solicitud de amistad en Facebook?",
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
    texto: "¿Qué debes revisar antes de compartir una publicación en Facebook?",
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
    texto: "Si una persona desconocida en Facebook te ofrece un premio y te pide dinero para recibirlo, ¿qué debes hacer?",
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
    texto: "¿Qué tipo de contenido es especialmente conocido en TikTok?",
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
    texto: "¿Qué puedes hacer cuando encuentras un video que te gusta en TikTok?",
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
    texto: "¿Qué debes hacer si un desconocido te envía un mensaje sospechoso por TikTok?",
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
    texto: "¿Por qué es importante revisar la privacidad de una cuenta de TikTok?",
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
    texto: "¿Para qué sirve WhatsApp?",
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
    texto: "¿Qué necesitas normalmente para iniciar una conversación con un contacto en WhatsApp?",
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
    texto: "¿Qué debes hacer si recibes un mensaje de WhatsApp de un número desconocido con un enlace sospechoso?",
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
    texto: "¿Qué puedes hacer si alguien te molesta constantemente por WhatsApp?",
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
    texto: "¿Para qué sirve principalmente YouTube?",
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
    texto: "¿Cómo puedes encontrar un video específico en YouTube?",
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
    texto: "¿Qué significa suscribirse a un canal de YouTube?",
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
    texto: "Si un video de YouTube ofrece un premio y te pide datos personales o dinero, ¿qué debes hacer?",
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

// Mezcla (Fisher-Yates) para que cada intento tenga preguntas y opciones en orden distinto
function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function generarIntento() {
  const orden = mezclar(PREGUNTAS.map((_, i) => i));
  // ordenOpciones[q] = posiciones mostradas de las opciones originales de la pregunta q
  const ordenOpciones = PREGUNTAS.map((p) => mezclar(p.opciones.map((_, i) => i)));
  return { orden, ordenOpciones };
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
  const total = PREGUNTAS.length;

  const [intento, setIntento] = useState(generarIntento);
  const [indice, setIndice] = useState(0); // posición dentro del orden del intento
  // respuestas[pos] = índice MOSTRADO de la opción elegida (o null)
  const [respuestas, setRespuestas] = useState(Array(total).fill(null));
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

  const qIndex = intento.orden[indice];
  const pregunta = PREGUNTAS[qIndex];
  // Opciones en el orden de este intento; cada una lleva su índice original
  const opcionesMostradas = useMemo(
    () => intento.ordenOpciones[qIndex].map((original) => ({ texto: pregunta.opciones[original], original })),
    [intento, qIndex, pregunta]
  );
  const elegida = respuestas[indice];
  const respondida = elegida !== null;
  const porcentaje = Math.round((indice / total) * 100);

  function seleccionar(posicionMostrada) {
    if (respondida || pausado) return;
    const correcta = opcionesMostradas[posicionMostrada].original === pregunta.correcta;
    setRespuestas((prev) => {
      const nuevas = [...prev];
      nuevas[indice] = posicionMostrada;
      return nuevas;
    });
    setRacha((r) => (correcta ? r + 1 : 0));
  }

  function anterior() {
    if (indice > 0) setIndice((i) => i - 1);
  }

  function siguiente() {
    if (indice < total - 1) {
      setIndice((i) => i + 1);
      return;
    }
    // Calcula el puntaje final a partir de las respuestas del intento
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
    setIntento(generarIntento());
    setIndice(0);
    setRespuestas(Array(total).fill(null));
    setRacha(0);
    setPausado(false);
    setPuntaje(0);
    setFinalizado(false);
    setGuardadoOk(null);
  }

  return (
    <div className={`quiz-pagina ${modoOscuro ? "modo-oscuro" : ""}`}>
      <header className="quiz-header">
        <h1>📝 Quiz de Redes Sociales</h1>
        <p>Pon a prueba lo que aprendiste sobre Instagram, Facebook, TikTok, WhatsApp y YouTube.</p>
        <button type="button" className="quiz-btn-volver" onClick={() => navigate("/usuario/tutoriales")}>
          ← Volver a Tutoriales
        </button>
      </header>

      <main className="quiz-contenedor">
        <div className="quiz-introduccion">
          <h2>📚 ¿Cuánto aprendiste?</h2>
          <p>
            Responde las {total} preguntas. Las preguntas y opciones cambian en cada intento,
            así que cada vez es un reto nuevo.
          </p>
        </div>

        {!finalizado ? (
          <>
            <div className="quiz-progreso-info">
              <span>Pregunta {indice + 1} de {total}</span>
              <span className="quiz-racha">{racha > 1 ? `🔥 Racha: ${racha}` : ""}</span>
              <span>{porcentaje}%</span>
            </div>

            <div className="quiz-barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentaje}>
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
                <h2 className="quiz-pregunta">
                  {indice + 1}. {pregunta.texto}
                </h2>

                <div role="radiogroup" aria-label="Opciones de respuesta">
                  {opcionesMostradas.map((op, pos) => {
                    let clases = "quiz-opcion";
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
                          disabled={respondida}
                        />
                        {op.texto}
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
                <button type="button" className="quiz-boton secundario" onClick={anterior} disabled={indice === 0}>
                  ← Anterior
                </button>
                <button type="button" className="quiz-boton secundario" onClick={() => setPausado(true)}>
                  ⏸ Pausar
                </button>
                <button type="button" className="quiz-boton" disabled={!respondida} onClick={siguiente}>
                  {indice === total - 1 ? "Finalizar" : "Siguiente →"}
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="quiz-tarjeta quiz-resultado">
            <h2>¡Quiz completado! 🎉</h2>
            <div className="quiz-puntaje">{puntaje}/{total}</div>
            <p>{mensajePorPuntaje(puntaje, total)}</p>
            <p className="quiz-mejor-puntaje">
              {puntaje > mejorAnterior && mejorAnterior > 0
                ? `🎉 ¡Nuevo mejor puntaje! Antes: ${mejorAnterior}/${total}`
                : puntaje > mejorAnterior
                ? "🎉 ¡Este es tu primer mejor puntaje!"
                : `🏆 Tu mejor puntaje es ${mejorPuntaje}/${total}`}
            </p>
            {guardadoOk === false && (
              <p className="quiz-aviso">No se pudo guardar el resultado en el servidor. Revisa tu conexión.</p>
            )}
            <div className="quiz-acciones-varias">
              <button type="button" className="quiz-boton" onClick={reintentar}>
                Volver a intentar
              </button>
              <button type="button" className="quiz-boton secundario" onClick={() => navigate("/usuario/tutoriales")}>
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
