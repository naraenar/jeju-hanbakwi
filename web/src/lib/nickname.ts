// 닉네임 규칙. 화면 없이 테스트하려고 따로 뺐습니다.
// 닉네임은 프로필 아이콘처럼 로그인 계정의 user_metadata.nickname 에 둡니다(새 테이블 없음).
// 그래서 다른 사람과 겹치는지는 확인하지 않습니다(겹쳐도 됨).

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 16;

/** 저장을 눌렀는데 규칙에 맞지 않을 때 보여 주는 문구 (규칙은 처음부터 적어 두지 않고 이때만 알려 줍니다) */
export const NICKNAME_RULE = `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자의 한글, 영문, 숫자, _ 만 쓸 수 있어요.`;

/** 완성된 한글 글자 · 영문 · 숫자 · 밑줄(_)만. 띄어쓰기 · 다른 기호 · 이모지 · 낱자(ㄱ, ㅏ)는 안 됨 */
const ALLOWED = /^[가-힣A-Za-z0-9_]+$/;

/** 앞뒤 빈칸을 지운 값 */
export function normalizeNickname(input: string): string {
  return input.trim();
}

/** 쓸 수 있으면 null, 아니면 화면에 보여 줄 문구 */
export function nicknameError(input: string): string | null {
  const value = normalizeNickname(input);
  if (value.length === 0) return "닉네임을 적어 주세요.";
  // 허락한 글자는 모두 한 칸짜리라 length 가 곧 글자 수입니다
  if (value.length < NICKNAME_MIN || value.length > NICKNAME_MAX || !ALLOWED.test(value)) return NICKNAME_RULE;
  return null;
}

/** 계정에 저장된 닉네임. 없거나 규칙에 맞지 않으면 null */
export function readNickname(metadata: Record<string, unknown> | null | undefined): string | null {
  const value = metadata?.nickname;
  return typeof value === "string" && nicknameError(value) === null ? normalizeNickname(value) : null;
}
