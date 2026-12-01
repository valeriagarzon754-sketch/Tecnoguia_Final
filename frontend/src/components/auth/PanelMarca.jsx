import { useRef } from "react";

const DESCRIPCION =
  "TecnoGuía es una plataforma tecnológica diseñada para facilitar el acceso y aprendizaje de redes sociales en adultos mayores, promoviendo la inclusión, accesibilidad y autonomía tecnológica.";

export default function PanelMarca() {
  const videoRef = useRef(null);

  const reproducirConSonido = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.currentTime = 0;
    video.play();
  };

  return (
    <section className="login-info">
      <div className="login-info-content">
        <video
          ref={videoRef}
          className="login-logo"
          src="/tecnoguia.mp4"
          poster="/tecnoguia.png"
          autoPlay
          muted
          playsInline
          onClick={reproducirConSonido}
          title="Haz clic para escuchar"
        />
        <h1>TecnoGuía</h1>
        <div className="login-divider" />
        <p>{DESCRIPCION}</p>
      </div>
    </section>
  );
}