import { describe, expect, it } from "vitest";
import { claimEscape } from "./escape";

function keyEvent(key: string) {
  const event = {
    key,
    defaultPrevented: false,
    preventDefault() {
      event.defaultPrevented = true;
    },
  };
  return event;
}

describe("claimEscape", () => {
  it("Esc 는 처음 듣는 한 곳만 차지하고, 다음부터는 지나감", () => {
    const event = keyEvent("Escape");
    expect(claimEscape(event)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(claimEscape(event)).toBe(false);
  });

  it("다른 키는 건드리지 않음", () => {
    const event = keyEvent("Enter");
    expect(claimEscape(event)).toBe(false);
    expect(event.defaultPrevented).toBe(false);
  });
});
