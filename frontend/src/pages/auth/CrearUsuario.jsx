import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../api/config.js";
import "../../styles/CrearUsuario.css";

export default function CrearUsuario() {
  const [datos, setDatos] = useState({
    nombre: "",
    telefono: "",
    contrasena: "",
    confirmar: "",
  });
  
  const [errores, setErrores] = useState({});
  const [mostrar, setMostrar] = useState({ contrasena: false, confirmar: false });
  const [enviando, setEnviando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Si es el teléfono, solo permitimos números
    const valorLimpio = name === "telefono" ? value.replace(/\D/g, "") : value;
    
    setDatos((prev) => ({ ...prev, [name]: valorLimpio }));
    // Limpiar el error del campo cuando el usuario empieza a escribir
    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validar = () => {
    const nuevos = {};
    if (!datos.nombre.trim()) {
      nuevos.nombre = "El nombre es obligatorio.";
    }
    if (datos.telefono.length !== 10) {
      nuevos.telefono = "Ingresa un número de celular colombiano de 10 dígitos, ej. 3001234567.";
    }
    if (datos.contrasena.length < 6) {
      nuevos.contrasena = "La contraseña debe tener al menos 6 caracteres.";
    }
    if (datos.contrasena !== datos.confirmar) {
      nuevos.confirmar = "Las contraseñas no coinciden.";
    }
    return nuevos;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeOk("");

    const nuevosErrores = validar();
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch(`${API_URL}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: datos.nombre.trim(),
          telefono: datos.telefono, // Ya viene limpio de números
          contrasena: datos.contrasena,
        }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        const detalle = typeof resultado.detail === "string"
          ? resultado.detail
          : "No se pudo crear la cuenta.";
        
        // Asignamos el error al campo de teléfono o un error general
        setErrores({ telefono: detalle });
        return;
      }

      setMensajeOk("¡Cuenta creada con éxito! Ya puedes iniciar sesión.");
      setDatos({ nombre: "", telefono: "", contrasena: "", confirmar: "" });
    } catch (err) {
      setErrores({ general: "Error de conexión con el servidor. Inténtalo de nuevo." });
    } finally {
      setEnviando(false);
    }
  };

  const toggleMostrar = (campo) =>
    setMostrar((prev) => ({ ...prev, [campo]: !prev[campo] }));

  return (
    <div className="crear-cuenta-page">
      <div className="panel-izq">
        <img src="/tecnoguia.png" alt="Logo TecnoGuía" className="logo" />
        <h1>TecnoGuía</h1>
        <p>
          Crea tu cuenta con tu número de celular para acceder a todos los recursos 
          de forma fácil, segura y gratuita.
        </p>
      </div>

      <div className="panel-der">
        <h2>Crear Cuenta</h2>
        <p className="subtitulo">Completa la información para registrarte.</p>

        {mensajeOk && <div className="alerta-ok">{mensajeOk}</div>}
        {errores.general && <div className="alerta-error">{errores.general}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="campo-grupo">
            <label htmlFor="nombre">Nombre Completo</label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              autoComplete="name"
              placeholder="Ej: Juan Pérez"
              value={datos.nombre}
              onChange={handleChange}
              className={errores.nombre ? "input-error" : ""}
            />
            {errores.nombre && <span className="msg-error">{errores.nombre}</span>}
          </div>

          <div className="campo-grupo">
            <label htmlFor="telefono">Número de Celular</label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="Ej: 300 123 4567"
              value={datos.telefono}
              onChange={handleChange}
              className={errores.telefono ? "input-error" : ""}
            />
            {errores.telefono && <span className="msg-error">{errores.telefono}</span>}
          </div>

          <div className="campo-grupo">
            <label htmlFor="contrasena">Contraseña</label>
            <div className="input-con-icono">
              <input
                id="contrasena"
                name="contrasena"
                type={mostrar.contrasena ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Mínimo 6 caracteres"
                value={datos.contrasena}
                onChange={handleChange}
                className={errores.contrasena ? "input-error" : ""}
              />
              <button 
                type="button" 
                className="btn-ojo" 
                onClick={() => toggleMostrar("contrasena")}
                aria-label={mostrar.contrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrar.contrasena ? "🙈" : "👁️"}
              </button>
            </div>
            {errores.contrasena && <span className="msg-error">{errores.contrasena}</span>}
          </div>

          <div className="campo-grupo">
            <label htmlFor="confirmar">Confirmar Contraseña</label>
            <div className="input-con-icono">
              <input
                id="confirmar"
                name="confirmar"
                type={mostrar.confirmar ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                value={datos.confirmar}
                onChange={handleChange}
                className={errores.confirmar ? "input-error" : ""}
              />
              <button 
                type="button" 
                className="btn-ojo" 
                onClick={() => toggleMostrar("confirmar")}
                aria-label={mostrar.confirmar ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrar.confirmar ? "🙈" : "👁️"}
              </button>
            </div>
            {errores.confirmar && <span className="msg-error">{errores.confirmar}</span>}
          </div>

          <button type="submit" className="btn btn-principal" disabled={enviando}>
            {enviando ? "Creando cuenta..." : "Crear Cuenta"}
          </button>
        </form>

        <div className="login-link-container">
          <Link to="/" className="btn-link">← Volver al inicio de sesión</Link>
        </div>
      </div>
    </div>
  );
}