// Dirección del API. Funciona en la PC y desde el celular en la misma red WiFi:
// usa el mismo host por donde se abrió la web (ej. 192.168.1.20) y el puerto 8000.
// Si necesitas otra URL, define VITE_API_URL en frontend/.env
const puerto = import.meta.env.VITE_API_PORT || "8000";

export const API_URL =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:${puerto}/api`;
