// 오롬 로고 그림: 둥근 언덕 두 개가 겹친 펠트 조각 (뒤 언덕 연두, 앞 언덕 초록) + 흰 실 바느질.
// 같은 모양을 app/icon.svg(브라우저 탭 아이콘)에도 씁니다. 모양을 바꾸면 둘 다 고치세요.
type Props = { size?: number; className?: string };

export function OreumMark({ size = 36, className = "" }: Props) {
  return (
    <svg viewBox="0 0 48 32" width={size} height={(size * 32) / 48} className={className} aria-hidden="true">
      {/* 뒤 언덕 */}
      <path d="M2 30 C2 14 12 6 20 6 C28 6 36 14 36 30 Z" fill="#B4E394" />
      <path d="M6 28 C7 16 14 10 20 10 C26 10 32 16 33 28" fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="3 3" strokeLinecap="round" />
      {/* 앞 언덕 */}
      <path d="M14 30 C14 18 22 11 31 11 C40 11 46 19 46 30 Z" fill="#6CC13A" />
      <path d="M18 28 C19 19 25 15 31 15 C37 15 42 20 42.5 28" fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="3 3" strokeLinecap="round" />
    </svg>
  );
}
