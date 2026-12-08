// 탈퇴는 "구글 로그인을 한 번 더 → 돌아와서 지우기" 두 단계라, 페이지를 떠나기 전에 "탈퇴하려던 중"을 적어 둡니다.
// 브라우저 탭 저장소(sessionStorage)에 둡니다. 주소(?delete=1)에 두면 남이 보낸 링크만 눌러도 탈퇴가 시작될 수 있어서입니다.
// 오래된 기록(구글 화면에서 그만두고 한참 뒤 돌아온 경우)은 무시합니다.

const KEY = "oreum.delete-intent";
/** 구글 화면에 다녀오는 데 넉넉한 시간. 이보다 오래되면 탈퇴하지 않습니다 */
export const DELETE_INTENT_MAX_AGE_MS = 10 * 60 * 1000;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * 탈퇴를 시작한 사람.
 * signedInAt: 그때 로그인한 시각(user.last_sign_in_at). 구글을 한 번 더 거쳐 오면 이 값이 새로 바뀝니다.
 * 구글 화면에서 취소하고 뒤로 돌아오면 옛 로그인 그대로라 같은 값 → 지우지 않습니다.
 * (provider_token 은 옛 로그인에도 남아 있어 "새로 다녀왔는지"를 가리지 못합니다)
 */
export type DeleteWho = { email: string | null | undefined; signedInAt: string | null | undefined };

type Saved = { at: number; email: string; signedInAt: string | null };

export function markDeleteIntent(store: Store, now: number, who: DeleteWho): void {
  const saved: Saved = { at: now, email: who.email ?? "", signedInAt: who.signedInAt ?? null };
  store.setItem(KEY, JSON.stringify(saved));
}

/** 기록 지우기 (구글을 띄우지 못했을 때, 로그아웃 · 그냥 로그인할 때) */
export function clearDeleteIntent(store: Store): void {
  store.removeItem(KEY);
}

/**
 * 기록이 있고, 새것이고, 탈퇴를 시작한 계정(같은 이메일)이 구글에 새로 다녀왔으면 true.
 * 한 번 읽으면 지웁니다(새로고침해도 다시 탈퇴하지 않게).
 */
export function takeDeleteIntent(store: Store, now: number, who: DeleteWho, maxAgeMs = DELETE_INTENT_MAX_AGE_MS): boolean {
  const raw = store.getItem(KEY);
  store.removeItem(KEY);
  if (raw === null) return false;
  let saved: Partial<Saved>;
  try {
    saved = JSON.parse(raw);
  } catch {
    return false;
  }
  const at = Number(saved?.at);
  const fresh = Number.isFinite(at) && now - at >= 0 && now - at <= maxAgeMs;
  const sameAccount = Boolean(saved?.email) && saved?.email === who.email;
  const signedInAgain = Boolean(who.signedInAt) && who.signedInAt !== saved?.signedInAt;
  return fresh && sameAccount && signedInAgain;
}
