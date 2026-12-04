import { describe, expect, it } from "vitest";
import { loginRedirectUrl, shortName } from "./auth";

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

describe("shortName", () => {
  it("이메일의 @ 앞부분을 쓴다", () => {
    expect(shortName("jeju.walker@gmail.com")).toBe("jeju.walker");
  });

  it("이메일이 없으면 '나'", () => {
    expect(shortName(null)).toBe("나");
    expect(shortName("@gmail.com")).toBe("나");
  });
});
