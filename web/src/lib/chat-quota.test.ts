import { describe, expect, it } from "vitest";
import { FREE_PER_DAY, addUse, cleanKey, koreaDate, parseUsage, remainingToday } from "./chat-quota";

describe("koreaDate (한국 날짜)", () => {
  it("UTC 로 전날 밤 15시 이후면 한국은 다음 날", () => {
    expect(koreaDate(new Date("2026-12-03T14:59:00Z"))).toBe("2026-12-03");
    expect(koreaDate(new Date("2026-12-03T15:00:00Z"))).toBe("2026-12-04");
  });
});

describe("remainingToday · addUse (하루 3번)", () => {
  it("처음이면 3번, 쓸 때마다 하나씩 줄고 0 아래로는 안 간다", () => {
    let usage = null;
    expect(remainingToday(usage, "2026-12-03")).toBe(FREE_PER_DAY);
    for (let i = 0; i < 4; i++) usage = addUse(usage, "2026-12-03");
    expect(usage).toEqual({ date: "2026-12-03", count: 4 });
    expect(remainingToday(usage, "2026-12-03")).toBe(0);
  });

  it("날이 바뀌면 다시 3번, 그날 첫 사용은 1부터", () => {
    const yesterday = { date: "2026-12-02", count: 3 };
    expect(remainingToday(yesterday, "2026-12-03")).toBe(3);
    expect(addUse(yesterday, "2026-12-03")).toEqual({ date: "2026-12-03", count: 1 });
  });
});

describe("parseUsage (저장된 글 읽기)", () => {
  it("모양이 맞으면 읽고, 망가졌으면 null", () => {
    expect(parseUsage('{"date":"2026-12-03","count":2}')).toEqual({ date: "2026-12-03", count: 2 });
    expect(parseUsage(null)).toBeNull();
    expect(parseUsage("{망가짐")).toBeNull();
    expect(parseUsage('{"date":3}')).toBeNull();
  });
});

describe("cleanKey (입력한 키 다듬기)", () => {
  it("앞뒤 빈칸은 지우고, 빈 값 · 중간 빈칸 · 100자 넘으면 null", () => {
    expect(cleanKey("  abc123  ")).toBe("abc123");
    expect(cleanKey("   ")).toBeNull();
    expect(cleanKey("ab c")).toBeNull();
    expect(cleanKey("k".repeat(101))).toBeNull();
  });
});
