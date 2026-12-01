import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/DetectorEnlaces.css";

// Marcas conocidas que suelen ser imitadas en enlaces falsos.
const MARCAS_CONOCIDAS = [
  "google", "facebook", "whatsapp", "instagram", "outlook", "hotmail", "gmail", "yahoo",
  "paypal", "netflix", "amazon", "microsoft", "mercadolibre", "linkedin", "tiktok", "rappi",
  "bancolombia", "davivienda", "bbva", "nequi", "daviplata",
  "claro", "movistar", "tigo", "bancodebogota", "dian",
];

// Acortadores: ocultan a dónde va realmente el enlace.
const ACORTADORES = [
  "bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rebrand.ly", "is.gd",
  "shorturl.at", "rb.gy", "goo.gl", "ow.ly",
];

// Terminaciones usadas con frecuencia en páginas fraudulentas.
const TERMINACIONES_SOSPECHOSAS = [
  ".xyz", ".top", ".click", ".work", ".support", ".gq", ".tk", ".cf", ".ml", ".ga",
  ".buzz", ".country", ".fit", ".loan", ".men",
];

const TLDS_VALIDAS = [
  "com", "net", "org", "edu", "gov", "mil", "int", "info", "biz", "co", "io", "me", "tv", "app", "dev", "ai", "ly", "gd", "gy",
  "us", "uk", "ca", "mx", "ar", "cl", "pe", "br", "es", "de", "fr", "it", "nl", "se", "no", "pl", "jp", "cn", "in", "au", "nz",
  "ru", "kr", "tw", "hk", "sg", "id", "ph", "vn", "tr", "za", "ie", "pt", "dk", "fi", "be", "ch", "at", "gr", "cz", "hu", "ro",
  "com.co", "net.co", "org.co", "edu.co", "gov.co", "gob.co",
  "com.mx", "com.ar", "com.br", "co.uk", "org.uk", "gob.mx",
];

// Dominios oficiales de cada marca.
const DOMINIOS_OFICIALES = {
  google: ["google.com"],
  facebook: ["facebook.com"],
  whatsapp: ["whatsapp.com"],
  instagram: ["instagram.com"],
  outlook: ["outlook.com", "live.com"],
  hotmail: ["hotmail.com", "live.com"],
  gmail: ["gmail.com"],
  yahoo: ["yahoo.com"],
  paypal: ["paypal.com"],
  netflix: ["netflix.com"],
  amazon: ["amazon.com"],
  microsoft: ["microsoft.com"],
  mercadolibre: ["mercadolibre.com.co", "mercadolibre.com"],
  linkedin: ["linkedin.com"],
  tiktok: ["tiktok.com"],
  rappi: ["rappi.com"],
  bancolombia: ["bancolombia.com", "bancolombia.com.co"],
  davivienda: ["davivienda.com", "davivienda.com.co"],
  bbva: ["bbva.com", "bbva.com.co"],
  nequi: ["nequi.com.co"],
  daviplata: ["daviplata.com"],
  claro: ["claro.com.co"],
  movistar: ["movistar.co"],
  tigo: ["tigo.com.co"],
  bancodebogota: ["bancodebogota.com"],
  dian: ["dian.gov.co"],
};

// Palabras que las páginas falsas usan para pedir datos o generar urgencia.
const PALABRAS_ALERTA = [
  "login", "verify", "verificar", "secure", "account", "cuenta", "update", "actualizar",
  "confirm", "confirmar", "password", "clave", "factura", "paquete",
  "suspendida", "bloqueada", "urgente",
];

// Palabras que suelen aparecer en la ruta o en los parámetros de enlaces engañosos.
// Se revisan aunque el dominio sea oficial.
const PALABRAS_RUTA_SOSPECHOSA = [
  "trampa", "gratis", "gratuito", "regalo", "premio", "ganador", "ganaste", "sorteo",
  "descarga", "download", "free", "bonus", "bono", "oferta", "reembolso", "recuperar",
  "crack", "hack", "hackear", "apk", "promo", "regalar",
];

// Parámetros que suelen usarse para reenviar a otra página.
const PARAMETROS_REDIRECCION = ["url", "redirect", "redirect_url", "next", "continue", "goto", "return", "dest", "destination"];

// Palabras muy graves dentro del nombre del dominio.
const PALABRAS_GRAVES_EN_DOMINIO = [
  "estafa", "fraude", "phishing", "hackeo", "hackeado", "malware", "virus",
  "gratisdinero", "dinerofacil", "ganaste", "reclamapremio",
];

// Sustituciones típicas (ej: "g00gle", "paypa1").
const SUSTITUCIONES = { 0: "o", 1: "l", 3: "e", 4: "a", 5: "s", 7: "t", $: "s" };

function normalizarParaComparar(texto) {
  let resultado = "";
  for (const caracter of texto) {
    resultado += SUSTITUCIONES[caracter] || caracter;
  }
  return resultado;
}

// Distancia de edición entre dos textos
function distancia(a, b) {
  const costos = [];
  for (let i = 0; i <= a.length; i++) {
    let ultimo = i;
    for (let j = 0; j <= b.length; j++) {
      if (i === 0) {
        costos[j] = j;
      } else if (j > 0) {
        let nuevo = costos[j - 1];
        if (a.charAt(i - 1) !== b.charAt(j - 1)) {
          nuevo = Math.min(Math.min(nuevo, ultimo), costos[j]) + 1;
        }
        costos[j - 1] = ultimo;
        ultimo = nuevo;
      }
    }
    if (i > 0) costos[b.length] = ultimo;
  }
  return costos[b.length];
}

// Analiza el enlace y devuelve el semáforo, el título y las explicaciones
function analizarEnlace(entrada) {
  entrada = entrada.trim();

  if (entrada === "") {
    return { tipo: null, titulo: "Escribe un enlace para analizarlo.", lineas: [] };
  }

  const minuscula = entrada.toLowerCase();
  if (minuscula.startsWith("javascript:") || minuscula.startsWith("data:") || minuscula.startsWith("vbscript:")) {
    return {
      tipo: "rojo",
      titulo: "Inseguro",
      lineas: [
        "🔴 Este texto no es una página web, es un código que se ejecuta directamente. Nunca lo pegues en el navegador ni lo compartas.",
      ],
    };
  }

  let puntos = 0;
  const razones = [];

  const traeProtocolo = /^https?:\/\//i.test(entrada);
  const urlParaAnalizar = traeProtocolo ? entrada : "https://" + entrada;

  let urlObj = null;
  try {
    urlObj = new URL(urlParaAnalizar);
  } catch {
    urlObj = null;
  }

  if (!urlObj || !urlObj.hostname) {
    return {
      tipo: "amarillo",
      titulo: "Sospechoso",
      lineas: [
        "⚠ El texto ingresado no parece una dirección web válida. Verifícalo con cuidado antes de hacer clic.",
      ],
    };
  }

  const host = urlObj.hostname.toLowerCase();
  const hostSinWww = host.replace(/^www\./, "");
  const esAcortador = ACORTADORES.some((a) => hostSinWww === a || hostSinWww.endsWith("." + a));

  // Tokens de todo el enlace (dominio, ruta y parámetros), en palabras separadas
  const tokens = urlParaAnalizar
    .toLowerCase()
    .split(/[^a-z0-9áéíóúñ]+/)
    .filter(Boolean);

  // 1. Conexión insegura
  if (minuscula.startsWith("http://")) {
    puntos += 1;
    razones.push("❌ Usa una conexión sin cifrar (http://) en vez de https://.");
  }

  // 2. Dirección IP
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    puntos += 3;
    razones.push("🔴 Usa una dirección numérica en vez de un nombre reconocible, algo típico de fraudes.");
  }

  // 3. Símbolo @
  if (entrada.includes("@")) {
    puntos += 3;
    razones.push("🔴 Contiene el símbolo @, usado para esconder la verdadera página de destino.");
  }

  // 4. Caracteres disfrazados
  if (host.includes("xn--")) {
    puntos += 3;
    razones.push("🔴 Usa caracteres especiales disfrazados como letras normales (posible engaño visual).");
  }

  // 5. Enlace acortado
  if (esAcortador) {
    puntos += 1;
    razones.push("⚠ Es un enlace acortado; no se puede saber a dónde lleva realmente hasta hacer clic.");
  }

  // 6. Terminación sospechosa
  if (TERMINACIONES_SOSPECHOSAS.some((t) => host.endsWith(t))) {
    puntos += 2;
    razones.push("❌ Termina en una extensión poco común, usada con frecuencia en páginas falsas.");
  }

  // 6b. Extensión poco reconocida
  const terminacionValida = TLDS_VALIDAS.some((tld) => host === tld || host.endsWith("." + tld));
  if (!terminacionValida && !esAcortador) {
    puntos += 1;
    razones.push("⚠ Termina en una extensión de dominio poco común; conviene verificarla antes de confiar en el sitio.");
  }

  // 7. Muchos guiones
  const guiones = (host.match(/-/g) || []).length;
  if (guiones >= 2) {
    puntos += 1;
    razones.push("⚠ El nombre del sitio tiene varios guiones, algo común en páginas que imitan otras.");
  }

  // 8. Demasiadas partes en el dominio
  if (host.split(".").length > 4) {
    puntos += 1;
    razones.push("⚠ El nombre del sitio tiene demasiadas partes, lo cual puede usarse para confundir.");
  }

  // 9. Palabras muy graves en el dominio
  const palabraGrave = PALABRAS_GRAVES_EN_DOMINIO.find((p) => hostSinWww.includes(p));
  if (palabraGrave) {
    puntos += 5;
    razones.push(`🔴 El propio nombre del sitio contiene la palabra '${palabraGrave}', una señal muy grave de riesgo.`);
  }

  // 10. Palabras de alerta (pedir datos o generar urgencia)
  const alertas = PALABRAS_ALERTA.filter((p) => tokens.some((t) => t === p || t.startsWith(p)));
  if (alertas.length > 0) {
    puntos += Math.min(alertas.length, 2);
    razones.push(
      `⚠ Contiene palabras relacionadas con pedir datos personales o generar urgencia (${alertas.slice(0, 3).join(", ")}).`
    );
  }

  // 11. Palabras sospechosas en la ruta o en los parámetros.
  // Se revisan SIEMPRE, incluso si el dominio es oficial.
  const rutaSospechosa = PALABRAS_RUTA_SOSPECHOSA.filter((p) => tokens.includes(p));
  if (rutaSospechosa.length > 0) {
    puntos += 2;
    razones.push(
      `⚠ La página tiene palabras que suelen usarse para engañar (${rutaSospechosa.slice(0, 3).join(", ")}). Aunque el dominio sea conocido, la ruta debe revisarse.`
    );
  }

  // 12. Parámetros que reenvían a otra dirección
  const reenvia = [...urlObj.searchParams.keys()].some((k) =>
    PARAMETROS_REDIRECCION.includes(k.toLowerCase())
  );
  if (reenvia) {
    puntos += 2;
    razones.push("🔴 El enlace reenvía a otra dirección dentro de sus parámetros, algo común en fraudes.");
  }

  // 13. Imitación de marcas
  const nombrePrincipal = hostSinWww.split(".")[0] || "";
  const nombreNormalizado = normalizarParaComparar(nombrePrincipal);
  let marcaOficial = null;

  for (const marca of MARCAS_CONOCIDAS) {
    const oficiales = DOMINIOS_OFICIALES[marca] || [];
    const esDominioOficial = oficiales.some((d) => hostSinWww === d || hostSinWww.endsWith("." + d));

    if (esDominioOficial) {
      marcaOficial = marca;
      continue;
    }

    const seParece =
      distancia(nombreNormalizado, marca) <= 2 &&
      Math.abs(nombreNormalizado.length - marca.length) <= 2;

    if (nombrePrincipal !== marca && seParece) {
      puntos += 4;
      razones.push(`🔴 El nombre del sitio se parece mucho a '${marca}' pero no es exactamente igual (posible imitación).`);
      break;
    }

    if (hostSinWww.includes(marca)) {
      puntos += 4;
      razones.push(
        `🔴 Usa el nombre de '${marca}' pero el dominio no es su página oficial (${oficiales[0] || "dominio verificado"}).`
      );
      break;
    }
  }

  if (marcaOficial && !esAcortador) {
    razones.unshift(`✔ El dominio corresponde a la página oficial de ${marcaOficial}.`);
  }

  // 14. Enlace muy largo
  if (entrada.length > 75) {
    puntos += 1;
    razones.push("⚠ El enlace es muy largo, lo cual a veces se usa para esconder la verdadera dirección.");
  }

  // Veredicto
  if (puntos <= 1) {
    return {
      tipo: "verde",
      titulo: "Seguro",
      lineas: razones.length > 0
        ? razones
        : [
            "✔ No se encontraron señales de riesgo importantes.",
            "✔ Aun así, si algo te pide contraseñas o dinero, verifícalo por otro medio antes de continuar.",
          ],
    };
  }
  if (puntos <= 4) {
    return {
      tipo: "amarillo",
      titulo: "Sospechoso",
      lineas: [...razones, "👉 Revisa bien la página antes de ingresar datos. Si tienes dudas, escribe directamente la dirección oficial."],
    };
  }
  return {
    tipo: "rojo",
    titulo: "Inseguro",
    lineas: [...razones, "👉 No ingreses contraseñas ni datos personales en este sitio."],
  };
}

// Ilustraciones de cada resultado
function Ilustracion({ tipo }) {
  if (tipo === "verde") {
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill="#E6F9EC" />
        <path d="M60 22 L92 34 V62 C92 82 78 96 60 102 C42 96 28 82 28 62 V34 Z" fill="#2ecc40" />
        <path d="M45 61 L56 72 L77 50" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tipo === "amarillo") {
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill="#FFF6CC" />
        <path d="M60 24 L98 92 H22 Z" fill="#f2c200" stroke="#f2c200" strokeWidth="6" strokeLinejoin="round" />
        <rect x="55" y="48" width="10" height="26" rx="5" fill="#3b2f00" />
        <circle cx="60" cy="83" r="5" fill="#3b2f00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#FDE8E8" />
      <circle cx="60" cy="60" r="38" fill="#e02424" />
      <path d="M46 46 L74 74 M74 46 L46 74" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

const EJEMPLOS = [
  { etiqueta: "Seguro", valor: "https://www.google.com" },
  { etiqueta: "Sospechoso", valor: "https://workspace.google.com/intl/es/gmail/trampa" },
  { etiqueta: "Inseguro", valor: "http://paypal-cuenta-verificar.xyz/login" },
];

export default function DetectorEnlaces() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [resultado, setResultado] = useState({ tipo: null, titulo: "", lineas: [] });

  function analizar(valor = url) {
    setUrl(valor);
    setResultado(analizarEnlace(valor));
  }

  const tipo = resultado.tipo || "neutro";

  return (
    <div className="detector-pagina">
      <header className="detector-encabezado">
        <div className="detector-mini-titulo">TECNOGUÍA</div>
        <h1>Detector de Enlaces</h1>
        <p>Aprende a identificar enlaces seguros y enlaces falsos mediante el semáforo web.</p>
        <button type="button" className="detector-btn-volver" onClick={() => navigate("/inicio-usuario")}>
          ← Volver al Inicio
        </button>
      </header>

      <main className="detector-contenido">
        <section className="detector-card">
          <h2>Analizar un enlace</h2>
          <p className="detector-texto">Pega una dirección web y revisa si parece segura, sospechosa o peligrosa.</p>

          <input
            type="text"
            placeholder="Ejemplo: https://www.google.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && analizar()}
          />

          <div className="detector-ejemplos">
            <span>Prueba con:</span>
            {EJEMPLOS.map((ej) => (
              <button key={ej.etiqueta} type="button" className="detector-chip" onClick={() => analizar(ej.valor)}>
                {ej.etiqueta}
              </button>
            ))}
          </div>

          <button type="button" className="detector-btn-analizar" onClick={() => analizar()}>
            🔍 Analizar enlace
          </button>

          <div className="detector-semaforo" aria-label="Semáforo de seguridad">
            <div className="detector-luz-wrap">
              <div className={`detector-luz detector-luz--rojo${resultado.tipo === "rojo" ? " activa" : ""}`} />
              <small>Inseguro</small>
            </div>
            <div className="detector-luz-wrap">
              <div className={`detector-luz detector-luz--amarillo${resultado.tipo === "amarillo" ? " activa" : ""}`} />
              <small>Sospechoso</small>
            </div>
            <div className="detector-luz-wrap">
              <div className={`detector-luz detector-luz--verde${resultado.tipo === "verde" ? " activa" : ""}`} />
              <small>Seguro</small>
            </div>
          </div>

          {resultado.titulo && (
            <div className={`detector-resultado detector-resultado--${tipo}`}>
              {resultado.tipo && (
                <div className="detector-resultado__ilustracion">
                  <Ilustracion tipo={resultado.tipo} />
                </div>
              )}
              <h2>{resultado.titulo}</h2>
            </div>
          )}
        </section>

        <section className={`detector-card detector-card--panel detector-panel--${tipo}`}>
          <h2>Explicación</h2>
          {resultado.lineas.length > 0 ? (
            <div className="detector-lineas">
              {resultado.lineas.map((linea, i) => (
                <p key={i} className="detector-linea">{linea}</p>
              ))}
            </div>
          ) : (
            <p className="detector-vacio">
              Aquí aparecerán las razones del resultado al analizar un enlace.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}