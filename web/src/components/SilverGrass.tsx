// 지도 위 추천 오름(GET /map-spots) 곁의 펠트 억새. 줄기 밑동을 축으로 이삭들이 바람에 살랑살랑 흔들립니다(globals.css 의 .grass-sway).
// 누르면 onClick (그 오름 추천 카드). 동백꽃(CamelliaFlower)과 같은 크기 · 겹 · 자리(점의 오른쪽 위)로 둡니다.

/** 이삭 하나: 휜 줄기 + 끝의 깃털 같은 이삭 (밑동이 (x, 24)) */
function Stalk({ x, lean, height, delay }: { x: number; lean: number; height: number; delay?: string }) {
  const top = 24 - height;
  const tipX = x + lean;
  return (
    <g className="grass-sway" style={delay ? { animationDelay: delay } : undefined}>
      <path d={`M${x} 24 Q${x + lean * 0.2} ${top + height * 0.4} ${tipX} ${top}`} fill="none" className="stroke-grass-stem" strokeWidth="2.4" strokeLinecap="round" />
      {/* 이삭: 끝에서 아래로 늘어진 은빛 깃털 (펠트 덩어리 + 흰 바느질) */}
      {/* 초록 땅 위에서도 보이게 줄기 색 테두리를 두릅니다 */}
      <path
        d={`M${tipX} ${top} C${tipX + 10} ${top + 2} ${tipX + 12} ${top + 12} ${tipX + 8} ${top + 20} C${tipX + 2} ${top + 14} ${tipX - 3} ${top + 7} ${tipX} ${top} Z`}
        className="fill-grass-plume stroke-grass-stem"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d={`M${tipX + 1} ${top + 3} Q${tipX + 7} ${top + 9} ${tipX + 6} ${top + 16}`} fill="none" className="stroke-grass-stem" strokeWidth="1" strokeDasharray="2 2" strokeLinecap="round" />
    </g>
  );
}

/** 펠트 억새 그림 ((0,0) 이 가운데, 가로 · 세로 약 56단위). 지도와 안내 카드가 함께 씁니다 */
export function SilverGrassArt({ animated = false }: { animated?: boolean }) {
  return (
    <g className={animated ? undefined : "grass-still"}>
      {/* 밑동의 풀잎 덤불 */}
      <path d="M-14 26 Q-10 12 -4 8 Q-6 18 -2 26 Z" className="fill-green-600" />
      <path d="M14 26 Q10 12 4 6 Q6 18 2 26 Z" className="fill-green-700" />
      <Stalk x={-6} lean={-6} height={40} />
      <Stalk x={0} lean={4} height={46} delay="-0.6s" />
      <Stalk x={6} lean={10} height={36} delay="-1.2s" />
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

export function SilverGrass({ left, top, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // 오름 아이콘(점 위쪽)을 덮지 않게 점의 오른쪽 위. 그림은 28px, 누르는 과녁은 44px(손가락 크기)
      className="absolute z-[11] flex h-11 w-11 -translate-y-[75%] items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      style={{ left: `calc(${left}% + 8px)`, top: `${top}%` }}
    >
      <svg viewBox="-30 -30 60 60" className="h-7 w-7 overflow-visible" aria-hidden="true">
        <SilverGrassArt animated />
      </svg>
    </button>
  );
}
