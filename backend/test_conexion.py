import os
from dotenv import load_dotenv
import pymysql

load_dotenv()

url = os.getenv("DATABASE_URL")
print("DATABASE_URL leída:", "sí" if url else "NO (None)")

if url:
    # Muestra la URL ocultando la contraseña
    partes = url.split("@")
    print("Destino:", "@" + partes[-1] if len(partes) > 1 else url)

try:
    c = pymysql.connect(
        host="127.0.0.1",
        port=3307,
        user="root",
        password=os.getenv("DB_PASSWORD_TEST", ""),
    )
    print("OK: conexión exitosa")
    c.close()
except Exception as e:
    print("ERROR:", type(e).__name__, e)

