import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import {
  ArrowLeft,
  Bell,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  Image as ImageIcon,
  Mic,
  MessageCircle,
  Music,
  Phone,
  PlayCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useVoz, useComandosVoz } from "../../hooks/voz.js";
import "../../styles/tutoriales.css";

const TUTORIALES = [
  // ---------- WhatsApp ----------
  {
    id: "whatsapp-nota-de-voz",
    red: "WhatsApp",
    Icono: MessageCircle,
    titulo: "Enviar una nota de voz",
    descripcion: "Hable en lugar de escribir y envíe su mensaje.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra WhatsApp. Toque el nombre de la persona a quien le quiere escribir.",
        practica: "Toque el nombre de un contacto para abrir la conversación.",
      },
      {
        texto: "Mire la barra de abajo. Al lado derecho verá un icono de micrófono. Manténgalo presionado con el dedo.",
        practica: "Mantenga presionado el micrófono durante dos segundos.",
      },
      {
        texto: "Mientras mantiene el dedo presionado, hable. Cuando termine, suelte el dedo y el mensaje se envía solo.",
        practica: "Grabe una frase corta y suelte el dedo.",
      },
    ],
    resumen: "Mantenga presionado el micrófono, hable y suelte para enviar.",
    seguridad: "No comparta códigos que le lleguen por mensaje, aunque parezcan venir de un familiar.",
  },
  {
    id: "whatsapp-videollamada",
    red: "WhatsApp",
    Icono: Phone,
    titulo: "Hacer una videollamada",
    descripcion: "Vea y hable con su familia desde el celular.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra la conversación con la persona que quiere ver. Arriba, a la derecha, toque el icono de la cámara de video.",
        practica: "Toque el icono de la cámara para ver cómo funciona.",
      },
      {
        texto: "Espere a que la otra persona conteste. Si no contesta, puede cancelar tocando el botón rojo.",
        practica: "Toque el botón rojo para cerrar la llamada de práctica.",
      },
      {
        texto: "Durante la llamada, hable con normalidad. Para terminar, toque el botón rojo del centro de la pantalla.",
        practica: "Toque el botón rojo para terminar.",
      },
    ],
    resumen: "Toque la cámara, espere la respuesta y use el botón rojo para colgar.",
    seguridad: "Solo acepte videollamadas de personas que conoce.",
  },
  {
    id: "whatsapp-enviar-foto",
    red: "WhatsApp",
    Icono: ImageIcon,
    titulo: "Enviar una foto",
    descripcion: "Comparta una foto de su día con sus seres queridos.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra la conversación con la persona a quien le quiere enviar la foto.",
        practica: "Toque el nombre de un contacto para abrir la conversación.",
      },
      {
        texto: "En la parte de abajo, al lado de la barra para escribir, toque el icono del clip o del signo más.",
        practica: "Toque el icono del clip o del más.",
      },
      {
        texto: "Toque Galería, elija la foto que quiere enviar y después toque el botón verde con la flecha.",
        practica: "Elija una foto y toque la flecha verde para enviarla.",
      },
    ],
    resumen: "Toque el clip, elija la foto de la galería y envíela con la flecha verde.",
    seguridad: "Antes de enviar una foto, revise que no aparezcan documentos ni tarjetas.",
  },
  {
    id: "whatsapp-silenciar-chat",
    red: "WhatsApp",
    Icono: Bell,
    titulo: "Silenciar una conversación",
    descripcion: "Deje de recibir sonidos de un grupo que no le interesa.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "En la lista de chats, mantenga presionado el chat que quiere silenciar, sin soltar el dedo.",
        practica: "Mantenga presionado un chat durante dos segundos.",
      },
      {
        texto: "Arriba verá varios iconos. Toque el que tiene una campana tachada, que dice Silenciar.",
        practica: "Toque el icono de la campana tachada.",
      },
      {
        texto: "Elija cuánto tiempo quiere silenciarlo, por ejemplo 8 horas, y toque Aceptar.",
        practica: "Elija una opción de tiempo y toque Aceptar.",
      },
    ],
    resumen: "Mantenga presionado el chat, toque la campana tachada y elija el tiempo.",
    seguridad: "Silenciar no borra los mensajes. Sigue pudiendo leerlos cuando quiera.",
  },

  // ---------- Facebook ----------
  {
    id: "facebook-ver-publicaciones",
    red: "Facebook",
    Icono: Users,
    titulo: "Ver las publicaciones de su familia",
    descripcion: "Vea lo que comparten sus seres queridos.",
    duracion: "3 minutos",
    pasos: [
      {
        texto: "Abra la aplicación Facebook. Busque la lupa de arriba y tóquela.",
        practica: "Toque la lupa para buscar.",
      },
      {
        texto: "Escriba el nombre de su familiar. Cuando aparezca en la lista, tóquelo para entrar a su perfil.",
        practica: "Escriba un nombre y toque el resultado.",
      },
      {
        texto: "Deslice el dedo hacia arriba para ver las publicaciones. Así puede ver las fotos y comentarios.",
        practica: "Deslice el dedo hacia arriba dos veces.",
      },
    ],
    resumen: "Busque el nombre, entre al perfil y deslice para ver las publicaciones.",
    seguridad: "No acepte solicitudes de amistad de personas que no conoce.",
  },
  {
    id: "facebook-reaccionar",
    red: "Facebook",
    Icono: Heart,
    titulo: "Reaccionar a una publicación",
    descripcion: "Demuestre que le gusta lo que comparten sus familiares.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra Facebook y desplácese hacia abajo para ver las publicaciones.",
        practica: "Deslice el dedo hacia arriba dos veces.",
      },
      {
        texto: "Debajo de la publicación verá la palabra Me gusta. Tóquela una vez para dar el me gusta.",
        practica: "Toque Me gusta en una publicación.",
      },
      {
        texto: "Si mantiene presionada esa palabra, verá otras reacciones como el corazón o la carita feliz. Elija la que quiera.",
        practica: "Mantenga presionado Me gusta y elija el corazón.",
      },
    ],
    resumen: "Toque Me gusta, o manténgalo presionado para elegir otra reacción.",
    seguridad: "Antes de dar clic en un enlace de una publicación, pregunte a su familiar si lo compartió.",
  },
  {
    id: "facebook-responder-comentario",
    red: "Facebook",
    Icono: MessageCircle,
    titulo: "Responder un comentario",
    descripcion: "Conteste a sus familiares y amigos debajo de sus fotos.",
    duracion: "3 minutos",
    pasos: [
      {
        texto: "Abra una publicación y toque el botón Comentar, que está debajo de la foto.",
        practica: "Toque Comentar.",
      },
      {
        texto: "Escriba su mensaje en la caja de texto. Puede tocar el micrófono si prefiere hablar.",
        practica: "Escriba una palabra como Hola.",
      },
      {
        texto: "Toque el icono de la flecha azul, a la derecha de la caja de texto, para publicar su comentario.",
        practica: "Toque la flecha azul para enviar.",
      },
    ],
    resumen: "Toque Comentar, escriba o hable, y envíe con la flecha azul.",
    seguridad: "No comparta su dirección ni sus datos bancarios en los comentarios.",
  },

  // ---------- Instagram ----------
  {
    id: "instagram-ver-historias",
    red: "Instagram",
    Icono: Camera,
    titulo: "Ver las historias de su familia",
    descripcion: "Mire los momentos del día que comparten sus nietos.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra Instagram. Arriba verá una fila de círculos con fotos. Son las historias.",
        practica: "Mire la fila de círculos en la parte de arriba.",
      },
      {
        texto: "Toque el círculo de la persona que quiere ver. La historia empezará sola.",
        practica: "Toque un círculo para abrir una historia.",
      },
      {
        texto: "Para pasar a la siguiente historia, toque el lado derecho de la pantalla. Para salir, deslice hacia abajo.",
        practica: "Toque el lado derecho de la pantalla.",
      },
    ],
    resumen: "Toque el círculo, mire la historia y toque a la derecha para seguir.",
    seguridad: "Si no conoce a una persona, no le responda ni le envíe dinero.",
  },
  {
    id: "instagram-me-gusta",
    red: "Instagram",
    Icono: Heart,
    titulo: "Dar me gusta a una foto",
    descripcion: "Muestre su cariño con un toque doble en las fotos.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra Instagram y desplácese por las publicaciones con el dedo, deslizándolo hacia arriba.",
        practica: "Deslice el dedo hacia arriba una vez.",
      },
      {
        texto: "Cuando vea una foto que le guste, toque dos veces seguidas sobre la imagen.",
        practica: "Toque dos veces rápido sobre una foto.",
      },
      {
        texto: "Aparecerá un corazón rojo en el centro. Así sabrá que el me gusta quedó dado.",
        practica: "Verifique que aparezca el corazón rojo.",
      },
    ],
    resumen: "Toque dos veces sobre la foto para dar me gusta.",
    seguridad: "No acepte solicitudes de seguimiento de cuentas que no reconoce.",
  },

  // ---------- TikTok ----------
  {
    id: "tiktok-ver-videos",
    red: "TikTok",
    Icono: Music,
    titulo: "Ver videos cortos",
    descripcion: "Descubra videos divertidos y pase al siguiente con un deslizar.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra TikTok. Aparecerá un video en pantalla completa que se reproduce solo.",
        practica: "Mire el video que aparece en la pantalla.",
      },
      {
        texto: "Para ver el siguiente video, deslice el dedo hacia arriba sobre la pantalla.",
        practica: "Deslice el dedo hacia arriba.",
      },
      {
        texto: "Para regresar al video anterior, deslice el dedo hacia abajo. Toque una vez la pantalla para pausar.",
        practica: "Toque la pantalla para pausar el video.",
      },
    ],
    resumen: "Deslice hacia arriba para el siguiente video y toque la pantalla para pausarlo.",
    seguridad: "No comparta su ubicación ni datos personales en los videos.",
  },
  {
    id: "tiktok-me-gusta",
    red: "TikTok",
    Icono: Heart,
    titulo: "Dar me gusta a un video",
    descripcion: "Muestre que le gustó un video con el corazón.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Mientras mira un video, mire los iconos que están a la derecha de la pantalla.",
        practica: "Localice los iconos de la derecha.",
      },
      {
        texto: "Toque el corazón blanco. Cuando se ponga rojo, el me gusta quedó dado.",
        practica: "Toque el corazón.",
      },
      {
        texto: "Si quiere quitar el me gusta, vuelva a tocar el corazón rojo.",
        practica: "Toque el corazón rojo para quitarlo.",
      },
    ],
    resumen: "Toque el corazón de la derecha para dar me gusta.",
    seguridad: "No toque enlaces que le prometan dinero o premios dentro de los videos.",
  },

  // ---------- YouTube ----------
  {
    id: "youtube-buscar-video",
    red: "YouTube",
    Icono: Search,
    titulo: "Buscar y ver un video",
    descripcion: "Encuentre sus canciones o programas favoritos.",
    duracion: "3 minutos",
    pasos: [
      {
        texto: "Abra la aplicación YouTube. Arriba verá una lupa. Tóquela.",
        practica: "Toque la lupa para abrir el buscador.",
      },
      {
        texto: "Escriba lo que busca, por ejemplo el nombre de una canción. Luego toque la lupa del teclado.",
        practica: "Escriba una palabra y toque la lupa del teclado.",
      },
      {
        texto: "Toque el video que quiere ver. Para pausarlo o seguirlo, toque una vez la pantalla.",
        practica: "Toque la pantalla para pausar el video.",
      },
    ],
    resumen: "Toque la lupa, escriba, busque y toque el video que quiera ver.",
    seguridad: "No toque anuncios que prometan premios o le pidan sus datos personales.",
  },
  {
    id: "youtube-suscribirse",
    red: "YouTube",
    Icono: PlayCircle,
    titulo: "Suscribirse a un canal",
    descripcion: "Reciba avisos cuando un canal favorito publique algo nuevo.",
    duracion: "2 minutos",
    pasos: [
      {
        texto: "Abra un video del canal que le gusta. Debajo del video, al lado del nombre del canal, verá un botón rojo que dice Suscribirse.",
        practica: "Localice el botón rojo Suscribirse.",
      },
      {
        texto: "Toque el botón Suscribirse. Se pondrá gris y dirá Suscrito.",
        practica: "Toque Suscribirse.",
      },
      {
        texto: "Para recibir avisos, toque la campana que aparece al lado. Así YouTube le avisará de los videos nuevos.",
        practica: "Toque la campana.",
      },
    ],
    resumen: "Toque Suscribirse y después la campana para recibir avisos.",
    seguridad: "Si alguien le pide dinero para hacerle una suscripción premium, es una estafa.",
  },
];

const REDES = ["Todas", ...new Set(TUTORIALES.map((t) => t.red))];

// Imagen del tutorial: public/img/tutoriales/<id>.jpg. Si no existe, muestra el icono.
function ImagenTutorial({ id, Icono }) {
  const [fallo, setFallo] = useState(false);
  if (fallo) {
    return (
      <span className="tut-imagen-marco" aria-hidden="true">
        <span className="tut-icono">
          <Icono size={28} />
        </span>
      </span>
    );
  }
  return (
    <img
      className="tut-imagen"
      src={`/img/tutoriales/${id}.jpg`}
      alt=""
      loading="lazy"
      onError={() => setFallo(true)}
    />
  );
}

// Guarda el avance en el servidor. Si no hay conexión, la página sigue funcionando.
function guardarAvance(slug, estado, porcentaje) {
  return apiFetch("/progreso", {
    method: "POST",
    body: JSON.stringify({ tutorial: slug, estado, porcentaje }),
  }).catch(() => {});
}

export default function Tutoriales() {
  const navigate = useNavigate();
  const [activo, setActivo] = useState(null);
  const [filtro, setFiltro] = useState("Todas");
  const [completados, setCompletados] = useState(new Set());

  // Carga qué tutoriales ya terminó la persona
  useEffect(() => {
    apiFetch("/tutoriales")
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => {
        setCompletados(new Set(lista.filter((t) => t.estado === "completado").map((t) => t.slug)));
      })
      .catch(() => {});
  }, []);

  const tutorialActivo = TUTORIALES.find((t) => t.id === activo);

  if (tutorialActivo) {
    return (
      <DetalleTutorial
        key={tutorialActivo.id}
        tutorial={tutorialActivo}
        onVolver={() => setActivo(null)}
        onCompletado={() => setCompletados((prev) => new Set(prev).add(tutorialActivo.id))}
      />
    );
  }

  const visibles = filtro === "Todas" ? TUTORIALES : TUTORIALES.filter((t) => t.red === filtro);

  return (
    <div className="tut-pagina">
      <header className="tut-encabezado">
        <button type="button" className="tut-volver" onClick={() => navigate("/inicio-usuario")}>
          <ArrowLeft size={20} aria-hidden="true" /> Volver al inicio
        </button>
        <h1>Aprenda a usar sus redes</h1>
        <p>Elija un tema y siga los pasos uno a uno, a su ritmo.</p>
      </header>

      <div className="tut-filtros" role="tablist" aria-label="Filtrar por red social">
        {[...REDES, "Quiz"].map((red) => (
          <button
            key={red}
            type="button"
            role="tab"
            aria-selected={filtro === red}
            className={filtro === red ? "tut-filtro activo" : "tut-filtro"}
            onClick={() => setFiltro(red)}
          >
            {red}
          </button>
        ))}
      </div>

      <main className="tut-grid">
        {visibles.map((t) => {
          const hecho = completados.has(t.id);
          return (
            <button key={t.id} type="button" className="tut-tarjeta" onClick={() => setActivo(t.id)}>
              <ImagenTutorial id={t.id} Icono={t.Icono} />
              <span className="tut-red">{t.red}</span>
              <strong className="tut-titulo">{t.titulo}</strong>
              <span className="tut-descripcion">{t.descripcion}</span>
              <span className="tut-duracion">{t.duracion}</span>
              <span className="tut-ver">{hecho ? "✓ Repasar" : "Empezar →"}</span>
              {hecho && <span className="tut-badge">Completado</span>}
            </button>
          );
        })}

        {(filtro === "Todas" || filtro === "Quiz") && (
          <button
            type="button"
            className="tut-tarjeta tut-tarjeta-quiz"
            onClick={() => navigate("/usuario/Quiz")}
          >
            <span className="tut-icono" aria-hidden="true">
              <ClipboardCheck size={28} />
            </span>
            <span className="tut-red">Quiz</span>
            <strong className="tut-titulo">Ponga a prueba lo aprendido</strong>
            <span className="tut-descripcion">20 preguntas sobre redes sociales y seguridad.</span>
            <span className="tut-duracion">5 minutos</span>
            <span className="tut-ver">Empezar quiz →</span>
          </button>
        )}
      </main>

      <footer className="tut-consejo">
        <Smartphone size={22} aria-hidden="true" />
        <p>Puede repetir cualquier tutorial las veces que quiera. No hay prisa.</p>
      </footer>
    </div>
  );
}

function DetalleTutorial({ tutorial, onVolver, onCompletado }) {
  const [paso, setPaso] = useState(0);
  const [practicado, setPracticado] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [sonido, setSonido] = useState(true);

  const total = tutorial.pasos.length;
  const actual = tutorial.pasos[paso];
  const { Icono } = tutorial;

  const textoPaso = `Paso ${paso + 1} de ${total}. ${actual.texto} Para practicar: ${actual.practica}`;

  const { hablar, callar, hablando, soportado: vozSoportada } = useVoz();

  // Lee cada paso al entrar en él, y el resumen al terminar
  useEffect(() => {
    if (!sonido) return;
    hablar(terminado ? `¡Muy bien! ${tutorial.resumen}` : textoPaso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, terminado]);

  // Marca el tutorial como "en progreso" al abrirlo
  useEffect(() => {
    guardarAvance(tutorial.id, "en_progreso", Math.round((1 / total) * 100));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function siguiente() {
    if (paso < total - 1) {
      setPaso(paso + 1);
      setPracticado(false);
      guardarAvance(tutorial.id, "en_progreso", Math.round(((paso + 2) / total) * 100));
    } else {
      setTerminado(true);
      guardarAvance(tutorial.id, "completado", 100);
      onCompletado?.();
    }
  }

  function repetir() {
    setPaso(0);
    setPracticado(false);
    setTerminado(false);
  }

  function marcarListo() {
    setPracticado(true);
    hablar("Muy bien, así se hace.");
  }

  // Órdenes por voz
  const { escuchando, alternar: alternarMicrofono, soportado: micSoportado } = useComandosVoz({
    siguiente: () => {
      if (terminado) return;
      if (!practicado) return hablar("Primero practique el paso.");
      siguiente();
    },
    listo: marcarListo,
    "ya lo hice": marcarListo,
    repetir: () => (terminado ? repetir() : hablar(textoPaso)),
    volver: () => onVolver(),
  });

  if (terminado) {
    return (
      <div className="tut-pagina">
        <section className="tut-final">
          <CheckCircle2 size={72} className="tut-check" aria-hidden="true" />
          <h1>¡Muy bien!</h1>
          <p className="tut-resumen">{tutorial.resumen}</p>
          <div className="tut-acciones">
            <button type="button" className="tut-btn-secundario" onClick={repetir}>
              Repetir tutorial
            </button>
            <button type="button" className="tut-btn-principal" onClick={onVolver}>
              Ver otros tutoriales
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="tut-pagina">
      <header className="tut-encabezado">
        <button type="button" className="tut-volver" onClick={onVolver}>
          <ArrowLeft size={20} aria-hidden="true" /> Volver a tutoriales
        </button>
        <div className="tut-cabecera-tema">
          <span className="tut-icono pequeno" aria-hidden="true">
            <Icono size={26} />
          </span>
          <div>
            <p className="tut-red">{tutorial.red}</p>
            <h1>{tutorial.titulo}</h1>
          </div>
        </div>
      </header>

      <div className="tut-progreso" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={paso + 1}>
        {tutorial.pasos.map((_, i) => (
          <span key={i} className={i <= paso ? "punto activo" : "punto"} />
        ))}
      </div>

      <div className="tut-voz">
        <button
          type="button"
          className="tut-btn-voz"
          disabled={!vozSoportada}
          onClick={() => (hablando ? callar() : hablar(textoPaso))}
        >
          {hablando ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          {hablando ? "Detener" : "Escuchar paso"}
        </button>

        <button
          type="button"
          className={sonido ? "tut-btn-voz" : "tut-btn-voz activo"}
          aria-pressed={!sonido}
          onClick={() => {
            if (sonido) callar();
            setSonido(!sonido);
          }}
        >
          {sonido ? "Lectura automática: sí" : "Lectura automática: no"}
        </button>

        {micSoportado && (
          <button
            type="button"
            className={escuchando ? "tut-btn-voz activo" : "tut-btn-voz"}
            onClick={alternarMicrofono}
          >
            <Mic size={20} aria-hidden="true" />
            {escuchando ? "Escuchando…" : "Dar una orden de voz"}
          </button>
        )}

        {micSoportado && (
          <p className="tut-ayuda-voz">
            Diga: "siguiente", "listo", "repetir" o "volver".
          </p>
        )}
      </div>

      <section className="tut-paso">
        <ImagenTutorial id={tutorial.id} Icono={Icono} />
        <p className="tut-numero">Paso {paso + 1} de {total}</p>
        <p className="tut-texto">{actual.texto}</p>

        <div className="tut-practica">
          <p className="tut-practica-titulo">Practique ahora:</p>
          <p className="tut-practica-texto">{actual.practica}</p>
          {!practicado ? (
            <button type="button" className="tut-btn-secundario" onClick={marcarListo}>
              Ya lo hice
            </button>
          ) : (
            <p className="tut-ok">
              <CheckCircle2 size={20} aria-hidden="true" /> Muy bien, así se hace.
            </p>
          )}
        </div>

        <button
          type="button"
          className="tut-btn-principal tut-btn-grande"
          onClick={siguiente}
          disabled={!practicado}
        >
          {paso < total - 1 ? "Siguiente paso →" : "Terminar"}
        </button>

        {!practicado && <p className="tut-aviso">Primero practique el paso para continuar.</p>}
      </section>

      <aside className="tut-seguridad">
        <ShieldCheck size={26} aria-hidden="true" />
        <p>
          <strong>Cuidado:</strong> {tutorial.seguridad}
        </p>
      </aside>
    </div>
  );
}