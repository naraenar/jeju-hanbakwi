// 지도 위 추천 오름(GET /map-spots) 곁의 펠트 분화구(굼부리). 꼭대기가 움푹 파인 초록 오름 하나.
// 땅에 붙은 그림이라 흔들지 않고 가만히 둡니다(누르면 마우스를 올렸을 때만 조금 커짐).
// 누르면 onClick (그 오름 추천 카드). 동백꽃 · 유채꽃과 같은 크기 · 겹 · 자리(점의 오른쪽 위), 같은 HTML 버튼입니다.

/** 펠트 분화구 그림 ((0,0) 이 가운데, 가로 약 58 · 세로 약 36단위). 지도와 안내 카드가 함께 씁니다 */
export function CraterArt({ felt = false }: { felt?: boolean }) {
  const edge = felt ? "url(#felt-edge-small)" : undefined;
  return (
    <>
      <g filter={felt ? "url(#felt-shadow-small)" : undefined}>
        {/* 오름 몸통: 초록 펠트, 왼쪽 비탈은 볕을 받아 밝게 */}
        <path d="M-29 20 C-22 6 -16 -6 -12 -9 L12 -9 C16 -6 22 6 29 20 Z" className="fill-green-500" filter={edge} />
        <path d="M-29 20 C-22 6 -16 -6 -12 -9 L-6 -9 C-12 -2 -16 8 -18 20 Z" className="fill-green-400" filter={edge} />
        {/* 분화구 둘레 턱: 밝은 초록 고리 (둘레길 바느질이 이 위에 놓임) */}
        <ellipse cx="0" cy="-9" rx="16" ry="6.4" className="fill-green-400" filter={edge} />
        {/* 분화구: 짙은 초록 구덩이 + 바닥은 한 번 더 짙게 */}
        <ellipse cx="0" cy="-9" rx="12.5" ry="4.6" className="fill-green-800" filter={edge} />
        <ellipse cx="1" cy="-8" rx="7.5" ry="2.4" className="fill-green-900" />
      </g>
      {/* 분화구 둘레길 · 오르는 길: 흰 실 바느질 */}
      <ellipse cx="0" cy="-9" rx="14.3" ry="5.6" fill="none" className="stroke-white" strokeWidth="1.3" strokeDasharray="2.6 2.6" opacity="0.9" />
      <path d="M8 19 C10 12 6 6 10 -2" fill="none" className="stroke-white" strokeWidth="1.3" strokeDasharray="2.6 2.6" strokeLinecap="round" opacity="0.9" />
    </>
  );
}

type Props = {
  /** 추천 오름 자리 (지도 상자 안 %) */
  left: number;
  top: number;
  /** 화면 읽기 · 마우스를 올리면 보이는 이름 (예: 분화구 — 누르면 ○○ 추천) */
  label: string;
  onClick: () => void;
};

export function FeltCrater({ left, top, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // 오름 아이콘(점 위쪽)을 덮지 않게 점의 오른쪽 위에 둡니다. 그림은 28px 로 작게, 누르는 과녁은 44px(손가락 크기)
      className="absolute z-[11] flex h-11 w-11 -translate-y-[75%] items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      style={{ left: `calc(${left}% + 8px)`, top: `${top}%` }}
    >
      <svg viewBox="-30 -30 60 60" className="h-7 w-7 overflow-visible" aria-hidden="true">
        <CraterArt felt />
      </svg>
    </button>
  );
}
