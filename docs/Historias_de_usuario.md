# TecnoGuía — Historias de usuario

Proyecto: TecnoGuía (plataforma de alfabetización digital para adultos mayores)
Equipo: Product Owner, Frontend, Backend, Arquitecto y Scrum Master (Jhoan Montealegre)
Versión: 2.1 — noviembre de 2026

Formato: **Como** [rol] **quiero** [acción] **para** [beneficio].
Cada historia incluye criterios de aceptación (CA) verificables y una prioridad MoSCoW.

Roles:
- **Usuario (adulto mayor):** persona que aprende a usar redes sociales y servicios digitales.
- **Administrador:** gestiona usuarios, tutoriales y quizzes.

---

## Épica 1 — Acceso a la plataforma

### HU-01 · Iniciar sesión desde el celular
**Como** usuario **quiero** iniciar sesión desde mi teléfono **para** entrar a TecnoGuía sin necesidad de una computadora.
- CA1: Al abrir la dirección de la plataforma en el celular (misma red WiFi que el servidor), la pantalla de inicio se ve completa y sin desplazamiento lateral.
- CA2: Los campos de correo y contraseña tienen al menos 48 px de alto y no provocan zoom automático en iOS.
- CA3: El botón "Ingresar al Sistema" es visible sin desplazarse en pantallas de 360 px de ancho en modo vertical.
- CA4: Si las credenciales son incorrectas, se muestra el mensaje "Correo o contraseña incorrectos." sin cerrar el formulario.
- CA5: El celular se comunica con el API usando la misma IP del servidor (no con 127.0.0.1).
- **Prioridad:** Must

### HU-02 · Crear una cuenta nueva
**Como** persona nueva **quiero** registrarme con mi nombre, correo y contraseña **para** guardar mi avance.
- CA1: La contraseña debe tener mínimo 6 caracteres; si no, se muestra un mensaje claro antes de enviar.
- CA2: Si el correo ya existe, el sistema responde "Ya existe una cuenta registrada con ese correo." (código 409).
- CA3: Todo registro nuevo tiene rol "usuario"; el rol nunca se recibe desde el formulario.
- CA4: Tras registrarme, puedo iniciar sesión con esas credenciales.
- **Prioridad:** Must

### HU-03 · Recuperar mi contraseña
**Como** usuario que olvidó su contraseña **quiero** recibir un enlace en mi correo **para** crear una nueva.
- CA1: La respuesta de "solicitar enlace" es igual exista o no el correo (no revela cuentas registradas).
- CA2: El enlace vence a los 15 minutos.
- CA3: Un enlace solo sirve una vez; después de cambiar la contraseña, el enlace muestra "ya fue usado".
- CA4: El enlace apunta a la dirección configurada en FRONTEND_URL, que debe ser la IP del servidor si se usa desde el celular.
- **Prioridad:** Must

### HU-04 · Cerrar sesión
**Como** usuario **quiero** cerrar sesión **para** que otra persona no entre a mi cuenta en un celular compartido.
- CA1: Al cerrar sesión se elimina el token local y se regresa a la pantalla de inicio.
- CA2: Si el token vence (8 horas), la siguiente acción redirige al inicio de sesión.
- **Prioridad:** Must

---

## Épica 2 — Aprender con tutoriales

### HU-05 · Elegir un tutorial por red social
**Como** usuario **quiero** filtrar los tutoriales por red social (WhatsApp, Facebook, Instagram, TikTok, YouTube) **para** aprender lo que más necesito.
- CA1: Los filtros se desplazan horizontalmente en celular sin romper el diseño.
- CA2: Cada tarjeta muestra red, título, descripción y duración.
- CA3: La opción "Quiz" muestra únicamente la tarjeta del quiz.
- **Prioridad:** Must

### HU-06 · Seguir un tutorial paso a paso
**Como** usuario **quiero** avanzar paso a paso y practicar cada acción **para** no perderme en la aplicación.
- CA1: No puedo pasar al siguiente paso sin pulsar "Ya lo hice".
- CA2: Un indicador muestra en qué paso voy ("Paso 2 de 3").
- CA3: El botón "Siguiente paso" mide al menos 56 px de alto en celular.
- **Prioridad:** Must

### HU-07 · Escuchar el paso en voz alta
**Como** usuario con baja visión **quiero** que la aplicación lea cada paso **para** seguir el tutorial sin leer la pantalla.
- CA1: Al entrar en un paso se lee automáticamente (si la lectura automática está activa).
- CA2: Puedo detener la lectura con el botón "Detener".
- CA3: Si el navegador no soporta voz, el botón aparece deshabilitado y la página sigue funcionando.
- **Prioridad:** Should

### HU-08 · Controlar el tutorial con la voz
**Como** usuario **quiero** decir "siguiente", "listo", "repetir" o "volver" **para** no tocar la pantalla.
- CA1: El micrófono solo se activa al pulsar "Dar una orden de voz".
- CA2: Si no se reconoce la orden, el sistema no avanza.
- CA3: Decir "siguiente" sin haber practicado responde "Primero practique el paso."
- **Prioridad:** Could

### HU-09 · Guardar mi avance en tutoriales
**Como** usuario **quiero** que la plataforma recuerde qué tutoriales ya terminé **para** retomarlos después.
- CA1: Al abrir un tutorial se registra "en progreso" en el servidor.
- CA2: Al terminar el último paso se registra "completado" y aparece la etiqueta **Completado** en la tarjeta.
- CA3: Si no hay conexión, el tutorial sigue funcionando y el avance no se pierde durante la sesión actual (se reintenta al siguiente paso).
- **Prioridad:** Must

---

## Épica 3 — Quiz de redes sociales

### HU-10 · Responder el quiz
**Como** usuario **quiero** responder preguntas de opción múltiple y ver la explicación **para** entender mis errores.
- CA1: Hay 20 preguntas sobre Instagram, Facebook, TikTok, WhatsApp y YouTube.
- CA2: Al elegir una opción se muestra si es correcta o no, con su explicación. La respuesta no puede cambiarse.
- CA3: El botón "Siguiente" se activa solo después de responder.
- CA4: Se muestra la racha de aciertos seguidos cuando es mayor a 1.
- **Prioridad:** Must

### HU-11 · Preguntas y opciones en orden distinto en cada intento
**Como** usuario que repite el quiz **quiero** que las preguntas y opciones cambien de orden **para** no memorizar la posición de la respuesta.
- CA1: Cada intento presenta las 20 preguntas en un orden aleatorio.
- CA2: Las opciones de cada pregunta también se mezclan.
- CA3: El puntaje se calcula con la respuesta correcta real, sin importar el orden mostrado.
- **Prioridad:** Must

### HU-12 · Pausar el quiz
**Como** usuario **quiero** pausar el quiz **para** atender algo y continuar después.
- CA1: El botón "Pausar" oculta la pregunta y muestra "Quiz en pausa".
- CA2: "Continuar" regresa exactamente a la pregunta donde quedé, con mis respuestas.
- CA3: Mientras está en pausa no se pueden elegir opciones.
- **Prioridad:** Should

### HU-13 · Volver a una pregunta anterior
**Como** usuario **quiero** volver a la pregunta anterior **para** revisar lo que respondí.
- CA1: El botón "← Anterior" está deshabilitado en la primera pregunta.
- CA2: Al volver, veo mi respuesta y la explicación, sin poder cambiarla.
- **Prioridad:** Should

### HU-14 · Ver mi resultado y guardarlo
**Como** usuario **quiero** ver mi puntaje y que quede registrado **para** conocer mi avance.
- CA1: Al finalizar se muestra el puntaje (ej. 14/20) y un mensaje según el porcentaje.
- CA2: Se guarda el mejor puntaje en el dispositivo y el resultado en el servidor (tabla de resultados de quiz).
- CA3: Si el envío al servidor falla, se muestra "No se pudo guardar el resultado en el servidor. Revisa tu conexión."
- CA4: Puedo consultar mis últimos 20 resultados (GET /api/quiz/resultados).
- **Prioridad:** Must

### HU-15 · Volver a intentar el quiz
**Como** usuario **quiero** reintentar el quiz **para** mejorar mi puntaje.
- CA1: "Volver a intentar" reinicia el quiz con un nuevo orden aleatorio.
- CA2: "Repasar tutoriales" me lleva a la pantalla de tutoriales.
- **Prioridad:** Should

---

## Épica 4 — Seguridad y ayuda diaria

### HU-16 · Registrar contactos de emergencia
**Como** usuario **quiero** guardar a mis familiares con su teléfono **para** llamarlos rápido en una urgencia.
- CA1: Nombre y teléfono son obligatorios.
- CA2: Puedo eliminar un contacto; solo veo y elimino mis propios contactos.
- CA3: La pantalla de emergencia tiene un botón grande para llamar al 123.
- **Prioridad:** Must

### HU-17 · Identificar enlaces sospechosos
**Como** usuario **quiero** pegar un enlace y ver si es seguro **para** no caer en fraudes.
- CA1: El resultado usa un semáforo (verde, amarillo, rojo) con una explicación en lenguaje sencillo.
- CA2: La página explica qué hacer antes de abrir el enlace.
- **Prioridad:** Should

### HU-18 · Conocer las estafas más comunes
**Como** usuario **quiero** ver tarjetas con estafas comunes **para** reconocerlas.
- CA1: Incluye premios falsos, suplantación de familiares, mensajes bancarios falsos, clonación de WhatsApp, falsas ofertas de empleo, códigos QR falsos y falso soporte técnico.
- CA2: Cada tarjeta permite aumentar el tamaño de letra, activar alto contraste y leer en voz alta.
- **Prioridad:** Should

### HU-19 · Proteger mi privacidad
**Como** usuario **quiero** aprender a configurar la privacidad **para** controlar quién ve mis fotos y publicaciones.
- CA1: Tarjetas sobre público, solo amigos, solo yo, ubicación en tiempo real, permisos de apps, verificación en dos pasos y revisión periódica.
- **Prioridad:** Should

### HU-20 · Consultar a TecnoIA
**Como** usuario **quiero** hacer preguntas sobre tecnología en lenguaje sencillo **para** resolver dudas sin llamar a alguien.
- CA1: Solo usuarios con sesión iniciada pueden usar el chat.
- CA2: Si el servicio de IA no responde, se muestra un mensaje de error sin cerrar la página.
- **Prioridad:** Could

### HU-21 · Entender palabras de internet
**Como** usuario **quiero** consultar el significado de palabras como "stories" o "hashtag" **para** entender los mensajes que recibo.
- **Prioridad:** Could

### HU-22 · Escuchar radio y jugar para aprender
**Como** usuario **quiero** escuchar episodios de redes sociales y jugar memoria o sopa de letras **para** aprender de forma amena.
- CA1: Los juegos son accesibles por teclado.
- CA2: Al ganar, se lee el resultado en voz alta.
- **Prioridad:** Could

---

## Épica 5 — Administración

### HU-23 · Ver el resumen del sistema
**Como** administrador **quiero** ver cuántos usuarios hay, cuántos están activos y la actividad reciente **para** vigilar el uso de la plataforma.
- CA1: El resumen muestra usuarios, activos, administradores y total de actividades.
- CA2: Un usuario sin rol de administrador recibe 403 al consultar el resumen.
- **Prioridad:** Must

### HU-24 · Administrar usuarios
**Como** administrador **quiero** editar, activar, desactivar o eliminar usuarios **para** mantener la plataforma segura.
- CA1: No puedo desactivar ni eliminar mi propia cuenta de administrador.
- CA2: No puedo usar un correo que ya pertenece a otro usuario (409).
- CA3: Un usuario inactivo no puede iniciar sesión y recibe "Esta cuenta está inactiva. Contacta a un administrador."
- **Prioridad:** Must

### HU-25 · Consultar la actividad de un usuario
**Como** administrador **quiero** ver el historial de acciones de cada usuario **para** dar seguimiento a su avance.
- CA1: Se listan inicio de sesión, cuentas creadas, tutoriales completados, quizzes y cambios de contraseña, con fecha y hora.
- **Prioridad:** Should

### HU-26 · Gestionar tutoriales y quizzes
**Como** administrador **quiero** editar el catálogo de tutoriales y las preguntas del quiz **para** mantener el contenido actualizado.
- CA1: Los cambios de título o descripción se reflejan en la pantalla de tutoriales.
- CA2: Los tutoriales no se pueden eliminar si tienen progreso registrado (se marcan como inactivos).
- **Prioridad:** Could (fase siguiente)

---

## Requisitos no funcionales relacionados

| Código | Requisito | Medida |
|---|---|---|
| RNF-01 | Usabilidad en celular | Pantallas válidas desde 360 px de ancho; botones ≥ 44 px |
| RNF-02 | Accesibilidad | Teclado, etiquetas ARIA, lectura en voz alta, alto contraste |
| RNF-03 | Seguridad | Contraseñas con hash; JWT de 8 horas; roles verificados en el servidor |
| RNF-04 | Disponibilidad en red local | El servidor escucha en 0.0.0.0 y acepta orígenes de la red privada |
| RNF-05 | Idioma | Español de Colombia, lenguaje sencillo, frases cortas |
| RNF-06 | Tiempo de respuesta | Cargar una pantalla en menos de 3 s en red WiFi local |
