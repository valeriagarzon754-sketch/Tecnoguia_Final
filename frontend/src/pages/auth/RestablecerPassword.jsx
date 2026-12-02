import { useState } from "react";
import "../../styles/Recuperar.css";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { API_URL } from "../../api/config.js";

export default function RestablecerPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [contrasena, setContrasena] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  const restablecer = async (e) => {
    e.preventDefault();

    if (contrasena.length < 6) {
      setMensaje({ tipo: "error", texto: "La contraseña debe tener al menos 6 caracteres." });
      return;
    }

    setCargando(true);
    setMensaje({ tipo: "", texto: "" });

    try {
      const res = await fetch(`${API_URL}/auth/recuperar/restablecer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, contrasena }),
      });

      const datos = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMensaje({
          tipo: "error",
          texto: typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar la contraseña.",
        });
        return;
      }

      setMensaje({ tipo: "exito", texto: datos.mensaje });
      setContrasena("");
      setTimeout(() => navigate("/"), 2000);
    } catch {
      setMensaje({ tipo: "error", texto: "No hay conexión con el servidor." });
    } finally {
      setCargando(false);
    }
  };

  if (!token) {
    return (
      <div className="recuperar-pagina">
        <div className="recuperar-tarjeta">
          <h1 className="recuperar-titulo">Enlace no válido</h1>
          <p className="recuperar-descripcion">
            Este enlace no contiene un token. Solicita uno nuevo desde recuperar contraseña.
          </p>
          <Link to="/recuperar" className="btn-secundario">Solicitar enlace</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="recuperar-pagina">
      <div className="recuperar-tarjeta">
        <img src="/tecnoguia.png" alt="TecnoGuía" className="recuperar-logo" />

        <h1 className="recuperar-titulo">Nueva Contraseña</h1>
        <p className="recuperar-descripcion">
          Escribe tu nueva contraseña. Debe tener al menos 6 caracteres.
        </p>

        <form onSubmit={restablecer}>
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            className="recuperar-input"
            minLength={6}
            required
            disabled={cargando}
          />

          <button type="submit" disabled={cargando} className="recuperar-boton">
            {cargando ? "Guardando..." : "Guardar Contraseña"}
          </button>
        </form>

        {mensaje.texto && (
          <p className={`recuperar-mensaje recuperar-mensaje--${mensaje.tipo}`}>
            {mensaje.texto}
          </p>
        )}

        <Link to="/" className="btn-secundario">← Volver al Login</Link>
      </div>
    </div>
  );
}