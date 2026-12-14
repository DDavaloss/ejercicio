"""
Script opcional para Raspberry Pi (192.168.0.196):
1) Descarga tus rutinas desde ejercicio.ddavalos.me (o localhost:3020) y las prepara/envía a Garmin Connect (Venu 2).
2) Descarga tus últimos pesajes de Garmin Connect y los envía a /api/body/webhook.

Uso:
  pip install -r scripts/requirements.txt
  export EJERCICIO_URL=http://192.168.0.196:3020
  export EJERCICIO_API_TOKEN=tu_token_de_la_pagina_bascula
  export GARMIN_EMAIL=tu_correo@ejemplo.com
  export GARMIN_PASSWORD=tu_password_garmin
  python3 scripts/garmin_sync.py --pull-weight
"""

import argparse
import os
from datetime import date, timedelta
import requests
from garminconnect import Garmin

EJERCICIO_URL = os.environ.get("EJERCICIO_URL", "http://192.168.0.196:3020").rstrip("/")
API_TOKEN = os.environ.get("EJERCICIO_API_TOKEN", "")
GARMIN_EMAIL = os.environ.get("GARMIN_EMAIL", "")
GARMIN_PASSWORD = os.environ.get("GARMIN_PASSWORD", "")


def get_garmin_client():
    if not GARMIN_EMAIL or not GARMIN_PASSWORD:
        raise RuntimeError("Configura GARMIN_EMAIL y GARMIN_PASSWORD en tus variables de entorno.")
    client = Garmin(GARMIN_EMAIL, GARMIN_PASSWORD)
    client.login()
    return client


def pull_weight_to_app(days=14):
    if not API_TOKEN:
        raise RuntimeError("Configura EJERCICIO_API_TOKEN (lo encuentras en la pestaña Báscula).")
    garmin = get_garmin_client()
    end = date.today()
    start = end - timedelta(days=days)
    data = garmin.get_weigh_ins(start.isoformat(), end.isoformat())
    summaries = data.get("dailyWeightSummaries", []) if isinstance(data, dict) else []

    sent = 0
    for item in summaries:
        latest = item.get("latestWeight") or item
        weight_grams = latest.get("weight")
        if not weight_grams:
            continue
        weight_kg = weight_grams / 1000.0
        bf = latest.get("bodyFat")
        muscle_grams = latest.get("muscleMass")
        payload = {
            "date": item.get("summaryDate") or end.isoformat(),
            "weight_kg": round(weight_kg, 2),
            "body_fat_pct": bf,
            "muscle_mass_kg": round(muscle_grams / 1000.0, 2) if muscle_grams else None,
            "source": "garmin",
            "notes": "Importado desde Garmin Connect"
        }
        r = requests.post(
            f"{EJERCICIO_URL}/api/body/webhook",
            headers={"x-api-key": API_TOKEN},
            json=payload,
            timeout=15
        )
        r.raise_for_status()
        sent += 1
    print(f"Pesajes sincronizados hacia ejercicio.ddavalos.me: {sent}")


def list_routines_for_garmin():
    if not API_TOKEN:
        raise RuntimeError("Configura EJERCICIO_API_TOKEN.")
    r = requests.get(
        f"{EJERCICIO_URL}/api/routines",
        headers={"x-api-key": API_TOKEN},
        timeout=15
    )
    r.raise_for_status()
    routines = r.json().get("routines", [])
    for rt in routines:
        print(f"\n=== {rt['name']} ===")
        for idx, ex in enumerate(rt.get("exercises", []), 1):
            target = f"{ex['target_seconds']}s" if ex.get("target_seconds") else ex.get("target_reps")
            print(f"  {idx}. [{ex.get('garmin_category', 'Strength')}] {ex['garmin_name']} -> {ex['target_sets']}x{target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--pull-weight", action="store_true", help="Importar pesajes de Garmin a la app")
    parser.add_argument("--list-routines", action="store_true", help="Mostrar rutinas mapeadas a Garmin")
    args = parser.parse_args()

    if args.pull_weight:
        pull_weight_to_app()
    elif args.list_routines:
        list_routines_for_garmin()
    else:
        parser.print_help()
