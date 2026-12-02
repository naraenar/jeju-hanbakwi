import { describe, expect, it } from "vitest";
import { directionsUrl, usesStart } from "./directions";

const darangshi = { name: "다랑쉬", region: "제주시 구좌읍", lat: 33.475208, lng: 126.819862 };
const noPlace = { name: "가메옥", region: "제주시 구좌읍", lat: null, lng: null };
const jejuCityHall = { lat: 33.4996, lng: 126.5312 };
const seoul = { lat: 37.5665, lng: 126.978 };

describe("directionsUrl (카카오맵 길찾기)", () => {
  it("내 위치를 모르면 도착지만", () => {
    expect(directionsUrl(darangshi)).toBe("https://map.kakao.com/link/to/%EB%8B%A4%EB%9E%91%EC%89%AC,33.475208,126.819862");
    expect(directionsUrl(darangshi, null)).toBe(directionsUrl(darangshi));
  });

  it("제주 안의 내 위치가 있으면 출발지(내 위치) → 오름, 좌표는 위도, 경도", () => {
    const url = directionsUrl(darangshi, jejuCityHall);
    expect(decodeURIComponent(url)).toBe("https://map.kakao.com/link/from/내 위치,33.4996,126.5312/to/다랑쉬,33.475208,126.819862");
    expect(usesStart(darangshi, jejuCityHall)).toBe(true);
  });

  it("제주 밖의 위치는 출발지로 쓰지 않는다 (섬까지 길이 이어지지 않음)", () => {
    expect(directionsUrl(darangshi, seoul)).toBe(directionsUrl(darangshi));
    expect(usesStart(darangshi, seoul)).toBe(false);
  });

  it("오름 좌표가 없으면 지역 + 이름으로 찾기 (내 위치가 있어도)", () => {
    expect(decodeURIComponent(directionsUrl(noPlace, jejuCityHall))).toBe("https://map.kakao.com/?q=제주시 구좌읍 가메옥");
    expect(usesStart(noPlace, jejuCityHall)).toBe(false);
  });

  it("이름의 빈칸 · 쉼표는 주소에 넣을 수 있게 바꾼다", () => {
    const url = directionsUrl({ ...darangshi, name: "거린(족은)오름, 동" });
    expect(url).not.toContain(" ");
    expect(url).toContain(",33.475208,126.819862");
    expect(url.split("/to/")[1].split(",")).toHaveLength(3);
  });
});
