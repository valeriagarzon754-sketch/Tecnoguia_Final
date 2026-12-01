ACCESO DESDE EL CELULAR (misma red WiFi)
=========================================
1. En la PC, averigua la IP local:  ipconfig  (busca "Dirección IPv4", ej. 192.168.1.20)
2. Backend (carpeta backend, con el venv activo):
       uvicorn app:app --host 0.0.0.0 --port 8000 --reload
3. Frontend (carpeta frontend):
       npm run dev -- --host
   Vite mostrará una dirección "Network: http://192.168.1.20:5173"
4. En el celular abre esa dirección (http://192.168.1.20:5173).
   La web usa automáticamente la misma IP para el API (puerto 8000).

Notas:
- El Firewall de Windows debe permitir los puertos 5173 y 8000 en redes privadas.
- Si la IP cambia, usa la nueva IP en el celular.
- Para la recuperación de contraseña por correo, define en backend/.env:
      FRONTEND_URL=http://192.168.1.20:5173
- Opcional: en frontend/.env puedes fijar VITE_API_URL=http://192.168.1.20:8000/api
- Reconocimiento de voz y servicios de navegador requieren HTTPS en el celular
  fuera de localhost; para la demostración en red local, usa la función de texto.
