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

/** 머리글에 보여 줄 짧은 이름: 이메일의 @ 앞부분. 이메일이 없으면 "나" */
export function shortName(email: string | null): string {
  if (!email) return "나";
  const name = email.split("@")[0];
  return name || "나";
}
