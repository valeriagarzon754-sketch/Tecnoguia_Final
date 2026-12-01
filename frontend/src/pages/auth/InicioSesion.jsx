import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { iniciarSesion } from "../../api/auth.js"; // Ya no necesitas solicitarCodigo ni verificarCodigo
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

  // Estados simplificados y enfocados en seguridad
  const [telefono, setTelefono] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarInicioSesion(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const datos = await iniciarSesion({ telefono, contrasena: password });
      
      guardarSesion(datos);
      navigate(datos.redirect ?? "/inicio-usuario");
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
          <h2>Bienvenido</h2>
          <p className="login-subtitle">
            Ingresa con tu número de celular y tu contraseña para continuar.
          </p>

          <form onSubmit={manejarInicioSesion}>
            <label htmlFor="telefono">CELULAR</label>
            <input
              id="telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="300 123 4567"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))}
              required
            />

            <label htmlFor="password">CONTRASEÑA</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="login-error">{error}</p>}

            <button type="submit" className="login-btn-primary" disabled={cargando}>
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div style={{ marginTop: "0.75rem", textAlign: "center" }}>
            <Link to="/recuperar" className="login-forgot">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <div className="login-card-alt" style={{ marginTop: "1rem", textAlign: "center" }}>
            <Link to="/crear-usuario" className="login-forgot">
              ¿No tienes cuenta? Crea una aquí
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}