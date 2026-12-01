import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { iniciarSesion } from "../../api/auth.js";
import PanelMarca from "../../components/auth/PanelMarca.jsx";
import "../../styles/login.css";

// --- Funciones auxiliares ---
function mensajeError(err, respaldo) {
  const detalle = err.response?.data?.detail;
  if (typeof detalle === "string") return detalle;
  if (Array.isArray(detalle) && detalle.length) return "Revisa los datos e inténtalo de nuevo.";
  return respaldo;
}

function guardarSesion(datos) {
  localStorage.setItem("token", datos.access_token);
  localStorage.setItem("usuario", JSON.stringify(datos.usuario));
}

// --- Componente principal ---
export default function InicioSesion() {
  const navigate = useNavigate();

  const [telefono, setTelefono] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarInicioSesion(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const datos = await iniciarSesion({ telefono, contrasena: password });
      guardarSesion(datos);
      // replace: true evita que "regresar" vuelva al login con la sesión ya iniciada
      navigate(datos.redirect ?? "/inicio-usuario", { replace: true });
    } catch (err) {
      setError(mensajeError(err, "Número de celular o contraseña incorrectos."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-page">
      <PanelMarca />

      <section className="login-form-side">
        <div className="login-card">
          <span className="login-badge">Bienvenido de nuevo</span>
          <h2>Iniciar sesión</h2>
          <p className="login-subtitle">
            Ingresa con tu número de celular y tu contraseña para continuar.
          </p>

          <form onSubmit={manejarInicioSesion}>
            <label htmlFor="telefono"> INGRESA TU NUMERO DE CEDULA</label>
            <div className="login-input-wrap">
              <input
                id="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="10235*****"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))}
                required
                autoFocus
              />
            </div>

            <label htmlFor="password">CONTRASEÑA</label>
            <div className="login-input-wrap">
              <input
                id="password"
                type={mostrarContrasena ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="login-toggle"
                onClick={() => setMostrarContrasena((v) => !v)}
                aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrarContrasena ? "🙈" : "👁️"}
              </button>
            </div>

            {/* key={error} vuelve a montar el mensaje y reproduce la animación */}
            {error && <p key={error} className="login-error">{error}</p>}

            <button type="submit" className="login-btn-primary" disabled={cargando}>
              {cargando && <span className="login-spinner" aria-hidden="true" />}
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="login-links">
            <Link to="/recuperar" className="login-forgot">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <div className="login-card-alt">
            <span>¿No tienes cuenta?</span>
            <Link to="/crear-usuario" className="login-forgot">
              Crea una aquí
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}