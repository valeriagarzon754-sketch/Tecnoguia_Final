import os
import sqlite3
from pathlib import Path

from sqlalchemy import inspect, text
from database import engine, DATABASE_URL

print("== MySQL ==")
print("Conectando a:", DATABASE_URL.replace(":1234@", ":****@"))
with engine.connect() as conexion:
    print("Base activa:", conexion.execute(text("SELECT DATABASE()")).scalar())
    tablas = inspect(engine).get_table_names()
    if not tablas:
        print("No hay tablas en esta base.")
    for tabla in tablas:
        total = conexion.execute(text(f"SELECT COUNT(*) FROM `{tabla}`")).scalar()
        print(f"  {tabla}: {total} filas")

archivo_sqlite = Path(__file__).resolve().parent / "tecnoguia.db"
print("\n== SQLite ==")
if archivo_sqlite.exists():
    con = sqlite3.connect(archivo_sqlite)
    tablas = [fila[0] for fila in con.execute(
        "SELECT name FROM sqlite_master WHERE type='table'")]
    for tabla in tablas:
        total = con.execute(f'SELECT COUNT(*) FROM "{tabla}"').fetchone()[0]
        print(f"  {tabla}: {total} filas")
    con.close()
else:
    print("No existe tecnoguia.db en esta carpeta.")