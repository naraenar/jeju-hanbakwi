import { describe, expect, it } from "vitest";
import { CAMELLIA_SPOT_NAME, findCamelliaSpot } from "./camellia";

describe("findCamelliaSpot", () => {
  it("오름 목록에서 사라봉을 찾는다", () => {
    expect(CAMELLIA_SPOT_NAME).toBe("사라봉");
    const sara = { oreum: { id: 196, name: "사라봉" } };
    const list = [{ oreum: { id: 1, name: "도두봉" } }, sara];
    expect(findCamelliaSpot(list, (l) => l.oreum.name)).toBe(sara);
  });

  it("자료에 사라봉이 없으면 null", () => {
    expect(findCamelliaSpot([{ name: "도두봉" }], (o) => o.name)).toBeNull();
  });
});
