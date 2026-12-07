// 관리자 계정 칸에서 쓰는 계산 (화면 없이 admin.test.ts 에서 시험)
// 서버(services/admin.py)도 같은 규칙으로 다시 확인합니다. 여기서는 보내기 전에 빨리 알려 주려는 것뿐입니다.

export type AdminAccount = { email: string; addedBy: string; createdAt: string };

/** 비교용 이메일: 앞뒤 빈칸을 빼고 소문자로 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** 아주 느슨한 이메일 모양: 빈칸 없이 "무엇@무엇.무엇" */
export function isEmailLike(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizeEmail(email));
}
