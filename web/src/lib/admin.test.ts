import { describe, expect, it } from "vitest";
import { isEmailLike, normalizeEmail } from "./admin";

describe("관리자 이메일", () => {
  it("앞뒤 빈칸을 빼고 소문자로", () => {
    expect(normalizeEmail("  Helper@Example.COM ")).toBe("helper@example.com");
  });

  it("이메일 모양만 받는다", () => {
    expect(isEmailLike(" a@b.co ")).toBe(true);
    for (const bad of ["", "abc", "a@b", "a b@c.com", "@b.com"]) expect(isEmailLike(bad)).toBe(false);
  });
});
