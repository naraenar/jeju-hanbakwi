"""웹의 시·읍·면 경계 자료(web/src/lib/jeju-regions.ts)를 앱용 Dart 파일(app/lib/map/jeju_regions.dart)로 옮깁니다.

경계 자료는 data/make_jeju_regions.py 가 OpenStreetMap 에서 만듭니다. 그 스크립트를 다시 돌린 뒤
이 스크립트도 실행하면 웹과 앱의 경계선이 같아집니다.

    python app/tool/copy_jeju_regions.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "web" / "src" / "lib" / "jeju-regions.ts"
OUT = ROOT / "app" / "lib" / "map" / "jeju_regions.dart"

text = SRC.read_text(encoding="utf-8")
# TypeScript 는 끝에 쉼표를 허용하지만 JSON 은 아니라서 지웁니다
borders_src = re.search(r"REGION_BORDERS[^=]*=\s*(\[.*?\]);", text, re.S).group(1)
borders = json.loads(re.sub(r",\s*\]", "]", borders_src))
centers_src = re.search(r"REGION_CENTERS[^=]*=\s*(\{.*?\});", text, re.S).group(1)
centers = json.loads(re.sub(r",\s*}", "}", centers_src))


def pair(p):
    return f"[{p[0]}, {p[1]}]"


lines = [
    "// 이 파일은 app/tool/copy_jeju_regions.py 가 web/src/lib/jeju-regions.ts 에서 옮긴 것입니다. 손으로 고치지 마세요.",
    "// © OpenStreetMap contributors, ODbL",
    "",
    "/// 시·읍·면 사이 경계선들 (위도, 경도). 해안선과 같은 시 안의 동 사이 선은 없습니다",
    "const List<List<List<double>>> regionBorders = [",
]
for line in borders:
    lines.append("  [" + ", ".join(pair(p) for p in line) + "],")
lines += [
    "];",
    "",
    "/// 시·읍·면 이름표를 놓을 자리 (구역의 가운데, 위도 · 경도)",
    "const Map<String, List<double>> regionCenters = {",
]
for name, p in centers.items():
    lines.append(f"  '{name}': {pair(p)},")
lines += ["};", ""]
OUT.write_text("\n".join(lines), encoding="utf-8")
print(f"{OUT.relative_to(ROOT)}: 경계선 {len(borders)}개, 이름 자리 {len(centers)}개")
