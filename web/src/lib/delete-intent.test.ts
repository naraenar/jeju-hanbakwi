import { describe, expect, it } from "vitest";
import { DELETE_INTENT_MAX_AGE_MS, clearDeleteIntent, markDeleteIntent, takeDeleteIntent } from "./delete-intent";

function memoryStore() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    size: () => map.size,
  };
}

// 탈퇴를 누를 때의 로그인 · 구글에 새로 다녀온 뒤의 로그인 (로그인 시각이 바뀜)
const before = { email: "a@example.com", signedInAt: "2026-12-08T01:00:00Z" };
const again = { email: "a@example.com", signedInAt: "2026-12-08T01:05:00Z" };

describe("탈퇴하려던 중 기록", () => {
  it("같은 계정이 구글에 새로 다녀오면 한 번만 true", () => {
    const store = memoryStore();
    markDeleteIntent(store, 1_000, before);
    expect(takeDeleteIntent(store, 61_000, again)).toBe(true);
    // 한 번 읽으면 지워져 새로고침해도 다시 탈퇴하지 않음
    expect(takeDeleteIntent(store, 62_000, again)).toBe(false);
    expect(store.size()).toBe(0);
  });

  it("기록이 없으면 false (그냥 로그인한 경우)", () => {
    expect(takeDeleteIntent(memoryStore(), 1_000, again)).toBe(false);
  });

  it("구글 화면에서 취소하고 뒤로 왔으면(옛 로그인 그대로) false", () => {
    const store = memoryStore();
    markDeleteIntent(store, 1_000, before);
    expect(takeDeleteIntent(store, 61_000, before)).toBe(false);
    expect(store.size()).toBe(0);
  });

  it("구글 화면에서 다른 계정을 골랐으면 false", () => {
    const store = memoryStore();
    markDeleteIntent(store, 1_000, before);
    expect(takeDeleteIntent(store, 61_000, { email: "b@example.com", signedInAt: again.signedInAt })).toBe(false);
  });

  it("지우면(로그아웃 · 그냥 로그인) 돌아와도 false", () => {
    const store = memoryStore();
    markDeleteIntent(store, 1_000, before);
    clearDeleteIntent(store);
    expect(takeDeleteIntent(store, 61_000, again)).toBe(false);
  });

  it("너무 오래됐거나 이상한 값이면 false, 그래도 지운다", () => {
    const store = memoryStore();
    markDeleteIntent(store, 0, before);
    expect(takeDeleteIntent(store, DELETE_INTENT_MAX_AGE_MS + 1, again)).toBe(false);
    for (const bad of ["abc", "123", "null"]) {
      store.setItem("oreum.delete-intent", bad);
      expect(takeDeleteIntent(store, 1_000, again)).toBe(false);
    }
    expect(store.size()).toBe(0);
  });
});
