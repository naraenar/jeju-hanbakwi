import { describe, expect, it } from "vitest";
import { findSpotByName, HORSE_SPOT_NAME, SILVER_GRASS_SPOT_NAME } from "./map-spots";

describe("findSpotByName", () => {
  const list = [{ name: "다랑쉬" }, { name: "용눈이오름" }, { name: "따라비" }];

  it("억새는 용눈이오름, 말은 따라비 (자료에 적힌 이름 그대로)", () => {
    expect(findSpotByName(list, (o) => o.name, SILVER_GRASS_SPOT_NAME)).toBe(list[1]);
    expect(findSpotByName(list, (o) => o.name, HORSE_SPOT_NAME)).toBe(list[2]);
  });

  it("자료에 없으면 null", () => {
    expect(findSpotByName([{ name: "도두봉" }], (o) => o.name, SILVER_GRASS_SPOT_NAME)).toBeNull();
  });
});
