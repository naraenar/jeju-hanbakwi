import { describe, expect, it } from "vitest";
import { COASTLINE, isInsidePolygon, project, UDO_COASTLINE } from "./jeju-map";
import { REGION_BORDERS, REGION_CENTERS } from "./jeju-regions";

// region-group.ts 의 규칙대로 묶은 구역 이름 (읍·면 12곳 + 동 지역 2곳 = 13곳, 추자면은 지도 밖)
const GROUPS = ["구좌읍", "남원읍", "대정읍", "서귀포시", "성산읍", "안덕면", "애월읍", "우도면", "제주시", "조천읍", "표선면", "한경면", "한림읍"];

describe("시·읍·면 구역 (OpenStreetMap 행정 경계로 만든 자료)", () => {
  const mainland = COASTLINE.map(([lat, lng]) => project(lat, lng));
  const udo = UDO_COASTLINE.map(([lat, lng]) => project(lat, lng));

  it("13개 구역 모두 가운데 자리가 있다", () => {
    expect(Object.keys(REGION_CENTERS).sort()).toEqual([...GROUPS].sort());
  });

  it("가운데 자리는 섬 그림 위 (우도면은 우도 위)", () => {
    for (const [name, [lat, lng]] of Object.entries(REGION_CENTERS)) {
      const p = project(lat, lng);
      expect(isInsidePolygon(p, name === "우도면" ? udo : mainland), name).toBe(true);
    }
  });

  it("경계선은 두 점 이상인 선들", () => {
    expect(REGION_BORDERS.length).toBeGreaterThan(0);
    for (const line of REGION_BORDERS) expect(line.length).toBeGreaterThanOrEqual(2);
  });
});
