# Cambios v2.1 — TecnoGuía

## 1. Acceso desde el celular
- `src/api/config.js`: el API ya no está fijo en 127.0.0.1. Usa la misma IP por la que se abrió la web (puerto 8000). Se puede forzar con `VITE_API_URL`.
- `vite.config.js`: `host: true`, para abrir la web desde la red local.
- `backend/app.py`: CORS acepta localhost y redes privadas (192.168.x.x, 10.x.x.x, 172.16–31.x.x). `FRONTEND_ORIGIN` admite varios orígenes separados por coma.
- `backend/README_RED.txt`: pasos para conectar el celular.
- `src/styles/responsive.css`: diseño adaptable para login, inicio, tutoriales y quiz.

## 2. Tutoriales
- Guardan progreso en el servidor (`en_progreso` al abrir, `completado` al terminar).
- La tarjeta muestra "Completado" y el botón "Repasar".
- Nueva tarjeta de quiz dentro de la pantalla de tutoriales y filtro "Quiz".

## 3. Quiz (20 preguntas)
- Orden aleatorio de preguntas y opciones en cada intento.
- Botones "Pausar" / "Continuar" y "← Anterior".
- Envío de resultados: `POST /api/quiz` y `POST /api/progreso`.
- Nuevo endpoint `GET /api/quiz/resultados`.

## 4. Base de datos y dependencias
- `seed.py` reescrito: ya no falla y carga los 13 tutoriales + el quiz desde `backend/data/catalogo.json`. Crea un administrador si se definen `ADMIN_CORREO` y `ADMIN_CONTRASENA`.
- `requirements.txt`: se agregaron `openai`, `PyJWT` y `Werkzeug`, que usa el código pero no estaban listados.

## Pendientes
- Conectar a la base de datos real en producción y probar el envío de correos.
- Conectar Detector de enlaces, Mapa, Estafas, Privacidad, Radio y Traductor a backend (hoy son contenido local).
- Publicar en internet con HTTPS (necesario para voz y PWA en el celular fuera de la red local).
