import json
import math
import random
import time
import urllib.error
import urllib.parse
import urllib.request

# Coordenadas de referencia:
# Origen: Cl. 72b Sur #89 a 01, Bogotá (entorno JOMB)
# Destino: La Mesa, Cundinamarca
LAT_INICIO, LNG_INICIO = 4.5880, -74.1860
LAT_FIN, LNG_FIN = 4.6320, -74.4640

# Margen alrededor del tramo para cubrir las montañas laterales (aprox. 2-3 km)
MARGEN = 0.025

# Resolución de la malla de montañas (40 x 70 = 2800 puntos)
FILAS = 40
COLUMNAS = 70
TAMANO_LOTE = 50
MAX_REINTENTOS = 6
ESPERA_ENTRE_LOTES = 1.0

# Muestreo de puntos a lo largo de la carretera real (cada ~X metros)
PASO_RUTA_METROS = 250.0


def generar_grilla(lat_min, lat_max, lng_min, lng_max, filas, columnas):
    puntos = []
    for f in range(filas):
        t_lat = f / (filas - 1) if filas > 1 else 0.0
        lat = lat_min + t_lat * (lat_max - lat_min)
        for c in range(columnas):
            t_lng = c / (columnas - 1) if columnas > 1 else 0.0
            lng = lng_min + t_lng * (lng_max - lng_min)
            puntos.append({
                "fila": f,
                "columna": c,
                "lat": round(lat, 6),
                "lng": round(lng, 6),
                "elevacion_m": None,
            })
    return puntos


def distancia_metros(lat1, lng1, lat2, lng2):
    radio = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radio * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def obtener_ruta_osrm(lat_ini, lng_ini, lat_fin, lng_fin, paso_metros=250.0):
    """Obtiene la geometría de carretera real desde OSRM y muestrea puntos cada paso_metros."""
    coords = f"{lng_ini},{lat_ini};{lng_fin},{lat_fin}"
    url = (
        f"https://router.project-osrm.org/route/v1/driving/{coords}"
        f"?overview=full&geometries=geojson"
    )
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "MapaJOMBLaMesa/1.0 (geojson road route)",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    rutas = data.get("routes", [])
    if not rutas:
        raise RuntimeError("OSRM no devolvió ninguna ruta entre los puntos indicados.")

    raw_coords = rutas[0]["geometry"]["coordinates"]  # lista de [lng, lat]
    if not raw_coords:
        raise RuntimeError("La geometría de la ruta OSRM llegó vacía.")

    muestreados = []
    acumulado = 0.0
    proximo_corte = 0.0

    lat0, lng0 = raw_coords[0][1], raw_coords[0][0]
    muestreados.append({
        "indice": 0,
        "lat": round(lat0, 6),
        "lng": round(lng0, 6),
        "distancia_acumulada_m": 0.0,
        "elevacion_m": None,
    })
    proximo_corte = paso_metros

    for i in range(1, len(raw_coords)):
        lng_prev, lat_prev = raw_coords[i - 1]
        lng_act, lat_act = raw_coords[i]
        seg_dist = distancia_metros(lat_prev, lng_prev, lat_act, lng_act)
        if seg_dist <= 0:
            continue

        while acumulado + seg_dist >= proximo_corte:
            fraccion = (proximo_corte - acumulado) / seg_dist
            lat_interp = lat_prev + fraccion * (lat_act - lat_prev)
            lng_interp = lng_prev + fraccion * (lng_act - lng_prev)
            muestreados.append({
                "indice": len(muestreados),
                "lat": round(lat_interp, 6),
                "lng": round(lng_interp, 6),
                "distancia_acumulada_m": round(proximo_corte, 1),
                "elevacion_m": None,
            })
            proximo_corte += paso_metros

        acumulado += seg_dist

    lng_fin_r, lat_fin_r = raw_coords[-1]
    ultimo = muestreados[-1]
    if round(lat_fin_r, 6) != ultimo["lat"] or round(lng_fin_r, 6) != ultimo["lng"]:
        muestreados.append({
            "indice": len(muestreados),
            "lat": round(lat_fin_r, 6),
            "lng": round(lng_fin_r, 6),
            "distancia_acumulada_m": round(acumulado, 1),
            "elevacion_m": None,
        })

    return muestreados, round(float(rutas[0].get("distance", acumulado)), 1)


def consultar_elevaciones_gratis(puntos, tamano_lote=50, etiqueta="grilla"):
    url_base = "https://api.open-meteo.com/v1/elevation"
    total_lotes = (len(puntos) + tamano_lote - 1) // tamano_lote

    for idx, i in enumerate(range(0, len(puntos), tamano_lote), start=1):
        lote = puntos[i : i + tamano_lote]
        lats = ",".join(str(p["lat"]) for p in lote)
        lngs = ",".join(str(p["lng"]) for p in lote)

        params = urllib.parse.urlencode({"latitude": lats, "longitude": lngs})
        url = f"{url_base}?{params}"

        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "MapaJOMBLaMesa/1.0 (geojson elevation)",
                "Accept": "application/json",
            },
        )
        for intento in range(MAX_REINTENTOS + 1):
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                break
            except urllib.error.HTTPError as exc:
                if exc.code != 429 or intento >= MAX_REINTENTOS:
                    raise RuntimeError(
                        f"Open-Meteo respondió HTTP {exc.code} en {etiqueta} lote {idx}/{total_lotes}. "
                        "Espera unos minutos y vuelve a ejecutar el script."
                    ) from exc

                retry_after = exc.headers.get("Retry-After")
                try:
                    espera = float(retry_after) if retry_after else 2 ** intento
                except ValueError:
                    espera = 2 ** intento
                espera = min(max(espera, 1.0), 60.0) + random.uniform(0, 0.5)
                print(
                    f"Límite de solicitudes (429) en {etiqueta} lote {idx}/{total_lotes}; "
                    f"reintento {intento + 1}/{MAX_REINTENTOS} en {espera:.1f} s..."
                )
                time.sleep(espera)

        elevaciones = data.get("elevation", [])
        for punto, elev in zip(lote, elevaciones):
            punto["elevacion_m"] = round(float(elev), 2)

        print(f"[{etiqueta}] Lote {idx}/{total_lotes} completado...")
        time.sleep(ESPERA_ENTRE_LOTES)

    return puntos


def construir_geojson(grilla, ruta_puntos, distancia_total_m):
    """Construye un FeatureCollection GeoJSON válido con ruta (LineString 3D) y montañas (Point 3D)."""
    features = []

    # 1. Ruta completa como LineString en 3D: [longitud, latitud, elevacion_m]
    coords_ruta_3d = [
        [
            p["lng"],
            p["lat"],
            p["elevacion_m"] if p["elevacion_m"] is not None else 0.0,
        ]
        for p in ruta_puntos
    ]
    distancias_acum = [p["distancia_acumulada_m"] for p in ruta_puntos]

    features.append({
        "type": "Feature",
        "properties": {
            "capa": "ruta",
            "nombre": "Corredor JOMB a La Mesa",
            "origen": "JOMB (Cl. 72b Sur #89 a 01, Bogotá)",
            "destino": "La Mesa, Cundinamarca",
            "distancia_total_m": distancia_total_m,
            "paso_muestreo_m": PASO_RUTA_METROS,
            "distancias_acumuladas_m": distancias_acum,
        },
        "geometry": {
            "type": "LineString",
            "coordinates": coords_ruta_3d,
        },
    })

    # 2. Puntos de la cuadrícula de montañas como Point en 3D: [longitud, latitud, elevacion_m]
    for p in grilla:
        elev = p["elevacion_m"] if p["elevacion_m"] is not None else 0.0
        features.append({
            "type": "Feature",
            "properties": {
                "capa": "montanas",
                "fila": p["fila"],
                "columna": p["columna"],
                "elevacion_m": elev,
            },
            "geometry": {
                "type": "Point",
                "coordinates": [p["lng"], p["lat"], elev],
            },
        })

    return {
        "type": "FeatureCollection",
        "features": features,
    }


def main():
    lat_min = min(LAT_INICIO, LAT_FIN) - MARGEN
    lat_max = max(LAT_INICIO, LAT_FIN) + MARGEN
    lng_min = min(LNG_INICIO, LNG_FIN) - MARGEN
    lng_max = max(LNG_INICIO, LNG_FIN) + MARGEN

    grilla = generar_grilla(lat_min, lat_max, lng_min, lng_max, FILAS, COLUMNAS)
    grilla = consultar_elevaciones_gratis(grilla, TAMANO_LOTE, etiqueta="montanas")

    ruta_puntos, distancia_total_m = obtener_ruta_osrm(
        LAT_INICIO, LNG_INICIO, LAT_FIN, LNG_FIN, paso_metros=PASO_RUTA_METROS
    )
    ruta_puntos = consultar_elevaciones_gratis(ruta_puntos, TAMANO_LOTE, etiqueta="ruta")

    geojson_data = construir_geojson(grilla, ruta_puntos, distancia_total_m)

    with open("mapa_jomb_la_mesa.geojson", "w", encoding="utf-8") as f:
        json.dump(geojson_data, f, indent=2, ensure_ascii=False)

    print(
        f"¡Listo! Exportados {len(geojson_data['features'])} features "
        f"(1 ruta LineString + {len(grilla)} puntos de montaña) en mapa_jomb_la_mesa.geojson"
    )


if __name__ == "__main__":
    main()