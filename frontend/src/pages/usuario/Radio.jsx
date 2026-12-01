import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/RadioTecnoGuia.css";

const EPISODIOS = [
  {
    id: 1,
    titulo: "Introducción a TecnoGuía",
    tema: "Inicio",
    duracionEstimada: "3 min",
    descripcion: "Conoce nuestra plataforma y aprende cómo utilizarla.",
    src: "/audio/episodio-1.mp3",
    puntosClave: [
      "Puedes agrandar el texto y activar alto contraste cuando lo necesites.",
      "Los botones grandes te ayudan a moverte sin miedo a equivocarte.",
      "Siempre puedes volver al inicio o pedir ayuda a alguien de confianza.",
    ],
    guionVoz:
      "Bienvenido a Radio TecnoGuía. Conoce nuestra plataforma y aprende cómo utilizarla paso a paso. Puedes aumentar el tamaño de letra, escuchar los contenidos y avanzar a tu propio ritmo.",
  },
  {
    id: 2,
    titulo: "Aprende a usar WhatsApp",
    tema: "Mensajería",
    duracionEstimada: "4 min",
    descripcion: "Consejos para enviar mensajes, fotos y realizar videollamadas.",
    src: "/audio/episodio-2.mp3",
    puntosClave: [
      "Usa mensajes de voz si prefieres hablar en vez de escribir.",
      "Verifica el nombre o número antes de compartir datos o fotos privadas.",
      "Activa la verificación en dos pasos para proteger tu cuenta.",
    ],
    guionVoz:
      "En este episodio aprendes a usar WhatsApp. Envía mensajes de voz, comparte fotos con tu familia y haz videollamadas. Recuerda nunca compartir códigos de verificación con desconocidos.",
  },
  {
    id: 3,
    titulo: "Redes sociales",
    tema: "Conexión",
    duracionEstimada: "4 min",
    descripcion: "Aprende a utilizar Facebook, Instagram y otras redes.",
    src: "/audio/episodio-3.mp3",
    puntosClave: [
      "Revisa quién puede ver tus publicaciones y datos personales.",
      "Desconfía de sorteos o enlaces raros que circulan en redes.",
      "Disfruta el contacto con familiares y amistades de forma tranquila.",
    ],
    guionVoz:
      "Hablemos de redes sociales como Facebook e Instagram. Conéctate con tus seres queridos y mantén siempre cuidado con lo que compartes y con los enlaces extraños.",
  },
  {
    id: 4,
    titulo: "Seguridad en Internet",
    tema: "Protección",
    duracionEstimada: "5 min",
    descripcion: "Recomendaciones para navegar de forma segura.",
    src: "/audio/episodio-4.mp3",
    puntosClave: [
      "Ningún banco ni entidad seria te pide claves por mensaje o enlace.",
      "Si algo suena demasiado urgente o promete premios fáciles, detente.",
      "Ante dudas, llama por un canal oficial o consulta con alguien de confianza.",
    ],
    guionVoz:
      "Seguridad en Internet. Si un mensaje te pide dinero con urgencia, claves o premios inesperados, detente y verifica por un canal oficial. Tu seguridad es lo primero.",
  },
];

// Emisoras colombianas con señales de streaming directo y páginas oficiales verificadas
const EMISORAS_COLOMBIA = [
  {
    id: "radio-nacional",
    nombre: "Radio Nacional de Colombia",
    dial: "95.9 FM Bogotá",
    categoria: "Cultura y Música",
    icono: "🎶",
    descripcion: "Música tradicional colombiana, cultura, memoria y regiones.",
    streamUrl: "https://streaming.rtvc.gov.co/RadioNacional/live/chunklist.m3u8",
    streamFallback: "https://shoutcast.rtvc.gov.co:8000/radionacional",
    urlOficial: "https://www.radionacional.co/envivo",
  },
  {
    id: "radionica",
    nombre: "Radiónica Colombia",
    dial: "99.1 FM Bogotá",
    categoria: "Música y Cultura",
    icono: "🎸",
    descripcion: "Emisora pública juvenil y cultural de RTVC Sistema de Medios Públicos.",
    streamUrl: "https://shoutcast.rtvc.gov.co:8000/radionica",
    urlOficial: "https://www.radionica.rocks/envivo",
  },
  {
    id: "olimpica-stereo",
    nombre: "Olímpica Stereo Bogotá",
    dial: "105.9 FM",
    categoria: "Tropical y Popular",
    icono: "💃",
    descripcion: "Vallenato, salsa, merengue y música popular colombiana.",
    streamUrl: "https://26563.live.streamtheworld.com/OLP_BOGOTAAAC.aac",
    urlOficial: "https://www.olimpicastereo.com.co/",
  },
  {
    id: "tropicana",
    nombre: "Tropicana Colombia",
    dial: "102.9 FM Bogotá",
    categoria: "Tropical y Popular",
    icono: "🌴",
    descripcion: "Salsa, música popular, humor y alegría todo el día.",
    streamUrl: "https://26573.live.streamtheworld.com/TROPICANA_BOGOTAAAC.aac",
    urlOficial: "https://www.tropicanafm.com/",
  },
  {
    id: "caracol-radio",
    nombre: "Caracol Radio",
    dial: "100.9 FM / 810 AM",
    categoria: "Noticias y Opinión",
    icono: "📻",
    descripcion: "Actualidad nacional, análisis, entrevistas y programas diarios.",
    streamUrl: "https://26563.live.streamtheworld.com/CARACOL_RADIOAAC.aac",
    urlOficial: "https://caracol.com.co/emisora/bogota/",
  },
  {
    id: "w-radio",
    nombre: "W Radio Colombia",
    dial: "99.9 FM Bogotá",
    categoria: "Noticias y Opinión",
    icono: "🎙️",
    descripcion: "Periodismo en vivo, historias cotidianas y actualidad nacional.",
    streamUrl: "https://26573.live.streamtheworld.com/WRADIOAAC.aac",
    urlOficial: "https://www.wradio.com.co/envivo/",
  },
  {
    id: "blu-radio",
    nombre: "Blu Radio",
    dial: "89.9 FM Bogotá",
    categoria: "Noticias y Opinión",
    icono: "🔵",
    descripcion: "Noticias, bienestar, tecnología cotidiana y conversación en vivo.",
    streamUrl: "https://playerservices.streamtheworld.com/api/livestream-redirect/BLURADIO_ADP.aac",
    urlOficial: "https://www.bluradio.com/en-vivo",
  },
];

const CONSEJOS_RAPIDOS = [
  "Si alguien te llama diciendo que ganó un premio y te pide plata o claves, cuelga y consulta con alguien de confianza.",
  "En WhatsApp puedes tocar el micrófono para enviar notas de voz en vez de escribir textos largos.",
  "Usa los botones de letra grande y alto contraste cada vez que sientas cansancio visual.",
];

function formatearTiempo(segundos) {
  if (!Number.isFinite(segundos) || segundos < 0) return "00:00";
  const mins = Math.floor(segundos / 60);
  const segs = Math.floor(segundos % 60);
  return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

export default function Radio() {
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const streamRef = useRef(null);

  const [pestanaActiva, setPestanaActiva] = useState("emisoras"); // "emisoras" | "capsulas"
  const [emisoraSeleccionada, setEmisoraSeleccionada] = useState(EMISORAS_COLOMBIA[0]);
  const [categoriaEmisora, setCategoriaEmisora] = useState("Todas");
  const [sonandoEmisora, setSonandoEmisora] = useState(false);
  const [cargandoEmisora, setCargandoEmisora] = useState(false);
  const [errorEmisora, setErrorEmisora] = useState("");
  const [indiceConsejo, setIndiceConsejo] = useState(0);

  const [indice, setIndice] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [velocidad, setVelocidad] = useState(1);
  const [escuchados, setEscuchados] = useState([0]);
  const [filtroTema, setFiltroTema] = useState("Todos");
  const [narrandoVoz, setNarrandoVoz] = useState(false);

  const episodio = EPISODIOS[indice];
  const temas = ["Todos", ...new Set(EPISODIOS.map((e) => e.tema))];
  const episodiosFiltrados =
    filtroTema === "Todos"
      ? EPISODIOS.map((ep, idx) => ({ ep, idx }))
      : EPISODIOS.map((ep, idx) => ({ ep, idx })).filter(
          ({ ep }) => ep.tema === filtroTema
        );

  const categoriasEmisoras = [
    "Todas",
    ...new Set(EMISORAS_COLOMBIA.map((em) => em.categoria)),
  ];
  const emisorasFiltradas =
    categoriaEmisora === "Todas"
      ? EMISORAS_COLOMBIA
      : EMISORAS_COLOMBIA.filter((em) => em.categoria === categoriaEmisora);

  function detenerTodoAudio() {
    window.speechSynthesis?.cancel();
    setNarrandoVoz(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setReproduciendo(false);
    if (streamRef.current) {
      streamRef.current.pause();
      streamRef.current.src = "";
    }
    setSonandoEmisora(false);
    setCargandoEmisora(false);
  }

  function hablarTexto(texto) {
    if (!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    if (streamRef.current) {
      streamRef.current.pause();
      setSonandoEmisora(false);
    }
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = "es-CO";
    utterance.rate = Math.min(1.25, Math.max(0.75, velocidad * 0.9));
    utterance.onend = () => {
      setNarrandoVoz(false);
      setReproduciendo(false);
    };
    utterance.onerror = () => {
      setNarrandoVoz(false);
      setReproduciendo(false);
    };
    setNarrandoVoz(true);
    setReproduciendo(true);
    window.speechSynthesis.speak(utterance);
    return true;
  }

  function reproducirNarracionEpisodio(ep = episodio) {
    const ok = hablarTexto(`${ep.titulo}. ${ep.descripcion}. ${ep.guionVoz}`);
    if (!ok) {
      setReproduciendo(false);
      setNarrandoVoz(false);
    }
  }

  function intentarReproducirEpisodio(ep = episodio) {
    const audio = audioRef.current;
    if (!audio) return;

    window.speechSynthesis?.cancel();
    setNarrandoVoz(false);
    if (streamRef.current) {
      streamRef.current.pause();
      setSonandoEmisora(false);
    }

    audio
      .play()
      .then(() => {
        setReproduciendo(true);
      })
      .catch(() => {
        reproducirNarracionEpisodio(ep);
      });
  }

  // Reproductor de emisora en vivo dentro de la página
  function reproducirEmisoraEnVivo(em = emisoraSeleccionada) {
    window.speechSynthesis?.cancel();
    setNarrandoVoz(false);
    if (audioRef.current) {
      audioRef.current.pause();
      setReproduciendo(false);
    }

    if (!streamRef.current) {
      streamRef.current = new Audio();
    }

    const stream = streamRef.current;
    setErrorEmisora("");
    setCargandoEmisora(true);

    stream.pause();
    stream.src = em.streamFallback || em.streamUrl;

    stream
      .play()
      .then(() => {
        setCargandoEmisora(false);
        setSonandoEmisora(true);
      })
      .catch(() => {
        // Si el navegador bloquea el stream directo, intenta URL principal o muestra botón directo
        if (em.streamFallback && stream.src !== em.streamUrl) {
          stream.src = em.streamUrl;
          stream
            .play()
            .then(() => {
              setCargandoEmisora(false);
              setSonandoEmisora(true);
            })
            .catch(() => {
              setCargandoEmisora(false);
              setSonandoEmisora(false);
              setErrorEmisora(
                "Esta emisora requiere abrir su reproductor oficial en una ventana nueva."
              );
            });
        } else {
          setCargandoEmisora(false);
          setSonandoEmisora(false);
          setErrorEmisora(
            "Esta emisora requiere abrir su reproductor oficial en una ventana nueva."
          );
        }
      });
  }

  function toggleEmisoraPlay() {
    if (sonandoEmisora) {
      streamRef.current?.pause();
      setSonandoEmisora(false);
    } else {
      reproducirEmisoraEnVivo(emisoraSeleccionada);
    }
  }

  function seleccionarYSintonizarEmisora(em) {
    setEmisoraSeleccionada(em);
    setErrorEmisora("");
    if (em.id === emisoraSeleccionada.id && sonandoEmisora) {
      streamRef.current?.pause();
      setSonandoEmisora(false);
    } else {
      reproducirEmisoraEnVivo(em);
    }
  }

  useEffect(() => {
    const audio = new Audio();

    audio.onloadedmetadata = () => {
      setDuracion(audio.duration || 0);
    };

    audio.ontimeupdate = () => {
      setTiempoActual(audio.currentTime || 0);
      if (audio.duration) {
        setProgreso((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      setEscuchados((prev) =>
        prev.includes(indice) ? prev : [...prev, indice]
      );
      setIndice((i) => (i + 1) % EPISODIOS.length);
    };

    audio.onerror = () => {};

    audioRef.current = audio;

    return () => {
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.ontimeupdate = null;
      audio.onerror = null;
      detenerTodoAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    window.speechSynthesis?.cancel();
    setNarrandoVoz(false);

    audio.src = episodio.src;
    audio.playbackRate = velocidad;
    setProgreso(0);
    setTiempoActual(0);
    setDuracion(0);

    setEscuchados((prev) => (prev.includes(indice) ? prev : [...prev, indice]));

    if (reproduciendo) {
      audio.play().catch(() => {
        reproducirNarracionEpisodio(episodio);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = velocidad;
    }
  }, [velocidad]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (narrandoVoz) {
      window.speechSynthesis?.cancel();
      setNarrandoVoz(false);
      setReproduciendo(false);
      return;
    }

    if (reproduciendo) {
      audio.pause();
      setReproduciendo(false);
    } else {
      intentarReproducirEpisodio(episodio);
    }
  }

  function reproducirEpisodio(i) {
    if (i === indice) {
      togglePlay();
    } else {
      setIndice(i);
      setReproduciendo(true);
    }
  }

  function anterior() {
    setIndice((i) => (i - 1 + EPISODIOS.length) % EPISODIOS.length);
  }

  function siguiente() {
    setIndice((i) => (i + 1) % EPISODIOS.length);
  }

  function buscarEnBarra(e) {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
    setProgreso(ratio * 100);
    setTiempoActual(audio.currentTime);
  }

  function escucharConsejoRapido() {
    const textoConsejo = CONSEJOS_RAPIDOS[indiceConsejo];
    hablarTexto(`Consejo de TecnoGuía: ${textoConsejo}`);
    setIndiceConsejo((prev) => (prev + 1) % CONSEJOS_RAPIDOS.length);
  }

  function cambiarPestana(nuevaPestana) {
    detenerTodoAudio();
    setPestanaActiva(nuevaPestana);
  }

  const haySonidoActivo = reproduciendo || narrandoVoz;

  return (
    <div className="radio-pagina">
      <header className="radio-encabezado">
        <div className="radio-encabezado-info">
          <div className="radio-logo">🎙️</div>
          <div>
            <h1>TecnoGuía</h1>
            <span>Radio · Inclusión Digital para Adultos Mayores</span>
          </div>
        </div>

        <button
          type="button"
          className="radio-btn-volver"
          onClick={() => navigate("/inicio-usuario")}
        >
          ← Volver al inicio
        </button>
      </header>

      <main className="radio-contenedor">
        <section className="radio-hero">
          <small>RADIO TECNOGUÍA · COLOMBIA</small>
          <h2>Escucha, sintoniza y aprende</h2>
          <p>
            Sintoniza emisoras colombianas en vivo o escucha nuestras cápsulas
            guiadas sobre tecnología, seguridad digital y vida diaria a tu ritmo.
          </p>
        </section>

        {/* CHISPA RÁPIDA: CONSEJO POR VOZ */}
        <section className="radio-chispa-banner">
          <div className="radio-chispa-texto">
            <span className="radio-chispa-etiqueta">✨ DATO RÁPIDO</span>
            <p>{CONSEJOS_RAPIDOS[indiceConsejo]}</p>
          </div>
          <button
            type="button"
            className="radio-btn-consejo"
            onClick={escucharConsejoRapido}
          >
            🔊 Escuchar y cambiar consejo
          </button>
        </section>

        {/* SELECTOR PRINCIPAL: EMISORAS COLOMBIANAS vs CÁPSULAS TECNOGUÍA */}
        <div className="radio-modos-tabs" role="tablist" aria-label="Modos de Radio TecnoGuía">
          <button
            type="button"
            role="tab"
            aria-selected={pestanaActiva === "emisoras"}
            className={`radio-modo-tab ${pestanaActiva === "emisoras" ? "activo" : ""}`}
            onClick={() => cambiarPestana("emisoras")}
          >
            📻 Emisoras Colombianas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pestanaActiva === "capsulas"}
            className={`radio-modo-tab ${pestanaActiva === "capsulas" ? "activo" : ""}`}
            onClick={() => cambiarPestana("capsulas")}
          >
            🎧 Cápsulas TecnoGuía ({EPISODIOS.length})
          </button>
        </div>

        {pestanaActiva === "emisoras" ? (
          <section className="radio-tarjeta">
            <div className={`radio-reproductor ${sonandoEmisora ? "en-vivo" : ""}`}>
              <div className="radio-cabecera-estado">
                <span className="radio-badge-tema">
                  {sonandoEmisora ? "🔴 EN VIVO · " : "📻 DIAL COLOMBIA · "}
                  {emisoraSeleccionada.dial}
                </span>
                <span className="radio-contador-escuchados">
                  {emisoraSeleccionada.categoria}
                </span>
              </div>

              <div className="radio-titulo-episodio">
                {emisoraSeleccionada.icono} {emisoraSeleccionada.nombre}
              </div>
              <div className="radio-categoria-episodio">
                {emisoraSeleccionada.descripcion}
              </div>

              <div
                className={`radio-ecualizador ${sonandoEmisora ? "activo" : ""}`}
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              {errorEmisora && (
                <div className="radio-aviso-respaldo">
                  <span>{errorEmisora}</span>
                </div>
              )}

              <div className="radio-acciones-emisora">
                <button
                  type="button"
                  className="radio-btn-sintonizar"
                  onClick={toggleEmisoraPlay}
                  disabled={cargandoEmisora}
                >
                  {cargandoEmisora
                    ? "⏳ Conectando señal..."
                    : sonandoEmisora
                      ? "⏸ Pausar emisora"
                      : "▶ Escuchar en vivo aquí"}
                </button>

                <button
                  type="button"
                  className="radio-btn-anunciar"
                  onClick={() =>
                    hablarTexto(
                      `Has seleccionado ${emisoraSeleccionada.nombre}, en ${emisoraSeleccionada.dial}. ${emisoraSeleccionada.descripcion}`
                    )
                  }
                >
                  🔊 Anunciar emisora
                </button>

                <a
                  href={emisoraSeleccionada.urlOficial}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="radio-btn-anunciar radio-btn-link"
                >
                  🌐 Web oficial ↗
                </a>
              </div>
            </div>

            <div className="radio-seccion radio-seccion-filtros">
              <div>
                <h3>📡 Sintoniza una emisora colombiana</h3>
                <p>Toca cualquier emisora para escucharla en vivo o abrir su portal oficial.</p>
              </div>

              <div className="radio-filtros" role="group" aria-label="Filtrar emisoras">
                {categoriasEmisoras.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`radio-filtro-btn ${categoriaEmisora === cat ? "activo" : ""}`}
                    onClick={() => setCategoriaEmisora(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="radio-episodios">
              {emisorasFiltradas.map((em) => {
                const seleccionada = em.id === emisoraSeleccionada.id;
                const estaSonandoEsta = seleccionada && sonandoEmisora;

                return (
                  <div
                    key={em.id}
                    className={`radio-episodio ${seleccionada ? "activo" : ""}`}
                  >
                    <div className="radio-episodio-info">
                      <div className="radio-episodio-meta">
                        <span className="radio-chip-pequeno">{em.dial}</span>
                        <span className="radio-duracion-texto">{em.categoria}</span>
                        {estaSonandoEsta && (
                          <span className="radio-visto-texto">🔴 Sonando ahora</span>
                        )}
                      </div>
                      <h4>
                        {em.icono} {em.nombre}
                      </h4>
                      <span>{em.descripcion}</span>
                    </div>

                    <div className="radio-episodio-acciones">
                      <button
                        type="button"
                        className="radio-btn-sintonizar-pequeno"
                        onClick={() => seleccionarYSintonizarEmisora(em)}
                      >
                        {estaSonandoEsta ? "⏸ Pausar" : "▶ Escuchar"}
                      </button>
                      <a
                        href={em.urlOficial}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="radio-btn-episodio radio-link-play"
                        title={`Abrir página oficial de ${em.nombre}`}
                      >
                        ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="radio-tarjeta">
            <div className={`radio-reproductor ${haySonidoActivo ? "en-vivo" : ""}`}>
              <div className="radio-cabecera-estado">
                <span className="radio-badge-tema">
                  {episodio.tema} · ⏱ {episodio.duracionEstimada}
                </span>
                <span className="radio-contador-escuchados">
                  ✅ {escuchados.length} de {EPISODIOS.length} explorados
                </span>
              </div>

              <div className="radio-titulo-episodio">{episodio.titulo}</div>
              <div className="radio-categoria-episodio">
                {narrandoVoz
                  ? "🗣️ Narración guiada en voz alta"
                  : reproduciendo
                    ? "🔊 Reproduciendo audio"
                    : "🎧 Contenido educativo y tecnológico"}
              </div>

              <div
                className={`radio-ecualizador ${haySonidoActivo ? "activo" : ""}`}
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="radio-controles">
                <button
                  type="button"
                  className="radio-control"
                  title="Episodio anterior"
                  onClick={anterior}
                >
                  ⏮
                </button>
                <button
                  type="button"
                  className="radio-control radio-control-play"
                  title={haySonidoActivo ? "Pausar" : "Reproducir"}
                  onClick={togglePlay}
                >
                  {haySonidoActivo ? "⏸" : "▶"}
                </button>
                <button
                  type="button"
                  className="radio-control"
                  title="Siguiente episodio"
                  onClick={siguiente}
                >
                  ⏭
                </button>
              </div>

              <div
                className="radio-barra"
                role="slider"
                aria-label="Progreso del audio"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progreso)}
                tabIndex={0}
                onClick={buscarEnBarra}
              >
                <div
                  className="radio-barra-relleno"
                  style={{ width: `${progreso}%` }}
                />
              </div>

              <div className="radio-tiempos">
                <span>{formatearTiempo(tiempoActual)}</span>
                <span>
                  {duracion > 0 ? formatearTiempo(duracion) : episodio.duracionEstimada}
                </span>
              </div>

              <div className="radio-puntos-clave">
                <strong>📌 Ideas clave de este episodio:</strong>
                <ul>
                  {episodio.puntosClave.map((punto, idx) => (
                    <li key={idx}>{punto}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="radio-seccion radio-seccion-filtros">
              <div>
                <h3>🎧 Cápsulas disponibles</h3>
                <p>Selecciona un episodio para comenzar a escuchar.</p>
              </div>

              <div className="radio-filtros" role="group" aria-label="Filtrar episodios">
                {temas.map((tema) => (
                  <button
                    key={tema}
                    type="button"
                    className={`radio-filtro-btn ${filtroTema === tema ? "activo" : ""}`}
                    onClick={() => setFiltroTema(tema)}
                  >
                    {tema}
                  </button>
                ))}
              </div>
            </div>

            <div className="radio-episodios">
              {episodiosFiltrados.map(({ ep, idx }) => {
                const estaActivo = idx === indice;
                const yaEscuchado = escuchados.includes(idx);

                return (
                  <div
                    key={ep.id}
                    className={`radio-episodio ${estaActivo ? "activo" : ""}`}
                  >
                    <div className="radio-episodio-info">
                      <div className="radio-episodio-meta">
                        <span className="radio-chip-pequeno">{ep.tema}</span>
                        <span className="radio-duracion-texto">⏱ {ep.duracionEstimada}</span>
                        {yaEscuchado && (
                          <span className="radio-visto-texto">✓ Escuchado</span>
                        )}
                      </div>
                      <h4>{ep.titulo}</h4>
                      <span>{ep.descripcion}</span>
                    </div>
                    <button
                      type="button"
                      className="radio-btn-episodio"
                      title={
                        estaActivo && haySonidoActivo
                          ? "Pausar"
                          : "Reproducir episodio"
                      }
                      onClick={() => reproducirEpisodio(idx)}
                    >
                      {estaActivo && haySonidoActivo ? "⏸" : "▶"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="radio-seccion">
              <div>
                <h3>⚙️ Velocidad de reproducción</h3>
                <p>Ajusta la velocidad del audio o la narración según tus necesidades.</p>
              </div>
              <div className="radio-velocidad-grupo">
                <div className="radio-velocidad-presets">
                  {[0.75, 1, 1.25].map((vel) => (
                    <button
                      key={vel}
                      type="button"
                      className={`radio-vel-btn ${velocidad === vel ? "activo" : ""}`}
                      onClick={() => setVelocidad(vel)}
                    >
                      {vel}x
                    </button>
                  ))}
                </div>
                <div className="radio-velocidad">
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.25"
                    value={velocidad}
                    onChange={(e) => setVelocidad(Number(e.target.value))}
                  />
                  <span>{velocidad}x</span>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="radio-footer">
        © 2026 TecnoGuía · Inclusión Digital para Adultos Mayores
      </footer>
    </div>
  );
}