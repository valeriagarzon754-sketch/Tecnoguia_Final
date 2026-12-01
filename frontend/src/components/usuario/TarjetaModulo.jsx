import { useNavigate } from "react-router-dom";
import "../../styles/TarjetaModulo.css";

export default function TarjetaModulo({ titulo, descripcion, icono, ruta, destacada = false }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className={`modulo ${destacada ? "modulo--destacada" : ""}`}
      onClick={() => navigate(ruta)}
    >
      <div className="modulo-icono">{icono}</div>
      <h3 className="modulo-titulo">{titulo}</h3>
      <p className="modulo-descripcion">{descripcion}</p>
      <span className="modulo-boton">
        Abrir <span aria-hidden="true">→</span>
      </span>
    </button>
  );
}