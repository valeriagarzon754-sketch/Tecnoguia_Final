import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/EvitaEstafas.css";

const LLAVE_PREFERENCIAS = "tecnoguia_preferencias";
const TAMANO_MINIMO = 80;
const TAMANO_MAXIMO = 160;

const PREFS_DEFAULT = {
  tamanoLetra: 100,
  modoOscuro: false,
  comandosVoz: true,
  leerVozAlta: false,
  notificaciones: false,
};

function leerPreferencias() {
  try {
    const datos = localStorage.getItem(LLAVE_PREFERENCIAS);
    return datos
      ? { ...PREFS_DEFAULT, ...JSON.parse(datos) }
      : PREFS_DEFAULT;
  } catch {
    return PREFS_DEFAULT;
  }
}

function guardarPreferencias(prefs) {
  try {
    localStorage.setItem(LLAVE_PREFERENCIAS, JSON.stringify(prefs));
  } catch (error) {
    console.warn("No se pudieron guardar las preferencias", error);
  }
}

// INFORMACIÓN EDUCATIVA (8 ESTAFAS)

const ALERTAS = [
  {
    id: 1,
    titulo: "🎁 1. El Premio Fantasma",
    texto:
      'Si recibes un mensaje diciendo "¡Ganaste un premio!", desconfía. Podrían buscar obtener tu información personal o pedirte dinero para reclamar un premio inexistente.',
    senales: [
      "Te piden pagar algo para reclamar el premio.",
      "No recuerdas haber participado en ese concurso.",
      "Te presionan para responder inmediatamente.",
    ],
    queHacer: "No respondas, no pagues y elimina el mensaje.",
  },
  {
    id: 2,
    titulo: "📱 2. El Familiar en Apuros",
    texto:
      "Alguien te escribe diciendo ser un familiar y te pide dinero con urgencia. Antes de enviar cualquier cantidad, comprueba que realmente sea esa persona.",
    senales: [
      "Escribe desde un número desconocido.",
      "Pide dinero con mucha urgencia.",
      "Evita hablar por llamada o videollamada.",
    ],
    queHacer: "Llama al número que ya tienes guardado de tu familiar.",
  },
  {
    id: 3,
    titulo: "🏦 3. Mensajes del Banco",
    texto:
      "Los delincuentes pueden hacerse pasar por entidades bancarias para obtener tus contraseñas y códigos de seguridad.",
    senales: [
      "Te piden la contraseña o los códigos de verificación.",
      "Amenazan con bloquear tu cuenta.",
      "Incluyen enlaces para verificar tus datos.",
    ],
    queHacer: "No compartas códigos. Comunícate con el banco por sus canales oficiales.",
  },
  {
    id: 4,
    titulo: "🔗 4. Enlaces Desconocidos",
    texto:
      "Algunos mensajes contienen enlaces que imitan páginas oficiales para robar información personal.",
    senales: [
      "El enlace viene de un desconocido.",
      "La dirección tiene letras extrañas.",
      "Promete premios o descuentos increíbles.",
    ],
    queHacer: "No abras el enlace. Verifica la página por un canal oficial.",
  },
  {
    id: 5,
    titulo: "📲 5. Clonación de WhatsApp",
    texto:
      "Un delincuente puede intentar activar tu cuenta en otro dispositivo y pedirte el código de seis dígitos que recibiste por SMS.",
    senales: [
      "Recibes un código que no solicitaste.",
      "Alguien te pide que se lo compartas.",
    ],
    queHacer: "Nunca compartas códigos de verificación con nadie.",
  },
  {
    id: 6,
    titulo: "💼 6. Falsas Ofertas de Empleo",
    texto:
      "Algunas ofertas prometen dinero fácil y solicitan pagos anticipados para supuestas inscripciones o materiales.",
    senales: [
      "Te cobran por comenzar a trabajar.",
      "Prometen ganancias exageradas.",
      "No puedes verificar la empresa.",
    ],
    queHacer: "Investiga la empresa y no entregues dinero para conseguir un empleo.",
  },
  {
    id: 7,
    titulo: "🔲 7. Códigos QR Falsos",
    texto:
      "Un código QR manipulado puede llevarte a una página falsa que intenta obtener tus datos o información bancaria.",
    senales: [
      "El código parece una calcomanía sobre otro.",
      "La página no corresponde al negocio.",
    ],
    queHacer: "Comprueba que el código y la página pertenezcan al establecimiento.",
  },
  {
    id: 8,
    titulo: "☎️ 8. Falso Soporte Técnico",
    texto:
      "Una persona puede llamarte diciendo que tu dispositivo tiene un virus y pedirte instalar programas de acceso remoto.",
    senales: [
      "No solicitaste el servicio técnico.",
      "Te piden instalar programas desconocidos.",
      "Solicitan pagos inmediatos.",
    ],
    queHacer: "Cuelga y busca asistencia mediante canales oficiales.",
  },
];

// SIMULADOR INTERACTIVO

const CASOS_BASE = [
  {
    id: 1,
    categoria: "Premios y regalos",
    icono: "🎁",
    mensaje:
      "¡FELICIDADES! Has ganado $5.000.000. Para recibir tu premio debes pagar $30.000 de inscripción. ¡Responde HOY!",
    pregunta: "¿Qué harías con este mensaje?",
    respuesta: "sospechoso",
    explicacion:
      "¡Muy bien! Es una posible estafa. Te prometen un premio que no has solicitado y te piden dinero por adelantado. Nunca pagues para reclamar premios inesperados.",
    pista: "Te prometen dinero y te exigen pagar primero.",
  },
  {
    id: 2,
    categoria: "Seguridad familiar",
    icono: "👨‍👩‍👧",
    mensaje:
      "Hola, soy tu nieto. Cambié de número y necesito que me prestes dinero urgentemente. No puedo llamarte, por favor envíamelo ya.",
    pregunta: "¿Qué deberías hacer?",
    respuesta: "sospechoso",
    explicacion:
      "¡Excelente! Debes verificar la identidad de la persona llamando al número que ya conoces de tu familiar. No envíes dinero por presión.",
    pista: "Un número nuevo, una petición de dinero y mucha urgencia.",
  },
  {
    id: 3,
    categoria: "Seguridad bancaria",
    icono: "🏦",
    mensaje:
      "Su cuenta bancaria será bloqueada. Para evitarlo, ingrese su contraseña y código de seguridad en este enlace.",
    pregunta: "¿Es seguro seguir las instrucciones?",
    respuesta: "sospechoso",
    explicacion:
      "¡Correcto! No debes ingresar claves ni códigos desde enlaces recibidos por mensajes. Consulta directamente con tu banco por sus canales oficiales.",
    pista: "Te solicitan datos confidenciales y te amenazan con bloquear tu cuenta.",
  },
  {
    id: 4,
    categoria: "Mensajes sospechosos",
    icono: "📲",
    mensaje:
      "Te ha llegado un código de verificación de WhatsApp que no solicitaste. Una persona te escribe diciendo: 'Envíame ese código, me llegó por error'.",
    pregunta: "¿Debes compartir el código?",
    respuesta: "sospechoso",
    explicacion:
      "¡Muy bien! Ese código puede permitir que otra persona intente registrar tu cuenta. Nunca lo compartas.",
    pista: "Un código de verificación es personal y confidencial.",
  },
  {
    id: 5,
    categoria: "Comunicación digital",
    icono: "💬",
    mensaje:
      "Tu hija te llama al número que tienes guardado. Conversas con ella y te confirma que está bien. No te solicita claves ni dinero.",
    pregunta: "¿Qué harías en esta situación?",
    respuesta: "seguro",
    explicacion:
      "¡Correcto! Una llamada al contacto que ya conoces y una conversación verificada no presentan las señales de engaño descritas. Aun así, nunca compartas información bancaria confidencial.",
    pista: "Has contactado a un número conocido y verificaste la identidad.",
  },
];

function analizarMensajeUsuario(texto) {
  const limpio = texto.toLowerCase();

  const pideDineroOPremio =
    /pagar|pago|dinero|premio|ganaste|ganado|transferencia|nequi|daviplata|envia|envía|inscripcion|inscripción|cuota/.test(
      limpio
    );
  const pideDatosOClaves =
    /clave|contraseña|contrasena|codigo|código|pin|tarjeta|banco|cuenta|cedula|cédula|verificar/.test(
      limpio
    );
  const tieneUrgenciaOEnlace =
    /urgente|hoy|ya|bloqueada|suspendida|http|www\.|enlace|link|virus/.test(limpio);

  const esSospechoso =
    pideDineroOPremio || pideDatosOClaves || tieneUrgenciaOEnlace;

  const senalesDetectadas = [];
  if (pideDineroOPremio) senalesDetectadas.push("menciona dinero, pagos o premios");
  if (pideDatosOClaves) senalesDetectadas.push("pide claves, códigos o datos de cuenta");
  if (tieneUrgenciaOEnlace) senalesDetectadas.push("usa urgencia o enlaces");

  const explicacion = esSospechoso
    ? `Este mensaje es sospechoso porque ${
        senalesDetectadas.join(" y ") || "presenta señales típicas de engaño"
      }. Nunca compartas claves ni envíes dinero sin confirmar por un canal oficial.`
    : "Este mensaje no muestra señales evidentes de estafa como cobros, urgencia o pedido de claves. Aun así, si no conoces al remitente o te pide datos personales, verifica antes de responder.";

  const pista = esSospechoso
    ? "Fíjate si te apuran, te ofrecen algo fácil o te piden datos/dinero."
    : "Revisa quién te lo envía y si te pide algún dato delicado.";

  return {
    respuesta: esSospechoso ? "sospechoso" : "seguro",
    explicacion,
    pista,
  };
}

function AlertaAcordeonItem({ alerta, abierta, onToggle, onLeer }) {
  return (
    <section className={`estafas-card estafas-acordeon-item ${abierta ? "abierta" : ""}`}>
      <button
        type="button"
        className="acordeon-cabecera"
        aria-expanded={abierta}
        onClick={() => onToggle(alerta.id)}
      >
        <span className="acordeon-titulo">{alerta.titulo}</span>
        <span className="acordeon-estado-icono">{abierta ? "▲ Ocultar" : "▼ Ver detalle"}</span>
      </button>

      {abierta && (
        <div className="acordeon-cuerpo">
          <div className="estafas-card-top">
            <p>{alerta.texto}</p>
            <button
              type="button"
              className="estafas-btn-escuchar"
              onClick={() =>
                onLeer(
                  `${alerta.titulo}. ${alerta.texto}. Señales de alerta: ${alerta.senales.join(". ")}. Qué hacer: ${alerta.queHacer}`
                )
              }
            >
              🔊 Escuchar
            </button>
          </div>

          <div className="estafas-senales">
            <strong>🚨 Señales de alerta:</strong>
            <ul>
              {alerta.senales.map((senal, i) => (
                <li key={i}>{senal}</li>
              ))}
            </ul>
          </div>

          <div className="estafas-que-hacer">
            <strong>✅ Qué hacer:</strong> {alerta.queHacer}
          </div>
        </div>
      )}
    </section>
  );
}

function SimuladorEstafas({ onLeer, casosUsuario, onAgregarCasoUsuario }) {
  const todosLosCasos = [...CASOS_BASE, ...casosUsuario];

  const [indice, setIndice] = useState(0);
  const [puntos, setPuntos] = useState(0);
  const [respondido, setRespondido] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [historial, setHistorial] = useState([]);
  const [mostrarPista, setMostrarPista] = useState(false);

  // Caja para que el usuario pruebe su propio mensaje
  const [mensajePropio, setMensajePropio] = useState("");
  const [mostrarProbador, setMostrarProbador] = useState(false);

  const caso = todosLosCasos[indice] || todosLosCasos[0];
  const aciertos = historial.filter((r) => r.correcto).length;
  const maxPuntos = todosLosCasos.length * 20;

  function responder(opcion) {
    if (respondido) return;

    const correcto = opcion === caso.respuesta;

    setRespondido(true);
    setHistorial((anterior) => [...anterior, { caso: caso.id, correcto }]);

    if (correcto) {
      setPuntos((anterior) => anterior + 20);
    }
  }

  function siguiente() {
    if (indice < todosLosCasos.length - 1) {
      setIndice((anterior) => anterior + 1);
      setRespondido(false);
      setMostrarPista(false);
    } else {
      setTerminado(true);
    }
  }

  function reiniciar() {
    setIndice(0);
    setPuntos(0);
    setRespondido(false);
    setTerminado(false);
    setHistorial([]);
    setMostrarPista(false);
  }

  function probarMensajePropio(e) {
    e.preventDefault();
    if (!mensajePropio.trim()) return;

    const analisis = analizarMensajeUsuario(mensajePropio.trim());

    const nuevoCaso = {
      id: Date.now(),
      categoria: "Tu mensaje de prueba",
      icono: "✉️",
      mensaje: mensajePropio.trim(),
      pregunta: "¿Qué harías con este mensaje?",
      respuesta: analisis.respuesta,
      explicacion: analisis.explicacion,
      pista: analisis.pista,
    };

    onAgregarCasoUsuario(nuevoCaso);
    setTerminado(false);
    setRespondido(false);
    setMostrarPista(false);
    setIndice(todosLosCasos.length);
    setMensajePropio("");
    setMostrarProbador(false);
  }

  return (
    <section className="estafas-simulador" id="simulador">
      <div className="simulador-encabezado">
        <span className="simulador-icono">🕵️</span>
        <div>
          <span className="simulador-etiqueta">APRENDE JUGANDO</span>
          <h2>Detective Digital</h2>
          <p>¡Demuestra que puedes reconocer una estafa!</p>
        </div>
      </div>

      {/* BARRA AMIGABLE PARA PROBAR UN MENSAJE PROPIO DEL USUARIO */}
      <div className="probador-usuario-barra">
        <div className="probador-usuario-cabecera">
          <span>
            <strong>✉️ ¿Te llegó un mensaje dudoso?</strong> Pruébalo aquí sin riesgo.
          </span>
          <button
            type="button"
            className="btn-abrir-probador"
            onClick={() => setMostrarProbador((v) => !v)}
          >
            {mostrarProbador ? "Cerrar caja" : "✍️ Probar un mensaje"}
          </button>
        </div>

        {mostrarProbador && (
          <form className="form-mensaje-usuario" onSubmit={probarMensajePropio}>
            <label htmlFor="input-mensaje-usuario" className="label-mensaje-usuario">
              Escribe o pega aquí el mensaje que recibiste (por ejemplo, de WhatsApp o SMS):
            </label>
            <div className="fila-mensaje-usuario">
              <input
                id="input-mensaje-usuario"
                type="text"
                className="input-mensaje-usuario"
                placeholder="Ej: Hola, tu paquete está retenido, entra aquí y paga..."
                value={mensajePropio}
                onChange={(e) => setMensajePropio(e.target.value)}
              />
              <button type="submit" className="btn-analizar-mensaje">
                🔍 Analizar mensaje
              </button>
            </div>
          </form>
        )}
      </div>

      {!terminado ? (
        <>
          <div className="simulador-estadisticas">
            <div>
              <span>CASO</span>
              <strong>
                {indice + 1} de {todosLosCasos.length}
              </strong>
            </div>
            <div>
              <span>TUS PUNTOS</span>
              <strong>⭐ {puntos}</strong>
            </div>
            <div>
              <span>ACIERTOS</span>
              <strong>✅ {aciertos}</strong>
            </div>
          </div>

          <div
            className="simulador-progreso"
            role="progressbar"
            aria-label="Progreso del simulador"
            aria-valuenow={indice + 1}
            aria-valuemin={0}
            aria-valuemax={todosLosCasos.length}
          >
            <div
              style={{ width: `${((indice + 1) / todosLosCasos.length) * 100}%` }}
            />
          </div>

          <div className="simulador-caso">
            <span className="simulador-categoria">
              {caso.icono} {caso.categoria}
            </span>

            <h3>📩 Has recibido este mensaje:</h3>

            <div className="simulador-mensaje">
              <div className="simulador-mensaje-titulo">
                <span>💬 Mensaje recibido</span>
                <span>Ahora</span>
              </div>
              <p>{caso.mensaje}</p>
            </div>

            <button
              type="button"
              className="simulador-escuchar"
              onClick={() => onLeer(caso.mensaje)}
            >
              🔊 Escuchar mensaje
            </button>

            <h3 className="simulador-pregunta">{caso.pregunta}</h3>

            <div className="simulador-opciones">
              <button
                type="button"
                className="opcion-segura"
                disabled={respondido}
                onClick={() => responder("seguro")}
              >
                <span>🟢</span>
                Es seguro
              </button>

              <button
                type="button"
                className="opcion-sospechosa"
                disabled={respondido}
                onClick={() => responder("sospechoso")}
              >
                <span>🔴</span>
                Es sospechoso
              </button>
            </div>

            {!respondido && (
              <button
                type="button"
                className="simulador-pista"
                onClick={() => setMostrarPista((v) => !v)}
              >
                💡 {mostrarPista ? "Ocultar pista" : "Necesito una pista"}
              </button>
            )}

            {mostrarPista && !respondido && (
              <div className="simulador-retroalimentacion pista">
                <strong>💡 Pista:</strong> {caso.pista}
                <button type="button" onClick={() => onLeer(caso.pista)}>
                  🔊 Escuchar pista
                </button>
              </div>
            )}

            {respondido && (
              <div
                className={`simulador-retroalimentacion ${
                  historial[historial.length - 1]?.correcto
                    ? "correcto"
                    : "incorrecto"
                }`}
                aria-live="polite"
              >
                <h3>
                  {historial[historial.length - 1]?.correcto
                    ? "🎉 ¡Excelente trabajo!"
                    : "💡 ¡Vamos a aprender!"}
                </h3>
                <p>{caso.explicacion}</p>
                <button type="button" onClick={() => onLeer(caso.explicacion)}>
                  🔊 Escuchar explicación
                </button>
              </div>
            )}
          </div>

          {respondido && (
            <button
              type="button"
              className="simulador-siguiente"
              onClick={siguiente}
            >
              {indice === todosLosCasos.length - 1
                ? "🏆 Ver mi resultado"
                : "Siguiente caso →"}
            </button>
          )}
        </>
      ) : (
        <div className="simulador-resultado" aria-live="polite">
          <div className="resultado-trofeo">
            {puntos === maxPuntos ? "🏆" : puntos >= maxPuntos * 0.6 ? "🥇" : "🛡️"}
          </div>

          <h2>¡Terminaste tu entrenamiento!</h2>
          <p>
            Has completado los {todosLosCasos.length} casos de seguridad digital.
          </p>

          <div className="resultado-puntos">
            <strong>
              {puntos}/{maxPuntos}
            </strong>
            <span>Puntos obtenidos</span>
          </div>

          <div className="resultado-barra">
            <div
              style={{
                width: `${Math.min(100, Math.round((puntos / maxPuntos) * 100))}%`,
              }}
            />
          </div>

          <h3>
            {puntos === maxPuntos
              ? "¡Eres un Detective Digital experto!"
              : puntos >= maxPuntos * 0.6
                ? "¡Muy bien! Estás aprendiendo a protegerte."
                : "¡Buen intento! Sigue practicando."}
          </h3>

          <p>
            Respondiste correctamente {aciertos} de {todosLosCasos.length} casos.
            Recuerda: ante cualquier mensaje sospechoso, detente, verifica y
            nunca compartas tus datos personales.
          </p>

          <button
            type="button"
            className="simulador-siguiente"
            onClick={() =>
              onLeer(
                `Obtuviste ${puntos} puntos de ${maxPuntos}. Tuviste ${aciertos} respuestas correctas de ${todosLosCasos.length} casos. Sigue aprendiendo a protegerte en internet.`
              )
            }
          >
            🔊 Escuchar mi resultado
          </button>

          <button
            type="button"
            className="simulador-reiniciar"
            onClick={reiniciar}
          >
            🔄 Volver a jugar
          </button>
        </div>
      )}
    </section>
  );
}

export default function EvitaEstafas() {
  const navigate = useNavigate();

  const [tamano, setTamano] = useState(() => leerPreferencias().tamanoLetra);
  const [altoContraste, setAltoContraste] = useState(false);
  const [mostrarArriba, setMostrarArriba] = useState(false);

  // Lista desplegable / acordeón de las 8 estafas
  const [filtroEstafa, setFiltroEstafa] = useState("todas");
  const [tarjetasAbiertas, setTarjetasAbiertas] = useState([1]);

  // Casos agregados por el usuario para probar
  const [casosUsuario, setCasosUsuario] = useState([]);

  useEffect(() => {
    guardarPreferencias({
      ...leerPreferencias(),
      tamanoLetra: tamano,
    });
  }, [tamano]);

  useEffect(() => {
    const onScroll = () => {
      setMostrarArriba(window.scrollY > 400);
    };

    window.addEventListener("scroll", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.speechSynthesis?.cancel();
    };
  }, []);

  function cambiarTamano(delta) {
    setTamano((t) => Math.min(TAMANO_MAXIMO, Math.max(TAMANO_MINIMO, t + delta)));
  }

  function leerTexto(texto) {
    if (!("speechSynthesis" in window)) {
      alert("Tu navegador no permite leer textos en voz alta.");
      return;
    }

    window.speechSynthesis.cancel();

    const mensaje = new SpeechSynthesisUtterance(texto);
    mensaje.lang = "es-CO";
    mensaje.rate = 0.85;
    mensaje.pitch = 1;

    window.speechSynthesis.speak(mensaje);
  }

  function detenerLectura() {
    window.speechSynthesis?.cancel();
  }

  function toggleTarjeta(id) {
    setTarjetasAbiertas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function manejarSeleccionDesplegable(valor) {
    setFiltroEstafa(valor);
    if (valor !== "todas") {
      const numId = Number(valor);
      if (!tarjetasAbiertas.includes(numId)) {
        setTarjetasAbiertas((prev) => [...prev, numId]);
      }
    }
  }

  function abrirTodasLasEstafas() {
    setFiltroEstafa("todas");
    setTarjetasAbiertas(ALERTAS.map((a) => a.id));
  }

  function cerrarTodasLasEstafas() {
    setTarjetasAbiertas([]);
  }

  const alertasVisibles =
    filtroEstafa === "todas"
      ? ALERTAS
      : ALERTAS.filter((a) => a.id === Number(filtroEstafa));

  return (
    <div
      className={`estafas-pagina ${altoContraste ? "alto-contraste" : ""}`}
      style={{ "--escala-texto": `${tamano / 100}` }}
    >
      <header className="estafas-encabezado">
        <div className="estafas-encabezado-contenido">
          <span className="estafas-etiqueta">TECNOGUÍA · SEGURIDAD DIGITAL</span>
          <h1>⚠️ Evita Estafas</h1>
          <p>
            Aprende a reconocer los engaños más comunes y protege tu información.
          </p>

          <button
            type="button"
            className="estafas-btn-volver"
            onClick={() => navigate("/inicio-usuario")}
          >
            ← Volver al Inicio
          </button>
        </div>
      </header>

      <div className="estafas-accesibilidad">
        <button type="button" onClick={() => cambiarTamano(-10)}>
          A− Letra más pequeña
        </button>

        <button type="button" onClick={() => cambiarTamano(10)}>
          A+ Letra más grande
        </button>

        <button
          type="button"
          aria-pressed={altoContraste}
          onClick={() => setAltoContraste((v) => !v)}
        >
          🔲 {altoContraste ? "Desactivar contraste" : "Alto contraste"}
        </button>

        <button type="button" onClick={detenerLectura}>
          🔇 Detener lectura
        </button>

        <button type="button" onClick={() => window.print()}>
          🖨️ Imprimir guía
        </button>
      </div>

      <main className="estafas-contenedor">
        <div className="estafas-bienvenida">
          <div className="bienvenida-icono">🛡️</div>
          <div>
            <h2>¡Tu seguridad es lo primero!</h2>
            <p>
              Aprende a identificar mensajes engañosos. No necesitas ser un
              experto en tecnología para protegerte.
            </p>
          </div>
        </div>

        <div className="estafas-nota">
          💡 <strong>Consejo:</strong> Puedes escuchar los contenidos tocando
          los botones de audio. Si necesitas ayuda, pide acompañamiento a una
          persona de confianza.
        </div>

        {/* DENUNCIAS ARRIBA PARA ACCESO INMEDIATO */}
        <section className="estafas-denuncia estafas-denuncia-arriba">
          <span className="denuncia-icono">🚨</span>
          <h2>¿Necesitas ayuda o quieres denunciar?</h2>

          <p>
            Si recibiste un mensaje sospechoso o fuiste víctima de una estafa,
            busca ayuda y utiliza los canales oficiales.
          </p>

          <div className="denuncia-enlaces">
            <a
              href="https://caivirtual.policia.gov.co"
              target="_blank"
              rel="noopener noreferrer"
            >
              CAI Virtual - Policía Nacional ↗
            </a>

            <a
              href="https://adenunciar.policia.gov.co/adenunciar/default.aspx"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sistema A Denunciar ↗
            </a>
          </div>

          <p className="estafas-linea-emergencia">
            Para emergencias en Colombia, llama al <strong>123</strong>.
          </p>
        </section>

        {/* SIMULADOR INTERACTIVO */}
        <SimuladorEstafas
          onLeer={leerTexto}
          casosUsuario={casosUsuario}
          onAgregarCasoUsuario={(nuevo) =>
            setCasosUsuario((prev) => [...prev, nuevo])
          }
        />

        {/* GUÍA EDUCATIVA CON LISTA DESPLEGABLE */}
        <div className="estafas-seccion-titulo">
          <span>📚</span>
          <div>
            <h2>Conoce las estafas más comunes</h2>
            <p>
              Selecciona una estafa del desplegable o ábrela en la lista para
              ver señales y qué hacer.
            </p>
          </div>
        </div>

        <div className="controles-lista-desplegable">
          <label htmlFor="select-estafas" className="label-desplegable">
            🔽 Lista desplegable de estafas (1 a 8):
          </label>
          <div className="fila-desplegable">
            <select
              id="select-estafas"
              className="select-estafas"
              value={filtroEstafa}
              onChange={(e) => manejarSeleccionDesplegable(e.target.value)}
            >
              <option value="todas">📋 Ver lista de las 8 estafas</option>
              {ALERTAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.titulo}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn-lista-accion"
              onClick={abrirTodasLasEstafas}
            >
              📂 Abrir todas
            </button>

            <button
              type="button"
              className="btn-lista-accion secundario"
              onClick={cerrarTodasLasEstafas}
            >
              📁 Cerrar todas
            </button>
          </div>
        </div>

        {alertasVisibles.map((alerta) => (
          <AlertaAcordeonItem
            key={alerta.id}
            alerta={alerta}
            abierta={tarjetasAbiertas.includes(alerta.id)}
            onToggle={toggleTarjeta}
            onLeer={leerTexto}
          />
        ))}
      </main>

      <button
        type="button"
        className={`estafas-btn-arriba ${mostrarArriba ? "visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Volver arriba"
      >
        ⬆
      </button>

      <footer className="estafas-pie">
        <strong>TecnoGuía</strong>
        <p>Inclusión Digital para Adultos Mayores</p>
        <span>© 2026 · Aprende, reconoce y protégete.</span>
      </footer>
    </div>
  );
}