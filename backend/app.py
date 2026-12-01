import base64
import hashlib
import logging
import os
import re
import secrets
import smtplib
import urllib.parse
import urllib.request
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Literal, Optional

import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from openai import OpenAI
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from database import get_db, init_db
from models import (
    Actividad,
    CodigoOTP,
    ContactoEmergencia,
    ProgresoUsuario,
    ResultadoQuiz,
    Tutorial,
    Usuario,
)

# ==========================
# CONFIGURACIÓN
# ==========================

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "clave_secreta_super_segura")
ALGORITMO = "HS256"
HORAS_SESION = 8
MINUTOS_RECUPERACION = 15
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

logger = logging.getLogger("tecnoguia")


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Crea las tablas si todavía no existen (no borra datos)
    init_db()
    yield


app = FastAPI(title="Tecnoguía API", version="2.0.0", lifespan=lifespan)

# Orígenes permitidos: la PC (localhost) y cualquier IP de red local (celular en la misma WiFi).
# Para producción, cambia FRONTEND_ORIGIN en .env por el dominio real.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        o.strip()
        for o in os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(",")
        if o.strip()
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer = HTTPBearer()


@app.get("/")
def raiz() -> dict[str, str]:
    return {"mensaje": "API de Tecnoguía funcionando. Documentación en /docs"}


# ==========================
# OPENAI
# ==========================

_cliente_openai = None

PROMPT_SISTEMA = (
    "Eres TecnoIA, el asistente virtual de TecnoGuía. "
    "Ayudas con temas tecnológicos de forma sencilla."
)


def get_cliente_openai() -> OpenAI:
    global _cliente_openai
    if _cliente_openai is None:
        _cliente_openai = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return _cliente_openai


# ==========================
# SEGURIDAD (TOKENS Y ROLES)
# ==========================

def crear_token(usuario: Usuario) -> str:
    expira = datetime.now(timezone.utc) + timedelta(hours=HORAS_SESION)
    datos = {"sub": str(usuario.id), "rol": usuario.rol, "exp": expira}
    return jwt.encode(datos, SECRET_KEY, algorithm=ALGORITMO)


def crear_token_recuperacion(usuario: Usuario) -> str:
    expira = datetime.now(timezone.utc) + timedelta(minutes=MINUTOS_RECUPERACION)
    datos = {
        "sub": str(usuario.id),
        "tipo": "recuperar",
        # Huella de la contraseña actual: si la contraseña cambia, el enlace deja de servir
        "huella": usuario.contrasena_hash[-12:],
        "exp": expira,
    }
    return jwt.encode(datos, SECRET_KEY, algorithm=ALGORITMO)


def usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> Usuario:
    try:
        datos = jwt.decode(credenciales.credentials, SECRET_KEY, algorithms=[ALGORITMO])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="La sesión no es válida o expiró.")

    # Un token de recuperación no sirve para entrar al sistema
    if datos.get("tipo") == "recuperar":
        raise HTTPException(status_code=401, detail="La sesión no es válida.")

    usuario = db.get(Usuario, int(datos["sub"]))
    if usuario is None or usuario.estado != "activo":
        raise HTTPException(status_code=401, detail="La sesión no es válida.")
    return usuario


def solo_rol(rol: str):
    """Dependencia: deja pasar solo a usuarios con el rol indicado."""

    def verificar(usuario: Usuario = Depends(usuario_actual)) -> Usuario:
        if usuario.rol != rol:
            raise HTTPException(status_code=403, detail="No tienes permiso para esta sección.")
        return usuario

    return verificar


def registrar_actividad(db: Session, usuario_id: int, accion: str) -> None:
    db.add(Actividad(usuario_id=usuario_id, accion=accion, fecha=datetime.utcnow()))
    db.commit()


# ==========================
# CORREO
# ==========================

def enviar_correo_recuperacion(destino: str, nombre: str, enlace: str) -> None:
    host = os.getenv("SMTP_HOST")
    if not host:
        raise RuntimeError("SMTP_HOST no está configurado.")

    usuario_smtp = os.getenv("SMTP_USER")
    mensaje = EmailMessage()
    mensaje["Subject"] = "Recuperar contraseña - Tecnoguía"
    mensaje["From"] = os.getenv("SMTP_FROM", usuario_smtp)
    mensaje["To"] = destino
    mensaje.set_content(
        f"Hola {nombre},\n\n"
        "Recibimos una solicitud para restablecer tu contraseña de Tecnoguía.\n"
        f"Abre este enlace para crear una nueva contraseña (vence en {MINUTOS_RECUPERACION} minutos):\n\n"
        f"{enlace}\n\n"
        "Si no fuiste tú, puedes ignorar este mensaje."
    )

    with smtplib.SMTP(host, int(os.getenv("SMTP_PORT", "587"))) as servidor:
        servidor.starttls()
        servidor.login(usuario_smtp, os.getenv("SMTP_PASSWORD", ""))
        servidor.send_message(mensaje)


# ==========================
# ESQUEMAS (datos que recibe la API)
# ==========================

class LoginDatos(BaseModel):
    telefono: str
    contrasena: str


class RegistroDatos(BaseModel):
    nombre: str
    telefono: str
    contrasena: str = Field(min_length=6)
    correo: Optional[str] = None


class RecuperarSolicitudDatos(BaseModel):
    correo: str


class RecuperarRestablecerDatos(BaseModel):
    token: str
    contrasena: str = Field(min_length=6)


class ProgresoDatos(BaseModel):
    tutorial: str
    estado: str = "en_progreso"
    porcentaje: int = 0
    puntaje: Optional[int] = None


class ContactoDatos(BaseModel):
    nombre: str
    telefono: str
    parentesco: str = "Familiar"


class ChatDatos(BaseModel):
    mensaje: str


class QuizDatos(BaseModel):
    puntaje: int = 0
    total_preguntas: int = 0
    quiz_slug: str = "redes_sociales"


class UsuarioEditar(BaseModel):
    nombre: str
    correo: str
    estado: Literal["activo", "inactivo"]
    telefono: Optional[str] = None


# ==========================
# FUNCIONES AUXILIARES (vistas)
# ==========================

def vista_usuario(u: Usuario) -> dict:
    return {
        "id": u.id,
        "nombre": u.nombre,
        "correo": u.correo,
        "telefono": u.telefono,
        "rol": "Administrador" if u.rol == "admin" else "Usuario",
        "rol_codigo": u.rol,
        "estado": u.estado,
        "fechaRegistro": u.fecha_registro.strftime("%d/%m/%Y"),
    }


def vista_actividad(a: Actividad) -> dict:
    return {
        "usuario": a.usuario.nombre,
        "correo": a.usuario.correo,
        "accion": a.accion,
        "fecha": a.fecha.strftime("%d/%m/%Y"),
        "hora": a.fecha.strftime("%I:%M %p"),
    }


# ==========================
# SALUD
# ==========================

@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


# ==========================
# AUTENTICACIÓN
# ==========================

@app.post("/api/auth/login")
def iniciar_sesion(datos: LoginDatos, db: Session = Depends(get_db)) -> dict:
    try:
        telefono = normalizar_telefono(datos.telefono)
    except HTTPException:
        raise HTTPException(status_code=401, detail="Celular o contraseña incorrectos.")

    usuario = db.scalar(select(Usuario).where(Usuario.telefono == telefono))

    if not usuario or not check_password_hash(usuario.contrasena_hash, datos.contrasena):
        raise HTTPException(status_code=401, detail="Celular o contraseña incorrectos.")

    if usuario.estado != "activo":
        raise HTTPException(
            status_code=403,
            detail="Esta cuenta está inactiva. Contacta a un administrador.",
        )

    registrar_actividad(db, usuario.id, "Inicio de sesión")

    return {
        "access_token": crear_token(usuario),
        "token_type": "bearer",
        "usuario": {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "correo": usuario.correo,
            "rol": usuario.rol,
        },
        "redirect": "/administrador" if usuario.rol == "admin" else "/inicio-usuario",
    }


@app.post("/api/auth/registro", status_code=201)
def registrar(datos: RegistroDatos, db: Session = Depends(get_db)) -> dict:
    nombre = datos.nombre.strip()
    if not nombre:
        raise HTTPException(status_code=400, detail="El nombre es obligatorio.")

    telefono = normalizar_telefono(datos.telefono)
    if db.scalar(select(Usuario).where(Usuario.telefono == telefono)):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese número de celular.")

    # El correo es opcional: si no se envía, la base usa uno interno único
    correo = (datos.correo or "").strip().lower() or correo_interno(telefono)
    if db.scalar(select(Usuario).where(Usuario.correo == correo)):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta registrada con ese correo.")

    # El rol no se recibe del cliente: todo registro nuevo es "usuario"
    nuevo = Usuario(
        nombre=nombre,
        correo=correo,
        telefono=telefono,
        contrasena_hash=generate_password_hash(datos.contrasena),
        rol="usuario",
        estado="activo",
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)

    registrar_actividad(db, nuevo.id, "Cuenta creada")
    return {"mensaje": "Usuario registrado correctamente."}


class RecuperarTelefonoSolicitarDatos(BaseModel):
    telefono: str


class RecuperarTelefonoVerificarDatos(BaseModel):
    telefono: str
    codigo: str = Field(min_length=6, max_length=6)


MENSAJE_RECUPERAR_TELEFONO = "Si el celular está registrado, te enviamos un código por SMS."


@app.post("/api/auth/recuperar/telefono/solicitar")
def solicitar_recuperacion_telefono(datos: RecuperarTelefonoSolicitarDatos, db: Session = Depends(get_db)) -> dict:
    # Misma respuesta exista o no la cuenta, para no revelar qué celulares están registrados
    try:
        telefono = normalizar_telefono(datos.telefono)
    except HTTPException:
        return {"mensaje": MENSAJE_RECUPERAR_TELEFONO}

    usuario = db.scalar(select(Usuario).where(Usuario.telefono == telefono))
    if usuario is None or usuario.estado != "activo":
        return {"mensaje": MENSAJE_RECUPERAR_TELEFONO}

    ahora = datetime.utcnow()
    ultimo = db.scalar(
        select(CodigoOTP).where(CodigoOTP.telefono == telefono).order_by(CodigoOTP.id.desc())
    )
    if ultimo and (ahora - ultimo.creado).total_seconds() < OTP_ESPERA_SEGUNDOS:
        return {"mensaje": MENSAJE_RECUPERAR_TELEFONO}

    codigo = f"{secrets.randbelow(1_000_000):06d}"
    db.add(CodigoOTP(
        telefono=telefono,
        codigo_hash=_hash_codigo(telefono, codigo),
        creado=ahora,
        expira=ahora + timedelta(minutes=OTP_MINUTOS),
        intentos=0,
        usado=False,
    ))
    db.commit()

    texto = (
        f"Tu código para recuperar la contraseña de TecnoGuía es {codigo}. "
        f"Vence en {OTP_MINUTOS} minutos. No lo compartas."
    )
    try:
        enviado = enviar_sms(telefono, texto)
    except Exception:
        logger.exception("No se pudo enviar el SMS de recuperación a %s", telefono)
        enviado = False
    if not enviado and os.getenv("OTP_MODO_PRUEBA", "true").lower() == "true":
        # Modo prueba (sin Twilio): el código sale en la terminal del backend, nunca en la respuesta
        print(f"[RECUPERAR PRUEBA] {telefono} -> {codigo}")
    elif not enviado:
        logger.error("SMS de recuperación no enviado a %s", telefono)
    return {"mensaje": MENSAJE_RECUPERAR_TELEFONO}


@app.post("/api/auth/recuperar/telefono/verificar")
def verificar_recuperacion_telefono(datos: RecuperarTelefonoVerificarDatos, db: Session = Depends(get_db)) -> dict:
    try:
        telefono = normalizar_telefono(datos.telefono)
    except HTTPException:
        raise HTTPException(status_code=400, detail="El código no es correcto.")

    ahora = datetime.utcnow()
    otp = db.scalar(
        select(CodigoOTP)
        .where(CodigoOTP.telefono == telefono, CodigoOTP.usado == False)  # noqa: E712
        .order_by(CodigoOTP.id.desc())
    )
    if otp is None or otp.expira < ahora:
        raise HTTPException(status_code=400, detail="El código venció o no existe. Pide uno nuevo.")
    if otp.intentos >= OTP_MAX_INTENTOS:
        raise HTTPException(status_code=429, detail="Demasiados intentos. Pide un código nuevo.")

    otp.intentos += 1
    if not secrets.compare_digest(otp.codigo_hash, _hash_codigo(telefono, datos.codigo)):
        db.commit()
        raise HTTPException(status_code=400, detail="El código no es correcto.")

    usuario = db.scalar(select(Usuario).where(Usuario.telefono == telefono))
    if usuario is None or usuario.estado != "activo":
        db.commit()
        raise HTTPException(status_code=400, detail="El código no es correcto.")

    otp.usado = True
    db.commit()
    # Token de un solo uso para el endpoint que ya existe: /api/auth/recuperar/restablecer
    return {"token": crear_token_recuperacion(usuario)}


@app.post("/api/auth/recuperar/restablecer")
def restablecer_contrasena(datos: RecuperarRestablecerDatos, db: Session = Depends(get_db)) -> dict:
    try:
        payload = jwt.decode(datos.token, SECRET_KEY, algorithms=[ALGORITMO])
    except jwt.PyJWTError:
        raise HTTPException(status_code=400, detail="El enlace de recuperación no es válido o expiró.")

    if payload.get("tipo") != "recuperar":
        raise HTTPException(status_code=400, detail="El enlace de recuperación no es válido.")

    usuario = db.get(Usuario, int(payload["sub"]))
    if usuario is None or usuario.estado != "activo":
        raise HTTPException(status_code=400, detail="El enlace de recuperación no es válido.")

    # El enlace solo sirve una vez: si la contraseña ya cambió, la huella no coincide
    if payload.get("huella") != usuario.contrasena_hash[-12:]:
        raise HTTPException(status_code=400, detail="El enlace de recuperación ya fue usado.")

    usuario.contrasena_hash = generate_password_hash(datos.contrasena)
    db.commit()
    registrar_actividad(db, usuario.id, "Restableció su contraseña")
    return {"mensaje": "Contraseña actualizada correctamente."}


@app.get("/api/auth/yo")
def datos_sesion(usuario: Usuario = Depends(usuario_actual)) -> dict:
    return {"id": usuario.id, "nombre": usuario.nombre, "correo": usuario.correo, "rol": usuario.rol}


# ==========================
# TUTORIALES Y PROGRESO (usuario)
# ==========================

@app.get("/api/tutoriales")
def listar_tutoriales(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> list[dict]:
    tutoriales = db.scalars(select(Tutorial).order_by(Tutorial.orden)).all()
    progresos = {
        p.tutorial_id: p
        for p in db.scalars(select(ProgresoUsuario).where(ProgresoUsuario.usuario_id == usuario.id)).all()
    }

    resultado = []
    for t in tutoriales:
        progreso = progresos.get(t.id)
        resultado.append({
            "slug": t.slug,
            "titulo": t.titulo,
            "descripcion": t.descripcion,
            "icono": t.icono,
            "estado": progreso.estado if progreso else "no_iniciado",
            "porcentaje": progreso.porcentaje if progreso else 0,
        })
    return resultado


@app.get("/api/progreso")
def obtener_progreso(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> list[dict]:
    filas = db.execute(
        select(ProgresoUsuario, Tutorial)
        .join(Tutorial, ProgresoUsuario.tutorial_id == Tutorial.id)
        .where(ProgresoUsuario.usuario_id == usuario.id)
    ).all()

    return [
        {
            "tutorial": tutorial.slug,
            "estado": progreso.estado,
            "porcentaje": progreso.porcentaje,
            "puntaje": progreso.puntaje,
        }
        for progreso, tutorial in filas
    ]


@app.post("/api/progreso")
def guardar_progreso(
    datos: ProgresoDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    if datos.estado not in ("no_iniciado", "en_progreso", "completado"):
        raise HTTPException(status_code=400, detail="Estado inválido.")

    tutorial = db.scalar(select(Tutorial).where(Tutorial.slug == datos.tutorial))
    if not tutorial:
        raise HTTPException(status_code=404, detail="Tutorial no encontrado.")

    progreso = db.scalar(
        select(ProgresoUsuario).where(
            ProgresoUsuario.usuario_id == usuario.id,
            ProgresoUsuario.tutorial_id == tutorial.id,
        )
    )
    if progreso is None:
        progreso = ProgresoUsuario(usuario_id=usuario.id, tutorial_id=tutorial.id)
        db.add(progreso)

    progreso.estado = datos.estado
    progreso.porcentaje = max(0, min(100, datos.porcentaje))
    if datos.puntaje is not None:
        progreso.puntaje = datos.puntaje
    progreso.fecha_actualizacion = datetime.utcnow()
    db.commit()

    if datos.estado == "completado":
        registrar_actividad(db, usuario.id, f"Completó el tutorial: {tutorial.titulo}")

    return {"success": True}


# ==========================
# CONTACTOS DE EMERGENCIA (usuario)
# ==========================

@app.get("/api/emergencia/contactos")
def listar_contactos(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> list[dict]:
    contactos = db.scalars(
        select(ContactoEmergencia)
        .where(ContactoEmergencia.usuario_id == usuario.id)
        .order_by(ContactoEmergencia.fecha_creacion)
    ).all()

    return [
        {"id": c.id, "nombre": c.nombre, "telefono": c.telefono, "parentesco": c.parentesco}
        for c in contactos
    ]


@app.post("/api/emergencia/contactos")
def agregar_contacto(
    datos: ContactoDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    nombre = datos.nombre.strip()
    telefono = datos.telefono.strip()
    if not nombre or not telefono:
        raise HTTPException(status_code=400, detail="El nombre y el teléfono son obligatorios.")

    contacto = ContactoEmergencia(
        usuario_id=usuario.id,
        nombre=nombre,
        telefono=telefono,
        parentesco=datos.parentesco.strip() or "Familiar",
    )
    db.add(contacto)
    db.commit()
    db.refresh(contacto)

    registrar_actividad(db, usuario.id, f"Agregó un contacto de emergencia: {nombre}")
    return {
        "success": True,
        "contacto": {
            "id": contacto.id,
            "nombre": contacto.nombre,
            "telefono": contacto.telefono,
            "parentesco": contacto.parentesco,
        },
    }


@app.delete("/api/emergencia/contactos/{contacto_id}")
def eliminar_contacto(
    contacto_id: int,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    contacto = db.scalar(
        select(ContactoEmergencia).where(
            ContactoEmergencia.id == contacto_id,
            ContactoEmergencia.usuario_id == usuario.id,
        )
    )
    if contacto is None:
        raise HTTPException(status_code=404, detail="Contacto no encontrado.")

    db.delete(contacto)
    db.commit()
    return {"success": True}


# ==========================
# QUIZ, MAPA Y CHAT (usuario)
# ==========================

@app.post("/api/quiz")
def guardar_resultado_quiz(
    datos: QuizDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    porcentaje = round((datos.puntaje / datos.total_preguntas) * 100) if datos.total_preguntas else 0

    db.add(ResultadoQuiz(
        usuario_id=usuario.id,
        quiz_slug=datos.quiz_slug,
        puntaje=datos.puntaje,
        total_preguntas=datos.total_preguntas,
        porcentaje=porcentaje,
    ))
    db.commit()

    registrar_actividad(db, usuario.id, f"Completó el quiz con {datos.puntaje}/{datos.total_preguntas}")
    return {"success": True}


@app.get("/api/quiz/resultados")
def resultados_quiz(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> list[dict]:
    filas = db.scalars(
        select(ResultadoQuiz)
        .where(ResultadoQuiz.usuario_id == usuario.id)
        .order_by(ResultadoQuiz.fecha.desc())
        .limit(20)
    ).all()
    return [
        {
            "quiz": r.quiz_slug,
            "puntaje": r.puntaje,
            "total_preguntas": r.total_preguntas,
            "porcentaje": r.porcentaje,
            "fecha": r.fecha.strftime("%d/%m/%Y %H:%M"),
        }
        for r in filas
    ]


@app.get("/api/lugares")
def obtener_lugares(usuario: Usuario = Depends(solo_rol("usuario"))) -> list:
    return []


@app.post("/api/lugares")
def guardar_lugar(datos: dict, usuario: Usuario = Depends(solo_rol("usuario"))) -> dict:
    return {"success": True, "mensaje": "Lugar recibido correctamente", "lugar": datos}


@app.post("/api/chat")
def chat_tecnoia(datos: ChatDatos, usuario: Usuario = Depends(solo_rol("usuario"))) -> dict:
    if not datos.mensaje:
        raise HTTPException(status_code=400, detail="El mensaje está vacío.")

    try:
        respuesta = get_cliente_openai().chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": PROMPT_SISTEMA},
                {"role": "user", "content": datos.mensaje},
            ],
        )
        return {"respuesta": respuesta.choices[0].message.content}
    except Exception:
        raise HTTPException(status_code=500, detail="Error al comunicarse con OpenAI.")


# ==========================
# PANEL ADMINISTRADOR
# ==========================

@app.get("/api/admin/resumen")
def resumen_admin(
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    usuarios = db.scalars(select(Usuario)).all()
    recientes = db.scalars(
        select(Actividad).order_by(Actividad.fecha.desc()).limit(10)
    ).all()

    return {
        "usuarios": len(usuarios),
        "activos": len([u for u in usuarios if u.estado == "activo"]),
        "administradores": len([u for u in usuarios if u.rol == "admin"]),
        "actividades": len(db.scalars(select(Actividad)).all()),
        "recientes": [vista_actividad(a) for a in recientes],
    }


@app.get("/api/admin/usuarios")
def listar_usuarios_admin(
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    usuarios = db.scalars(select(Usuario).order_by(Usuario.fecha_registro.desc())).all()
    return [vista_usuario(u) for u in usuarios]


@app.get("/api/admin/usuarios/{usuario_id}")
def detalle_usuario_admin(
    usuario_id: int,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    usuario = db.get(Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    actividades = db.scalars(
        select(Actividad)
        .where(Actividad.usuario_id == usuario.id)
        .order_by(Actividad.fecha.desc())
    ).all()

    return {
        "usuario": vista_usuario(usuario),
        "actividades": [vista_actividad(a) for a in actividades],
    }


@app.put("/api/admin/usuarios/{usuario_id}")
def editar_usuario_admin(
    usuario_id: int,
    datos: UsuarioEditar,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    usuario = db.get(Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    nombre = datos.nombre.strip()
    correo = datos.correo.strip().lower()
    if not nombre or not correo:
        raise HTTPException(status_code=400, detail="Nombre y correo son obligatorios.")

    # El administrador no puede desactivarse a sí mismo
    if usuario.id == admin.id and datos.estado == "inactivo":
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta de administrador.")

    otro = db.scalar(select(Usuario).where(Usuario.correo == correo, Usuario.id != usuario_id))
    if otro:
        raise HTTPException(status_code=409, detail="Ese correo ya está registrado por otro usuario.")

    if datos.telefono and datos.telefono.strip():
        telefono = normalizar_telefono(datos.telefono)
        otro_tel = db.scalar(select(Usuario).where(Usuario.telefono == telefono, Usuario.id != usuario_id))
        if otro_tel:
            raise HTTPException(status_code=409, detail="Ese celular ya está registrado por otro usuario.")
        usuario.telefono = telefono

    usuario.nombre = nombre
    usuario.correo = correo
    usuario.estado = datos.estado
    db.commit()

    registrar_actividad(db, admin.id, f"Editó al usuario {usuario.correo}")
    return vista_usuario(usuario)


@app.delete("/api/admin/usuarios/{usuario_id}")
def eliminar_usuario_admin(
    usuario_id: int,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    # El administrador no puede borrarse a sí mismo
    if usuario_id == admin.id:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia cuenta de administrador.")

    usuario = db.get(Usuario, usuario_id)
    if usuario is not None:
        db.delete(usuario)
        db.commit()
    return {"success": True}


@app.get("/api/admin/actividades")
def listar_actividades_admin(
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    actividades = db.scalars(select(Actividad).order_by(Actividad.fecha.desc())).all()
    return [vista_actividad(a) for a in actividades]


# ==========================
# LOGIN CON CELULAR (código por SMS)
# ==========================

OTP_MINUTOS = 5
OTP_MAX_INTENTOS = 5
OTP_ESPERA_SEGUNDOS = 60


class OtpSolicitarDatos(BaseModel):
    telefono: str


class OtpVerificarDatos(BaseModel):
    telefono: str
    codigo: str = Field(min_length=6, max_length=6)
    nombre: Optional[str] = None


def normalizar_telefono(raw: str) -> str:
    """Acepta 3001234567, 300 123 4567 o +57 300 123 4567 y devuelve +573001234567."""
    digitos = re.sub(r"\D", "", raw or "")
    if digitos.startswith("57") and len(digitos) == 12:
        digitos = digitos[2:]
    if len(digitos) != 10 or not digitos.startswith("3"):
        raise HTTPException(
            status_code=400,
            detail="Escribe un celular colombiano de 10 dígitos, por ejemplo 3001234567.",
        )
    return "+57" + digitos


def correo_interno(telefono: str) -> str:
    """Correo ficticio único para cuentas creadas solo con celular (la base lo exige)."""
    return f"cel{telefono.replace('+', '')}@tecnoguia.local"


def _hash_codigo(telefono: str, codigo: str) -> str:
    return hashlib.sha256(f"{SECRET_KEY}:{telefono}:{codigo}".encode("utf-8")).hexdigest()


def enviar_sms(telefono: str, texto: str) -> bool:
    """Envía el SMS con Twilio. Si no hay credenciales, devuelve False (modo prueba)."""
    sid = os.getenv("TWILIO_ACCOUNT_SID")
    token = os.getenv("TWILIO_AUTH_TOKEN")
    origen = os.getenv("TWILIO_FROM")
    if not (sid and token and origen):
        return False

    url = f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"
    datos = urllib.parse.urlencode({"To": telefono, "From": origen, "Body": texto}).encode("utf-8")
    credencial = base64.b64encode(f"{sid}:{token}".encode("utf-8")).decode("ascii")
    peticion = urllib.request.Request(url, data=datos, headers={"Authorization": f"Basic {credencial}"})
    with urllib.request.urlopen(peticion, timeout=15) as respuesta:
        return respuesta.status in (200, 201)


def respuesta_sesion(usuario: Usuario) -> dict:
    return {
        "access_token": crear_token(usuario),
        "token_type": "bearer",
        "usuario": {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "correo": usuario.correo,
            "rol": usuario.rol,
        },
        "redirect": "/administrador" if usuario.rol == "admin" else "/inicio-usuario",
    }


