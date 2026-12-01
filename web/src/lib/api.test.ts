import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchOreumCourses, fetchOreums, toOreum, type OreumResponse } from "./api";

const DARANGSHI: OreumResponse = {
  id: 86, name: "다랑쉬", city: "제주시", region: "제주시 구좌읍", area: "동",
  address: "제주특별자치도 제주시 구좌읍 세화리 산6", lat: 33.475208, lng: 126.819862,
  location_source: "osm", elevation: 382.4, relative_height: 227, area_m2: 800463, shape: "원형",
  summary: "오름의 여왕", description: "긴 소개", image_url: null, image_credit: null, image_source_url: null,
  parking: null, toilet: null, restricted: false, difficulty: "hard", trail_km: 1.7, minutes: 60,
};

afterEach(() => vi.unstubAllGlobals());

describe("toOreum", () => {
  it("서버의 snake_case 이름을 화면의 camelCase 로 바꾼다", () => {
    const o = toOreum(DARANGSHI);
    expect(o.relativeHeight).toBe(227);
    expect(o.areaM2).toBe(800463);
    expect(o.trailKm).toBe(1.7);
    expect(o.imageUrl).toBeNull();
    expect(o.locationSource).toBe("osm");
    // 모르는 값(null)은 그대로 null — 화면이 "정보 없음"으로 보여 줍니다
    expect(o.parking).toBeNull();
  });
});

describe("fetchOreums", () => {
  it("목록을 받아 바꿔 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [DARANGSHI], total: 1 }))));
    const list = await fetchOreums();
    expect(list.map((o) => o.name)).toEqual(["다랑쉬"]);
  });

  it("서버가 꺼져 있으면 알아듣기 쉬운 오류", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(fetchOreums()).rejects.toThrow("서버에 연결하지 못했어요");
  });

  it("서버 오류 번호를 알려 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    await expect(fetchOreums()).rejects.toThrow("(500)");
  });
});

describe("fetchOreumCourses", () => {
  it("코스 안의 오름 이름도 바꿔 준다", async () => {
    const body = {
      levels: [{
        difficulty: "easy", label: "쉬움", guide: "설명", total: 1,
        areas: [{ area: "동", oreums: [{ id: 3, name: "가메옥", region: "제주시 구좌읍", relative_height: 28, trail_km: 0.3, minutes: 10, has_location: false }] }],
      }],
    };
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body))));
    const [easy] = await fetchOreumCourses();
    expect(easy.label).toBe("쉬움");
    expect(easy.areas[0].oreums[0]).toEqual({ id: 3, name: "가메옥", region: "제주시 구좌읍", relativeHeight: 28, trailKm: 0.3, minutes: 10, hasLocation: false });
  });
});
