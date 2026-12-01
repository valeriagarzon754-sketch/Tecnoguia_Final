import os
from collections.abc import Generator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv()

# Por defecto la base es un archivo SQLite (tecnoguia.db) junto a este archivo:
# no hay que instalar ni encender ningún servidor de base de datos.
# Si quieres usar MySQL, define DB_URL en .env, por ejemplo:
#   DB_URL=mysql+pymysql://root:clave@127.0.0.1:3306/tecnoguia_db
ARCHIVO_BD = Path(__file__).resolve().parent / "tecnoguia.db"
DB_URL = os.getenv("DB_URL")

if DB_URL:
    DATABASE_URL = DB_URL
else:
    DATABASE_URL = f"sqlite:///{ARCHIVO_BD.as_posix()}"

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


def _valor_sql_para_filas_existentes(columna) -> str:
    """Valor con que se llenan las filas que ya existían en una columna NOT NULL nueva."""
    tipo = str(columna.type).upper()
    if "DATE" in tipo or "TIME" in tipo:
        return "CURRENT_TIMESTAMP"
    if columna.default is not None and getattr(columna.default, "is_scalar", False):
        valor = columna.default.arg
        if isinstance(valor, bool):
            return "1" if valor else "0"
        if isinstance(valor, (int, float)):
            return str(valor)
        if isinstance(valor, str):
            return "'" + valor.replace("'", "''") + "'"
    return "0" if any(t in tipo for t in ("INT", "BOOL", "FLOAT", "NUMERIC")) else "''"


def sincronizar_columnas() -> list[str]:
    """Agrega a las tablas ya existentes las columnas que models.py tiene y la base no.

    create_all solo crea tablas nuevas; esto completa las columnas que faltan
    en una base antigua. No borra ni modifica datos que ya existían.
    """
    import models  # noqa: F401  (registra las tablas en Base.metadata)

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
                # SQLite no admite NOT NULL con valores dinámicos al agregar la columna:
                # se agrega permitiendo nulos, se llenan las filas viejas y el ORM hace el resto.
                conexion.exec_driver_sql(f'ALTER TABLE "{tabla.name}" ADD COLUMN "{columna.name}" {tipo}')
                if not columna.nullable:
                    valor = _valor_sql_para_filas_existentes(columna)
                    conexion.exec_driver_sql(
                        f'UPDATE "{tabla.name}" SET "{columna.name}" = {valor} WHERE "{columna.name}" IS NULL'
                    )
                agregadas.append(f"{tabla.name}.{columna.name}")
    return agregadas


def init_db() -> None:
    # Importar los modelos aquí registra las tablas en Base.metadata
    import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    for columna in sincronizar_columnas():
        print(f"[BD] columna agregada: {columna}")
