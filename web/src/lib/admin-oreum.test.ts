import { describe, expect, it } from "vitest";
import { changeCity, emptyOreumForm, filterAdminOreums, formToInput, oreumToForm, pageNumbers, pageOf, type AdminOreum } from "./admin-oreum";

const darangswi: AdminOreum = {
  id: 86, name: "다랑쉬", city: "제주시", region: "제주시 구좌읍", area: "동", address: "세화리 산6",
  lat: 33.47, lng: 126.82, locationSource: "public", elevation: 382.4, relativeHeight: 227, areaM2: 800463,
  shape: "원형", difficulty: "hard", trailKm: 1.7, minutes: 60, description: "",
  imageUrl: null, imageCredit: null, imageSourceUrl: null, parking: true, toilet: null, restricted: false, hidden: false,
};

describe("formToInput", () => {
  it("고칠 오름을 칸으로 바꿨다가 되돌리면 같은 값", () => {
    const result = formToInput(oreumToForm(darangswi));
    expect(result).toEqual({
      input: expect.objectContaining({
        name: "다랑쉬", lat: 33.47, lng: 126.82, location_source: "public",
        elevation: 382.4, relative_height: 227, area_m2: 800463,
        image_url: null, parking: true, toilet: null,
      }),
    });
  });

  it("빈 사진 칸은 null, 앞뒤 빈칸은 뺌", () => {
    const form = { ...oreumToForm(darangswi), name: "  다랑쉬오름 ", imageUrl: "  " };
    const result = formToInput(form);
    expect("input" in result && result.input.name).toBe("다랑쉬오름");
    expect("input" in result && result.input.image_url).toBeNull();
  });

  it("위치를 비우면 출처도 null", () => {
    const result = formToInput({ ...oreumToForm(darangswi), lat: "", lng: "" });
    expect("input" in result && result.input.location_source).toBeNull();
  });

  it("이름 · 숫자 · 위치 짝이 틀리면 이유", () => {
    expect(formToInput(emptyOreumForm())).toEqual({ error: "이름을 적어 주세요." });
    expect(formToInput({ ...oreumToForm(darangswi), elevation: "높음" })).toHaveProperty("error");
    expect(formToInput({ ...oreumToForm(darangswi), relativeHeight: "" })).toHaveProperty("error");
    expect(formToInput({ ...oreumToForm(darangswi), lng: "" })).toEqual({ error: "위도와 경도는 둘 다 넣거나 둘 다 비워 주세요." });
    expect(formToInput({ ...oreumToForm(darangswi), lat: "북쪽" })).toHaveProperty("error");
  });
});

describe("changeCity", () => {
  it("지역 앞머리를 함께 바꿈", () => {
    expect(changeCity(oreumToForm(darangswi), "서귀포시").region).toBe("서귀포시 구좌읍");
  });
  it("행정시로 시작하지 않는 지역은 그대로", () => {
    expect(changeCity({ ...oreumToForm(darangswi), region: "구좌읍" }, "서귀포시").region).toBe("구좌읍");
  });
});

describe("filterAdminOreums", () => {
  const list = [darangswi, { ...darangswi, id: 30, name: "금오름", region: "제주시 한림읍", hidden: true }];
  it("이름 · 지역 · 연번으로 찾기", () => {
    expect(filterAdminOreums(list, "다랑 쉬", false).map((o) => o.id)).toEqual([86]);
    expect(filterAdminOreums(list, "한림", false).map((o) => o.id)).toEqual([30]);
    expect(filterAdminOreums(list, "30", false).map((o) => o.id)).toEqual([30]);
    expect(filterAdminOreums(list, "", false)).toHaveLength(2);
  });
  it("숨긴 것만", () => {
    expect(filterAdminOreums(list, "", true).map((o) => o.id)).toEqual([30]);
  });
});

describe("pageOf", () => {
  const list = Array.from({ length: 123 }, (_, i) => i + 1);
  it("15개씩 나누고 마지막 쪽은 남은 만큼", () => {
    expect(pageOf(list, 1)).toMatchObject({ page: 1, pages: 9 });
    expect(pageOf(list, 1).items).toHaveLength(15);
    expect(pageOf(list, 2).items[0]).toBe(16);
    expect(pageOf(list, 9).items).toEqual(list.slice(120));
  });
  it("쪽 번호가 끝을 넘거나 1보다 작으면 맞춤, 빈 목록은 1쪽", () => {
    expect(pageOf(list, 99).page).toBe(9);
    expect(pageOf(list, 0).page).toBe(1);
    expect(pageOf([], 4)).toEqual({ items: [], page: 1, pages: 1 });
  });
});

describe("pageNumbers", () => {
  it("쪽이 적으면 다 보여 줌", () => {
    expect(pageNumbers(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("쪽이 많으면 첫 · 끝 · 지금 앞뒤 2쪽만, 건너뛴 곳은 …", () => {
    expect(pageNumbers(1, 25)).toEqual([1, 2, 3, "…", 25]);
    expect(pageNumbers(12, 25)).toEqual([1, "…", 10, 11, 12, 13, 14, "…", 25]);
    expect(pageNumbers(25, 25)).toEqual([1, "…", 23, 24, 25]);
    expect(pageNumbers(4, 25)).toEqual([1, 2, 3, 4, 5, 6, "…", 25]);
  });
});
