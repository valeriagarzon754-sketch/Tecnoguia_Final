import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/cliente.js";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Heart,
  Image as ImageIcon,
  Mic,
  MessageCircle,
  Music,
  Pause,
  Phone,
  Play,
  PlayCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThumbsUp,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useVoz, useComandosVoz } from "../../hooks/voz.js";
import "../../styles/tutoriales.css";

const TUTORIALES = [
  // ---------- WhatsApp ----------
  {
    id: "whatsapp-nota-de-voz",
    red: "WhatsApp",
    emoji: "🎙️",
    emojiRed: "💬",
    Icono: MessageCircle,
    titulo: "Enviar una nota de voz",
    descripcion: "Hable en lugar de escribir y envíe su mensaje.",
    duracion: "2 minutos",
    simTipo: "mantener-microfono",
    pasos: [
      {
        texto: "Abra WhatsApp. Toque el nombre de la persona a quien le quiere escribir.",
        queSignifica: "En WhatsApp, cada fila es una conversación. Al tocar el nombre, se abre la ventana para hablar o escribir.",
        practica: "Toque el chat de 'Mamá / Familia' en el celular de ejemplo.",
        pistaVisual: "Toque el chat verde de Familia",
      },
      {
        texto: "Mire la barra de abajo. Al lado derecho verá un icono de micrófono. Manténgalo presionado con el dedo.",
        queSignifica: "El micrófono graba su voz mientras usted lo sostiene. No lo suelte antes de hablar.",
        practica: "Mantenga presionado el micrófono naranja durante 1.5 segundos.",
        pistaVisual: "Sostenga el micrófono con el dedo",
      },
      {
        texto: "Mientras mantiene el dedo presionado, hable. Cuando termine, suelte el dedo y el mensaje se envía solo.",
        queSignifica: "Al soltar el dedo, WhatsApp envía automáticamente su nota de voz sin tener que tocar otro botón.",
        practica: "Suelte el dedo para enviar su nota de voz.",
        pistaVisual: "Suelte para enviar el audio",
      },
    ],
    retoSeguridad: {
      pregunta:
        "Le llega un mensaje diciendo: 'Hola soy tu hijo, cambié de número y necesito un código de 6 dígitos que te llegó por SMS'. ¿Qué hace?",
      opciones: [
        {
          texto: "Se lo envío rápido para ayudarle.",
          segura: false,
          feedback:
            "Cuidado: nunca comparta códigos de verificación. Con esos códigos pueden robar su cuenta.",
        },
        {
          texto: "Le llamo por su número anterior para confirmar.",
          segura: true,
          feedback: "¡Excelente! Verificar por llamada directa evita estafas de suplantación.",
        },
      ],
    },
    resumen: "Mantenga presionado el micrófono, hable y suelte para enviar.",
    seguridad:
      "No comparta códigos que le lleguen por mensaje, aunque parezcan venir de un familiar.",
  },
  {
    id: "whatsapp-videollamada",
    red: "WhatsApp",
    emoji: "📹",
    emojiRed: "💬",
    Icono: Phone,
    titulo: "Hacer una videollamada",
    descripcion: "Vea y hable con su familia desde el celular.",
    duracion: "2 minutos",
    simTipo: "videollamada",
    pasos: [
      {
        texto: "Abra la conversación con la persona que quiere ver. Arriba, a la derecha, toque el icono de la cámara de video.",
        queSignifica: "La cámara arriba a la derecha inicia una llamada con video para verse cara a cara.",
        practica: "Toque el botón de videocámara en el celular.",
        pistaVisual: "Toque la cámara arriba",
      },
      {
        texto: "Espere a que la otra persona conteste. Si no contesta, puede cancelar tocando el botón rojo.",
        queSignifica: "El botón rojo siempre sirve para colgar o cancelar una llamada en cualquier momento.",
        practica: "Observe la llamada y toque el botón rojo para colgar.",
        pistaVisual: "Toque el botón rojo para colgar",
      },
      {
        texto: "Durante la llamada, hable con normalidad. Para terminar, toque el botón rojo del centro de la pantalla.",
        queSignifica: "Al colgar se corta el video y el sonido y vuelve a su conversación normal.",
        practica: "Confirme que ya sabe cómo colgar la videollamada.",
        pistaVisual: "Videollamada lista",
      },
    ],
    retoSeguridad: {
      pregunta: "Recibe una videollamada de un número desconocido que no tiene guardado. ¿Qué es lo más seguro?",
      opciones: [
        {
          texto: "Rechazar o colgar si no esperaba llamada de alguien nuevo.",
          segura: true,
          feedback: "¡Muy bien! Evitar videollamadas desconocidas protege su privacidad.",
        },
        {
          texto: "Contestar siempre por si es importante.",
          segura: false,
          feedback: "Ojo: en videollamadas desconocidas pueden intentar grabar su imagen o estafarle.",
        },
      ],
    },
    resumen: "Toque la cámara, espere la respuesta y use el botón rojo para colgar.",
    seguridad: "Solo acepte videollamadas de personas que conoce.",
  },
  {
    id: "whatsapp-enviar-foto",
    red: "WhatsApp",
    emoji: "🖼️",
    emojiRed: "💬",
    Icono: ImageIcon,
    titulo: "Enviar una foto",
    descripcion: "Comparta una foto de su día con sus seres queridos.",
    duracion: "2 minutos",
    simTipo: "enviar-foto",
    pasos: [
      {
        texto: "Abra la conversación con la persona a quien le quiere enviar la foto.",
        queSignifica: "Primero elige el chat para que la foto llegue exactamente a esa persona o grupo.",
        practica: "Toque el chat familiar en el celular.",
        pistaVisual: "Abra el chat",
      },
      {
        texto: "En la parte de abajo, al lado de la barra para escribir, toque el icono del clip o del signo más.",
        queSignifica: "Ese botón abre las opciones para adjuntar fotos que ya tiene guardadas en su celular.",
        practica: "Toque 'Abrir Galería' en el celular.",
        pistaVisual: "Toque Galería",
      },
      {
        texto: "Toque Galería, elija la foto que quiere enviar y después toque el botón verde con la flecha.",
        queSignifica: "La flecha verde confirma y envía la foto al chat.",
        practica: "Toque 'Enviar foto' para compartirla.",
        pistaVisual: "Toque enviar foto",
      },
    ],
    retoSeguridad: {
      pregunta: "Antes de enviar una foto tomada en casa, nota que detrás se ve su cédula o una tarjeta. ¿Qué hace?",
      opciones: [
        {
          texto: "La envío igual, nadie se fija.",
          segura: false,
          feedback: "Precaución: documentos o tarjetas visibles en fotos pueden usarse para fraudes.",
        },
        {
          texto: "Cambio la foto o recorto esa parte antes de enviarla.",
          segura: true,
          feedback: "¡Perfecto! Revisar el fondo de sus fotos cuida su información personal.",
        },
      ],
    },
    resumen: "Toque el clip, elija la foto de la galería y envíela con la flecha verde.",
    seguridad: "Antes de enviar una foto, revise que no aparezcan documentos ni tarjetas.",
  },
  {
    id: "whatsapp-silenciar-chat",
    red: "WhatsApp",
    emoji: "🔕",
    emojiRed: "💬",
    Icono: Bell,
    titulo: "Silenciar una conversación",
    descripcion: "Deje de recibir sonidos de un grupo que no le interesa.",
    duracion: "2 minutos",
    simTipo: "silenciar-chat",
    pasos: [
      {
        texto: "En la lista de chats, mantenga presionado el chat que quiere silenciar, sin soltar el dedo.",
        queSignifica: "Dejar el dedo presionado selecciona el chat para mostrar acciones arriba.",
        practica: "Seleccione el chat del grupo en el celular.",
        pistaVisual: "Seleccione el grupo",
      },
      {
        texto: "Arriba verá varios iconos. Toque el que tiene una campana tachada, que dice Silenciar.",
        queSignifica: "La campana tachada apaga los sonidos y alertas molestas de ese chat.",
        practica: "Toque la campana tachada.",
        pistaVisual: "Toque silenciar",
      },
      {
        texto: "Elija cuánto tiempo quiere silenciarlo, por ejemplo 8 horas, y toque Aceptar.",
        queSignifica: "Puede elegir un tiempo temporal y los mensajes siguen llegando sin hacer ruido.",
        practica: "Elija '8 horas' y confirme.",
        pistaVisual: "Confirme 8 horas",
      },
    ],
    retoSeguridad: {
      pregunta: "Silenció un grupo familiar por 8 horas. ¿Significa que se borraron los mensajes que lleguen?",
      opciones: [
        {
          texto: "No, solo se quita el sonido; los mensajes siguen ahí.",
          segura: true,
          feedback: "¡Correcto! Silenciar solo evita interrupciones de sonido.",
        },
        {
          texto: "Sí, se borran automáticamente.",
          segura: false,
          feedback: "No se preocupen: silenciar nunca borra sus mensajes.",
        },
      ],
    },
    resumen: "Mantenga presionado el chat, toque la campana tachada y elija el tiempo.",
    seguridad: "Silenciar no borra los mensajes. Sigue pudiendo leerlos cuando quiera.",
  },

  // ---------- Facebook ----------
  {
    id: "facebook-ver-publicaciones",
    red: "Facebook",
    emoji: "👥",
    emojiRed: "📘",
    Icono: Users,
    titulo: "Ver las publicaciones de su familia",
    descripcion: "Vea lo que comparten sus seres queridos.",
    duracion: "3 minutos",
    simTipo: "facebook-feed",
    pasos: [
      {
        texto: "Abra la aplicación Facebook. Busque la lupa de arriba y tóquela.",
        queSignifica: "La lupa siempre representa 'Buscar' para encontrar personas o páginas.",
        practica: "Toque la lupa en el celular.",
        pistaVisual: "Toque la lupa",
      },
      {
        texto: "Escriba el nombre de su familiar. Cuando aparezca en la lista, tóquelo para entrar a su perfil.",
        queSignifica: "El perfil muestra las fotos y mensajes que esa persona ha compartido.",
        practica: "Toque el perfil de 'María (Hija)'.",
        pistaVisual: "Abra el perfil",
      },
      {
        texto: "Deslice el dedo hacia arriba para ver las publicaciones. Así puede ver las fotos y comentarios.",
        queSignifica: "Subir el dedo (scroll) hace que la pantalla baje para leer más publicaciones.",
        practica: "Pulse 'Bajar publicación' para ver la foto.",
        pistaVisual: "Baje para ver fotos",
      },
    ],
    retoSeguridad: {
      pregunta: "Le llega una solicitud de amistad de alguien que no conoce pero tiene una foto llamativa. ¿Qué conviene hacer?",
      opciones: [
        {
          texto: "No aceptarla si no conozco a la persona en la vida real.",
          segura: true,
          feedback: "¡Muy bien! Mantener su red con personas conocidas es más seguro.",
        },
        {
          texto: "Aceptarla para ver qué publica.",
          segura: false,
          feedback: "Cuidado: cuentas desconocidas pueden enviar enlaces engañosos o pedir datos.",
        },
      ],
    },
    resumen: "Busque el nombre, entre al perfil y deslice para ver las publicaciones.",
    seguridad: "No acepte solicitudes de amistad de personas que no conoce.",
  },
  {
    id: "facebook-reaccionar",
    red: "Facebook",
    emoji: "👍",
    emojiRed: "📘",
    Icono: Heart,
    titulo: "Reaccionar a una publicación",
    descripcion: "Demuestre que le gusta lo que comparten sus familiares.",
    duracion: "2 minutos",
    simTipo: "facebook-reaccion",
    pasos: [
      {
        texto: "Abra Facebook y desplácese hacia abajo para ver las publicaciones.",
        queSignifica: "Cada cuadro en el muro es una publicación con foto o texto.",
        practica: "Ubique la publicación y toque 'Me gusta'.",
        pistaVisual: "Toque Me gusta",
      },
      {
        texto: "Debajo de la publicación verá la palabra Me gusta. Tóquela una vez para dar el me gusta.",
        queSignifica: "Un toque rápido envía un 'Me gusta' para avisar que vio y apreció la foto.",
        practica: "Pulse 'Me gusta 👍' en el celular.",
        pistaVisual: "Dé un Me gusta",
      },
      {
        texto: "Si mantiene presionada esa palabra, verá otras reacciones como el corazón o la carita feliz. Elija la que quiera.",
        queSignifica: "Dejar presionado abre más emociones como ❤️ Corazón.",
        practica: "Elija la reacción de Corazón ❤️.",
        pistaVisual: "Elija Corazón ❤️",
      },
    ],
    retoSeguridad: {
      pregunta: "Ve una publicación que dice '¡Ganaste un mercado gratis, entra aquí y pon tu clave!'. ¿Qué hace?",
      opciones: [
        {
          texto: "No entro ni pongo datos; parece un engaño.",
          segura: true,
          feedback: "¡Excelente! Los premios falsos que piden claves son estafas.",
        },
        {
          texto: "Entro rápido antes de que se acabe.",
          segura: false,
          feedback: "Alerta: nunca ingrese claves ni datos personales en sorteos dudosos.",
        },
      ],
    },
    resumen: "Toque Me gusta, o manténgalo presionado para elegir otra reacción.",
    seguridad: "Antes de dar clic en un enlace de una publicación, pregunte a su familiar si lo compartió.",
  },
  {
    id: "facebook-responder-comentario",
    red: "Facebook",
    emoji: "💬",
    emojiRed: "📘",
    Icono: MessageCircle,
    titulo: "Responder un comentario",
    descripcion: "Conteste a sus familiares y amigos debajo de sus fotos.",
    duracion: "3 minutos",
    simTipo: "facebook-comentario",
    pasos: [
      {
        texto: "Abra una publicación y toque el botón Comentar, que está debajo de la foto.",
        queSignifica: "Comentar abre un espacio para dejar un saludo visible en la publicación.",
        practica: "Toque 'Comentar' en el celular.",
        pistaVisual: "Toque Comentar",
      },
      {
        texto: "Escriba su mensaje en la caja de texto. Puede tocar el micrófono si prefiere hablar.",
        queSignifica: "No tiene que escribir letra por letra si prefiere usar un saludo rápido o dictado.",
        practica: "Use 'Saludo rápido' en el simulador.",
        pistaVisual: "Prepare su saludo",
      },
      {
        texto: "Toque el icono de la flecha azul, a la derecha de la caja de texto, para publicar su comentario.",
        queSignifica: "Enviar publica su mensaje para que la familia lo lea.",
        practica: "Toque 'Publicar comentario'.",
        pistaVisual: "Publique el saludo",
      },
    ],
    retoSeguridad: {
      pregunta: "En un comentario público de Facebook, ¿qué dato NO debe escribir nunca?",
      opciones: [
        {
          texto: "Un saludo como '¡Qué bonita foto, bendiciones!'",
          segura: false,
          feedback: "Un saludo cariñoso está bien, pero lo importante es evitar datos privados.",
        },
        {
          texto: "Su dirección exacta, teléfono privado o datos de tarjeta.",
          segura: true,
          feedback: "¡Muy bien! Los comentarios públicos los pueden leer muchas personas.",
        },
      ],
    },
    resumen: "Toque Comentar, escriba o hable, y envíe con la flecha azul.",
    seguridad: "No comparta su dirección ni sus datos bancarios en los comentarios.",
  },

  // ---------- Instagram ----------
  {
    id: "instagram-ver-historias",
    red: "Instagram",
    emoji: "📸",
    emojiRed: "📷",
    Icono: Camera,
    titulo: "Ver las historias de su familia",
    descripcion: "Mire los momentos del día que comparten sus nietos.",
    duracion: "2 minutos",
    simTipo: "instagram-historias",
    pasos: [
      {
        texto: "Abra Instagram. Arriba verá una fila de círculos con fotos. Son las historias.",
        queSignifica: "Las historias son fotos o videos cortos del día que aparecen en círculos arriba.",
        practica: "Toque el círculo de historia en el celular.",
        pistaVisual: "Toque el círculo",
      },
      {
        texto: "Toque el círculo de la persona que quiere ver. La historia empezará sola.",
        queSignifica: "Se reproduce automáticamente sin tener que darle play.",
        practica: "Observe la historia en pantalla.",
        pistaVisual: "Vea la historia",
      },
      {
        texto: "Para pasar a la siguiente historia, toque el lado derecho de la pantalla. Para salir, deslice hacia abajo.",
        queSignifica: "Tocar a la derecha avanza a la siguiente historia de forma sencilla.",
        practica: "Toque 'Siguiente historia →'.",
        pistaVisual: "Avance a la derecha",
      },
    ],
    retoSeguridad: {
      pregunta: "Alguien que no conoce le escribe por mensaje directo pidiendo dinero urgente. ¿Qué hace?",
      opciones: [
        {
          texto: "No envío dinero y bloqueo o reporto la cuenta.",
          segura: true,
          feedback: "¡Excelente! Desconfiar de pedidos de dinero por redes le protege.",
        },
        {
          texto: "Le transfiero un poquito para salir del apuro.",
          segura: false,
          feedback: "Cuidado: es una estafa muy común en redes sociales.",
        },
      ],
    },
    resumen: "Toque el círculo, mire la historia y toque a la derecha para seguir.",
    seguridad: "Si no conoce a una persona, no le responda ni le envíe dinero.",
  },
  {
    id: "instagram-me-gusta",
    red: "Instagram",
    emoji: "❤️",
    emojiRed: "📷",
    Icono: Heart,
    titulo: "Dar me gusta a una foto",
    descripcion: "Muestre su cariño con un toque doble en las fotos.",
    duracion: "2 minutos",
    simTipo: "instagram-doble-toque",
    pasos: [
      {
        texto: "Abra Instagram y desplácese por las publicaciones con el dedo, deslizándolo hacia arriba.",
        queSignifica: "Al deslizar hacia arriba ve las fotos recientes de su familia.",
        practica: "Prepare la foto en la pantalla del celular.",
        pistaVisual: "Ubique la foto",
      },
      {
        texto: "Cuando vea una foto que le guste, toque dos veces seguidas sobre la imagen.",
        queSignifica: "En Instagram, dos toques rápidos sobre la foto equivalen a dar 'Me gusta'.",
        practica: "Haga doble toque sobre la foto.",
        pistaVisual: "Doble toque en la foto",
      },
      {
        texto: "Aparecerá un corazón rojo en el centro. Así sabrá que el me gusta quedó dado.",
        queSignifica: "El corazón rojo confirma que su cariño quedó registrado.",
        practica: "Confirme el corazón rojo.",
        pistaVisual: "Corazón confirmado",
      },
    ],
    retoSeguridad: {
      pregunta: "Una cuenta desconocida le pide seguirla y luego le envía un enlace raro. ¿Qué hace?",
      opciones: [
        {
          texto: "No abro el enlace y no acepto cuentas extrañas.",
          segura: true,
          feedback: "¡Muy bien! Evitar enlaces de desconocidos previene virus y robos de cuenta.",
        },
        {
          texto: "Abro el enlace para ver de qué trata.",
          segura: false,
          feedback: "Evite abrir enlaces de desconocidos, incluso si parecen inofensivos.",
        },
      ],
    },
    resumen: "Toque dos veces sobre la foto para dar me gusta.",
    seguridad: "No acepte solicitudes de seguimiento de cuentas que no reconoce.",
  },

  // ---------- TikTok ----------
  {
    id: "tiktok-ver-videos",
    red: "TikTok",
    emoji: "🎵",
    emojiRed: "🎬",
    Icono: Music,
    titulo: "Ver videos cortos",
    descripcion: "Descubra videos divertidos y pase al siguiente con un deslizar.",
    duracion: "2 minutos",
    simTipo: "tiktok-feed",
    pasos: [
      {
        texto: "Abra TikTok. Aparecerá un video en pantalla completa que se reproduce solo.",
        queSignifica: "Los videos empiezan solos para que usted solo tenga que mirar o deslizar.",
        practica: "Observe el video en el celular.",
        pistaVisual: "Video reproduciéndose",
      },
      {
        texto: "Para ver el siguiente video, deslice el dedo hacia arriba sobre la pantalla.",
        queSignifica: "Deslizar hacia arriba cambia al próximo video como pasar una hoja.",
        practica: "Pulse 'Siguiente video ↑'.",
        pistaVisual: "Deslice hacia arriba",
      },
      {
        texto: "Para regresar al video anterior, deslice el dedo hacia abajo. Toque una vez la pantalla para pausar.",
        queSignifica: "Un toque detiene el video si quiere mirarlo con calma.",
        practica: "Pruebe pausar o reanudar el video.",
        pistaVisual: "Toque para pausar",
      },
    ],
    retoSeguridad: {
      pregunta: "Un video invita a comentar su barrio, hora en que sale de casa y número de teléfono. ¿Qué es mejor?",
      opciones: [
        {
          texto: "No publicar horarios ni datos personales en comentarios.",
          segura: true,
          feedback: "¡Correcto! Cuidar sus rutinas y datos mantiene su seguridad.",
        },
        {
          texto: "Escribir todo para participar.",
          segura: false,
          feedback: "Nunca comparta su rutina diaria ni datos de contacto en videos públicos.",
        },
      ],
    },
    resumen: "Deslice hacia arriba para el siguiente video y toque la pantalla para pausarlo.",
    seguridad: "No comparta su ubicación ni datos personales en los videos.",
  },
  {
    id: "tiktok-me-gusta",
    red: "TikTok",
    emoji: "💖",
    emojiRed: "🎬",
    Icono: Heart,
    titulo: "Dar me gusta a un video",
    descripcion: "Muestre que le gustó un video con el corazón.",
    duracion: "2 minutos",
    simTipo: "tiktok-like",
    pasos: [
      {
        texto: "Mientras mira un video, mire los iconos que están a la derecha de la pantalla.",
        queSignifica: "A la derecha están las acciones rápidas del video: corazón, comentarios y compartir.",
        practica: "Ubique el corazón a la derecha.",
        pistaVisual: "Mire a la derecha",
      },
      {
        texto: "Toque el corazón blanco. Cuando se ponga rojo, el me gusta quedó dado.",
        queSignifica: "El color rojo indica que el video ya tiene su 'Me gusta'.",
        practica: "Toque el corazón para ponerlo rojo.",
        pistaVisual: "Toque el corazón",
      },
      {
        texto: "Si quiere quitar el me gusta, vuelva a tocar el corazón rojo.",
        queSignifica: "Tocarlo de nuevo es reversible: vuelve a blanco sin problema.",
        practica: "Confirme su 'Me gusta' en el video.",
        pistaVisual: "Listo para continuar",
      },
    ],
    retoSeguridad: {
      pregunta: "En los comentarios de un video ofrecen 'dinero fácil por WhatsApp'. ¿Qué significa?",
      opciones: [
        {
          texto: "Es una señal de posible estafa; mejor ignorar.",
          segura: true,
          feedback: "¡Excelente! Las promesas de dinero fácil suelen ser engaños.",
        },
        {
          texto: "Es una oportunidad segura.",
          segura: false,
          feedback: "Tenga mucho cuidado: las ofertas de dinero fácil suelen buscar estafar.",
        },
      ],
    },
    resumen: "Toque el corazón de la derecha para dar me gusta.",
    seguridad: "No toque enlaces que le prometan dinero o premios dentro de los videos.",
  },

  // ---------- YouTube ----------
  {
    id: "youtube-buscar-video",
    red: "YouTube",
    emoji: "▶️",
    emojiRed: "📺",
    Icono: Search,
    titulo: "Buscar y ver un video",
    descripcion: "Encuentre sus canciones o programas favoritos.",
    duracion: "3 minutos",
    simTipo: "youtube-buscar",
    pasos: [
      {
        texto: "Abra la aplicación YouTube. Arriba verá una lupa. Tóquela.",
        queSignifica: "La lupa abre el buscador para escribir lo que usted quiere ver o escuchar.",
        practica: "Toque la lupa en el celular.",
        pistaVisual: "Toque la lupa",
      },
      {
        texto: "Escriba lo que busca, por ejemplo el nombre de una canción. Luego toque la lupa del teclado.",
        queSignifica: "Al buscar, YouTube muestra una lista de videos relacionados con su tema.",
        practica: "Elija un tema y pulse buscar.",
        pistaVisual: "Elija y busque",
      },
      {
        texto: "Toque el video que quiere ver. Para pausarlo o seguirlo, toque una vez la pantalla.",
        queSignifica: "Tocar el título o miniatura abre y reproduce el video.",
        practica: "Toque el resultado para reproducir.",
        pistaVisual: "Reproduzca el video",
      },
    ],
    retoSeguridad: {
      pregunta: "Antes de un video aparece un anuncio que dice 'Su celular tiene un virus, descargue esta app ya'. ¿Qué es?",
      opciones: [
        {
          texto: "Un anuncio engañoso; no debo descargar nada desde ahí.",
          segura: true,
          feedback: "¡Muy bien! Los anuncios alarmistas buscan que instale apps riesgosas.",
        },
        {
          texto: "Un aviso oficial del fabricante.",
          segura: false,
          feedback: "No confíe en ventanas o anuncios que asustan con virus repentinos.",
        },
      ],
    },
    resumen: "Toque la lupa, escriba, busque y toque el video que quiera ver.",
    seguridad: "No toque anuncios que prometan premios o le pidan sus datos personales.",
  },
  {
    id: "youtube-suscribirse",
    red: "YouTube",
    emoji: "🔔",
    emojiRed: "📺",
    Icono: PlayCircle,
    titulo: "Suscribirse a un canal",
    descripcion: "Reciba avisos cuando un canal favorito publique algo nuevo.",
    duracion: "2 minutos",
    simTipo: "youtube-suscribir",
    pasos: [
      {
        texto: "Abra un video del canal que le gusta. Debajo del video, al lado del nombre del canal, verá un botón que dice Suscribirse.",
        queSignifica: "Suscribirse es como guardar su canal favorito para encontrarlo fácil después.",
        practica: "Ubique el botón Suscribirse debajo del video.",
        pistaVisual: "Ubique Suscribirse",
      },
      {
        texto: "Toque el botón Suscribirse. Quedará marcado como Suscrito.",
        queSignifica: "Es totalmente gratis y le ayuda a seguir a los creadores que le gustan.",
        practica: "Toque 'Suscribirse' en el celular.",
        pistaVisual: "Toque Suscribirse",
      },
      {
        texto: "Para recibir avisos, toque la campana que aparece al lado. Así YouTube le avisará de los videos nuevos.",
        queSignifica: "La campana activa las notificaciones cuando suben un video nuevo.",
        practica: "Toque la campana para activar avisos.",
        pistaVisual: "Active la campana",
      },
    ],
    retoSeguridad: {
      pregunta: "Suscribirse a un canal normal de YouTube tiene algún costo?",
      opciones: [
        {
          texto: "No, suscribirse a un canal es gratuito; si piden dinero es sospechoso.",
          segura: true,
          feedback: "¡Correcto! Suscribirse a canales en YouTube es gratis.",
        },
        {
          texto: "Sí, toca pagar cada vez que se suscribe.",
          segura: false,
          feedback: "No es así: suscribirse a canales es gratis. Desconfíe si alguien cobra por ello.",
        },
      ],
    },
    resumen: "Toque Suscribirse y después la campana para recibir avisos.",
    seguridad: "Si alguien le pide dinero para hacerle una suscripción premium, es una estafa.",
  },
];

const REDES = ["Todas", ...new Set(TUTORIALES.map((t) => t.red))];

const EMOJI_FILTRO = {
  Todas: "✨",
  WhatsApp: "💬",
  Facebook: "📘",
  Instagram: "📷",
  TikTok: "🎵",
  YouTube: "▶️",
  Quiz: "📝",
};

function ImagenTutorial({ id, Icono, emoji }) {
  const [fallo, setFallo] = useState(false);

  if (fallo) {
    return (
      <div className="tut-imagen-marco" aria-hidden="true">
        <span className="tut-emoji-hero">{emoji || "📱"}</span>
        <span className="tut-icono-mini">
          <Icono size={18} />
        </span>
      </div>
    );
  }

  return (
    <div className="tut-imagen-contenedor">
      <img
        className="tut-imagen"
        src={`/img/tutoriales/${id}.jpg`}
        alt=""
        loading="lazy"
        onError={() => setFallo(true)}
      />
      {emoji && (
        <span className="tut-emoji-flotante" aria-hidden="true">
          {emoji}
        </span>
      )}
    </div>
  );
}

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
  const [busqueda, setBusqueda] = useState("");
  const [completados, setCompletados] = useState(new Set());

  useEffect(() => {
    apiFetch("/tutoriales")
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => {
        setCompletados(new Set(lista.filter((t) => t.estado === "completado").map((t) => t.slug)));
      })
      .catch(() => {});
  }, []);

  const tutorialActivo = TUTORIALES.find((t) => t.id === activo);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return TUTORIALES.filter((t) => {
      const pasaRed = filtro === "Todas" || t.red === filtro;
      const pasaTexto =
        !q ||
        t.titulo.toLowerCase().includes(q) ||
        t.descripcion.toLowerCase().includes(q) ||
        t.red.toLowerCase().includes(q);
      return pasaRed && pasaTexto;
    });
  }, [filtro, busqueda]);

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

  const porcentajeGeneral = Math.round((completados.size / TUTORIALES.length) * 100);

  return (
    <div className="tut-pagina">
      <header className="tut-encabezado">
        <div className="tut-barra-superior">
          <button type="button" className="tut-volver" onClick={() => navigate("/inicio-usuario")}>
            <ArrowLeft size={20} aria-hidden="true" /> Volver al inicio
          </button>

          <button
            type="button"
            className="tut-btn-destacado-quiz"
            onClick={() => navigate("/usuario/Quiz")}
          >
            📝 Ir al Quiz (20 preguntas)
          </button>
        </div>

        <div className="tut-hero-badge">
          <Sparkles size={18} aria-hidden="true" />
          <span>🚀 Práctica guiada sin miedo a equivocarse</span>
        </div>
        <h1>📱 Aprenda a usar sus redes</h1>
        <p>Elija un tema y practique en un celular de ejemplo con guía visual paso a paso y voz.</p>

        <div className="tut-barra-avance" aria-label="Progreso general de tutoriales">
          <div className="tut-barra-info">
            <span>
              🏆 Avance: <strong>{completados.size} de {TUTORIALES.length}</strong> tutoriales completados
            </span>
            <strong>{porcentajeGeneral}%</strong>
          </div>
          <div className="tut-barra-track">
            <div className="tut-barra-fill" style={{ width: `${porcentajeGeneral}%` }} />
          </div>
        </div>
      </header>

      <div className="tut-controles">
        <div className="tut-buscador">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar tema (ej. nota de voz, foto, video)..."
            aria-label="Buscar tutorial"
          />
          {busqueda && (
            <button
              type="button"
              className="tut-limpiar-busqueda"
              onClick={() => setBusqueda("")}
              aria-label="Limpiar búsqueda"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="tut-filtros" role="tablist" aria-label="Filtrar por red social">
          {[...REDES, "Quiz"].map((red) => (
            <button
              key={red}
              type="button"
              role="tab"
              aria-selected={filtro === red}
              className={
                red === "Quiz"
                  ? filtro === red
                    ? "tut-filtro filtro-quiz activo"
                    : "tut-filtro filtro-quiz"
                  : filtro === red
                  ? "tut-filtro activo"
                  : "tut-filtro"
              }
              onClick={() => setFiltro(red)}
            >
              <span aria-hidden="true">{EMOJI_FILTRO[red] || "📱"}</span> {red}
            </button>
          ))}
        </div>
      </div>

      <main className="tut-grid">
        {visibles.map((t) => {
          const hecho = completados.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              data-red={t.red}
              className="tut-tarjeta"
              onClick={() => setActivo(t.id)}
            >
              <ImagenTutorial id={t.id} Icono={t.Icono} emoji={t.emoji} />
              <span className="tut-red">
                {t.emojiRed} {t.red}
              </span>
              <strong className="tut-titulo">{t.titulo}</strong>
              <span className="tut-descripcion">{t.descripcion}</span>
              <span className="tut-duracion">⏱️ {t.duracion} · {t.pasos.length} pasos</span>
              <span className="tut-ver">{hecho ? "✅ Repasar" : "⚡ Empezar práctica →"}</span>
              {hecho && <span className="tut-badge">✓ Completado</span>}
            </button>
          );
        })}

        {visibles.length === 0 && filtro !== "Quiz" && (
          <div className="tut-vacio">
            <p>🔎 No encontramos tutoriales con "{busqueda}".</p>
            <button
              type="button"
              className="tut-btn-secundario"
              onClick={() => {
                setBusqueda("");
                setFiltro("Todas");
              }}
            >
              Mostrar todos los tutoriales
            </button>
          </div>
        )}

        {(filtro === "Todas" || filtro === "Quiz") && (
          <button
            type="button"
            data-red="Quiz"
            className="tut-tarjeta tut-tarjeta-quiz"
            onClick={() => navigate("/usuario/Quiz")}
          >
            <span className="tut-badge-destacado">🔥 Evaluación</span>
            <div className="tut-imagen-marco" aria-hidden="true">
              <span className="tut-emoji-hero">📝</span>
              <span className="tut-icono-mini">
                <ClipboardCheck size={18} />
              </span>
            </div>
            <span className="tut-red">🎯 Quiz Interactivo</span>
            <strong className="tut-titulo">Ponga a prueba lo aprendido</strong>
            <span className="tut-descripcion">
              20 preguntas reales sobre redes sociales, privacidad y prevención de estafas.
            </span>
            <span className="tut-duracion">⏱️ 5 minutos · Diagnóstico por red</span>
            <span className="tut-ver">🚀 Empezar quiz →</span>
          </button>
        )}
      </main>

      <footer className="tut-consejo">
        <Smartphone size={22} aria-hidden="true" />
        <p>💡 Puede repetir cualquier tutorial las veces que quiera. No hay prisa.</p>
      </footer>
    </div>
  );
}

// Funcionalidad WOW: Celular espejo interactivo con dedo guía y modo "Ver cómo se hace"
function SimuladorCelularWOW({ tutorial, pasoIndex, actual, onCompletarPaso, practicado, hablar }) {
  const [manteniendo, setManteniendo] = useState(false);
  const [segundosGrabados, setSegundosGrabados] = useState(0);
  const [reaccionElegida, setReaccionElegida] = useState("Me gusta");
  const [videoActivo, setVideoActivo] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [corazonActivo, setCorazonActivo] = useState(false);
  const [textoBuscado, setTextoBuscado] = useState("Música clásica");
  const [suscrito, setSuscrito] = useState(false);
  const [campanaActiva, setCampanaActiva] = useState(false);
  const [historiaIdx, setHistoriaIdx] = useState(1);
  const [demoActiva, setDemoActiva] = useState(false);
  const [avisoSuave, setAvisoSuave] = useState("");

  const timerRef = useRef(null);
  const demoTimeoutRef = useRef(null);

  useEffect(() => {
    setManteniendo(false);
    setSegundosGrabados(0);
    setVideoActivo(false);
    setPausado(false);
    setDemoActiva(false);
    setAvisoSuave("");
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (demoTimeoutRef.current) clearTimeout(demoTimeoutRef.current);
    };
  }, [pasoIndex, tutorial.id]);

  function ejecutarVerComoSeHace() {
    setDemoActiva(true);
    setAvisoSuave("👀 Mire el movimiento en el celular de ejemplo...");
    hablar(`Mire cómo se hace: ${actual.practica}`);
    if (demoTimeoutRef.current) clearTimeout(demoTimeoutRef.current);
    demoTimeoutRef.current = setTimeout(() => {
      setDemoActiva(false);
      setAvisoSuave("✨ ¡Ahora inténtelo usted tocando el botón iluminado!");
    }, 1800);
  }

  function tocarZonaIncorrecta() {
    const msg = `Tranquilo, aquí no se borra nada. Siga la guía: ${actual.practica}`;
    setAvisoSuave(`💡 ${msg}`);
    hablar(msg);
  }

  function iniciarMantenimiento() {
    if (timerRef.current) clearInterval(timerRef.current);
    setManteniendo(true);
    setSegundosGrabados(0.2);
    timerRef.current = setInterval(() => {
      setSegundosGrabados((prev) => {
        const next = Number((prev + 0.2).toFixed(1));
        if (next >= 1.5) {
          onCompletarPaso();
        }
        return next;
      });
    }, 200);
  }

  function soltarMantenimiento() {
    if (timerRef.current) clearInterval(timerRef.current);
    setManteniendo(false);
    if (segundosGrabados >= 1.0) {
      onCompletarPaso();
    }
  }

  return (
    <div className="tut-celular-marco" aria-label="Simulador de pantalla de celular">
      <div className="tut-celular-barra-arriba">
        <span>📶 Claro · 100%</span>
        <span className="tut-celular-app-pill">
          {tutorial.emojiRed} {tutorial.red}
        </span>
        <button
          type="button"
          className={demoActiva ? "tut-btn-demo activo" : "tut-btn-demo"}
          onClick={ejecutarVerComoSeHace}
        >
          <Eye size={15} /> {demoActiva ? "Mostrando..." : "👀 Ver cómo se hace"}
        </button>
      </div>

      <div className="tut-celular-pantalla">
        <div className="tut-guia-dedo-banner">
          <span className={demoActiva ? "tut-dedo-animado" : "tut-dedo-pulso"} aria-hidden="true">
            👆
          </span>
          <span>{actual.pistaVisual}</span>
        </div>

        {tutorial.simTipo === "mantener-microfono" && (
          <div className="tut-sim-cuerpo">
            {pasoIndex === 0 && (
              <button
                type="button"
                className={practicado ? "tut-sim-btn exito foco-objetivo" : "tut-sim-btn foco-objetivo"}
                onClick={onCompletarPaso}
              >
                <MessageCircle size={18} /> 💬 Chat: Familia (Hijos y Nietos)
              </button>
            )}
            {pasoIndex === 1 && (
              <>
                <p className="tut-sim-pista">
                  🎙️ Tiempo presionado: <strong>{Math.min(segundosGrabados, 2).toFixed(1)}s</strong> (meta: 1.5s)
                </p>
                <button
                  type="button"
                  className={
                    manteniendo
                      ? "tut-sim-mic grabando foco-objetivo"
                      : "tut-sim-mic foco-objetivo"
                  }
                  onMouseDown={iniciarMantenimiento}
                  onMouseUp={soltarMantenimiento}
                  onMouseLeave={soltarMantenimiento}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    iniciarMantenimiento();
                  }}
                  onTouchEnd={soltarMantenimiento}
                >
                  <Mic size={22} />
                  {manteniendo ? "🔴 Grabando... siga presionando" : "🎙️ Mantenga presionado aquí"}
                </button>
              </>
            )}
            {pasoIndex === 2 && (
              <button type="button" className="tut-sim-btn exito foco-objetivo" onClick={onCompletarPaso}>
                📤 Soltar y enviar nota de voz (0:03) →
              </button>
            )}
          </div>
        )}

        {tutorial.simTipo === "videollamada" && (
          <div className="tut-sim-cuerpo">
            {!videoActivo ? (
              <button
                type="button"
                className={practicado ? "tut-sim-btn exito foco-objetivo" : "tut-sim-btn foco-objetivo"}
                onClick={() => {
                  setVideoActivo(true);
                  if (pasoIndex === 0) onCompletarPaso();
                }}
              >
                <Video size={18} /> 📹 Cámara: Iniciar videollamada
              </button>
            ) : (
              <div className="tut-sim-llamada">
                <span>📞 Llamando a Familia...</span>
                <button
                  type="button"
                  className="tut-sim-colgar foco-objetivo"
                  onClick={() => {
                    setVideoActivo(false);
                    onCompletarPaso();
                  }}
                >
                  📵 Colgar llamada
                </button>
              </div>
            )}
            {pasoIndex === 2 && !videoActivo && (
              <button type="button" className="tut-sim-btn exito foco-objetivo" onClick={onCompletarPaso}>
                ✅ Listo, ya sé colgar
              </button>
            )}
          </div>
        )}

        {tutorial.simTipo === "facebook-reaccion" && (
          <div className="tut-sim-cuerpo">
            <p className="tut-sim-pista">
              Reacción actual: <strong>{reaccionElegida}</strong>
            </p>
            <div className="tut-sim-fila">
              <button
                type="button"
                className="tut-sim-btn foco-objetivo"
                onClick={() => {
                  setReaccionElegida("Me gusta 👍");
                  onCompletarPaso();
                }}
              >
                <ThumbsUp size={16} /> 👍 Me gusta
              </button>
              <button
                type="button"
                className="tut-sim-btn foco-objetivo"
                onClick={() => {
                  setReaccionElegida("Me encanta ❤️");
                  onCompletarPaso();
                }}
              >
                <Heart size={16} /> ❤️ Corazón
              </button>
            </div>
          </div>
        )}

        {tutorial.simTipo === "instagram-doble-toque" && (
          <div className="tut-sim-cuerpo">
            <button
              type="button"
              className={
                corazonActivo
                  ? "tut-sim-foto-doble marcado foco-objetivo"
                  : "tut-sim-foto-doble foco-objetivo"
              }
              onDoubleClick={() => {
                setCorazonActivo(true);
                onCompletarPaso();
              }}
              onClick={() => {
                setCorazonActivo(true);
                onCompletarPaso();
              }}
            >
              <span className="tut-emoji-sim">{corazonActivo ? "❤️" : "🤍"}</span>
              <span>{corazonActivo ? "¡Me gusta marcado!" : "Doble toque en la foto"}</span>
            </button>
          </div>
        )}

        {tutorial.simTipo === "tiktok-feed" && (
          <div className="tut-sim-cuerpo tut-sim-fila">
            <button
              type="button"
              className="tut-sim-btn foco-objetivo"
              onClick={() => {
                setHistoriaIdx((n) => n + 1);
                onCompletarPaso();
              }}
            >
              ⬆️ Siguiente video (#{historiaIdx})
            </button>
            <button
              type="button"
              className="tut-sim-btn foco-objetivo"
              onClick={() => {
                setPausado((p) => !p);
                onCompletarPaso();
              }}
            >
              {pausado ? "▶️ Reanudar video" : "⏸️ Pausar video"}
            </button>
          </div>
        )}

        {tutorial.simTipo === "youtube-buscar" && (
          <div className="tut-sim-cuerpo tut-sim-fila">
            <select
              className="tut-sim-select"
              value={textoBuscado}
              onChange={(e) => setTextoBuscado(e.target.value)}
              aria-label="Elegir tema para buscar en YouTube"
            >
              <option value="Música clásica">🎼 Música clásica</option>
              <option value="Recetas fáciles">🍲 Recetas fáciles</option>
              <option value="Caminatas saludables">🚶 Caminatas saludables</option>
            </select>
            <button type="button" className="tut-sim-btn foco-objetivo" onClick={onCompletarPaso}>
              <Search size={16} /> 🔍 Buscar "{textoBuscado}"
            </button>
          </div>
        )}

        {tutorial.simTipo === "youtube-suscribir" && (
          <div className="tut-sim-cuerpo tut-sim-fila">
            <button
              type="button"
              className={suscrito ? "tut-sim-btn exito foco-objetivo" : "tut-sim-btn foco-objetivo"}
              onClick={() => {
                setSuscrito(true);
                onCompletarPaso();
              }}
            >
              {suscrito ? "✅ Suscrito" : "▶️ Suscribirse"}
            </button>
            <button
              type="button"
              className={
                campanaActiva ? "tut-sim-btn exito foco-objetivo" : "tut-sim-btn foco-objetivo"
              }
              onClick={() => {
                setCampanaActiva((c) => !c);
                onCompletarPaso();
              }}
            >
              <Bell size={16} /> {campanaActiva ? "🔔 Avisos activos" : "🔕 Activar campana"}
            </button>
          </div>
        )}

        {![
          "mantener-microfono",
          "videollamada",
          "facebook-reaccion",
          "instagram-doble-toque",
          "tiktok-feed",
          "youtube-buscar",
          "youtube-suscribir",
        ].includes(tutorial.simTipo) && (
          <div className="tut-sim-cuerpo">
            <button
              type="button"
              className={practicado ? "tut-sim-btn exito foco-objetivo" : "tut-sim-btn foco-objetivo"}
              onClick={onCompletarPaso}
            >
              {practicado
                ? "✅ Práctica completada en el celular"
                : `${tutorial.emoji || "👉"} Probar: ${actual.practica}`}
            </button>
          </div>
        )}

        <div className="tut-celular-pie-ayuda">
          <button
            type="button"
            className="tut-btn-suave-ayuda"
            onClick={tocarZonaIncorrecta}
          >
            ❓ ¿Qué pasa si toco otro botón?
          </button>
        </div>

        {avisoSuave && <p className="tut-aviso-suave">{avisoSuave}</p>}
      </div>
    </div>
  );
}

function DetalleTutorial({ tutorial, onVolver, onCompletado }) {
  const [paso, setPaso] = useState(0);
  const [practicado, setPracticado] = useState(false);
  const [enRetoSeguridad, setEnRetoSeguridad] = useState(false);
  const [respuestaReto, setRespuestaReto] = useState(null);
  const [pausado, setPausado] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [sonido, setSonido] = useState(true);

  const total = tutorial.pasos.length;
  const actual = tutorial.pasos[paso];
  const { Icono } = tutorial;

  const textoPaso = `Paso ${paso + 1} de ${total}. ${actual.texto} ${actual.queSignifica}`;

  const { hablar, callar, hablando, soportado: vozSoportada } = useVoz();

  useEffect(() => {
    if (!sonido || pausado) return;
    if (terminado) {
      hablar(`¡Muy bien! ${tutorial.resumen}`);
    } else if (enRetoSeguridad) {
      hablar(`Reto de seguridad. ${tutorial.retoSeguridad.pregunta}`);
    } else {
      hablar(textoPaso);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, terminado, enRetoSeguridad, pausado]);

  useEffect(() => {
    guardarAvance(tutorial.id, "en_progreso", Math.round((1 / total) * 100));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function alternarPausa() {
    if (!pausado) {
      callar();
      setPausado(true);
    } else {
      setPausado(false);
    }
  }

  function finalizarTutorial() {
    setPausado(false);
    setTerminado(true);
    guardarAvance(tutorial.id, "completado", 100);
    onCompletado?.();
  }

  function siguiente() {
    if (pausado) return;
    if (paso < total - 1) {
      setPaso(paso + 1);
      setPracticado(false);
      guardarAvance(tutorial.id, "en_progreso", Math.round(((paso + 2) / total) * 100));
    } else if (tutorial.retoSeguridad && !enRetoSeguridad) {
      setEnRetoSeguridad(true);
      setRespuestaReto(null);
      guardarAvance(tutorial.id, "en_progreso", 90);
    } else {
      finalizarTutorial();
    }
  }

  function repetir() {
    setPaso(0);
    setPracticado(false);
    setEnRetoSeguridad(false);
    setRespuestaReto(null);
    setPausado(false);
    setTerminado(false);
  }

  function marcarListo() {
    if (pausado) return;
    setPracticado(true);
    hablar("Muy bien, así se hace.");
  }

  function elegirOpcionReto(opcion) {
    if (pausado) return;
    setRespuestaReto(opcion);
    hablar(opcion.feedback);
  }

  const { escuchando, alternar: alternarMicrofono, soportado: micSoportado } = useComandosVoz({
    pausar: () => {
      if (!terminado && !pausado) alternarPausa();
    },
    continuar: () => {
      if (!terminado && pausado) alternarPausa();
    },
    siguiente: () => {
      if (terminado || pausado) return;
      if (enRetoSeguridad) {
        if (!respuestaReto?.segura) return hablar("Elija primero la opción segura.");
        return finalizarTutorial();
      }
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
          <h1>🏆 ¡Muy bien!</h1>
          <p className="tut-resumen">{tutorial.resumen}</p>
          <div className="tut-acciones">
            <button type="button" className="tut-btn-secundario" onClick={repetir}>
              🔄 Repetir tutorial
            </button>
            <button type="button" className="tut-btn-principal" onClick={onVolver}>
              ✨ Ver otros tutoriales
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="tut-pagina">
      <header className="tut-encabezado">
        <div className="tut-barra-superior">
          <button type="button" className="tut-volver" onClick={onVolver}>
            <ArrowLeft size={20} aria-hidden="true" /> Volver a tutoriales
          </button>

          <button
            type="button"
            className={pausado ? "tut-btn-pausa activo" : "tut-btn-pausa"}
            aria-pressed={pausado}
            onClick={alternarPausa}
          >
            {pausado ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            {pausado ? "▶️ Continuar tutorial" : "⏸️ Pausar"}
          </button>
        </div>

        <div className="tut-cabecera-tema">
          <span className="tut-icono pequeno" aria-hidden="true">
            {tutorial.emoji || <Icono size={24} />}
          </span>
          <div>
            <p className="tut-red">
              {tutorial.emojiRed} {tutorial.red}
            </p>
            <h1>{tutorial.titulo}</h1>
          </div>
        </div>
      </header>

      <div
        className="tut-progreso"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total + (tutorial.retoSeguridad ? 1 : 0)}
        aria-valuenow={enRetoSeguridad ? total + 1 : paso + 1}
      >
        {tutorial.pasos.map((_, i) => (
          <span key={i} className={i <= paso || enRetoSeguridad ? "punto activo" : "punto"} />
        ))}
        {tutorial.retoSeguridad && (
          <span className={enRetoSeguridad ? "punto activo" : "punto"} />
        )}
      </div>

      {!pausado && (
        <div className="tut-voz">
          <button
            type="button"
            className="tut-btn-voz"
            disabled={!vozSoportada}
            onClick={() => (hablando ? callar() : hablar(textoPaso))}
          >
            {hablando ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
            {hablando ? "🔇 Detener" : "🔊 Escuchar explicación"}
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
            {sonido ? "🗣️ Lectura automática: sí" : "🔕 Lectura automática: no"}
          </button>

          {micSoportado && (
            <button
              type="button"
              className={escuchando ? "tut-btn-voz activo" : "tut-btn-voz"}
              onClick={alternarMicrofono}
            >
              <Mic size={20} aria-hidden="true" />
              {escuchando ? "🎙️ Escuchando…" : "🎤 Dar una orden de voz"}
            </button>
          )}

          {micSoportado && (
            <p className="tut-ayuda-voz">
              💬 Diga: "pausar", "continuar", "siguiente", "listo", "repetir" o "volver".
            </p>
          )}
        </div>
      )}

      {pausado ? (
        <section className="tut-paso tut-pausa" aria-live="polite">
          <span className="tut-emoji-pausa" aria-hidden="true">⏸️</span>
          <h2>Tutorial en pausa</h2>
          <p className="tut-texto">
            Su progreso en <strong>{tutorial.titulo}</strong> está guardado (
            {enRetoSeguridad ? "🛡️ Reto de seguridad" : `📍 Paso ${paso + 1} de ${total}`}).
            Tómese el tiempo que necesite y continúe cuando esté listo.
          </p>
          <div className="tut-acciones">
            <button type="button" className="tut-btn-principal tut-btn-grande" onClick={alternarPausa}>
              <Play size={20} aria-hidden="true" /> ▶️ Continuar tutorial
            </button>
            <button type="button" className="tut-btn-secundario" onClick={onVolver}>
              Ver otros tutoriales
            </button>
          </div>
        </section>
      ) : enRetoSeguridad && tutorial.retoSeguridad ? (
        <section className="tut-paso tut-reto-seguridad">
          <p className="tut-numero">🛡️ Reto de seguridad · Antes de terminar</p>
          <h2>¿Qué haría usted en este caso?</h2>
          <p className="tut-texto">{tutorial.retoSeguridad.pregunta}</p>

          <div className="tut-opciones-reto">
            {tutorial.retoSeguridad.opciones.map((op, idx) => (
              <button
                key={idx}
                type="button"
                className="tut-btn-reto"
                onClick={() => elegirOpcionReto(op)}
              >
                {op.texto}
              </button>
            ))}
          </div>

          {respuestaReto && (
            <div className={respuestaReto.segura ? "tut-feedback ok" : "tut-feedback alerta"}>
              {respuestaReto.segura ? (
                <CheckCircle2 size={20} aria-hidden="true" />
              ) : (
                <AlertTriangle size={20} aria-hidden="true" />
              )}
              <p>{respuestaReto.feedback}</p>
            </div>
          )}

          <button
            type="button"
            className="tut-btn-principal tut-btn-grande"
            onClick={finalizarTutorial}
            disabled={!respuestaReto?.segura}
          >
            🏆 Completar tutorial →
          </button>
          {!respuestaReto?.segura && (
            <p className="tut-aviso">Seleccione la opción más segura para completar el tutorial.</p>
          )}
        </section>
      ) : (
        <section className="tut-paso">
          <p className="tut-numero">📍 Paso {paso + 1} de {total}</p>
          <p className="tut-texto">{actual.texto}</p>

          <div className="tut-explicacion-clara">
            <strong>💡 ¿Qué significa este paso?</strong>
            <p>{actual.queSignifica}</p>
          </div>

          <SimuladorCelularWOW
            tutorial={tutorial}
            pasoIndex={paso}
            actual={actual}
            practicado={practicado}
            onCompletarPaso={marcarListo}
            hablar={hablar}
          />

          <div className="tut-practica">
            <p className="tut-practica-titulo">🎯 Practique ahora:</p>
            <p className="tut-practica-texto">{actual.practica}</p>
            {!practicado ? (
              <button type="button" className="tut-btn-secundario" onClick={marcarListo}>
                ✅ Ya lo hice
              </button>
            ) : (
              <p className="tut-ok">
                <CheckCircle2 size={20} aria-hidden="true" /> ¡Muy bien! Así se hace.
              </p>
            )}
          </div>

          <button
            type="button"
            className="tut-btn-principal tut-btn-grande"
            onClick={siguiente}
            disabled={!practicado}
          >
            {paso < total - 1
              ? "Siguiente paso →"
              : tutorial.retoSeguridad
              ? "🛡️ Ir al reto de seguridad →"
              : "🏆 Terminar"}
          </button>

          {!practicado && <p className="tut-aviso">Primero practique el paso para continuar.</p>}
        </section>
      )}

      <aside className="tut-seguridad">
        <ShieldCheck size={26} aria-hidden="true" />
        <p>
          <strong>🛡️ Cuidado:</strong> {tutorial.seguridad}
        </p>
      </aside>
    </div>
  );
}