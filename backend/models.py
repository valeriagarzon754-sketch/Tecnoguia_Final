from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


# ==========================
# USUARIOS Y ACCESO
# ==========================

class Usuario(Base):
    __tablename__ = "usuarios"
    __table_args__ = (
        CheckConstraint("rol IN ('usuario', 'admin')", name="ck_usuarios_rol"),
        CheckConstraint("estado IN ('activo', 'inactivo')", name="ck_usuarios_estado"),
        CheckConstraint("telefono REGEXP '^[+]573[0-9]{9}$'", name="ck_usuarios_telefono"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    correo: Mapped[str] = mapped_column(String(150), unique=True, index=True, nullable=False)
    telefono: Mapped[str] = mapped_column(String(13), unique=True, index=True, nullable=False)  # +573001234567
    contrasena_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    rol: Mapped[str] = mapped_column(String(20), nullable=False, default="usuario")
    estado: Mapped[str] = mapped_column(String(20), nullable=False, default="activo")
    fecha_registro: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    # Agregada con ALTER TABLE en el script
    codigo_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    preferencias: Mapped[Optional["PreferenciasUsuario"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan", uselist=False
    )
    progreso: Mapped[list["ProgresoUsuario"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    resultados: Mapped[list["ResultadoQuiz"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    actividades: Mapped[list["Actividad"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    contactos: Mapped[list["ContactoEmergencia"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    lugares: Mapped[list["LugarGuardado"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    mensajes: Mapped[list["MensajeChat"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )
    juegos_vistos: Mapped[list["JuegoVisto"]] = relationship(
        back_populates="usuario", cascade="all, delete-orphan"
    )


class CodigoOTP(Base):
    __tablename__ = "codigos_otp"
    __table_args__ = (
        CheckConstraint("usado IN (0, 1)", name="ck_otp_usado"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    telefono: Mapped[str] = mapped_column(String(13), nullable=False, index=True)
    codigo_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    creado: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    expira: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    intentos: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    usado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class PreferenciasUsuario(Base):
    __tablename__ = "preferencias_usuario"
    __table_args__ = (
        CheckConstraint("tamano_texto BETWEEN 50 AND 200", name="ck_pref_tamano"),
    )

    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), primary_key=True
    )
    tamano_texto: Mapped[int] = mapped_column(Integer, nullable=False, default=100)
    modo_oscuro: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    comandos_voz: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    leer_en_voz: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    notificaciones: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    fecha_actualizacion: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )

    usuario: Mapped["Usuario"] = relationship(back_populates="preferencias")


# ==========================
# TUTORIALES
# ==========================

class Tutorial(Base):
    __tablename__ = "tutoriales"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    titulo: Mapped[str] = mapped_column(String(150), nullable=False)
    red: Mapped[str] = mapped_column(String(50), nullable=False, default="General")
    descripcion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icono: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    duracion: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    resumen: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    seguridad: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    orden: Mapped[int] = mapped_column(Integer, nullable=False, default=0, index=True)
    publicado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    creado_por_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    pasos: Mapped[list["PasoTutorial"]] = relationship(
        back_populates="tutorial",
        cascade="all, delete-orphan",
        order_by="PasoTutorial.numero",
    )
    progreso: Mapped[list["ProgresoUsuario"]] = relationship(
        back_populates="tutorial", cascade="all, delete-orphan"
    )


class PasoTutorial(Base):
    __tablename__ = "pasos_tutorial"
    __table_args__ = (
        UniqueConstraint("tutorial_id", "numero", name="uq_paso_tutorial"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    tutorial_id: Mapped[int] = mapped_column(
        ForeignKey("tutoriales.id", ondelete="CASCADE"), nullable=False
    )
    numero: Mapped[int] = mapped_column(Integer, nullable=False)
    texto: Mapped[str] = mapped_column(Text, nullable=False)
    practica: Mapped[str] = mapped_column(Text, nullable=False)

    tutorial: Mapped["Tutorial"] = relationship(back_populates="pasos")


class ProgresoUsuario(Base):
    __tablename__ = "progreso_usuario"
    __table_args__ = (
        UniqueConstraint("usuario_id", "tutorial_id", name="uq_progreso_usuario"),
        CheckConstraint(
            "estado IN ('no_iniciado', 'en_progreso', 'completado')",
            name="ck_progreso_estado",
        ),
        CheckConstraint("porcentaje BETWEEN 0 AND 100", name="ck_progreso_porcentaje"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False
    )
    tutorial_id: Mapped[int] = mapped_column(
        ForeignKey("tutoriales.id", ondelete="CASCADE"), nullable=False
    )
    estado: Mapped[str] = mapped_column(String(20), nullable=False, default="no_iniciado")
    porcentaje: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    puntaje: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    fecha_actualizacion: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )

    usuario: Mapped["Usuario"] = relationship(back_populates="progreso")
    tutorial: Mapped["Tutorial"] = relationship(back_populates="progreso")


# ==========================
# QUIZZES
# ==========================

class Quiz(Base):
    __tablename__ = "quizzes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    titulo: Mapped[str] = mapped_column(String(150), nullable=False)
    descripcion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    publicado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    creado_por_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    preguntas: Mapped[list["PreguntaQuiz"]] = relationship(
        back_populates="quiz",
        cascade="all, delete-orphan",
        order_by="PreguntaQuiz.orden",
    )
    resultados: Mapped[list["ResultadoQuiz"]] = relationship(
        back_populates="quiz", cascade="all, delete-orphan"
    )


class PreguntaQuiz(Base):
    __tablename__ = "preguntas_quiz"
    __table_args__ = (
        UniqueConstraint("quiz_id", "orden", name="uq_pregunta_orden"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    quiz_id: Mapped[int] = mapped_column(
        ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False
    )
    tema: Mapped[str] = mapped_column(String(50), nullable=False)
    orden: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    texto: Mapped[str] = mapped_column(Text, nullable=False)
    explicacion: Mapped[str] = mapped_column(Text, nullable=False)

    quiz: Mapped["Quiz"] = relationship(back_populates="preguntas")
    respuestas: Mapped[list["RespuestaQuiz"]] = relationship(
        back_populates="pregunta",
        cascade="all, delete-orphan",
        order_by="RespuestaQuiz.orden",
    )


class RespuestaQuiz(Base):
    __tablename__ = "respuestas_quiz"
    __table_args__ = (
        UniqueConstraint("pregunta_id", "orden", name="uq_respuesta_orden"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    pregunta_id: Mapped[int] = mapped_column(
        ForeignKey("preguntas_quiz.id", ondelete="CASCADE"), nullable=False
    )
    texto: Mapped[str] = mapped_column(String(255), nullable=False)
    es_correcta: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    orden: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    pregunta: Mapped["PreguntaQuiz"] = relationship(back_populates="respuestas")


class ResultadoQuiz(Base):
    __tablename__ = "resultados_quiz"
    __table_args__ = (
        CheckConstraint("puntaje >= 0 AND puntaje <= total_preguntas", name="ck_resultados_puntaje"),
        CheckConstraint("porcentaje BETWEEN 0 AND 100", name="ck_resultados_porcentaje"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False
    )
    quiz_id: Mapped[int] = mapped_column(
        ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False
    )
    puntaje: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_preguntas: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    porcentaje: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship(back_populates="resultados")
    quiz: Mapped["Quiz"] = relationship(back_populates="resultados")
    respuestas: Mapped[list["RespuestaUsuario"]] = relationship(
        back_populates="resultado", cascade="all, delete-orphan"
    )


class RespuestaUsuario(Base):
    """Una fila por pregunta respondida en cada intento.

    es_correcta se copia al momento de responder, así el historial no cambia
    si después se corrige la respuesta en el catálogo.
    """

    __tablename__ = "respuestas_usuario"
    __table_args__ = (
        UniqueConstraint("resultado_id", "pregunta_id", name="uq_respuesta_intento"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    resultado_id: Mapped[int] = mapped_column(
        ForeignKey("resultados_quiz.id", ondelete="CASCADE"), nullable=False
    )
    pregunta_id: Mapped[int] = mapped_column(
        ForeignKey("preguntas_quiz.id", ondelete="CASCADE"), nullable=False
    )
    respuesta_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("respuestas_quiz.id", ondelete="SET NULL"), nullable=True
    )
    es_correcta: Mapped[bool] = mapped_column(Boolean, nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    resultado: Mapped["ResultadoQuiz"] = relationship(back_populates="respuestas")


# ==========================
# ACTIVIDAD Y CONTACTOS
# ==========================

class Actividad(Base):
    __tablename__ = "actividades"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False, index=True
    )
    accion: Mapped[str] = mapped_column(String(255), nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)

    usuario: Mapped["Usuario"] = relationship(back_populates="actividades")


class ContactoEmergencia(Base):
    __tablename__ = "contactos_emergencia"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False, index=True
    )
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    telefono: Mapped[str] = mapped_column(String(30), nullable=False)
    parentesco: Mapped[str] = mapped_column(String(50), nullable=False, default="Familiar")
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship(back_populates="contactos")


# ==========================
# MAPA
# ==========================

class LugarGuardado(Base):
    __tablename__ = "lugares_guardados"
    __table_args__ = (
        CheckConstraint("latitud BETWEEN -90 AND 90", name="ck_lugares_latitud"),
        CheckConstraint("longitud BETWEEN -180 AND 180", name="ck_lugares_longitud"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False, index=True
    )
    nombre: Mapped[str] = mapped_column(String(150), nullable=False)
    categoria: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    direccion: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    latitud: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    longitud: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship(back_populates="lugares")


# ==========================
# OPCIONALES (Chat y Juegos)
# ==========================

class MensajeChat(Base):
    __tablename__ = "mensajes_chat"
    __table_args__ = (
        CheckConstraint("rol IN ('usuario', 'asistente')", name="ck_chat_rol"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False, index=True
    )
    rol: Mapped[str] = mapped_column(String(10), nullable=False)
    contenido: Mapped[str] = mapped_column(Text, nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)

    usuario: Mapped["Usuario"] = relationship(back_populates="mensajes")


class JuegoVisto(Base):
    __tablename__ = "juegos_vistos"
    __table_args__ = (
        UniqueConstraint("usuario_id", "juego", name="uq_juego_usuario"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False
    )
    juego: Mapped[str] = mapped_column(String(50), nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship(back_populates="juegos_vistos")