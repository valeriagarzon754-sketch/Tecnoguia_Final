// src/hooks/voz.js
import { useCallback, useEffect, useRef, useState } from "react";

const hablaSoportada = typeof window !== "undefined" && "speechSynthesis" in window;
const Reconocimiento =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

function elegirVozEspanol() {
  const voces = window.speechSynthesis.getVoices();
  return (
    voces.find((v) => v.lang === "es-CO") ||
    voces.find((v) => v.lang.startsWith("es-")) ||
    voces.find((v) => v.lang.startsWith("es")) ||
    null
  );
}

export function useVoz({ velocidad = 0.85 } = {}) {
  const [hablando, setHablando] = useState(false);
  const vozRef = useRef(null);

  useEffect(() => {
    if (!hablaSoportada) return;
    const cargar = () => {
      vozRef.current = elegirVozEspanol();
    };
    cargar();
    window.speechSynthesis.addEventListener("voiceschanged", cargar);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", cargar);
      window.speechSynthesis.cancel();
    };
  }, []);

  const hablar = useCallback(
    (texto) => {
      if (!hablaSoportada) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = "es-CO";
      u.rate = velocidad;
      if (vozRef.current) u.voice = vozRef.current;
      u.onstart = () => setHablando(true);
      u.onend = () => setHablando(false);
      u.onerror = () => setHablando(false);
      window.speechSynthesis.speak(u);
    },
    [velocidad]
  );

  const callar = useCallback(() => {
    if (!hablaSoportada) return;
    window.speechSynthesis.cancel();
    setHablando(false);
  }, []);

  return { hablar, callar, hablando, soportado: hablaSoportada };
}

export function useComandosVoz(comandos) {
  const [escuchando, setEscuchando] = useState(false);
  const recRef = useRef(null);
  const comandosRef = useRef(comandos);
  comandosRef.current = comandos;

  useEffect(() => () => recRef.current?.abort(), []);

  function alternar() {
    if (!Reconocimiento) return;
    if (escuchando) {
      recRef.current?.stop();
      return;
    }
    const rec = new Reconocimiento();
    rec.lang = "es-CO";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const texto = e.results[0][0].transcript.toLowerCase();
      const accion = Object.keys(comandosRef.current).find((palabra) => texto.includes(palabra));
      if (accion) comandosRef.current[accion]();
    };
    rec.onend = () => setEscuchando(false);
    rec.onerror = () => setEscuchando(false);
    recRef.current = rec;
    rec.start();
    setEscuchando(true);
  }

  return { escuchando, alternar, soportado: !!Reconocimiento };
}