"""공공데이터 CSV 로 오름 데이터 SQL(supabase/seed_oreums.sql)을 만듭니다. 오름현황에 있는 오름을 모두 넣습니다.

실행 (저장소 맨 위 폴더에서):  python data/make_oreum_seed.py

값을 어디서 가져오는지
  - 이름 · 행정시 · 주소 · 표고 · 비고 · 면적 · 형태 : 제주특별자치도_오름현황 (모든 오름)
  - 위도 · 경도 · 소개 글                       : 제주오름요약설명 → 없으면 서귀포시_이용가능오름현황
  - 위의 공공데이터에 위경도가 없으면           : OpenStreetMap 봉우리 중 이름이 같고 높이가 표고와 20m 안으로 맞는 곳
                                                 (data/osm/jeju-peaks.json, fetch_osm_peaks.py 로 받음)
  - 주차장 · 화장실                             : 서귀포시_이용가능오름현황 (나머지는 모름 = null)
  - 섬 안의 쪽(area)                            : 아래 area_of() 규칙으로 정합니다
  - 한 줄 소개, 그리고 어디에도 위경도가 없는 유명한 오름 몇 곳의 위치 : 아래 CURATED 표 (우리가 적은 값)
  - 위경도를 어디서 가져왔는지는 location_source 에 적습니다: public / osm / manual (없으면 null)
"""

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "data" / "public"
OSM_PEAKS = ROOT / "data" / "osm" / "jeju-peaks.json"
OUT = ROOT / "supabase" / "seed_oreums.sql"
OSM_ELEVATION_GAP_M = 20  # OSM 높이와 공공데이터 표고가 이만큼 안에서 맞아야 같은 오름으로 봅니다

# 오름현황의 이름 → (한 줄 소개, 공공데이터에 위경도가 없을 때만 쓰는 대략의 위치)
CURATED = {
    "새별오름": ("억새 물결과 노을이 아름다운 오름", (33.3661, 126.3577)),
    "금오름": ("분화구 안 작은 연못이 있는 오름", None),
    "저지오름": ("숲길이 포근한 마을 오름", None),
    "노꼬메큰오름": ("한라산을 마주 보는 높은 오름", (33.3958, 126.4044)),
    "어승생": ("한라산 자락에서 제주시가 내려다보이는 오름", (33.3955, 126.494)),
    "산굼부리": ("커다란 분화구를 둘러보는 산책길", (33.4344, 126.692)),
    "거문오름": ("세계자연유산, 해설사와 걷는 숲 오름", None),
    "물영아리": ("계단 끝에 습지가 숨어 있는 오름", None),
    "다랑쉬": ("오름의 여왕, 깊고 둥근 분화구", None),
    "용눈이오름": ("부드러운 곡선의 오름", None),
    "백약이오름": ("약초가 많아 붙은 이름, 넓은 굼부리", None),
    "따라비": ("가을 억새가 출렁이는 오름", None),
    "영주산": ("천국의 계단이라 불리는 나무 계단", None),
    "지미봉": ("가파르지만 우도와 성산이 한눈에", None),
    "성산일출봉": ("바다 위로 솟은 해돋이 오름", None),
    "도두봉": ("비행기 뜨고 내리는 게 보이는 작은 오름", (33.507, 126.466)),
    "사라봉": ("제주항 노을이 예쁜 동네 오름", (33.517, 126.5434)),
    "군산": ("남쪽 바다가 내려다보이는 전망 오름", None),
    "송악산": ("바다를 끼고 한 바퀴 도는 둘레길", None),
    "고근산": ("서귀포 앞바다와 범섬이 보이는 오름", None),
}

# 읍·면 → 섬 안의 쪽. 동(洞) 지역은 제주시면 북, 서귀포시면 남으로 봅니다.
TOWN_AREA = {
    "애월읍": "서", "한림읍": "서", "한경면": "서",
    "조천읍": "동", "구좌읍": "동", "성산읍": "동", "표선면": "동", "우도면": "동",
    "대정읍": "남", "안덕면": "남", "남원읍": "남",
}
HIGHLAND_M = 600  # 표고가 이보다 높으면 한라산 자락(중산간)으로 봅니다


def area_of(city: str, town: str, elevation: float) -> str:
    if elevation >= HIGHLAND_M:
        return "중산간"
    if town in TOWN_AREA:
        return TOWN_AREA[town]
    return "북" if city == "제주시" else "남"


def read_csv(name: str) -> list[dict]:
    with open(PUBLIC / name, encoding="utf-8-sig") as f:
        return [{k: v.strip() for k, v in row.items()} for row in csv.DictReader(f)]


def name_key(name: str) -> str:
    """이름 비교용: 괄호 · 빈칸 · 끝의 '오름' 을 뺍니다. (따라비오름 = 따라비, 송악산(절울이) = 송악산)"""
    return re.sub(r"\(.*?\)|\s|오름$", "", name)


def addr_key(address: str) -> str:
    return re.sub(r"\s|산|제주특별자치도", "", address)


def find_coords(st: dict, summary: list[dict], seogwipo: list[dict]):
    """오름현황 한 줄에 맞는 요약설명 · 서귀포 줄을 찾습니다. → (요약설명 줄, 서귀포 줄)"""
    key = name_key(st["오름명"])
    elevation = float(st["표고"])
    # 같은 이름의 오름이 여럿 있어서, 이름에 더해 "위치(리)가 같다" 또는 "표고가 같다" 중 하나가 맞아야 같은 오름으로 봅니다.
    # (파일마다 리 이름이 조금씩 달라 위치만으로는 놓칩니다. 예: 단산 — 사계리 / 인성리, 표고는 둘 다 158m)
    sm = next(
        (r for r in summary
         if name_key(r["오름명"]) == key
         and (r["위치"].split()[-1] in st["소재지"].split() or float(r["표고(m)"]) == elevation)),
        None,
    )
    sg = next(
        (r for r in seogwipo
         if name_key(r["오름명"]) == key
         and (r["읍면동"] in st["소재지"] or float(r["표고(m)"] or 0) == elevation)),
        None,
    )
    # 서귀포: 이름이 달라도 주소와 표고가 둘 다 같으면 같은 오름 (예: 성산일출봉 = 일출봉, 후곡악 = 뒤꾸부니)
    if sg is None:
        sg = next(
            (r for r in seogwipo
             if addr_key(r["소재지"]) == addr_key(st["소재지"]) and float(r["표고(m)"] or 0) == elevation),
            None,
        )
    return sm, sg


def read_osm_peaks() -> dict[str, list[dict]]:
    """OSM 봉우리를 이름 키로 묶습니다. 높이(ele)가 없는 봉우리는 같은 오름인지 확인할 수 없어 뺍니다."""
    peaks = json.loads(OSM_PEAKS.read_text(encoding="utf-8"))["peaks"]
    by_name: dict[str, list[dict]] = {}
    for p in peaks:
        try:
            ele = float(re.sub(r"[^\d.]", "", p["ele"] or ""))
        except ValueError:
            continue
        keys = {name_key(part) for n in p["names"] for part in re.split(r"[;/]", n)}
        for k in keys - {""}:
            by_name.setdefault(k, []).append({**p, "ele": ele})
    return by_name


def find_osm(st: dict, osm: dict[str, list[dict]]):
    """이름이 같고 높이가 표고와 맞는 OSM 봉우리가 딱 한 곳이면 그 위치. 여럿이거나 없으면 None (틀린 곳에 찍지 않으려고)."""
    elevation = float(st["표고"])
    found = {
        (p["lat"], p["lng"])
        for p in osm.get(name_key(st["오름명"]), [])
        if abs(p["ele"] - elevation) <= OSM_ELEVATION_GAP_M
    }
    return found.pop() if len(found) == 1 else None


def describe(st: dict) -> str:
    """요약설명이 없는 오름의 소개 글: 공공데이터의 숫자로 만듭니다."""
    return f"{st['형태']} 오름입니다. 기슭에서 정상까지 {st['비고']}m 를 오르고, 정상은 바다 위 {st['표고']}m 높이에 있어요."


def sql_text(value) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def build_rows() -> list[dict]:
    status = read_csv("jeju-oreum-status.csv")
    summary = read_csv("jeju-oreum-summary.csv")
    seogwipo = read_csv("seogwipo-available-oreums.csv")
    osm = read_osm_peaks()

    rows = []
    for st in status:
        sm, sg = find_coords(st, summary, seogwipo)
        one_liner, fallback = CURATED.get(st["오름명"], ("", None))
        _, city, town = st["소재지"].split()[:3]  # "제주특별자치도 제주시 구좌읍 세화리 산6"
        elevation = float(st["표고"])

        osm_point = None if (sm or sg) else find_osm(st, osm)
        if sm:
            lat, lng, source = float(sm["위도"]), float(sm["경도"]), "public"
        elif sg:
            lat, lng, source = float(sg["위도"]), float(sg["경도"]), "public"
        elif osm_point:
            (lat, lng), source = osm_point, "osm"
        elif fallback:
            (lat, lng), source = fallback, "manual"
        else:
            lat = lng = source = None

        rows.append({
            "id": int(st["연번"]),
            "name": st["오름명"],
            "city": st["행정시"],
            "region": f"{city} {town}",
            "area": area_of(city, town, elevation),
            "address": st["소재지"],
            "lat": lat,
            "lng": lng,
            "location_source": source,
            "elevation": elevation,
            "relative_height": float(st["비고"]),
            "area_m2": float(st["면적"]),
            "shape": st["형태"],
            "summary": one_liner,
            "description": sm["설명"] if sm else describe(st),
            "parking": (sg["주차장"] == "Y") if sg else None,
            "toilet": (sg["화장실"] == "Y") if sg else None,
        })
    return rows


def main() -> None:
    rows = build_rows()
    columns = list(rows[0])
    updates = ", ".join(f"{c} = excluded.{c}" for c in columns if c != "id")
    values = ",\n".join("  (" + ", ".join(sql_text(r[c]) for c in columns) + ")" for r in rows)
    with_coords = sum(1 for r in rows if r["lat"] is not None)
    by_source = {s: sum(1 for r in rows if r["location_source"] == s) for s in ("public", "osm", "manual")}

    OUT.write_text(
        f"-- seed_oreums.sql — 오롬 오름 데이터 ({len(rows)}곳, 위경도 있는 곳 {with_coords})\n"
        "-- 이 파일은 data/make_oreum_seed.py 가 공공데이터 CSV 로 만든 것입니다. 손으로 고치지 말고 스크립트를 고쳐 다시 만드세요.\n"
        "-- Supabase SQL Editor 에서 003_oreums.sql 다음에 실행합니다. (같은 id 는 덮어쓰므로 여러 번 실행해도 안전)\n\n"
        f"insert into public.oreums\n  ({', '.join(columns)})\nvalues\n{values}\n"
        f"on conflict (id) do update set {updates}, updated_at = now();\n",
        encoding="utf-8",
    )
    print(f"{len(rows)}곳 (위경도 {with_coords}곳 {by_source}) → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
