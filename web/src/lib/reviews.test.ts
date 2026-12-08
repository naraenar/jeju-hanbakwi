import { describe, expect, it } from "vitest";
import { addReviewPage, fitSize, hasMoreReviews, isEdited, photosLeft, reviewBodyError, reviewIcon, type Review } from "./reviews";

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

describe("리뷰 나눠 받기 (hasMoreReviews · addReviewPage)", () => {
  const r = (id: number): Review => ({ id, oreumId: 86, nickname: "오름왕", profileIcon: "dolharubang", body: "다녀왔어요 좋았어요.", photos: [], createdAt: "", updatedAt: "" });

  it("받은 개수가 전체보다 적으면 더 있다", () => {
    expect(hasMoreReviews(30, 75)).toBe(true);
    expect(hasMoreReviews(75, 75)).toBe(false);
    expect(hasMoreReviews(0, 0)).toBe(false);
  });

  it("다음 묶음을 뒤에 붙이고, 전체 개수는 서버 값", () => {
    expect(addReviewPage([r(5), r(4)], [r(3), r(2)], 5)).toEqual({ list: [r(5), r(4), r(3), r(2)], total: 5 });
  });

  it("받는 사이 새 리뷰가 올라와 겹쳐 온 것은 버린다", () => {
    expect(addReviewPage([r(5), r(4)], [r(4), r(3)], 6).list.map((x) => x.id)).toEqual([5, 4, 3]);
  });

  it("새로 붙은 것이 없으면 끝으로 본다 (같은 묶음을 끝없이 다시 받지 않게)", () => {
    expect(addReviewPage([r(5), r(4)], [r(4)], 9)).toEqual({ list: [r(5), r(4)], total: 2 });
    expect(addReviewPage([r(5)], [], 3).total).toBe(1);
  });
});
