# database.py
import os
from collections.abc import Generator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv()

ARCHIVO_BD = Path(__file__).resolve().parent / "tecnoguia.db"
DB_URL = os.getenv("DB_URL")

DATABASE_URL = DB_URL if DB_URL else f"sqlite:///{ARCHIVO_BD.as_posix()}"
argumentos = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=argumentos)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def sincronizar_columnas() -> list[str]:
    """Agrega columnas que models.py tiene y la base no, sin borrar datos."""
    import models  # noqa: F401

    agregadas: list[str] = []
    inspector = inspect(engine)
    with engine.begin() as conexion:
        for tabla in Base.metadata.sorted_tables:
            if not inspector.has_table(tabla.name):
                continue
            existentes = {c["name"] for c in inspector.get_columns(tabla.name)}
            for columna in tabla.columns:
                if columna.name in existentes:
                    continue
                tipo = columna.type.compile(dialect=engine.dialect)
                conexion.exec_driver_sql(
                    f'ALTER TABLE `{tabla.name}` ADD COLUMN `{columna.name}` {tipo}'
                )
                agregadas.append(f"{tabla.name}.{columna.name}")
    return agregadas


def init_db() -> None:
    import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    for columna in sincronizar_columnas():
        print(f"[BD] columna agregada: {columna}")