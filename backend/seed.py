"""Carga inicial de la base de datos (no borra datos existentes).

Uso (con el venv activo, dentro de la carpeta backend):
    python seed.py

- Crea las tablas si no existen.
- Carga el catálogo de tutoriales y el quiz de redes sociales (data/catalogo.json).
- Crea el administrador y un usuario de prueba si los defines en .env
  (solo si ese celular todavía no existe):

    ADMIN_TELEFONO=3001234567
    ADMIN_CONTRASENA=tu_clave_de_admin
    PRUEBA_TELEFONO=3007654321
    PRUEBA_CONTRASENA=clave_de_prueba
"""
import json
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import select
from werkzeug.security import generate_password_hash

from database import SessionLocal, init_db
from models import Tutorial, Usuario

load_dotenv()

CATALOGO = Path(__file__).parent / "data" / "catalogo.json"

# El quiz se guarda como un tutorial más para poder registrar su progreso
QUIZ = {
    "slug": "quiz_redes_sociales",
    "red": "General",
    "titulo": "Quiz de redes sociales",
    "descripcion": "Pon a prueba lo que aprendiste sobre Instagram, Facebook, TikTok, WhatsApp y YouTube.",
}


def normalizar_telefono(raw: str) -> str:
    digitos = re.sub(r"\D", "", raw or "")
    if digitos.startswith("57") and len(digitos) == 12:
        digitos = digitos[2:]
    if len(digitos) != 10 or not digitos.startswith("3"):
        raise ValueError(f"Celular no válido: {raw!r}")
    return "+57" + digitos


def crear_cuenta_inicial(db, prefijo: str, nombre: str, rol: str) -> None:
    """Crea una cuenta con celular y contraseña tomados de .env (si aún no existe)."""
    telefono_raw = os.getenv(f"{prefijo}_TELEFONO", "").strip()
    clave = os.getenv(f"{prefijo}_CONTRASENA", "")
    if not telefono_raw or not clave:
        return

    telefono = normalizar_telefono(telefono_raw)
    if db.scalar(select(Usuario).where(Usuario.telefono == telefono)) is not None:
        print(f"{nombre}: ya existe la cuenta {telefono}, no se modificó.")
        return

    correo = f"cel{telefono.replace('+', '')}@tecnoguia.local"
    db.add(Usuario(
        nombre=nombre,
        correo=correo,
        telefono=telefono,
        contrasena_hash=generate_password_hash(clave),
        rol=rol,
        estado="activo",
    ))
    db.commit()
    print(f"{nombre} creado con celular {telefono} (rol: {rol}).")


def seed() -> None:
    init_db()
    datos = json.loads(CATALOGO.read_text(encoding="utf-8"))
    entradas = datos["tutoriales"] + [QUIZ]

    with SessionLocal() as db:
        existentes = {t.slug: t for t in db.scalars(select(Tutorial)).all()}
        for orden, item in enumerate(entradas, start=1):
            if item["slug"] in existentes:
                t = existentes[item["slug"]]
                t.titulo, t.descripcion, t.orden = item["titulo"], item["descripcion"], orden
            else:
                db.add(Tutorial(
                    slug=item["slug"],
                    titulo=item["titulo"],
                    descripcion=item["descripcion"],
                    icono=item.get("red"),
                    orden=orden,
                ))
        db.commit()

        crear_cuenta_inicial(db, "ADMIN", "Administrador", "admin")
        crear_cuenta_inicial(db, "PRUEBA", "Usuario de prueba", "usuario")

    print(f"Datos iniciales listos: {len(entradas)} tutoriales/quiz.")


if __name__ == "__main__":
    seed()
