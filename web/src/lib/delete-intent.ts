// 탈퇴는 "구글 로그인을 한 번 더 → 돌아와서 지우기" 두 단계라, 페이지를 떠나기 전에 "탈퇴하려던 중"을 적어 둡니다.
// 브라우저 탭 저장소(sessionStorage)에 둡니다. 주소(?delete=1)에 두면 남이 보낸 링크만 눌러도 탈퇴가 시작될 수 있어서입니다.
// 오래된 기록(구글 화면에서 그만두고 한참 뒤 돌아온 경우)은 무시합니다.

const KEY = "oreum.delete-intent";
/** 구글 화면에 다녀오는 데 넉넉한 시간. 이보다 오래되면 탈퇴하지 않습니다 */
export const DELETE_INTENT_MAX_AGE_MS = 10 * 60 * 1000;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function markDeleteIntent(store: Store, now: number): void {
  store.setItem(KEY, String(now));
}

/** 기록이 있고 새것이면 true. 한 번 읽으면 지웁니다(새로고침해도 다시 탈퇴하지 않게) */
export function takeDeleteIntent(store: Store, now: number, maxAgeMs = DELETE_INTENT_MAX_AGE_MS): boolean {
  const saved = store.getItem(KEY);
  store.removeItem(KEY);
  if (saved === null) return false;
  const at = Number(saved);
  return Number.isFinite(at) && now - at >= 0 && now - at <= maxAgeMs;
}
