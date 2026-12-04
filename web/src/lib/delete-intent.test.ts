import { describe, expect, it } from "vitest";
import { DELETE_INTENT_MAX_AGE_MS, markDeleteIntent, takeDeleteIntent } from "./delete-intent";

function memoryStore() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    size: () => map.size,
  };
}

describe("탈퇴하려던 중 기록", () => {
  it("적어 두면 돌아와서 한 번만 true", () => {
    const store = memoryStore();
    markDeleteIntent(store, 1_000);
    expect(takeDeleteIntent(store, 61_000)).toBe(true);
    // 한 번 읽으면 지워져 새로고침해도 다시 탈퇴하지 않음
    expect(takeDeleteIntent(store, 62_000)).toBe(false);
    expect(store.size()).toBe(0);
  });

  it("기록이 없으면 false (그냥 로그인한 경우)", () => {
    expect(takeDeleteIntent(memoryStore(), 1_000)).toBe(false);
  });

  it("너무 오래됐거나 이상한 값이면 false, 그래도 지운다", () => {
    const store = memoryStore();
    markDeleteIntent(store, 0);
    expect(takeDeleteIntent(store, DELETE_INTENT_MAX_AGE_MS + 1)).toBe(false);
    store.setItem("oreum.delete-intent", "abc");
    expect(takeDeleteIntent(store, 1_000)).toBe(false);
    expect(store.size()).toBe(0);
  });
});
