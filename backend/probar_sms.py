"""Prueba el envío de SMS con Twilio usando las mismas variables de .env.

Uso (con el venv activo, dentro de la carpeta backend):
    python probar_sms.py +573134875750
"""
import base64
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

from dotenv import load_dotenv

load_dotenv()

sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
origen = os.getenv("TWILIO_FROM", "").strip()

print(f"TWILIO_ACCOUNT_SID: {sid[:6] + '...' if sid else 'VACIO'}")
print(f"TWILIO_AUTH_TOKEN:  {'OK' if token else 'VACIO'}")
print(f"TWILIO_FROM:        {origen or 'VACIO'}")

if not (sid and token and origen):
    sys.exit("\nFalta alguna variable en backend/.env. Revisa que el archivo esté en esta carpeta.")

destino = sys.argv[1] if len(sys.argv) > 1 else input("Celular destino (ej. +573134875750): ").strip()

url = f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"
datos = urllib.parse.urlencode({
    "To": destino,
    "From": origen,
    "Body": "Prueba de TecnoGuía: si lees esto, el SMS funciona.",
}).encode("utf-8")
credencial = base64.b64encode(f"{sid}:{token}".encode("utf-8")).decode("ascii")
peticion = urllib.request.Request(url, data=datos, headers={"Authorization": f"Basic {credencial}"})

try:
    with urllib.request.urlopen(peticion, timeout=15) as respuesta:
        print(f"\nTwilio aceptó el mensaje (HTTP {respuesta.status}). Debe llegar en unos segundos.")
except urllib.error.HTTPError as error:
    print(f"\nTwilio rechazó el envío (HTTP {error.code}):")
    print(error.read().decode("utf-8", errors="replace"))
    print("\nCódigos comunes:")
    print("  20003 -> SID o Auth Token incorrectos")
    print("  21608 -> cuenta de prueba: el número destino no está verificado en Twilio")
    print("  21659 / 21606 -> TWILIO_FROM no es un número de Twilio válido para SMS")
    print("  21211 -> formato del número destino incorrecto (debe empezar con +57)")
except urllib.error.URLError as error:
    print(f"\nNo hay conexión con Twilio: {error.reason}")