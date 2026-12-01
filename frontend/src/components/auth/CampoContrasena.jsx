import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function CampoContrasena({ id, valor, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="login-password">
      <input
        id={id}
        type={visible ? "text" : "password"}
        value={valor}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="login-eye"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}