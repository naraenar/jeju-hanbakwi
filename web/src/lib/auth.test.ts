import { describe, expect, it } from "vitest";
import { isSessionGone, loginRedirectUrl } from "./auth";

describe("loginRedirectUrl", () => {
  const origin = "http://localhost:3000";

  it("우리 사이트 경로는 그대로 붙인다", () => {
    expect(loginRedirectUrl(origin, "/")).toBe("http://localhost:3000/");
    expect(loginRedirectUrl(origin, "/preview/sun-spots?x=1")).toBe("http://localhost:3000/preview/sun-spots?x=1");
  });

  it("다른 사이트로 가는 주소는 첫 화면으로 바꾼다", () => {
    expect(loginRedirectUrl(origin, "//evil.example")).toBe("http://localhost:3000/");
    expect(loginRedirectUrl(origin, "/\\evil.example")).toBe("http://localhost:3000/");
    expect(loginRedirectUrl(origin, "https://evil.example")).toBe("http://localhost:3000/");
    expect(loginRedirectUrl(origin, "")).toBe("http://localhost:3000/");
  });
});

describe("isSessionGone", () => {
  it("서버에 세션 · 계정이 없다는 오류면 true", () => {
    expect(isSessionGone({ name: "AuthSessionMissingError" })).toBe(true);
    expect(isSessionGone({ status: 403, code: "session_not_found" })).toBe(true);
    expect(isSessionGone({ status: 404, code: "user_not_found" })).toBe(true);
    expect(isSessionGone({ status: 401 })).toBe(true);
  });

  it("오류가 없거나 서버에 닿지 못했으면 false (잠깐의 문제일 수 있어 로그인은 그대로)", () => {
    expect(isSessionGone(null)).toBe(false);
    expect(isSessionGone({ name: "AuthRetryableFetchError" })).toBe(false);
    expect(isSessionGone({ status: 500 })).toBe(false);
    expect(isSessionGone({ status: 422, code: "validation_failed" })).toBe(false);
  });
});
