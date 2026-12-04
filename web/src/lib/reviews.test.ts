import { describe, expect, it } from "vitest";
import { fitSize, isEdited, photosLeft, reviewBodyError, reviewIcon } from "./reviews";

describe("reviewBodyError", () => {
  it("앞뒤 빈칸을 빼고 10~500자면 통과", () => {
    expect(reviewBodyError("가".repeat(10))).toBeNull();
    expect(reviewBodyError("  " + "나".repeat(500) + "  ")).toBeNull();
  });

  it("짧거나 길면 규칙 문구", () => {
    expect(reviewBodyError("짧아요")).toBe("리뷰는 10~500자로 써 주세요.");
    expect(reviewBodyError("   아홉글자입니다   ")).toBe("리뷰는 10~500자로 써 주세요.");
    expect(reviewBodyError("가".repeat(501))).toBe("리뷰는 10~500자로 써 주세요.");
  });
});

describe("photosLeft", () => {
  it("남길 사진 + 새 사진이 3장까지", () => {
    expect(photosLeft(0, 0)).toBe(3);
    expect(photosLeft(1, 1)).toBe(1);
    expect(photosLeft(2, 2)).toBe(0); // 넘어도 음수가 아님
  });
});

describe("fitSize", () => {
  it("긴 변을 1280px 로 맞추고 비율은 그대로", () => {
    expect(fitSize(4000, 3000)).toEqual({ width: 1280, height: 960 });
    expect(fitSize(3000, 4000)).toEqual({ width: 960, height: 1280 });
  });

  it("작은 사진은 키우지 않는다", () => {
    expect(fitSize(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("isEdited · reviewIcon", () => {
  it("처음 쓴 리뷰는 고친 적 없음, 나중 시각이면 고침", () => {
    const t = "2026-12-04T03:00:00.123+00:00";
    expect(isEdited({ createdAt: t, updatedAt: t })).toBe(false);
    expect(isEdited({ createdAt: t, updatedAt: "2026-12-05T03:00:00+00:00" })).toBe(true);
  });

  it("모르는 아이콘은 돌하르방", () => {
    expect(reviewIcon("haenyeo")).toBe("haenyeo");
    expect(reviewIcon("unicorn")).toBe("dolharubang");
  });
});
