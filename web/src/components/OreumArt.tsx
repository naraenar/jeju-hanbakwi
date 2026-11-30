// 오름 사진 자리. 사진이 있으면 사진을, 없으면 동화책 같은 펠트 언덕 그림을 보여 줍니다.
// 그림의 언덕 색은 난이도 색을 따라가서, 사진이 없어도 오름마다 조금씩 달라 보입니다.
import type { Oreum } from "@/lib/oreum";

// 난이도 색과 같게: 쉬움 연두 → 어려움 짙은 초록
const HILL: Record<Oreum["difficulty"], string> = { easy: "#B4E394", normal: "#6CC13A", hard: "#3E8221" };

type Props = { oreum: Pick<Oreum, "name" | "imageUrl" | "difficulty">; className?: string };

export function OreumArt({ oreum, className = "" }: Props) {
  if (oreum.imageUrl) {
    return <img src={oreum.imageUrl} alt={oreum.name} loading="lazy" className={`object-cover ${className}`} />;
  }
  return (
    <svg
      viewBox="0 0 160 100"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={`${oreum.name} 그림`}
      className={`bg-map-sea ${className}`}
    >
      {/* 해와 구름 */}
      <circle cx="128" cy="24" r="11" fill="#FFD15C" />
      <ellipse cx="38" cy="22" rx="16" ry="7" fill="#fff" />
      <ellipse cx="50" cy="19" rx="10" ry="7" fill="#fff" />
      {/* 뒤 언덕 */}
      <path d="M-10 100 C10 52 46 46 70 64 C90 50 120 54 170 100 Z" fill="#D5F0C2" />
      {/* 앞 오름 (난이도 색) */}
      <path d="M30 100 C40 58 64 40 84 40 C104 40 126 58 136 100 Z" fill={HILL[oreum.difficulty]} />
      {/* 꼭대기 분화구 */}
      <ellipse cx="84" cy="43" rx="12" ry="3.5" fill="#52A32A" opacity="0.6" />
      {/* 바느질 선 */}
      <path d="M38 98 C47 62 66 47 84 47 C102 47 120 62 128 98" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" />
      {/* 작은 나무 */}
      <circle cx="22" cy="86" r="7" fill="#3E8221" />
      <rect x="21" y="90" width="2" height="8" fill="#7E6444" />
    </svg>
  );
}
