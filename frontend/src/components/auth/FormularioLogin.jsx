import { useState } from "react";
import { Link } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";
import CampoContrasena from "./CampoContrasena.jsx";

const PIE = "TecnoGuía v2.0 | Plataforma de Inclusión Digital | ADSO - SENA 2026";

export default function FormularioLogin({ alEnviar, error, cargando }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  function manejarEnvio(e) {
    e.preventDefault();
    alEnviar({ correo, contrasena });
  }

  return (
    <section className="login-form-side">
      <div className="login-card">
        <h2>Bienvenido</h2>
        <p className="login-subtitle">Inicia sesión para acceder al sistema.</p>

        <form onSubmit={manejarEnvio}>
          <label htmlFor="correo">USUARIO</label>
          <input
            id="correo"
            type="email"
            autoComplete="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <label htmlFor="contrasena">CONTRASEÑA</label>
          <CampoContrasena
            id="contrasena"
            autoComplete="current-password"
            valor={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-btn-primary" disabled={cargando}>
            <LogIn size={16} />
            {cargando ? "Ingresando..." : "Ingresar al Sistema"}
          </button>
        </form>

        <Link to="/crear-usuario" className="login-btn-secondary">
          <UserPlus size={16} />
          Crear Cuenta
        </Link>

        <Link to="/recuperar" className="login-forgot">
          ¿Olvidaste tu contraseña?
        </Link>

        <p className="login-footer">{PIE}</p>
      </div>
    </section>
  );
}