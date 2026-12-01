from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    correo: Mapped[str] = mapped_column(String(150), unique=True, index=True, nullable=False)
    telefono: Mapped[Optional[str]] = mapped_column(String(13), unique=True, index=True, nullable=True)  # +573001234567
    contrasena_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    rol: Mapped[str] = mapped_column(String(20), nullable=False, default="usuario")
    estado: Mapped[str] = mapped_column(String(20), nullable=False, default="activo")
    fecha_registro: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    # Recuperación de contraseña por SMS
    codigo_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    codigo_expira: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    codigo_intentos: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    codigo_enviado_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)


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
    icono: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # nombre de un icono permitido
    duracion: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    resumen: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    seguridad: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    orden: Mapped[int] = mapped_column(Integer, default=0)
    publicado: Mapped[bool] = mapped_column(Boolean, default=True)
    creado_por_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    pasos: Mapped[list["PasoTutorial"]] = relationship(
        back_populates="tutorial",
        cascade="all, delete-orphan",
        order_by="PasoTutorial.numero",
    )


class PasoTutorial(Base):
    __tablename__ = "pasos_tutorial"
    __table_args__ = (UniqueConstraint("tutorial_id", "numero"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    tutorial_id: Mapped[int] = mapped_column(ForeignKey("tutoriales.id", ondelete="CASCADE"), nullable=False)
    numero: Mapped[int] = mapped_column(Integer, nullable=False)
    texto: Mapped[str] = mapped_column(Text, nullable=False)
    practica: Mapped[str] = mapped_column(Text, nullable=False)

    tutorial: Mapped["Tutorial"] = relationship(back_populates="pasos")


class ProgresoUsuario(Base):
    __tablename__ = "progreso_usuario"
    __table_args__ = (UniqueConstraint("usuario_id", "tutorial_id"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    tutorial_id: Mapped[int] = mapped_column(ForeignKey("tutoriales.id", ondelete="CASCADE"), nullable=False)
    estado: Mapped[str] = mapped_column(String(20), default="no_iniciado")
    porcentaje: Mapped[int] = mapped_column(Integer, default=0)
    puntaje: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    fecha_actualizacion: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )


# ==========================
# QUIZZES
# ==========================

class Quiz(Base):
    __tablename__ = "quizzes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    titulo: Mapped[str] = mapped_column(String(150), nullable=False)
    descripcion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    publicado: Mapped[bool] = mapped_column(Boolean, default=True)
    creado_por_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    preguntas: Mapped[list["PreguntaQuiz"]] = relationship(
        back_populates="quiz",
        cascade="all, delete-orphan",
        order_by="PreguntaQuiz.orden",
    )


class PreguntaQuiz(Base):
    __tablename__ = "preguntas_quiz"
    __table_args__ = (UniqueConstraint("quiz_id", "orden"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    quiz_id: Mapped[int] = mapped_column(ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    tema: Mapped[str] = mapped_column(String(50), nullable=False)
    orden: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    texto: Mapped[str] = mapped_column(Text, nullable=False)
    explicacion: Mapped[str] = mapped_column(Text, nullable=False, default="")

    quiz: Mapped["Quiz"] = relationship(back_populates="preguntas")
    respuestas: Mapped[list["RespuestaQuiz"]] = relationship(
        back_populates="pregunta",
        cascade="all, delete-orphan",
        order_by="RespuestaQuiz.orden",
    )


class RespuestaQuiz(Base):
    __tablename__ = "respuestas_quiz"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    pregunta_id: Mapped[int] = mapped_column(ForeignKey("preguntas_quiz.id", ondelete="CASCADE"), nullable=False)
    texto: Mapped[str] = mapped_column(String(255), nullable=False)
    es_correcta: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    orden: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    pregunta: Mapped["PreguntaQuiz"] = relationship(back_populates="respuestas")


class ResultadoQuiz(Base):
    __tablename__ = "resultados_quiz"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    quiz_id: Mapped[int] = mapped_column(ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    puntaje: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_preguntas: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    porcentaje: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class RespuestaUsuario(Base):
    """Una fila por pregunta respondida en cada intento.

    es_correcta se copia al momento de responder, así el historial no cambia
    si después se corrige la respuesta en el catálogo.
    """

    __tablename__ = "respuestas_usuario"
    __table_args__ = (UniqueConstraint("resultado_id", "pregunta_id"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    resultado_id: Mapped[int] = mapped_column(ForeignKey("resultados_quiz.id", ondelete="CASCADE"), nullable=False)
    pregunta_id: Mapped[int] = mapped_column(ForeignKey("preguntas_quiz.id", ondelete="CASCADE"), nullable=False)
    respuesta_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("respuestas_quiz.id", ondelete="SET NULL"), nullable=True
    )
    es_correcta: Mapped[bool] = mapped_column(Boolean, nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


# ==========================
# ACTIVIDAD Y CONTACTOS
# ==========================

class Actividad(Base):
    __tablename__ = "actividades"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    accion: Mapped[str] = mapped_column(String(255), nullable=False)
    fecha: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    usuario: Mapped["Usuario"] = relationship()


class ContactoEmergencia(Base):
    __tablename__ = "contactos_emergencia"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    telefono: Mapped[str] = mapped_column(String(30), nullable=False)
    parentesco: Mapped[str] = mapped_column(String(50), default="Familiar")
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


# ==========================
# CÓDIGOS OTP
# ==========================

class CodigoOTP(Base):
    __tablename__ = "codigos_otp"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    telefono: Mapped[str] = mapped_column(String(13), nullable=False, index=True)
    codigo_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    creado: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    expira: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    intentos: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    usado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)