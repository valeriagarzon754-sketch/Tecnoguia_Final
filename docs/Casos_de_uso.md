# TecnoGuía — Casos de uso

Versión: 2.1 — noviembre de 2026
Relacionado con: [Historias de usuario](Historias_de_usuario.md)

## Actores
- **Usuario (adulto mayor):** persona que usa TecnoGuía para aprender.
- **Administrador:** gestiona usuarios y contenido.
- **Servidor API (FastAPI):** valida sesión, roles y guarda datos en MySQL.
- **Servicio de correo (SMTP):** envía enlaces de recuperación.
- **Servicio de IA:** responde en TecnoIA.

## Mapa general

```mermaid
flowchart LR
    U((Usuario)) --- UC1[UC-01 Iniciar sesión]
    U --- UC2[UC-02 Crear cuenta]
    U --- UC3[UC-03 Recuperar contraseña]
    U --- UC4[UC-04 Realizar tutorial]
    U --- UC5[UC-05 Presentar quiz]
    U --- UC6[UC-06 Gestionar contactos de emergencia]
    U --- UC7[UC-07 Consultar TecnoIA]
    A((Administrador)) --- UC8[UC-08 Administrar usuarios]
    A --- UC9[UC-09 Consultar resumen y actividad]
    A --- UC10[UC-10 Gestionar tutoriales y quizzes]
    UC3 -.-> SMTP[(Correo SMTP)]
    UC7 -.-> IA[(Servicio de IA)]
```

---

## UC-01 · Iniciar sesión (desde computadora o celular)
- **Actores:** Usuario o Administrador.
- **Precondiciones:** La cuenta existe y está activa. El celular y la PC están en la misma red WiFi (si se usa celular).
- **Flujo principal:**
  1. El actor abre la dirección de TecnoGuía.
  2. Escribe su correo y contraseña.
  3. Pulsa "Ingresar al Sistema".
  4. El sistema valida las credenciales y crea un token válido 8 horas.
  5. Si el rol es usuario, va a *Inicio de usuario*; si es administrador, va al *Panel*.
- **Flujos alternos:**
  - A1 (credenciales incorrectas): el sistema muestra "Correo o contraseña incorrectos." y no cierra el formulario.
  - A2 (cuenta inactiva): muestra "Esta cuenta está inactiva. Contacta a un administrador."
  - A3 (servidor inaccesible desde el celular): la pantalla muestra "No fue posible iniciar sesión." Revisar la IP, el firewall y que el backend use `--host 0.0.0.0`.
- **Postcondiciones:** Queda registrada la actividad "Inicio de sesión".

## UC-02 · Crear cuenta
- **Actores:** Usuario (nuevo).
- **Precondiciones:** El correo no está registrado.
- **Flujo principal:**
  1. El actor completa nombre, correo y contraseña (mínimo 6 caracteres).
  2. Pulsa "Crear cuenta".
  3. El sistema crea la cuenta con rol usuario y estado activo.
  4. Muestra el mensaje de éxito y permite iniciar sesión.
- **Flujos alternos:**
  - A1 (correo existente): responde 409 "Ya existe una cuenta registrada con ese correo."
  - A2 (campos vacíos o contraseña corta): el formulario no envía y muestra la validación.
- **Postcondiciones:** Queda registrada la actividad "Cuenta creada".

## UC-03 · Recuperar contraseña
- **Actores:** Usuario.
- **Flujo principal:**
  1. En inicio de sesión, pulsa "¿Olvidaste tu contraseña?".
  2. Escribe su correo y envía la solicitud.
  3. El sistema responde con un mensaje genérico (no revela si el correo existe).
  4. Si el correo existe, envía un enlace con token que vence en 15 minutos.
  5. El actor abre el enlace, escribe la nueva contraseña (mínimo 6 caracteres) y confirma.
  6. El sistema actualiza el hash y marca el enlace como usado.
- **Flujos alternos:**
  - A1 (enlace vencido o ya usado): muestra "El enlace de recuperación no es válido o expiró." o "ya fue usado".
  - A2 (falla el envío de correo): se registra el error en el servidor; la respuesta al usuario es la misma.
- **Postcondiciones:** Se registra "Restableció su contraseña".

## UC-04 · Realizar un tutorial
- **Actores:** Usuario.
- **Precondiciones:** Sesión iniciada. El tutorial existe en el catálogo.
- **Flujo principal:**
  1. El actor abre *Tutoriales*, filtra por red social (opcional) y elige un tutorial.
  2. El sistema registra el tutorial como "en progreso" y lee el paso 1 (si la lectura automática está activa).
  3. El actor lee o escucha el paso, practica la acción en su celular y pulsa "Ya lo hice".
  4. Pulsa "Siguiente paso". El sistema actualiza el porcentaje de avance.
  5. Al terminar el último paso, el sistema registra "completado" y muestra el resumen.
- **Flujos alternos:**
  - A1 (no practica): el botón "Siguiente paso" permanece deshabilitado.
  - A2 (orden de voz): el actor pulsa "Dar una orden de voz" y dice "siguiente", "listo", "repetir" o "volver".
  - A3 (sin conexión al guardar): el tutorial continúa; el avance se intenta de nuevo en el siguiente paso.
  - A4 (repetir): "Repetir tutorial" reinicia desde el paso 1.
- **Postcondiciones:** Progreso guardado; la tarjeta muestra la etiqueta "Completado"; se registra la actividad "Completó el tutorial: ...".

## UC-05 · Presentar el quiz de redes sociales
- **Actores:** Usuario.
- **Precondiciones:** Sesión iniciada.
- **Flujo principal:**
  1. El actor abre el quiz desde *Inicio* o desde la tarjeta "Quiz" de *Tutoriales*.
  2. El sistema genera un orden aleatorio de preguntas y de opciones para este intento.
  3. Para cada pregunta, el actor elige una opción. Se muestra si es correcta y la explicación.
  4. Pulsa "Siguiente →". La respuesta no se puede cambiar.
  5. En la última pregunta pulsa "Finalizar".
  6. El sistema calcula el puntaje, guarda el resultado del quiz y marca el quiz como "completado".
  7. Se muestra el puntaje, el mensaje según el porcentaje y el mejor puntaje.
- **Flujos alternos:**
  - A1 (pausa): el actor pulsa "⏸ Pausar". Se oculta la pregunta hasta que pulse "▶ Continuar".
  - A2 (anterior): "← Anterior" muestra la pregunta previa con su respuesta y explicación.
  - A3 (error al guardar): se muestra "No se pudo guardar el resultado en el servidor. Revisa tu conexión." El puntaje sigue visible.
  - A4 (repetir): "Volver a intentar" genera un nuevo orden y reinicia el intento.
- **Postcondiciones:** Resultado en la tabla `resultados_quiz`; actividad "Completó el quiz con X/20"; disponible en `GET /api/quiz/resultados`.

## UC-06 · Gestionar contactos de emergencia
- **Actores:** Usuario.
- **Flujo principal:**
  1. El actor abre *Emergencia* y ve el botón grande de llamada al 123.
  2. Agrega un contacto con nombre, teléfono y parentesco.
  3. El sistema valida que nombre y teléfono no estén vacíos y lo guarda.
  4. El actor puede llamar a un contacto desde la lista.
- **Flujos alternos:**
  - A1 (campos vacíos): "El nombre y el teléfono son obligatorios." (400).
  - A2 (eliminar): el actor elimina un contacto; solo se eliminan los contactos del propio usuario (404 si no le pertenece).
- **Postcondiciones:** Actividad "Agregó un contacto de emergencia: ...".

## UC-07 · Consultar TecnoIA
- **Actores:** Usuario.
- **Flujo principal:**
  1. El actor escribe una pregunta sobre tecnología.
  2. El sistema envía la pregunta al servicio de IA con las instrucciones de TecnoIA.
  3. Muestra la respuesta en lenguaje sencillo.
- **Flujos alternos:**
  - A1 (mensaje vacío): "El mensaje está vacío." (400).
  - A2 (servicio no disponible): "Error al comunicarse con OpenAI." (500). La página sigue disponible.
- **Postcondiciones:** Ninguna obligatoria (historial pendiente de definir).

## UC-08 · Administrar usuarios
- **Actores:** Administrador.
- **Precondiciones:** Sesión con rol administrador.
- **Flujo principal:**
  1. El administrador abre *Usuarios* y busca o filtra la lista.
  2. Abre el detalle de un usuario y pulsa *Editar*.
  3. Cambia nombre, correo o estado (activo / inactivo) y guarda.
  4. El sistema valida datos y guarda el cambio.
- **Flujos alternos:**
  - A1 (desactivarse a sí mismo): "No puedes desactivar tu propia cuenta de administrador." (400).
  - A2 (correo de otro usuario): 409 "Ese correo ya está registrado por otro usuario."
  - A3 (eliminar): el administrador elimina un usuario; no puede eliminar su propia cuenta.
- **Postcondiciones:** Actividad "Editó al usuario ...".

## UC-09 · Consultar resumen y actividad
- **Actores:** Administrador.
- **Flujo principal:**
  1. El administrador abre el *Panel*.
  2. Ve total de usuarios, activos, administradores, actividades y las 10 acciones más recientes.
  3. Puede abrir *Actividades* para ver el registro completo con fecha y hora.
- **Flujos alternos:**
  - A1 (usuario sin permiso): responde 403 "No tienes permiso para esta sección."

## UC-10 · Gestionar tutoriales y quizzes *(fase siguiente)*
- **Actores:** Administrador.
- **Flujo principal:**
  1. El administrador abre *Tutoriales* o *Quizzes* en el panel.
  2. Crea, edita o desactiva un tutorial o una pregunta.
  3. El sistema guarda los cambios y los muestra a los usuarios.
- **Flujos alternos:**
  - A1 (tutorial con progreso): no se elimina; se desactiva para conservar el historial.
- **Nota:** La versión actual del catálogo se carga desde `backend/data/catalogo.json` con `python seed.py`.

---

## Matriz de trazabilidad (casos de uso ↔ historias)

| Caso de uso | Historias relacionadas |
|---|---|
| UC-01 Iniciar sesión | HU-01, HU-04 |
| UC-02 Crear cuenta | HU-02 |
| UC-03 Recuperar contraseña | HU-03 |
| UC-04 Realizar tutorial | HU-05, HU-06, HU-07, HU-08, HU-09 |
| UC-05 Presentar quiz | HU-10, HU-11, HU-12, HU-13, HU-14, HU-15 |
| UC-06 Contactos de emergencia | HU-16 |
| UC-07 TecnoIA | HU-20 |
| UC-08 Administrar usuarios | HU-24, HU-25 |
| UC-09 Resumen y actividad | HU-23 |
| UC-10 Tutoriales y quizzes (admin) | HU-26 |
