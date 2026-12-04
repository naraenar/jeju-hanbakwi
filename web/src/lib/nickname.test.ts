import { describe, expect, it } from "vitest";
import { NICKNAME_RULE, nicknameError, normalizeNickname, readNickname } from "./nickname";

describe("nicknameError", () => {
  it("2~16자의 한글 · 영문 · 숫자 · _ 는 된다", () => {
    expect(nicknameError("오름러")).toBeNull();
    expect(nicknameError("jeju_walk7")).toBeNull();
    expect(nicknameError("  한라  ")).toBeNull(); // 앞뒤 빈칸은 지우고 봄
    expect(nicknameError("가".repeat(16))).toBeNull();
  });

  it("비었으면 적어 달라고, 길이가 맞지 않으면 규칙을 알려 준다", () => {
    expect(nicknameError("   ")).toBe("닉네임을 적어 주세요.");
    expect(nicknameError("가")).toBe(NICKNAME_RULE);
    expect(nicknameError("가".repeat(17))).toBe(NICKNAME_RULE);
  });

  it("띄어쓰기 · 빼기(-) · 기호 · 이모지 · 낱자는 안 된다", () => {
    for (const bad of ["제주 걷기", "jeju-walk", "hello!", "감귤🍊", "ㄱㄴㄷ"]) {
      expect(nicknameError(bad)).toBe(NICKNAME_RULE);
    }
  });

  it("규칙 문구에 2~16자와 쓸 수 있는 글자가 적혀 있다", () => {
    expect(NICKNAME_RULE).toContain("2~16자");
    expect(NICKNAME_RULE).toContain("한글, 영문, 숫자, _");
  });
});

describe("readNickname", () => {
  it("저장된 닉네임을 읽고, 없거나 규칙에 안 맞으면 null", () => {
    expect(readNickname({ nickname: "오름러" })).toBe("오름러");
    expect(readNickname({})).toBeNull();
    expect(readNickname(undefined)).toBeNull();
    expect(readNickname({ nickname: 3 })).toBeNull();
    expect(readNickname({ nickname: "a b" })).toBeNull();
  });

  it("normalizeNickname 은 앞뒤 빈칸만 지운다", () => {
    expect(normalizeNickname("  오름  ")).toBe("오름");
  });
});
