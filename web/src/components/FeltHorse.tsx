// 지도 위 추천 오름(GET /map-spots) 곁의 펠트 말(제주 조랑말). 풀밭을 살짝씩 걸어다닙니다(globals.css):
//   .horse-walk — 몇 걸음 오른쪽으로 갔다가 멈춰 돌아서 다시 돌아오기 (중간중간 쉬기)
//   .horse-bob · .horse-leg-a/b — 걷는 동안 몸이 살짝 들썩이고 앞뒤 다리가 번갈아 움직이기
// 누르면 onClick (그 오름 추천 카드). 동백꽃 · 억새와 같은 크기 · 겹 · 자리(점의 오른쪽 위)로 둡니다.

/** 펠트 말 그림 ((0,0) 이 가운데, 오른쪽을 봄, 가로 약 56 · 세로 약 44단위). 지도와 안내 카드가 함께 씁니다 */
export function HorseArt({ animated = false }: { animated?: boolean }) {
  const leg = (x: number) => (
    <g>
      <rect x={x - 2.2} y={8} width={4.4} height={14} rx={2} className="fill-horse" />
      <rect x={x - 2.4} y={19} width={4.8} height={4} rx={1.5} className="fill-horse-dark" />
    </g>
  );
  return (
    <g className={animated ? "horse-bob" : undefined}>
      {/* 꼬리 (몸 뒤) */}
      <path d="M-17 -4 C-26 -2 -27 10 -22 16 C-21 8 -18 3 -14 0 Z" className="fill-horse-dark" />
      {/* 뒷다리 · 앞다리 한 쌍씩: 걸을 때 번갈아 앞뒤로 */}
      <g className={animated ? "horse-leg-a" : undefined}>
        {leg(-12)}
        {leg(9)}
      </g>
      <g className={animated ? "horse-leg-b" : undefined}>
        {leg(-7)}
        {leg(14)}
      </g>
      {/* 몸통 */}
      <ellipse cx="0" cy="2" rx="19" ry="10" className="fill-horse" />
      {/* 목 · 머리 */}
      <path d="M10 -2 C12 -10 15 -16 19 -19 L25 -15 C22 -10 19 -4 17 4 Z" className="fill-horse" />
      <path d="M17 -21 C21 -24 27 -21 30 -15 C31 -12 29 -10 26 -11 C23 -12 20 -14 17 -16 Z" className="fill-horse" />
      {/* 주둥이 · 귀 · 눈 */}
      <path d="M26 -16 C29 -15 31 -13 30 -11 C28 -10 26 -11 25 -13 Z" className="fill-horse-muzzle" />
      <path d="M17 -21 L16 -27 L20 -22 Z" className="fill-horse-dark" />
      <circle cx="22" cy="-18" r="1.3" className="fill-soil-900" />
      {/* 갈기: 짙은 펠트 */}
      <path d="M16 -22 C12 -18 9 -12 8 -4 C11 -8 13 -12 18 -17 Z" className="fill-horse-dark" />
      {/* 몸통 둘레 흰 바느질 */}
      <ellipse cx="0" cy="2" rx="15.5" ry="7" fill="none" className="stroke-white" strokeWidth="1.2" strokeDasharray="2.5 2.5" strokeLinecap="round" />
    </g>
  );
}

type Props = {
  /** 추천 오름 자리 (지도 상자 안 %) */
  left: number;
  top: number;
  /** 화면 읽기 · 마우스를 올리면 보이는 이름 (예: 억새 — 누르면 용눈이오름 추천) */
  label: string;
  onClick: () => void;
};

export function FeltHorse({ left, top, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // 오름 아이콘(점 위쪽)을 덮지 않게 점의 오른쪽 위. 누르는 과녁(44px)은 그대로 두고 그림만 걸어다닙니다
      className="absolute z-[11] flex h-11 w-11 -translate-y-[75%] items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      style={{ left: `calc(${left}% + 8px)`, top: `${top}%` }}
    >
      <span className="horse-walk block">
        <svg viewBox="-30 -30 60 60" className="h-8 w-8 overflow-visible" aria-hidden="true">
          <HorseArt animated />
        </svg>
      </span>
    </button>
  );
}
