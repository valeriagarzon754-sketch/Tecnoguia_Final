import { useEffect } from "react";

const BASE = "https://vdk-viber-runtime-prod.bot.botpress.host";
const BOT_ID = "140fc20f-ee85-4420-bce0-63f8c1c1a2ff";

export default function ChatBot() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${BASE}/edge/webchat.css`;
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = `${BASE}/edge/webchat.js`;
    script.onload = () => {
      fetch(`${BASE}/edge/bots/${BOT_ID}/config`)
        .then((res) => res.json())
        .then(({ webchat }) =>
          window.VdkEdgeWebchat.mount({
            ...webchat,
            mode: "bubble",
            baseUrl: BASE,
            botId: BOT_ID,
          })
        );
    };
    document.body.appendChild(script);

    // Al salir de la página de inicio, quita lo que se agregó
    return () => {
      link.remove();
      script.remove();
    };
  }, []);

  return null;
}