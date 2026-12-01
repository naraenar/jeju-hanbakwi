"""OpenStreetMap 행정 경계로 지도용 시·읍·면 경계선과 이름 자리를 만들어 web/src/lib/jeju-regions.ts 로 저장합니다.

지도는 섬 전체일 때 오름을 시·읍·면으로 묶어 보여 줍니다(region-group.ts). 그 구역 사이에 점선 경계를 긋고,
이름표는 구역의 가운데에 놓으려고 씁니다.

  - 구역: 읍·면은 각각 하나, 동(洞)은 시별로 합쳐 "제주시" · "서귀포시" 하나 (region-group.ts 와 같은 규칙)
  - 경계선: OSM 에서 이웃한 두 구역은 경계선(way)을 같이 씁니다. 한 선을 쓰는 구역이 서로 다른 묶음일 때만 그립니다.
            (해안선, 같은 시 안의 동과 동 사이 선은 그리지 않음)
  - 이름 자리: 구역 안에 고르게 찍은 점들의 평균(넓이의 가운데). 그 점이 구역 밖이면 가장 가까운 안쪽 점
  - 지도에 쓸 만큼만 남기도록 선을 단순하게 줄입니다 (약 100m 보다 작은 굴곡은 버림)

실행 (저장소 맨 위 폴더에서):  python data/make_jeju_regions.py   [받아 둔 Overpass 결과 JSON 경로 — 있으면 다시 받지 않음]
저작권: © OpenStreetMap contributors, ODbL — 화면 바닥글에 출처가 있습니다.
"""

import json
import math
import sys
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "src" / "lib" / "jeju-regions.ts"
OVERPASS = "https://overpass-api.de/api/interpreter"
QUERY = """[out:json][timeout:250];
rel["boundary"="administrative"]["admin_level"~"^(6|8)$"](33.1,126.1,33.6,127.0);
out geom;"""
SIMPLIFY_DEG = 0.001  # 약 100m
LAT0 = 33.4  # 거리 계산용 (경도 1° 가 위도 1° 보다 짧음)


def fetch() -> list[dict]:
    if len(sys.argv) > 1:
        return json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["elements"]
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    request = urllib.request.Request(OVERPASS, data=body, headers={"User-Agent": "oreum-seed/1.0"})
    return json.loads(urllib.request.urlopen(request, timeout=300).read())["elements"]


def xy(p):  # (lat, lng) → 거리 비교용 평면 좌표 (도 단위)
    return p[1] * math.cos(math.radians(LAT0)), p[0]


def simplify(points: list, tol: float) -> list:
    """더글라스-포이커: 처음과 끝을 잇는 선에서 tol 보다 가까운 점은 버립니다."""
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = xy(points[0]), xy(points[-1])
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-12
    far, idx = -1.0, 0
    for i in range(1, len(points) - 1):
        x, y = xy(points[i])
        d = abs(dy * (x - x1) - dx * (y - y1)) / norm if (dx or dy) else math.hypot(x - x1, y - y1)
        if d > far:
            far, idx = d, i
    if far <= tol:
        return [points[0], points[-1]]
    return simplify(points[: idx + 1], tol)[:-1] + simplify(points[idx:], tol)


def join_rings(lines: list[list]) -> list[list]:
    """끝점이 같은 선들을 이어 닫힌 고리들로 (방향은 상관없음)"""
    lines = [list(l) for l in lines if len(l) > 1]
    rings = []
    while lines:
        ring = lines.pop()
        changed = True
        while changed and ring[0] != ring[-1]:
            changed = False
            for i, l in enumerate(lines):
                if l[0] == ring[-1]:
                    ring += l[1:]
                elif l[-1] == ring[-1]:
                    ring += l[::-1][1:]
                elif l[-1] == ring[0]:
                    ring = l[:-1] + ring
                elif l[0] == ring[0]:
                    ring = l[::-1][:-1] + ring
                else:
                    continue
                lines.pop(i)
                changed = True
                break
        if ring[0] == ring[-1] and len(ring) > 3:
            rings.append(ring)
    return rings


def inside(p, rings) -> bool:
    """짝홀 규칙: 고리 경계를 몇 번 지나는지 (구멍이 있는 구역도 맞게 셉니다)"""
    lat, lng = p
    c = False
    for ring in rings:
        for (a_lat, a_lng), (b_lat, b_lng) in zip(ring, ring[1:]):
            if (a_lat > lat) != (b_lat > lat) and lng < (b_lng - a_lng) * (lat - a_lat) / (b_lat - a_lat) + a_lng:
                c = not c
    return c


def chain(lines: list[list]) -> list[list]:
    """끝점이 이어지는 선을 하나로 이어, 점선 무늬가 선마다 끊기지 않게 합니다 (닫힌 고리는 만들지 않음)"""
    lines = [list(l) for l in lines]
    out = []
    while lines:
        cur = lines.pop()
        grown = True
        while grown:
            grown = False
            for i, l in enumerate(lines):
                if l[0] == cur[-1]:
                    cur += l[1:]
                elif l[-1] == cur[-1]:
                    cur += l[::-1][1:]
                elif l[-1] == cur[0]:
                    cur = l[:-1] + cur
                elif l[0] == cur[0]:
                    cur = l[::-1][:-1] + cur
                else:
                    continue
                lines.pop(i)
                grown = True
                break
        out.append(cur)
    return out


def main() -> None:
    elements = fetch()
    cities = {e["tags"]["name"]: e for e in elements if e["tags"].get("admin_level") == "6"}
    towns = [e for e in elements if e["tags"].get("admin_level") == "8"]

    def way_lines(rel):
        return [[(round(g["lat"], 7), round(g["lon"], 7)) for g in m["geometry"]]
                for m in rel["members"] if m["type"] == "way" and m.get("geometry")]

    city_rings = {name: join_rings(way_lines(rel)) for name, rel in cities.items()}

    # 읍·면은 그 이름, 동은 그 동이 들어 있는 시 이름
    def group_of(rel) -> str:
        name = rel["tags"]["name"]
        if not name.endswith("동"):
            return name
        pts = [p for line in way_lines(rel) for p in line]
        if pts:
            center = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
        else:  # 선 모양이 비어 온 구역은 테두리 상자의 가운데
            b = rel["bounds"]
            center = ((b["minlat"] + b["maxlat"]) / 2, (b["minlon"] + b["maxlon"]) / 2)
        return next((city for city, rings in city_rings.items() if inside(center, rings)), "")

    group_rings: dict[str, list] = defaultdict(list)
    way_groups: dict[int, set] = defaultdict(set)
    way_geom: dict[int, list] = {}
    for rel in towns:
        group = group_of(rel)
        group_rings[group] += join_rings(way_lines(rel))
        for m in rel["members"]:
            if m["type"] == "way" and m.get("geometry"):
                way_groups[m["ref"]].add(group)
                way_geom[m["ref"]] = [(g["lat"], g["lon"]) for g in m["geometry"]]
    # 시와 시 사이(제주시 · 서귀포시) 경계도 묶음 사이 경계입니다
    city_ways = defaultdict(set)
    for name, rel in cities.items():
        for m in rel["members"]:
            if m["type"] == "way" and m.get("geometry"):
                city_ways[m["ref"]].add(name)
                way_geom.setdefault(m["ref"], [(g["lat"], g["lon"]) for g in m["geometry"]])

    borders = [way_geom[w] for w in way_geom if len(way_groups.get(w, set())) >= 2 or len(city_ways.get(w, set())) >= 2]
    lines = [simplify(line, SIMPLIFY_DEG) for line in chain(borders)]
    lines = [[(round(a, 4), round(b, 4)) for a, b in line] for line in lines]

    # 이름 자리: 구역 안에 약 300m 간격으로 점을 찍어 평균
    labels = []
    for group, rings in sorted(group_rings.items()):
        pts = [p for r in rings for p in r]
        lat0, lat1 = min(p[0] for p in pts), max(p[0] for p in pts)
        lng0, lng1 = min(p[1] for p in pts), max(p[1] for p in pts)
        step = 0.003
        samples = [(lat0 + i * step, lng0 + j * step)
                   for i in range(int((lat1 - lat0) / step) + 1)
                   for j in range(int((lng1 - lng0) / step) + 1)
                   if inside((lat0 + i * step, lng0 + j * step), rings)]
        if not samples:
            continue
        c = (sum(s[0] for s in samples) / len(samples), sum(s[1] for s in samples) / len(samples))
        if not inside(c, rings):
            c = min(samples, key=lambda s: (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2)
        labels.append((group, round(c[0], 4), round(c[1], 4)))

    fmt = lambda line: "[" + ", ".join(f"[{a}, {b}]" for a, b in line) + "]"
    OUT.write_text(
        "// 이 파일은 data/make_jeju_regions.py 가 OpenStreetMap 행정 경계로 만든 것입니다. 손으로 고치지 말고 스크립트를 다시 실행하세요.\n"
        "// © OpenStreetMap contributors, ODbL\n\n"
        "/** 시·읍·면 사이 경계선들 (위도, 경도). 해안선과 같은 시 안의 동 사이 선은 없습니다 */\n"
        f"export const REGION_BORDERS: [number, number][][] = [\n" + ",\n".join(f"  {fmt(l)}" for l in lines) + ",\n];\n\n"
        "/** 시·읍·면 구역의 가운데 (이름표 자리). 이름은 region-group.ts 의 regionGroupName 과 같습니다 */\n"
        "export const REGION_CENTERS: Record<string, [number, number]> = {\n"
        + "".join(f'  "{g}": [{a}, {b}],\n' for g, a, b in labels) + "};\n",
        encoding="utf-8",
    )
    print(f"경계선 {len(lines)}개 (점 {sum(len(l) for l in lines)}개), 구역 {len(labels)}곳: {[g for g, _, _ in labels]} → {OUT}")


if __name__ == "__main__":
    main()
