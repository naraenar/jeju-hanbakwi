// 로그인에 쓰는 순수 함수. 화면 없이 테스트하려고 따로 뺐습니다.

/**
 * 구글 로그인을 마치고 돌아올 주소.
 * 우리 사이트 안의 경로("/..." 로 시작)만 허락합니다. "//다른사이트" 나 "https://..." 를 받으면
 * 로그인 뒤 남의 사이트로 보내는 통로가 될 수 있어 첫 화면("/")으로 바꿉니다.
 */
export function loginRedirectUrl(origin: string, path: string): string {
  const safe = path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : "/";
  return origin + safe;
}

/** Supabase 가 돌려준 오류 중 우리가 보는 부분만(supabase-js 의 AuthError 와 같은 모양) */
type AuthErrorLike = { name?: string; status?: number; code?: string } | null | undefined;

/**
 * 이 기기에 남은 로그인 정보가 더는 쓸 수 없는 것인지.
 * 예: 다른 곳(배포 사이트 등)에서 탈퇴했거나 로그아웃해 서버에서는 세션 · 계정이 없어졌는데,
 * 이 브라우저(localhost 등 다른 주소)에는 옛 로그인 정보가 남아 있는 경우.
 * 이때는 저장이 계속 실패하므로 이 기기 로그인 정보를 지우고 다시 로그인하게 합니다.
 * 서버에 닿지 못한 경우(status 없음)는 잠깐의 문제일 수 있어 false.
 */
export function isSessionGone(error: AuthErrorLike): boolean {
  if (!error) return false;
  if (error.name === "AuthSessionMissingError") return true;
  if (error.code && ["session_not_found", "user_not_found", "bad_jwt", "refresh_token_not_found"].includes(error.code)) return true;
  return error.status === 401 || error.status === 403;
}
