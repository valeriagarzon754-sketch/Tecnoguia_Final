import { useState } from "react";
import "../../styles/Recuperar.css";
import { Link, useNavigate } from "react-router-dom";

import { API_URL } from "../../api/config.js";

// Paso 1: celular → Paso 2: código SMS + nueva contraseña
export default function RecuperarPassword() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [telefono, setTelefono] = useState("");
  const [codigo, setCodigo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  async function peticion(ruta, cuerpo) {
    const res = await fetch(`${API_URL}${ruta}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    const datos = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo procesar la solicitud.");
    return datos;
  }

  async function pedirCodigo() {
    if (telefono.length !== 10) {
      setMensaje({ tipo: "error", texto: "Ingresa tu celular de 10 dígitos, ej. 3001234567." });
      return;
    }
    setCargando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      const datos = await peticion("/auth/recuperar/telefono/solicitar", { telefono });
      setMensaje({ tipo: "exito", texto: datos.mensaje });
      setPaso(2);
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setCargando(false);
    }
  }

  async function cambiarContrasena() {
    if (codigo.length !== 6) {
      setMensaje({ tipo: "error", texto: "Escribe el código de 6 dígitos que llegó por SMS." });
      return;
    }
    if (contrasena.length < 6) {
      setMensaje({ tipo: "error", texto: "La contraseña debe tener al menos 6 caracteres." });
      return;
    }
    if (contrasena !== confirmar) {
      setMensaje({ tipo: "error", texto: "Las contraseñas no coinciden." });
      return;
    }
    setCargando(true);
    setMensaje({ tipo: "", texto: "" });
    try {
      const { token } = await peticion("/auth/recuperar/telefono/verificar", { telefono, codigo });
      await peticion("/auth/recuperar/restablecer", { token, contrasena });
      setMensaje({ tipo: "exito", texto: "¡Contraseña cambiada! Ya puedes iniciar sesión." });
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="recuperar-pagina">
      <div className="recuperar-tarjeta">
        <img src="/tecnoguia.png" alt="TecnoGuía" className="recuperar-logo" />

        <h1 className="recuperar-titulo">Recuperar Contraseña</h1>

        {paso === 1 && (
          <>
            <p className="recuperar-descripcion">
              Escribe tu número de celular. Te enviaremos un código por SMS.
            </p>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="300 123 4567"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && !cargando && pedirCodigo()}
              className="recuperar-input"
              disabled={cargando}
            />
            <button type="button" onClick={pedirCodigo} disabled={cargando} className="recuperar-boton">
              {cargando ? "Enviando..." : "Enviar código"}
            </button>
          </>
        )}

        {paso === 2 && (
          <>
            <p className="recuperar-descripcion">
              Escribe el código de 6 dígitos que llegó a {telefono} y tu nueva contraseña.
            </p>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Código de 6 dígitos"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="recuperar-input"
              disabled={cargando}
            />
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              className="recuperar-input"
              disabled={cargando}
            />
            <input
              type="password"
              placeholder="Repite la nueva contraseña"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !cargando && cambiarContrasena()}
              className="recuperar-input"
              disabled={cargando}
            />
            <button type="button" onClick={cambiarContrasena} disabled={cargando} className="recuperar-boton">
              {cargando ? "Guardando..." : "Cambiar contraseña"}
            </button>
            <button
              type="button"
              className="btn-secundario"
              onClick={() => { setPaso(1); setCodigo(""); setMensaje({ tipo: "", texto: "" }); }}
            >
              Usar otro celular
            </button>
          </>
        )}

        {mensaje.texto && (
          <p className={`recuperar-mensaje recuperar-mensaje--${mensaje.tipo}`}>{mensaje.texto}</p>
        )}

        <Link to="/" className="btn-secundario">← Volver al Login</Link>
      </div>
    </div>
  );
}
