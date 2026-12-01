
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Phone,
  Trash2,
  UserPlus,
  Users,
  Siren,
  Shield,
  Flame,
  HeartPulse,
  LifeBuoy,
  HeartHandshake,
  X,
  ChevronDown,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { apiFetch } from "../../api/cliente.js";
import "../../styles/usuario.css";
import "../../styles/emergencia.css";

const PARENTESCOS = [
  "Hijo o hija",
  "Familiar",
  "Amigo o amiga",
  "Vecino o vecina",
  "Otro",
];

const FORMULARIO_VACIO = {
  nombre: "",
  telefono: "",
  parentesco: PARENTESCOS[0],
};

// Líneas nacionales
const LINEAS_NACIONALES = [
  {
    numero: "123",
    nombre: "Línea Nacional de Emergencias",
    descripcion: "Médica, policial o de bomberos",
    Icono: Siren,
    destacada: true,
  },
  {
    numero: "112",
    nombre: "Policía Nacional",
    descripcion: "Robos, peleas o peligro cercano",
    Icono: Shield,
  },
  {
    numero: "119",
    nombre: "Bomberos",
    descripcion: "Incendios, rescates y fugas de gas",
    Icono: Flame,
  },
  {
    numero: "132",
    nombre: "Cruz Roja Colombiana",
    descripcion: "Atención y primeros auxilios",
    Icono: HeartPulse,
  },
  {
    numero: "144",
    nombre: "Defensa Civil",
    descripcion: "Desastres y emergencias naturales",
    Icono: LifeBuoy,
  },
  {
    numero: "155",
    nombre: "Línea para mujeres",
    descripcion: "Orientación y apoyo",
    Icono: HeartHandshake,
  },
];

// Formato internacional
const aFormatoInternacional = (numero) => {
  const limpio = numero.replace(/\D/g, "");
  return limpio.length === 10 ? `+57${limpio}` : limpio;
};

// Formato visual del teléfono
const formatearNumero = (numero) => {
  const limpio = numero.replace(/\D/g, "");

  if (limpio.length === 10) {
    return `${limpio.slice(0, 3)} ${limpio.slice(3, 6)} ${limpio.slice(6)}`;
  }

  return limpio;
};

export default function Emergencia() {
  const navigate = useNavigate();

  const [contactos, setContactos] = useState([]);
  const [form, setForm] = useState(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState({
    tipo: "",
    texto: "",
  });
  const [guardando, setGuardando] = useState(false);
  const [llamada, setLlamada] = useState(null);

  // Estado de la lista desplegable
  const [lineasAbiertas, setLineasAbiertas] = useState(false);

  async function cargarContactos() {
    try {
      const res = await apiFetch("/emergencia/contactos");

      if (res.ok) {
        setContactos(await res.json());
      }
    } catch {
      console.error("No se pudieron cargar los contactos.");
    }
  }

  useEffect(() => {
    cargarContactos();
  }, []);

  // Cerrar el panel con Escape
  useEffect(() => {
    if (!llamada) return;

    const alPresionar = (e) => {
      if (e.key === "Escape") setLlamada(null);
    };

    window.addEventListener("keydown", alPresionar);

    return () => {
      window.removeEventListener("keydown", alPresionar);
    };
  }, [llamada]);

  // Abrir panel de llamada
  function abrirLlamada(nombre, numero) {
    setLlamada({
      nombre,
      visible: formatearNumero(numero),
      tel: aFormatoInternacional(numero),
    });
  }

  // Guardar contacto
  async function guardarContacto(e) {
    e.preventDefault();

    setGuardando(true);
    setMensaje({ tipo: "", texto: "" });

    try {
      const res = await apiFetch("/emergencia/contactos", {
        method: "POST",
        body: JSON.stringify(form),
      });

      const datos = await res.json();

      if (!res.ok) {
        setMensaje({
          tipo: "error",
          texto: datos.detail || "No se pudo guardar el contacto.",
        });
        return;
      }

      const nombre = form.nombre.trim();
      const telefono = form.telefono;

      setForm(FORMULARIO_VACIO);

      setMensaje({
        tipo: "exito",
        texto: "Contacto guardado correctamente.",
      });

      await cargarContactos();

      abrirLlamada(nombre, telefono);
    } catch {
      setMensaje({
        tipo: "error",
        texto: "No hay conexión con el servidor.",
      });
    } finally {
      setGuardando(false);
    }
  }

  // Eliminar contacto
  async function eliminarContacto(id) {
    if (!window.confirm("¿Eliminar este contacto?")) return;

    try {
      const res = await apiFetch(
        `/emergencia/contactos/${id}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        await cargarContactos();
      }
    } catch {
      setMensaje({
        tipo: "error",
        texto: "No se pudo eliminar el contacto.",
      });
    }
  }

  return (
    <div className="emergencia-pagina">

      {/* ENCABEZADO */}
      <header className="emergencia-encabezado">
        <h1>
          <Phone size={32} />
          Emergencia
        </h1>

        <p>
          Llama rápidamente a tus familiares o a una línea de ayuda.
        </p>

        <button
          type="button"
          className="emergencia-btn-volver"
          onClick={() => navigate("/inicio-usuario")}
        >
          ← Volver al Inicio
        </button>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="emergencia-contenido">

        {/* COLUMNA IZQUIERDA: LÍNEAS NACIONALES */}
        <section className="emergencia-card emergencia-columna--lineas">

          <h2 className="emergencia-titulo">
            <Siren size={22} />
            Líneas de atención
          </h2>

          <div className="emergencia-desplegable">

            <button
              type="button"
              className="emergencia-desplegable__boton"
              onClick={() => setLineasAbiertas(!lineasAbiertas)}
              aria-expanded={lineasAbiertas}
            >
              <span>
                <Phone size={20} />
                Ver líneas nacionales
              </span>

              <ChevronDown
                size={22}
                className={`emergencia-desplegable__flecha ${
                  lineasAbiertas
                    ? "emergencia-desplegable__flecha--abierta"
                    : ""
                }`}
              />
            </button>

            {lineasAbiertas && (
              <div className="emergencia-lineas-contenedor">

                <ul className="emergencia-lineas">

                  {LINEAS_NACIONALES.map(
                    ({ numero, nombre, descripcion, Icono, destacada }) => (
                      <li
                        key={numero}
                        className={`emergencia-linea ${
                          destacada
                            ? "emergencia-linea--destacada"
                            : ""
                        }`}
                      >

                        <span className="emergencia-linea__icono">
                          <Icono size={21} />
                        </span>

                        <span className="emergencia-linea__info">
                          <strong>{nombre}</strong>
                          <small>{descripcion}</small>
                        </span>

                        <button
                          type="button"
                          className="emergencia-linea__boton"
                          onClick={() => abrirLlamada(nombre, numero)}
                          aria-label={`Llamar al ${numero}, ${nombre}`}
                        >
                          <Phone size={16} />
                          {numero}
                        </button>

                      </li>
                    )
                  )}

                </ul>

              </div>
            )}

          </div>

        </section>

        {/* COLUMNA CENTRAL: FORMULARIO */}
        <section className="emergencia-card emergencia-columna--formulario">

          <h2 className="emergencia-titulo">
            <UserPlus size={22} />
            Agregar un contacto
          </h2>

          <form
            onSubmit={guardarContacto}
            className="emergencia-form"
          >

            <label htmlFor="nombre">
              Nombre del contacto
            </label>

            <input
              id="nombre"
              type="text"
              placeholder="Ejemplo: María"
              value={form.nombre}
              onChange={(e) =>
                setForm({ ...form, nombre: e.target.value })
              }
              required
            />

            <label htmlFor="telefono">
              Número de teléfono
            </label>

            <input
              id="telefono"
              type="tel"
              inputMode="tel"
              placeholder="Ejemplo: 3001234567"
              value={form.telefono}
              onChange={(e) =>
                setForm({ ...form, telefono: e.target.value })
              }
              required
            />

            <label htmlFor="parentesco">
              ¿Quién es?
            </label>

            <select
              id="parentesco"
              value={form.parentesco}
              onChange={(e) =>
                setForm({ ...form, parentesco: e.target.value })
              }
            >
              {PARENTESCOS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {mensaje.texto && (
              <p
                className={
                  mensaje.tipo === "error"
                    ? "emergencia-error"
                    : "emergencia-exito"
                }
              >
                {mensaje.texto}
              </p>
            )}

            <button
              type="submit"
              className="emergencia-btn-guardar"
              disabled={guardando}
            >
              {guardando
                ? "Guardando..."
                : "Guardar contacto"}
            </button>

          </form>

        </section>

        {/* COLUMNA DERECHA: CONTACTOS GUARDADOS */}
        <section className="emergencia-card emergencia-columna--contactos">

          <h2 className="emergencia-titulo">
            <Users size={22} />
            Mis contactos
          </h2>

          {contactos.length === 0 ? (

            <p className="emergencia-vacio">
              Todavía no tienes contactos guardados.
              Agrega uno desde el formulario para tenerlo
              disponible en caso de emergencia.
            </p>

          ) : (

            <ul className="emergencia-lista">

              {contactos.map((c) => (

                <li
                  key={c.id}
                  className="emergencia-contacto"
                >

                  <span
                    className="emergencia-contacto__avatar"
                    aria-hidden="true"
                  >
                    {c.nombre.charAt(0).toUpperCase()}
                  </span>

                  <span className="emergencia-contacto__info">
                    <strong>{c.nombre}</strong>
                    <small>{c.parentesco}</small>
                    <small>
                      {formatearNumero(c.telefono)}
                    </small>
                  </span>

                  <div className="emergencia-acciones">

                    <button
                      type="button"
                      className="emergencia-linea__boton"
                      onClick={() =>
                        abrirLlamada(c.nombre, c.telefono)
                      }
                      aria-label={`Llamar a ${c.nombre}`}
                    >
                      <Phone size={17} />
                      Llamar
                    </button>

                    <button
                      type="button"
                      className="emergencia-btn-eliminar"
                      onClick={() => eliminarContacto(c.id)}
                      aria-label={`Eliminar a ${c.nombre}`}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                </li>

              ))}

            </ul>

          )}

        </section>

      </main>

      {/* PANEL DE LLAMADA CON QR */}
      {llamada && (

        <div
          className="emergencia-overlay"
          onClick={() => setLlamada(null)}
        >

          <div
            className="emergencia-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="panel-titulo"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              type="button"
              className="emergencia-panel__cerrar-x"
              onClick={() => setLlamada(null)}
              aria-label="Cerrar"
            >
              <X size={24} />
            </button>

            <p className="emergencia-panel__etiqueta">
              Llamar a
            </p>

            <h3
              id="panel-titulo"
              className="emergencia-panel__nombre"
            >
              {llamada.nombre}
            </h3>

            <p className="emergencia-panel__numero">
              {llamada.visible}
            </p>

            <div className="emergencia-qr__caja">
              <QRCodeSVG
                value={`tel:${llamada.tel}`}
                size={180}
                level="M"
                includeMargin
              />
            </div>

            <p className="emergencia-panel__ayuda">
              Escanea el código con la cámara del celular,
              o toca el botón para llamar.
            </p>

            <a
              href={`tel:${llamada.tel}`}
              className="emergencia-panel__llamar"
            >
              <Phone size={26} />
              Llamar ahora
            </a>

            <button
              type="button"
              className="emergencia-panel__cerrar"
              onClick={() => setLlamada(null)}
            >
              Cerrar
            </button>

          </div>

        </div>

      )}

    </div>
  );
}
