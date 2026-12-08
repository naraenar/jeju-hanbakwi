// 리뷰(오름을 다녀온 이야기)에 쓰는 순수 함수. 화면 없이 테스트하려고 따로 뺐습니다.
// 규칙은 서버(api/services/reviews.py) · docs/api.md 의 "리뷰"와 같아야 합니다.
import { isProfileIconId, DEFAULT_PROFILE_ICON, type ProfileIconId } from "./profile";

export const REVIEW_MIN = 10;
export const REVIEW_MAX = 500;
export const PHOTO_MAX_COUNT = 3;
/** 서버가 받는 한 장 크기(1MB). 화면은 줄여서 이보다 작게 보냅니다 */
export const PHOTO_MAX_BYTES = 1024 * 1024;
/** 줄일 때 긴 변의 길이(px) */
export const PHOTO_MAX_SIDE = 1280;
/** 공개 리뷰를 한 번에 받는 개수. 맨 아래까지 내리면 다음 묶음을 받습니다 (서버 limit · offset) */
export const REVIEW_PAGE_SIZE = 30;

/** 공개 리뷰 한 개 (서버 응답을 화면 이름으로 바꾼 것) */
export type Review = {
  id: number;
  oreumId: number;
  nickname: string;
  profileIcon: ProfileIconId;
  body: string;
  photos: string[];
  createdAt: string;
  updatedAt: string;
};

/** 글이 규칙(앞뒤 빈칸 빼고 10~500자)에 맞지 않으면 보여 줄 문구, 맞으면 null */
export function reviewBodyError(text: string): string | null {
  const length = text.trim().length;
  if (length < REVIEW_MIN || length > REVIEW_MAX) return `리뷰는 ${REVIEW_MIN}~${REVIEW_MAX}자로 써 주세요.`;
  return null;
}

/** 사진을 몇 장 더 넣을 수 있는지 (남길 사진 + 새 사진이 3장까지) */
export function photosLeft(kept: number, added: number): number {
  return Math.max(0, PHOTO_MAX_COUNT - kept - added);
}

/** 긴 변이 max 를 넘으면 비율을 지키며 줄인 크기, 넘지 않으면 그대로 (사진을 키우지는 않음) */
export function fitSize(width: number, height: number, max = PHOTO_MAX_SIDE): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** 고친 적이 있는지 — 서버는 처음 쓸 때 두 시각을 같게 둡니다 */
export function isEdited(review: Pick<Review, "createdAt" | "updatedAt">): boolean {
  return new Date(review.updatedAt).getTime() > new Date(review.createdAt).getTime();
}

/** 서버가 준 아이콘 이름이 우리 것이 아니면 기본(돌하르방) */
export function reviewIcon(value: string): ProfileIconId {
  return isProfileIconId(value) ? value : DEFAULT_PROFILE_ICON;
}

/** 아직 받을 리뷰가 남았는지 (받은 개수 < 전체 개수) */
export function hasMoreReviews(loaded: number, total: number): boolean {
  return loaded < total;
}

/**
 * 받은 묶음을 목록 뒤에 붙입니다. 받는 사이 새 리뷰가 올라오면 이미 받은 리뷰가 다시 올 수 있어 id 로 겹친 것은 버립니다.
 * 새로 붙은 것이 하나도 없으면 끝까지 받은 것으로 보고 전체 개수를 지금 개수로 맞춥니다 — 같은 묶음을 끝없이 다시 받지 않게.
 */
export function addReviewPage(list: Review[], page: Review[], total: number): { list: Review[]; total: number } {
  const seen = new Set(list.map((r) => r.id));
  const fresh = page.filter((r) => !seen.has(r.id));
  const merged = [...list, ...fresh];
  return { list: merged, total: fresh.length === 0 ? merged.length : Math.max(total, merged.length) };
}
