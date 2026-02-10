import json
import os
import time
import subprocess
import sys

BASE_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_PATH = os.path.join(BASE_PATH, "assets")
USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36"

API_URLS = {
    "TRA": "https://tdx.transportdata.tw/api/basic/v2/Rail/TRA/Station?%24format=JSON",
    "THSR": "https://tdx.transportdata.tw/api/basic/v2/Rail/THSR/Station?%24format=JSON"
}

def fetch_and_save(mode):
    file_path = os.path.join(ASSETS_PATH, f"{mode}_stations.json")
    print(f"[*] Fetching fresh {mode} station data from TDX...")
    try:
        cmd = [
            "curl", "-s", API_URLS[mode],
            "-H", f"User-Agent: {USER_AGENT}"
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        # Validate JSON before saving
        data = json.loads(result.stdout)
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        return data
    except Exception as e:
        print(f"[!] Error fetching {mode} data: {e}")
        return None

def get_stations(mode):
    file_path = os.path.join(ASSETS_PATH, f"{mode}_stations.json")

    # Check if file exists and is less than 30 days old (30 * 24 * 3600 seconds)
    if os.path.exists(file_path):
        mtime = os.path.getmtime(file_path)
        if (time.time() - mtime) < (30 * 24 * 3600):
            with open(file_path, "r", encoding="utf-8") as f:
                return json.load(f)

    return fetch_and_save(mode)

def search_station(mode, name):
    data = get_stations(mode)
    if not data:
        return None

    # TDX V2 results can be directly a list or wrapped in a dict
    stations = data if isinstance(data, list) else data.get("Stations", [])

    for station in stations:
        s_name = station.get("StationName", {}).get("Zh_tw", "")
        if name in s_name or s_name in name:
            return {
                "id": station.get("StationID"),
                "name": s_name
            }
    return None

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python manage_stations.py <TRA|THSR> <station_name>")
        sys.exit(1)

    mode = sys.argv[1].upper()
    name = sys.argv[2]
    result = search_station(mode, name)
    if result:
        print(json.dumps(result, ensure_ascii=False))
    else:
        print("NOT_FOUND")
