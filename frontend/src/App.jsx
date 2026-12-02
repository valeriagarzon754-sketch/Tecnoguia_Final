import { Route, Routes, useLocation } from "react-router-dom";
import InicioSesion from "./pages/auth/InicioSesion.jsx";
import CrearUsuario from "./pages/auth/CrearUsuario.jsx";
import InicioUsuario from "./pages/auth/InicioUsuario.jsx";
import Recuperar from "./pages/auth/Recuperar.jsx";
import RestablecerPassword from "./pages/auth/RestablecerPassword.jsx";
import AdminDashboard from "./pages/administrador/AdminDashboard.jsx";
import Actividades from "./pages/administrador/Actividades.jsx";
import DetalleUsuario from "./pages/administrador/DetalleUsuario.jsx";
import EditarUsuario from "./pages/administrador/EditarUsuario.jsx";
import UsuariosAdmin from "./pages/administrador/UsuariosAdmin.jsx";
import AdminTutoriales from "./pages/administrador/tutoriales.jsx";
import AdminQuizzes from "./pages/administrador/AdminQuizzes.jsx";
import AdivinaApp from "./pages/usuario/AdivinaApp.jsx";
import AdivinaPareja from "./pages/usuario/AdivinaPareja.jsx";
import Aplicaciones from "./pages/usuario/Aplicaciones.jsx";
import Configuracion from "./pages/usuario/Configuracion.jsx";
import Detector from "./pages/usuario/Detector.jsx";
import Emergencia from "./pages/usuario/Emergencia.jsx";
import Estafas from "./pages/usuario/Estafas.jsx";
import Historial from "./pages/usuario/Historial.jsx";
import Juegos from "./pages/usuario/Juegos.jsx";
import Mapa from "./pages/usuario/Mapa.jsx";
import Privacidad from "./pages/usuario/Privacidad.jsx";
import Quiz from "./pages/usuario/Quiz.jsx";
import Radio from "./pages/usuario/Radio.jsx";
import SopaLetras from "./pages/usuario/SopaLetras.jsx";
import ChatBot from "./components/ChatBot.jsx";
import Traductor from "./pages/usuario/Traductor.jsx";
import Tutoriales from "./pages/usuario/Tutoriales.jsx";
import RutaProtegida from "./components/auth/RutaProtegida.jsx";
import "./styles/app.css";
import "./styles/detector.css";
import "./styles/radio.css";
import "./styles/responsive.css";
import "./styles/diseno.css";
import "./styles/administrador/administrador.css";
import "./styles/administrador/editar.css";
import "./styles/tokens.css";

export default function App() {
  const ubicacion = useLocation();

  // Rutas con diseño propio: no muestran Navbar ni Footer
  const rutasSinMarco = [
    "/",
    "/crear-usuario",
    "/recuperar",
    "/restablecer",
    "/inicio-usuario",
    "/usuario/aplicaciones",
    "/usuario/mapa",
  ];

  return (
    <div className="app-shell">
      <main className="main-content">
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<InicioSesion />} />
          <Route path="/crear-usuario" element={<CrearUsuario />} />
          <Route path="/recuperar" element={<Recuperar />} />
          <Route path="/restablecer" element={<RestablecerPassword />} />
          <Route path="/inicio-usuario" element={<><InicioUsuario /><ChatBot /></>} />
          <Route path="/inicio-usuario" element={<InicioUsuario />} />
  

          {/* Solo administrador */}
          <Route element={<RutaProtegida rol="admin" />}>
            <Route path="/administrador" element={<AdminDashboard />} />
            <Route path="/administrador/actividades" element={<Actividades />} />
            <Route path="/administrador/usuarios" element={<UsuariosAdmin />} />
            <Route path="/administrador/usuarios/:id" element={<DetalleUsuario />} />
            <Route path="/administrador/usuarios/:id/editar" element={<EditarUsuario />} />
            <Route path="/administrador/tutoriales" element={<AdminTutoriales />} />
            <Route path="/administrador/quizzes" element={<AdminQuizzes />} />
          </Route>

          {/* Solo usuario */}
          <Route element={<RutaProtegida rol="usuario" />}>
            <Route path="/inicio-usuario" element={<InicioUsuario />} />
            <Route path="/usuario/adivina-app" element={<AdivinaApp />} />
            <Route path="/usuario/adivina-pareja" element={<AdivinaPareja />} />
            <Route path="/usuario/aplicaciones" element={<Aplicaciones />} />
            <Route path="/usuario/configuracion" element={<Configuracion />} />
            <Route path="/usuario/detector" element={<Detector />} />
            <Route path="/usuario/emergencia" element={<Emergencia />} />
            <Route path="/usuario/estafas" element={<Estafas />} />
            <Route path="/usuario/historial" element={<Historial />} />
            <Route path="/usuario/juegos" element={<Juegos />} />
            <Route path="/usuario/mapa" element={<Mapa />} />
            <Route path="/usuario/privacidad" element={<Privacidad />} />
            <Route path="/usuario/Quiz" element={<Quiz />} />
            <Route path="/usuario/radio" element={<Radio />} />
            <Route path="/usuario/sopa-letras" element={<SopaLetras />} />
            <Route path="/usuario/traductor" element={<Traductor />} />
            <Route path="/usuario/tutoriales" element={<Tutoriales />} />
          </Route>

          {/* Página no encontrada */}
          <Route
            path="*"
            element={
              <section className="page-card">
                <h1>Página no encontrada</h1>
                <p>La dirección que buscas no existe.</p>
              </section>
            }
          />
        </Routes>
      </main>
    </div>
  );
}