import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE_ICON, PROFILE_ICONS, isProfileIconId, profileLabel, readProfileIcon } from "./profile";

describe("PROFILE_ICONS", () => {
  it("일곱 가지이고 이름이 겹치지 않는다", () => {
    const ids = PROFILE_ICONS.map((icon) => icon.id);
    expect(ids).toHaveLength(7);
    expect(new Set(ids).size).toBe(7);
  });

  it("기본은 돌하르방", () => {
    expect(DEFAULT_PROFILE_ICON).toBe("dolharubang");
    expect(profileLabel(DEFAULT_PROFILE_ICON)).toBe("돌하르방");
  });
});

describe("readProfileIcon", () => {
  it("저장된 아이콘 이름을 읽는다", () => {
    expect(readProfileIcon({ profile_icon: "blackpig" })).toBe("blackpig");
  });

  it("아직 안 골랐으면 null (처음 로그인)", () => {
    expect(readProfileIcon(undefined)).toBeNull();
    expect(readProfileIcon({})).toBeNull();
    // 구글이 넣어 주는 사진 주소는 우리 아이콘이 아니므로 무시
    expect(readProfileIcon({ avatar_url: "https://example.com/a.png" })).toBeNull();
  });

  it("우리에게 없는 이름이면 null", () => {
    expect(readProfileIcon({ profile_icon: "unicorn" })).toBeNull();
    expect(readProfileIcon({ profile_icon: 3 })).toBeNull();
    expect(isProfileIconId("sea")).toBe(true);
    expect(isProfileIconId("Sea")).toBe(false);
  });
});
