"""공공데이터 CSV 로 오름 임시 데이터 SQL(supabase/seed_oreums.sql)을 만듭니다.

실행 (저장소 맨 위 폴더에서):  python data/make_oreum_seed.py

값을 어디서 가져오는지
  - 표고 · 비고 · 형태 · 주소(시·읍면동) : 제주특별자치도_오름현황 (368곳, 모든 오름에 있음)
  - 위도 · 경도 · 소개 글             : 제주오름요약설명 (90곳) → 없으면 서귀포시_이용가능오름현황
  - 주차장 · 화장실                   : 서귀포시_이용가능오름현황 (서귀포 오름만)
  - 공공데이터에 없는 값(탐방 시간 · 난이도 · 한 줄 소개 · 휴식년)과,
    위 파일에 없는 오름의 위경도 · 편의 시설은 아래 OREUMS 표에 우리가 어림해 적은 값입니다.
"""

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "data" / "public"
OUT = ROOT / "supabase" / "seed_oreums.sql"

# id, 화면에 보일 이름, 공공데이터 오름현황의 이름, 요약설명의 이름, 서귀포 파일의 이름, 섬 안의 쪽, 탐방 시간(분), 난이도, 한 줄 소개, 휴식년,
# 그리고 공공데이터에 없을 때만 쓰는 값(위도, 경도, 주차장, 화장실)
OREUMS = [
    ("saebyeol", "새별오름", "새별오름", None, None, "서", 40, "normal", "억새 물결과 노을이 아름다운 오름", False, (33.3661, 126.3577, True, True)),
    ("geum", "금오름", "금오름", "금오름", None, "서", 40, "easy", "분화구 안 작은 연못이 있는 오름", False, (None, None, True, False)),
    ("jeoji", "저지오름", "저지오름", "저지오름", None, "서", 40, "easy", "숲길이 포근한 마을 오름", False, (None, None, True, True)),
    ("nokkome", "노꼬메오름", "노꼬메큰오름", None, None, "서", 100, "hard", "한라산을 마주 보는 높은 오름", False, (33.3958, 126.4044, True, True)),
    ("eoseungsaeng", "어승생악", "어승생", None, None, "중산간", 60, "normal", "한라산 자락에서 제주시가 내려다보이는 오름", False, (33.3955, 126.494, True, True)),
    ("sangumburi", "산굼부리", "산굼부리", None, None, "중산간", 30, "easy", "커다란 분화구를 둘러보는 산책길", False, (33.4344, 126.692, True, True)),
    ("geomun", "거문오름", "거문오름", "거문오름", None, "중산간", 120, "normal", "세계자연유산, 해설사와 걷는 숲 오름", False, (None, None, True, True)),
    ("mulyeongari", "물영아리오름", "물영아리", None, "물영아리", "중산간", 70, "hard", "계단 끝에 습지가 숨어 있는 오름", False, (None, None, True, True)),
    ("darangshi", "다랑쉬오름", "다랑쉬", "다랑쉬", None, "동", 60, "hard", "오름의 여왕, 깊고 둥근 분화구", False, (None, None, True, True)),
    ("yongnuni", "용눈이오름", "용눈이오름", "용눈이오름", None, "동", 40, "easy", "부드러운 곡선의 오름 (휴식년)", True, (None, None, True, False)),
    ("baegyagi", "백약이오름", "백약이오름", "백약이오름", "백약이오름", "동", 40, "normal", "약초가 많아 붙은 이름, 넓은 굼부리", False, (None, None, True, False)),
    ("ttarabi", "따라비오름", "따라비", "따라비오름", "따라비오름", "동", 50, "normal", "가을 억새가 출렁이는 오름의 여왕", False, (None, None, True, True)),
    ("yeongjusan", "영주산", "영주산", "영주산", "영주산", "동", 50, "normal", "천국의 계단이라 불리는 나무 계단", False, (None, None, True, False)),
    ("jimibong", "지미봉", "지미봉", "지미봉", None, "동", 50, "hard", "가파르지만 우도와 성산이 한눈에", False, (None, None, True, False)),
    ("seongsan", "성산일출봉", "성산일출봉", None, "일출봉", "동", 50, "normal", "바다 위로 솟은 해돋이 오름", False, (None, None, True, True)),
    ("dodubong", "도두봉", "도두봉", None, None, "북", 20, "easy", "비행기 뜨고 내리는 게 보이는 작은 오름", False, (33.507, 126.466, True, True)),
    ("sarabong", "사라봉", "사라봉", None, None, "북", 30, "easy", "제주항 노을이 예쁜 동네 오름", False, (33.517, 126.5434, True, True)),
    ("gunsan", "군산오름", "군산", "군산", "군산", "남", 20, "easy", "차로 거의 올라가는 남쪽 바다 전망대", False, (None, None, True, False)),
    ("songaksan", "송악산", "송악산", "송악산", "송악산(절울이)", "남", 60, "easy", "바다를 끼고 한 바퀴 도는 둘레길", False, (None, None, True, True)),
    ("gogeunsan", "고근산", "고근산", "고근산", None, "남", 40, "normal", "서귀포 앞바다와 범섬이 보이는 오름", False, (None, None, True, True)),
]


def read_csv(name: str) -> dict[str, dict]:
    """CSV 를 읽어 {오름명: 한 줄} 로 돌려줍니다. (이름 앞뒤 빈칸은 지웁니다)"""
    with open(PUBLIC / name, encoding="utf-8-sig") as f:
        return {row["오름명"].strip(): row for row in csv.DictReader(f)}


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

    rows = []
    for oid, name, status_name, summary_name, seogwipo_name, area, minutes, difficulty, one_liner, restricted, fallback in OREUMS:
        st = status[status_name]  # 오름현황에는 20곳이 모두 있어야 합니다 (없으면 여기서 멈춥니다)
        sm = summary.get(summary_name) if summary_name else None
        sg = seogwipo.get(seogwipo_name) if seogwipo_name else None
        fb_lat, fb_lng, fb_parking, fb_toilet = fallback

        # 소재지 "제주특별자치도 제주시 애월읍 봉성리 산124" → 지역 "제주시 애월읍"
        region = " ".join(st["소재지"].split()[1:3])

        if sm:
            lat, lng = float(sm["위도"]), float(sm["경도"])
        elif sg:
            lat, lng = float(sg["위도"]), float(sg["경도"])
        else:
            lat, lng = fb_lat, fb_lng

        description = sm["설명"].strip() if sm else f"{one_liner}. 정상까지 오르는 높이는 약 {st['비고']}m 입니다."

        rows.append({
            "id": oid,
            "name": name,
            "region": region,
            "area": area,
            "address": st["소재지"].strip(),
            "lat": lat,
            "lng": lng,
            "elevation": float(st["표고"]),
            "relative_height": float(st["비고"]),
            "shape": st["형태"].strip(),
            "minutes": minutes,
            "difficulty": difficulty,
            "summary": one_liner,
            "description": description,
            "parking": (sg["주차장"] == "Y") if sg else fb_parking,
            "toilet": (sg["화장실"] == "Y") if sg else fb_toilet,
            "restricted": restricted,
        })
    return rows


def main() -> None:
    rows = build_rows()
    columns = list(rows[0])
    updates = ", ".join(f"{c} = excluded.{c}" for c in columns if c != "id")
    values = ",\n".join("  (" + ", ".join(sql_text(r[c]) for c in columns) + ")" for r in rows)

    OUT.write_text(
        "-- seed_oreums.sql — 오롬 임시 데이터 (오름 20곳)\n"
        "-- 이 파일은 data/make_oreum_seed.py 가 공공데이터 CSV 로 만든 것입니다. 손으로 고치지 말고 스크립트를 고쳐 다시 만드세요.\n"
        "-- Supabase SQL Editor 에서 003_oreums.sql 다음에 실행합니다. (같은 id 는 덮어쓰므로 여러 번 실행해도 안전)\n\n"
        f"insert into public.oreums\n  ({', '.join(columns)})\nvalues\n{values}\n"
        f"on conflict (id) do update set {updates}, updated_at = now();\n",
        encoding="utf-8",
    )
    print(f"{len(rows)}곳 → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
