import "dotenv/config";
import express from "express";
import cors from "cors";
import twilio from "twilio";
import rateLimit from "express-rate-limit";
import bcrypt from "bcrypt";

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
const VERIFY_SID = process.env.TWILIO_VERIFY_SERVICE_SID;

// Máximo 5 intentos cada 15 minutos por IP
const limitador = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Demasiados intentos. Espera 15 minutos." },
});

// Convierte "313 487 5750" en "+573134875750"
function normalizarTelefono(numero) {
  const limpio = numero.replace(/[\s-]/g, "");
  if (/^3\d{9}$/.test(limpio)) return `+57${limpio}`;
  if (/^\+573\d{9}$/.test(limpio)) return limpio;
  return null;
}

/* ====== REEMPLAZA ESTAS DOS FUNCIONES CON TU BASE DE DATOS ====== */
async function buscarUsuarioPorTelefono(telefono) {
  // Debe devolver el usuario o null. Ejemplo con SQL:
  // return db.query("SELECT id FROM usuarios WHERE telefono = ?", [telefono]);
  return null;
}

async function actualizarPassword(telefono, passwordHash) {
  // Ejemplo: UPDATE usuarios SET password = ? WHERE telefono = ?
}
/* ================================================================ */

// Paso 1: enviar código
app.post("/api/recuperar/enviar-codigo", limitador, async (req, res) => {
  const telefono = normalizarTelefono(req.body.telefono || "");
  if (!telefono) {
    return res.status(400).json({ error: "Número de celular inválido." });
  }

  // Evita enviar SMS a números que no tienen cuenta
  const usuario = await buscarUsuarioPorTelefono(telefono);
  if (usuario) {
    await twilioClient.verify.v2
      .services(VERIFY_SID)
      .verifications.create({ to: telefono, channel: "sms" });
  }

  // Respuesta genérica: no revela si el número existe
  res.json({ mensaje: "Si el número está registrado, recibirás un código por SMS." });
});

// Paso 2: verificar código y cambiar contraseña
app.post("/api/recuperar/verificar", limitador, async (req, res) => {
  const { telefono: tel, codigo, nuevaPassword } = req.body;
  const telefono = normalizarTelefono(tel || "");

  if (!telefono || !codigo || !nuevaPassword || nuevaPassword.length < 8) {
    return res.status(400).json({ error: "Datos inválidos. La contraseña debe tener mínimo 8 caracteres." });
  }

  try {
    const verificacion = await twilioClient.verify.v2
      .services(VERIFY_SID)
      .verificationChecks.create({ to: telefono, code: codigo });

    if (verificacion.status !== "approved") {
      return res.status(401).json({ error: "Código incorrecto o expirado." });
    }

    const hash = await bcrypt.hash(nuevaPassword, 10);
    await actualizarPassword(telefono, hash);

    res.json({ mensaje: "Contraseña actualizada correctamente." });
  } catch (error) {
    res.status(401).json({ error: "Código incorrecto o expirado." });
  }
});

app.listen(3001, () => console.log("Servidor en http://localhost:3001"));