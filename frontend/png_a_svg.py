import base64
import struct
from pathlib import Path

ORIGEN = Path("tecnoguia.png")
DESTINO = Path("public/favicon.svg")
TAMANO = 256  # tamaño recomendado para favicon

def leer_tamano_png(data: bytes):
    # Las dimensiones del PNG están en los bytes 16 a 24 del encabezado
    ancho, alto = struct.unpack(">II", data[16:24])
    return ancho, alto

data = ORIGEN.read_bytes()
ancho, alto = leer_tamano_png(data)

# Si está instalado Pillow, reduce la imagen para que pese menos
try:
    from PIL import Image
    import io
    img = Image.open(ORIGEN).convert("RGBA")
    img.thumbnail((TAMANO, TAMANO))
    buffer = io.BytesIO()
    img.save(buffer, format="PNG", optimize=True)
    data = buffer.getvalue()
    ancho, alto = img.size
    print("Imagen reducida con Pillow.")
except ImportError:
    print("Pillow no está instalado; se usará la imagen original.")

b64 = base64.b64encode(data).decode("ascii")

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{ancho}" height="{alto}" viewBox="0 0 {ancho} {alto}">
  <image width="{ancho}" height="{alto}" href="data:image/png;base64,{b64}" xlink:href="data:image/png;base64,{b64}"/>
</svg>
'''

DESTINO.parent.mkdir(parents=True, exist_ok=True)
DESTINO.write_text(svg, encoding="utf-8")
print(f"Listo: {DESTINO} ({DESTINO.stat().st_size / 1024:.1f} KB)")