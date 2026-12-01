import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../../styles/mapa.css";

// Vite no encuentra los iconos por defecto de Leaflet, así que los cargamos desde unpkg
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const CONFIG = {
  centroInicial: [4.711, -74.0721],
  radioBusqueda: 5000,
  nominatim: "https://nominatim.openstreetmap.org/search",
  overpass: "https://overpass-api.de/api/interpreter",
  osrm: "https://router.project-osrm.org/route/v1",
};

const CATEGORIAS = {
  educacion: {
    nombre: "Educación",
    icono: "🎓",
    filtros: ['["amenity"="school"]', '["amenity"="college"]', '["amenity"="university"]', '["amenity"="kindergarten"]'],
  },
  tecnologia: {
    nombre: "Tecnología",
    icono: "💻",
    filtros: ['["shop"="computer"]', '["shop"="electronics"]', '["shop"="mobile_phone"]'],
  },
  restaurante: {
    nombre: "Restaurantes",
    icono: "🍔",
    filtros: ['["amenity"="restaurant"]', '["amenity"="fast_food"]', '["amenity"="cafe"]'],
  },
  hospital: {
    nombre: "Hospitales",
    icono: "🏥",
    filtros: ['["amenity"="hospital"]', '["amenity"="clinic"]'],
  },
  biblioteca: {
    nombre: "Bibliotecas",
    icono: "📚",
    filtros: ['["amenity"="library"]'],
  },
  banco: {
    nombre: "Bancos",
    icono: "🏦",
    filtros: ['["amenity"="bank"]'],
  },
};

const ICONOS_MODO = { driving: "🚗", walking: "🚶", cycling: "🚲" };

/* ---------- Funciones auxiliares (no dependen del componente) ---------- */

function crearQuery(categoria, lat, lon) {
  const consultas = categoria.filtros
    .map((f) => `nwr${f}(around:${CONFIG.radioBusqueda},${lat},${lon});`)
    .join("\n");
  return `[out:json][timeout:25];(${consultas});out center tags;`;
}

function obtenerCoordenadas(lugar) {
  if (lugar.lat != null && lugar.lon != null) {
    return { lat: Number(lugar.lat), lon: Number(lugar.lon) };
  }
  if (lugar.center) {
    return { lat: Number(lugar.center.lat), lon: Number(lugar.center.lon) };
  }
  return null;
}

function obtenerDireccion(tags = {}) {
  if (tags["addr:street"]) {
    return [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
  }
  return tags["addr:full"] || tags["contact:street"] || "";
}

function distanciaMetros(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatearDistancia(metros) {
  if (metros < 1000) return `${Math.round(metros)} m de distancia`;
  return `${(metros / 1000).toFixed(1)} km de distancia`;
}

function eliminarDuplicados(lugares) {
  const vistos = new Set();
  return lugares.filter((lugar) => {
    const c = obtenerCoordenadas(lugar);
    if (!c) return false;
    const clave = `${(lugar.tags?.name || "").toLowerCase()}_${c.lat.toFixed(5)}_${c.lon.toFixed(5)}`;
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

// Crea el contenido del popup con DOM, así el botón puede llamar a React directamente
function crearPopup({ titulo, subtitulo, direccion, alLlegar }) {
  const contenedor = document.createElement("div");
  contenedor.style.minWidth = "220px";

  const h3 = document.createElement("h3");
  h3.textContent = titulo;
  h3.style.marginBottom = "8px";
  contenedor.appendChild(h3);

  if (subtitulo) {
    const p = document.createElement("p");
    p.textContent = subtitulo;
    p.style.cssText = "font-size:13px;color:#666;margin-bottom:10px";
    contenedor.appendChild(p);
  }

  if (direccion) {
    const p = document.createElement("p");
    p.textContent = `📍 ${direccion}`;
    p.style.cssText = "font-size:12px;margin-bottom:10px";
    contenedor.appendChild(p);
  }

  const boton = document.createElement("button");
  boton.className = "popup-btn";
  boton.textContent = "🧭 Cómo llegar";
  boton.onclick = alLlegar;
  contenedor.appendChild(boton);

  return contenedor;
}

/* ---------- Componente ---------- */

export default function Mapa() {
  const navigate = useNavigate();

  const contenedorRef = useRef(null);
  const mapaRef = useRef(null);
  const marcadoresRef = useRef([]); // [{ id, marcador }]
  const marcadorUbicacionRef = useRef(null);
  const marcadorDestinoRef = useRef(null);
  const lineaRef = useRef(null);
  const ubicacionRef = useRef(null);
  const destinoRef = useRef(null);
  const modoRef = useRef("driving");

  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [estado, setEstado] = useState({
    tipo: "",
    texto: "Selecciona una categoría para buscar lugares.",
  });
  const [lugares, setLugares] = useState([]);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [modo, setModo] = useState("driving");
  const [ruta, setRuta] = useState(null);

  // Crea el mapa una sola vez
  useEffect(() => {
    const mapa = L.map(contenedorRef.current).setView(CONFIG.centroInicial, 13);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(mapa);

    mapaRef.current = mapa;

    return () => {
      mapa.remove();
      mapaRef.current = null;
    };
  }, []);

  function mostrarEstado(texto, tipo = "") {
    setEstado({ texto, tipo });
  }

  function limpiarMarcadores() {
    marcadoresRef.current.forEach(({ marcador }) => marcador.remove());
    marcadoresRef.current = [];
  }

  async function buscarCategoria(clave) {
    const categoria = CATEGORIAS[clave];
    const mapa = mapaRef.current;
    setCategoriaActiva(clave);
    mostrarEstado(`Buscando ${categoria.nombre.toLowerCase()} cerca del mapa...`, "loading");
    limpiarMarcadores();
    setLugares([]);

    const { lat, lng: lon } = mapa.getCenter();

    try {
      const res = await fetch(CONFIG.overpass, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(crearQuery(categoria, lat, lon)),
      });
      if (!res.ok) throw new Error("Error HTTP " + res.status);

      const { elements = [] } = await res.json();

      const encontrados = eliminarDuplicados(elements)
        .map((el) => {
          const c = obtenerCoordenadas(el);
          return {
            id: el.id,
            nombre: el.tags?.name || "Lugar sin nombre",
            direccion: obtenerDireccion(el.tags),
            lat: c.lat,
            lon: c.lon,
            distancia: distanciaMetros(lat, lon, c.lat, c.lon),
          };
        })
        .sort((a, b) => a.distancia - b.distancia)
        .slice(0, 60);

      encontrados.forEach((lugar) => {
        const marcador = L.marker([lugar.lat, lugar.lon]).addTo(mapa);
        marcador.bindPopup(
          crearPopup({
            titulo: lugar.nombre,
            subtitulo: `${categoria.icono} ${categoria.nombre}`,
            direccion: lugar.direccion,
            alLlegar: () =>
              seleccionarDestino({ lat: lugar.lat, lon: lugar.lon, nombre: lugar.nombre }),
          })
        );
        marcadoresRef.current.push({ id: lugar.id, marcador });
      });

      setLugares(encontrados);

      if (encontrados.length === 0) {
        mostrarEstado(`No se encontraron ${categoria.nombre.toLowerCase()} en esta zona.`, "error");
        return;
      }

      mostrarEstado(`${encontrados.length} lugares encontrados.`, "success");
      const grupo = L.featureGroup(marcadoresRef.current.map((m) => m.marcador));
      mapa.fitBounds(grupo.getBounds().pad(0.15));
    } catch (error) {
      console.error("Error Overpass:", error);
      mostrarEstado("No se pudieron cargar los lugares. Intenta nuevamente.", "error");
    }
  }

  function enfocarLugar(lugar) {
    mapaRef.current.setView([lugar.lat, lugar.lon], 17, { animate: true });
    const entrada = marcadoresRef.current.find((m) => m.id === lugar.id);
    if (entrada) setTimeout(() => entrada.marcador.openPopup(), 300);
  }

  function obtenerMiUbicacion() {
    if (!navigator.geolocation) {
      mostrarEstado("Tu navegador no permite geolocalización.", "error");
      return;
    }

    mostrarEstado("Obteniendo tu ubicación...", "loading");

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const { latitude: lat, longitude: lon } = posicion.coords;
        const mapa = mapaRef.current;

        ubicacionRef.current = { lat, lon };
        marcadorUbicacionRef.current?.remove();
        marcadorUbicacionRef.current = L.marker([lat, lon])
          .addTo(mapa)
          .bindPopup("📍 Estás aquí")
          .openPopup();

        mapa.setView([lat, lon], 15);
        mostrarEstado("Ubicación encontrada.", "success");
      },
      (error) => {
        console.error(error);
        mostrarEstado("No fue posible obtener tu ubicación. Revisa los permisos del navegador.", "error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function buscarDireccion() {
    const texto = textoBusqueda.trim();
    if (!texto) {
      mostrarEstado("Escribe un lugar o dirección.", "error");
      return;
    }

    mostrarEstado("Buscando ubicación...", "loading");

    try {
      const url = `${CONFIG.nominatim}?format=jsonv2&limit=8&countrycodes=co&q=${encodeURIComponent(texto)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Error en Nominatim");

      const resultados = await res.json();
      if (!resultados.length) {
        mostrarEstado("No encontramos ese lugar.", "error");
        return;
      }

      const r = resultados[0];
      const lat = Number(r.lat);
      const lon = Number(r.lon);
      const mapa = mapaRef.current;

      mapa.setView([lat, lon], 16);
      marcadorDestinoRef.current?.remove();
      marcadorDestinoRef.current = L.marker([lat, lon])
        .addTo(mapa)
        .bindPopup(
          crearPopup({
            titulo: r.display_name,
            alLlegar: () => seleccionarDestino({ lat, lon, nombre: r.display_name }),
          })
        )
        .openPopup();

      mostrarEstado("Ubicación encontrada.", "success");
    } catch (error) {
      console.error(error);
      mostrarEstado("No se pudo realizar la búsqueda.", "error");
    }
  }

  function seleccionarDestino(destino) {
    destinoRef.current = destino;
    setPanelAbierto(true);

    if (ubicacionRef.current) {
      calcularRuta(destino, modoRef.current);
    } else {
      setRuta({ nombre: destino.nombre, estado: "sinUbicacion" });
    }
  }

  async function calcularRuta(destino, perfil) {
    const origen = ubicacionRef.current;
    if (!origen) {
      setRuta({ nombre: destino.nombre, estado: "sinUbicacion" });
      return;
    }

    setRuta({ nombre: destino.nombre, estado: "cargando" });

    try {
      const url =
        `${CONFIG.osrm}/${perfil}/${origen.lon},${origen.lat};${destino.lon},${destino.lat}` +
        `?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Error OSRM");

      const datos = await res.json();
      if (datos.code !== "Ok" || !datos.routes?.length) throw new Error("Sin ruta");

      const ruta = datos.routes[0];
      const mapa = mapaRef.current;

      lineaRef.current?.remove();
      lineaRef.current = L.geoJSON(ruta.geometry, {
        style: { weight: 6, opacity: 0.85, color: "#f97316" },
      }).addTo(mapa);
      mapa.fitBounds(lineaRef.current.getBounds().pad(0.15));

      setRuta({
        nombre: destino.nombre,
        estado: "ok",
        icono: ICONOS_MODO[perfil],
        km: (ruta.distance / 1000).toFixed(1),
        min: Math.round(ruta.duration / 60),
      });
    } catch (error) {
      console.error(error);
      setRuta({ nombre: destino.nombre, estado: "error" });
    }
  }

  function cambiarModo(nuevo) {
    modoRef.current = nuevo;
    setModo(nuevo);
    if (destinoRef.current) calcularRuta(destinoRef.current, nuevo);
  }

  function cerrarRuta() {
    setPanelAbierto(false);
    lineaRef.current?.remove();
    lineaRef.current = null;
  }

  function limpiarTodo() {
    limpiarMarcadores();
    marcadorDestinoRef.current?.remove();
    marcadorDestinoRef.current = null;
    lineaRef.current?.remove();
    lineaRef.current = null;
    setCategoriaActiva(null);
    setLugares([]);
    mostrarEstado("Selecciona una categoría para buscar lugares.");
  }

  function renderRuta() {
    if (!ruta) return "Selecciona un destino.";

    if (ruta.estado === "cargando") return "Calculando ruta...";
    if (ruta.estado === "sinUbicacion")
      return "📍 Pulsa Mi ubicación para calcular la ruta desde donde estás.";
    if (ruta.estado === "error") return "⚠️ No fue posible calcular la ruta. Intenta nuevamente.";

    return (
      <>
        <strong>
          {ruta.icono} {ruta.nombre}
        </strong>
        <hr />
        📏 <strong>{ruta.km} km</strong>
        <br />
        ⏱️ <strong>{ruta.min} min</strong>
        <br />
        <br />
        Ruta calculada desde tu ubicación actual.
      </>
    );
  }

  const categoria = categoriaActiva ? CATEGORIAS[categoriaActiva] : null;

  return (
    <div className="mapa-pagina">
      <aside className="sidebar">
        <div className="logo">
          <h1>🌐 TecnoGuía</h1>
          <p>Mapa de lugares y servicios</p>
        </div>

        <div className="search-box">
          <div className="search-container">
            <input
              type="text"
              placeholder="Buscar una dirección o lugar..."
              autoComplete="off"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && buscarDireccion()}
            />
            <button className="btn-search" title="Buscar" onClick={buscarDireccion}>
              🔎
            </button>
          </div>
        </div>

        <div className="categories">
          <h3>Buscar lugares cercanos</h3>
          <div className="category-grid">
            {Object.entries(CATEGORIAS).map(([clave, cat]) => (
              <button
                key={clave}
                className={`category-btn ${categoriaActiva === clave ? "active" : ""}`}
                onClick={() => buscarCategoria(clave)}
              >
                <span className="category-icon">{cat.icono}</span>
                {cat.nombre}
              </button>
            ))}
          </div>
        </div>

        <div className="controls">
          <button className="control-btn" onClick={obtenerMiUbicacion}>
            📍 Mi ubicación
          </button>
          <button className="control-btn" onClick={limpiarTodo}>
            Limpiar
          </button>
        </div>

        <div className={`status ${estado.tipo}`}>{estado.texto}</div>

        <div className="results">
          {lugares.length === 0 ? (
            <div className="empty">
              <div style={{ fontSize: 35, marginBottom: 10 }}>
                {estado.tipo === "error" ? "⚠️" : "🗺️"}
              </div>
              {estado.tipo === "error" ? estado.texto : "Los lugares encontrados aparecerán aquí."}
            </div>
          ) : (
            <>
              <div className="results-title">
                {categoria.icono} {lugares.length} {categoria.nombre.toLowerCase()} encontrados
              </div>
              {lugares.map((lugar) => (
                <div key={lugar.id} className="place-card" onClick={() => enfocarLugar(lugar)}>
                  <h4>
                    {categoria.icono} {lugar.nombre}
                  </h4>
                  {lugar.direccion && <p>📍 {lugar.direccion}</p>}
                  <span className="place-type">{formatearDistancia(lugar.distancia)}</span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <button className="btn-volver" onClick={() => navigate("/inicio-usuario")}>
            ← Volver al Inicio
          </button>
        </div>
      </aside>

      <div id="map" ref={contenedorRef} />

      <div className={`route-panel ${panelAbierto ? "show" : ""}`}>
        <button className="close-route" onClick={cerrarRuta}>
          ×
        </button>
        <h3>🚗 Cómo llegar</h3>

        <div className="route-buttons">
          {Object.entries(ICONOS_MODO).map(([clave, icono]) => (
            <button
              key={clave}
              className={`route-btn ${modo === clave ? "active" : ""}`}
              onClick={() => cambiarModo(clave)}
            >
              {icono}
            </button>
          ))}
        </div>

        <div className="route-info">{renderRuta()}</div>
      </div>
    </div>
  );
}