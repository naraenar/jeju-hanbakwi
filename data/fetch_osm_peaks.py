"""OpenStreetMap 에서 제주의 봉우리(산·오름) 위치를 받아 data/osm/jeju-peaks.json 으로 저장합니다.

왜: 공공데이터 「오름현황」에는 위도·경도가 없고, 위치가 있는 다른 공공데이터 두 개로도 110곳만 채워집니다.
    나머지는 OpenStreetMap 에서 이름과 높이(표고)가 맞는 봉우리를 찾아 채웁니다. (make_oreum_seed.py)

실행 (저장소 맨 위 폴더에서):  python data/fetch_osm_peaks.py
저작권: © OpenStreetMap contributors, ODbL — 화면에 출처를 적어야 합니다.
"""

import json
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

OUT = Path(__file__).resolve().parent / "osm" / "jeju-peaks.json"
OVERPASS = "https://overpass-api.de/api/interpreter"
# 제주 섬을 감싸는 네모 (남, 서, 북, 동)
QUERY = """[out:json][timeout:90];
(node["natural"~"peak|volcano|hill"](33.1,126.1,33.6,127.0);
 way["natural"~"peak|volcano|hill"](33.1,126.1,33.6,127.0););
out center tags;"""
NAME_TAGS = ("name", "name:ko", "alt_name", "old_name")


def main() -> None:
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    request = urllib.request.Request(OVERPASS, data=body, headers={"User-Agent": "oreum-seed/1.0"})
    elements = json.loads(urllib.request.urlopen(request, timeout=120).read())["elements"]

    peaks = []
    for e in elements:
        tags = e.get("tags", {})
        names = [tags[t] for t in NAME_TAGS if tags.get(t)]
        if not names:
            continue
        point = e if "lat" in e else e.get("center", {})
        peaks.append({
            "osm": f"{e['type']}/{e['id']}",
            "names": names,
            "ele": tags.get("ele"),
            "lat": round(point["lat"], 6),
            "lng": round(point["lon"], 6),
        })

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({
        "source": "OpenStreetMap (Overpass API)",
        "license": "© OpenStreetMap contributors, ODbL 1.0",
        "fetched": date.today().isoformat(),
        "peaks": sorted(peaks, key=lambda p: p["osm"]),
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"봉우리 {len(peaks)}곳 → {OUT}")


if __name__ == "__main__":
    main()
