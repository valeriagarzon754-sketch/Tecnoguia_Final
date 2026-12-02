import base64
import hashlib
import logging
import os
import re
import secrets
import urllib.parse
import urllib.request
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal, Optional

import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Response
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
    LugarGuardado,
    PreferenciasUsuario,
    PreguntaQuiz,
    ProgresoUsuario,
    Quiz,
    ResultadoQuiz,
    RespuestaQuiz,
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
        # Huella de la contraseña actual: si la contraseña cambia, el token deja de servir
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
# ESQUEMAS (datos que recibe la API)
# ==========================

class LoginDatos(BaseModel):
    telefono: str
    contrasena: str


class RegistroDatos(BaseModel):
    nombre: str
    telefono: str
    contrasena: str = Field(min_length=6)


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
    quiz_slug: str = "quiz_redes_sociales"


class UsuarioEditar(BaseModel):
    nombre: str
    estado: Literal["activo", "inactivo"]
    telefono: Optional[str] = None


# ==========================
# FUNCIONES AUXILIARES (vistas)
# ==========================

def vista_usuario(u: Usuario) -> dict:
    return {
        "id": u.id,
        "nombre": u.nombre,
        "telefono": u.telefono,
        "rol": "Administrador" if u.rol == "admin" else "Usuario",
        "rol_codigo": u.rol,
        "estado": u.estado,
        "fechaRegistro": u.fecha_registro.strftime("%d/%m/%Y"),
    }


def vista_actividad(a: Actividad) -> dict:
    return {
        "usuario": a.usuario.nombre,
        "telefono": a.usuario.telefono,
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
            "telefono": usuario.telefono,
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

    # El rol no se recibe del cliente: todo registro nuevo es "usuario"
    nuevo = Usuario(
        nombre=nombre,
        correo=correo_interno(telefono),  # la columna es NOT NULL y UNIQUE; no se expone en la API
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
    # Token de un solo uso para el endpoint de restablecer contraseña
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

    # El token solo sirve una vez: si la contraseña ya cambió, la huella no coincide
    if payload.get("huella") != usuario.contrasena_hash[-12:]:
        raise HTTPException(status_code=400, detail="El enlace de recuperación ya fue usado.")

    usuario.contrasena_hash = generate_password_hash(datos.contrasena)
    db.commit()
    registrar_actividad(db, usuario.id, "Restableció su contraseña")
    return {"mensaje": "Contraseña actualizada correctamente."}


@app.get("/api/auth/yo")
def datos_sesion(usuario: Usuario = Depends(usuario_actual)) -> dict:
    return {"id": usuario.id, "nombre": usuario.nombre, "telefono": usuario.telefono, "rol": usuario.rol}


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
# QUIZ Y CHAT CON IA (usuario)
# ==========================

@app.post("/api/quiz")
def guardar_resultado_quiz(
    datos: QuizDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    quiz = db.scalar(select(Quiz).where(Quiz.slug == datos.quiz_slug))
    if quiz is None:
        raise HTTPException(
            status_code=404,
            detail=f"El quiz '{datos.quiz_slug}' no existe en la tabla quizzes.",
        )

    porcentaje = round((datos.puntaje / datos.total_preguntas) * 100) if datos.total_preguntas else 0
    db.add(ResultadoQuiz(
        usuario_id=usuario.id,
        quiz_id=quiz.id,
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
            "quiz": r.quiz.slug,
            "puntaje": r.puntaje,
            "total_preguntas": r.total_preguntas,
            "porcentaje": r.porcentaje,
            "fecha": r.fecha.strftime("%d/%m/%Y %H:%M"),
        }
        for r in filas
    ]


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
    if not nombre:
        raise HTTPException(status_code=400, detail="El nombre es obligatorio.")

    # El administrador no puede desactivarse a sí mismo
    if usuario.id == admin.id and datos.estado == "inactivo":
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta de administrador.")

    if datos.telefono and datos.telefono.strip():
        telefono = normalizar_telefono(datos.telefono)
        otro_tel = db.scalar(select(Usuario).where(Usuario.telefono == telefono, Usuario.id != usuario_id))
        if otro_tel:
            raise HTTPException(status_code=409, detail="Ese celular ya está registrado por otro usuario.")
        usuario.telefono = telefono

    usuario.nombre = nombre
    usuario.estado = datos.estado
    db.commit()

    registrar_actividad(db, admin.id, f"Editó al usuario {usuario.telefono}")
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
# TUTORIALES (administrador)
# ==========================

class TutorialDatos(BaseModel):
    slug: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9_-]+$")
    titulo: str = Field(min_length=1, max_length=150)
    red: str = Field(default="General", max_length=50)
    descripcion: Optional[str] = None
    icono: Optional[str] = Field(default=None, max_length=50)
    duracion: Optional[str] = Field(default=None, max_length=30)
    resumen: Optional[str] = None
    seguridad: Optional[str] = None
    orden: int = 0
    publicado: bool = True


def _tutorial_a_dict(t: Tutorial) -> dict:
    return {
        "id": t.id,
        "slug": t.slug,
        "titulo": t.titulo,
        "red": t.red,
        "descripcion": t.descripcion,
        "icono": t.icono,
        "duracion": t.duracion,
        "resumen": t.resumen,
        "seguridad": t.seguridad,
        "orden": t.orden,
        "publicado": t.publicado,
        "fecha_creacion": t.fecha_creacion,
    }


@app.get("/api/admin/tutoriales")
def admin_listar_tutoriales(
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    tutoriales = db.scalars(select(Tutorial).order_by(Tutorial.orden, Tutorial.id)).all()
    return [_tutorial_a_dict(t) for t in tutoriales]


@app.post("/api/admin/tutoriales", status_code=201)
def admin_crear_tutorial(
    datos: TutorialDatos,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    if db.scalar(select(Tutorial).where(Tutorial.slug == datos.slug)):
        raise HTTPException(status_code=409, detail="Ya existe un tutorial con ese slug.")

    tutorial = Tutorial(**datos.model_dump(), creado_por_id=admin.id)
    db.add(tutorial)
    db.commit()
    db.refresh(tutorial)
    return _tutorial_a_dict(tutorial)


@app.delete("/api/admin/tutoriales/{tutorial_id}", status_code=204)
def admin_eliminar_tutorial(
    tutorial_id: int,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> Response:
    tutorial = db.get(Tutorial, tutorial_id)
    if not tutorial:
        raise HTTPException(status_code=404, detail="Tutorial no encontrado.")

    db.delete(tutorial)
    db.commit()
    return Response(status_code=204)


# ==========================
# QUIZZES (administrador)
# ==========================

class RespuestaDatos(BaseModel):
    texto: str = Field(min_length=1, max_length=255)
    es_correcta: bool = False
    orden: int = 0


class PreguntaDatos(BaseModel):
    quiz_slug: str = Field(min_length=1, max_length=50, pattern=r"^[a-z0-9_-]+$")
    tema: str = Field(min_length=1, max_length=50)
    orden: int = Field(ge=0)
    texto: str = Field(min_length=1)
    explicacion: str = Field(min_length=1)
    respuestas: list[RespuestaDatos] = Field(min_length=2, max_length=6)


@app.get("/api/admin/quizzes")
def admin_listar_quizzes(
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    quizzes = db.scalars(select(Quiz).order_by(Quiz.slug)).all()
    return [
        {
            "quiz_slug": q.slug,
            "titulo": q.titulo,
            "total_preguntas": len(q.preguntas),
        }
        for q in quizzes
    ]


@app.post("/api/admin/preguntas", status_code=201)
def admin_crear_pregunta(
    datos: PreguntaDatos,
    admin: Usuario = Depends(solo_rol("admin")),
    db: Session = Depends(get_db),
) -> dict:
    if sum(1 for r in datos.respuestas if r.es_correcta) != 1:
        raise HTTPException(status_code=400, detail="Marca exactamente una respuesta como correcta.")
    if any(not r.texto.strip() for r in datos.respuestas):
        raise HTTPException(status_code=400, detail="Todas las respuestas deben tener texto.")

    quiz = db.scalar(select(Quiz).where(Quiz.slug == datos.quiz_slug))
    if quiz is None:
        quiz = Quiz(
            slug=datos.quiz_slug,
            titulo=datos.quiz_slug.replace("_", " ").capitalize(),
            creado_por_id=admin.id,
        )
        db.add(quiz)
        db.flush()

    if db.scalar(
        select(PreguntaQuiz).where(PreguntaQuiz.quiz_id == quiz.id, PreguntaQuiz.orden == datos.orden)
    ):
        raise HTTPException(
            status_code=409,
            detail=f"Ya existe la pregunta {datos.orden} en el quiz '{datos.quiz_slug}'.",
        )

    pregunta = PreguntaQuiz(
        quiz_id=quiz.id,
        tema=datos.tema.strip(),
        orden=datos.orden,
        texto=datos.texto.strip(),
        explicacion=datos.explicacion.strip(),
    )
    for r in datos.respuestas:
        pregunta.respuestas.append(RespuestaQuiz(
            texto=r.texto.strip(),
            es_correcta=r.es_correcta,
            orden=r.orden,
        ))

    db.add(pregunta)
    db.commit()
    db.refresh(pregunta)

    registrar_actividad(db, admin.id, f"Agregó la pregunta {datos.orden} al quiz {datos.quiz_slug}")
    return {"id": pregunta.id, "quiz_slug": quiz.slug, "orden": pregunta.orden}


# ==========================
# OTP (SMS) Y HELPERS DE TELÉFONO
# ==========================

OTP_MINUTOS = 5
OTP_MAX_INTENTOS = 5
OTP_ESPERA_SEGUNDOS = 60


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
    """Valor técnico para la columna correo (NOT NULL y UNIQUE). No se muestra en la API."""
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


# ==========================
# PREFERENCIAS (usuario)
# ==========================

class PreferenciasDatos(BaseModel):
    tamano_texto: Optional[int] = Field(default=None, ge=50, le=200)
    modo_oscuro: Optional[bool] = None
    comandos_voz: Optional[bool] = None
    leer_en_voz: Optional[bool] = None
    notificaciones: Optional[bool] = None


def _preferencias_de(db: Session, usuario: Usuario) -> PreferenciasUsuario:
    prefs = db.get(PreferenciasUsuario, usuario.id)
    if prefs is None:
        prefs = PreferenciasUsuario(usuario_id=usuario.id)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs


def _preferencias_a_dict(p: PreferenciasUsuario) -> dict:
    return {
        "tamano_texto": p.tamano_texto,
        "modo_oscuro": p.modo_oscuro,
        "comandos_voz": p.comandos_voz,
        "leer_en_voz": p.leer_en_voz,
        "notificaciones": p.notificaciones,
    }


@app.get("/api/preferencias")
def ver_preferencias(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    return _preferencias_a_dict(_preferencias_de(db, usuario))


@app.put("/api/preferencias")
def actualizar_preferencias(
    datos: PreferenciasDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    prefs = _preferencias_de(db, usuario)
    for campo, valor in datos.model_dump(exclude_none=True).items():
        setattr(prefs, campo, valor)
    db.commit()
    db.refresh(prefs)
    return _preferencias_a_dict(prefs)


# ==========================
# LUGARES GUARDADOS (usuario)
# ==========================

class LugarDatos(BaseModel):
    nombre: str = Field(min_length=1, max_length=150)
    categoria: Optional[str] = Field(default=None, max_length=50)
    direccion: Optional[str] = Field(default=None, max_length=255)
    latitud: float = Field(ge=-90, le=90)
    longitud: float = Field(ge=-180, le=180)


def _lugar_a_dict(l: LugarGuardado) -> dict:
    return {
        "id": l.id,
        "nombre": l.nombre,
        "categoria": l.categoria,
        "direccion": l.direccion,
        "latitud": float(l.latitud),
        "longitud": float(l.longitud),
        "fecha_creacion": l.fecha_creacion.strftime("%d/%m/%Y %H:%M"),
    }


@app.get("/api/lugares")
def listar_lugares(
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> list[dict]:
    lugares = db.scalars(
        select(LugarGuardado)
        .where(LugarGuardado.usuario_id == usuario.id)
        .order_by(LugarGuardado.fecha_creacion.desc())
    ).all()
    return [_lugar_a_dict(l) for l in lugares]


@app.post("/api/lugares", status_code=201)
def guardar_lugar(
    datos: LugarDatos,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    lugar = LugarGuardado(
        usuario_id=usuario.id,
        nombre=datos.nombre.strip(),
        categoria=datos.categoria,
        direccion=datos.direccion,
        latitud=Decimal(str(datos.latitud)),
        longitud=Decimal(str(datos.longitud)),
    )
    db.add(lugar)
    db.commit()
    db.refresh(lugar)
    registrar_actividad(db, usuario.id, f"Guardó el lugar: {lugar.nombre}")
    return _lugar_a_dict(lugar)


@app.delete("/api/lugares/{lugar_id}")
def eliminar_lugar(
    lugar_id: int,
    usuario: Usuario = Depends(solo_rol("usuario")),
    db: Session = Depends(get_db),
) -> dict:
    lugar = db.scalar(
        select(LugarGuardado).where(
            LugarGuardado.id == lugar_id,
            LugarGuardado.usuario_id == usuario.id,
        )
    )
    if lugar is None:
        raise HTTPException(status_code=404, detail="Lugar no encontrado.")
    db.delete(lugar)
    db.commit()
    return {"success": True}


# ==========================
# TÍTULOS PARA /docs
# ==========================

TITULOS_RUTAS = {
    ("GET", "/"): "Inicio de la API",
    ("GET", "/api/health"): "Estado del servidor",

    # Autenticación
    ("POST", "/api/auth/login"): "Iniciar sesión",
    ("POST", "/api/auth/registro"): "Registrar usuario",
    ("POST", "/api/auth/recuperar/telefono/solicitar"): "Pedir código de recuperación por SMS",
    ("POST", "/api/auth/recuperar/telefono/verificar"): "Verificar código de recuperación",
    ("POST", "/api/auth/recuperar/restablecer"): "Restablecer contraseña",
    ("GET", "/api/auth/yo"): "Datos de la sesión actual",

    # Tutoriales y progreso
    ("GET", "/api/tutoriales"): "Listar tutoriales con mi progreso",
    ("GET", "/api/progreso"): "Ver mi progreso",
    ("POST", "/api/progreso"): "Guardar progreso de un tutorial",

    # Contactos de emergencia
    ("GET", "/api/emergencia/contactos"): "Listar mis contactos de emergencia",
    ("POST", "/api/emergencia/contactos"): "Agregar contacto de emergencia",
    ("DELETE", "/api/emergencia/contactos/{contacto_id}"): "Eliminar contacto de emergencia",

    # Quiz y chat con IA
    ("POST", "/api/quiz"): "Guardar resultado de un quiz",
    ("GET", "/api/quiz/resultados"): "Ver mis resultados de quiz",
    ("POST", "/api/chat"): "Preguntar a TecnoIA (OpenAI)",

    # Preferencias
    ("GET", "/api/preferencias"): "Ver mis preferencias",
    ("PUT", "/api/preferencias"): "Cambiar mis preferencias",

    # Lugares guardados
    ("GET", "/api/lugares"): "Listar mis lugares guardados",
    ("POST", "/api/lugares"): "Guardar un lugar",
    ("DELETE", "/api/lugares/{lugar_id}"): "Eliminar un lugar guardado",

    # Administrador: resumen y usuarios
    ("GET", "/api/admin/resumen"): "Admin: resumen general",
    ("GET", "/api/admin/usuarios"): "Admin: listar usuarios",
    ("GET", "/api/admin/usuarios/{usuario_id}"): "Admin: ver detalle de usuario",
    ("PUT", "/api/admin/usuarios/{usuario_id}"): "Admin: editar usuario",
    ("DELETE", "/api/admin/usuarios/{usuario_id}"): "Admin: eliminar usuario",
    ("GET", "/api/admin/actividades"): "Admin: listar actividades",

    # Administrador: tutoriales y quizzes
    ("GET", "/api/admin/tutoriales"): "Admin: listar tutoriales",
    ("POST", "/api/admin/tutoriales"): "Admin: crear tutorial",
    ("DELETE", "/api/admin/tutoriales/{tutorial_id}"): "Admin: eliminar tutorial",
    ("GET", "/api/admin/quizzes"): "Admin: listar quizzes",
    ("POST", "/api/admin/preguntas"): "Admin: crear pregunta de quiz",
}

for ruta in app.routes:
    for metodo in getattr(ruta, "methods", set()):
        titulo = TITULOS_RUTAS.get((metodo, ruta.path))
        if titulo:
            ruta.summary = titulo