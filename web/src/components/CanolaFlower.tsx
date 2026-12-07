// 지도 위 추천 오름(GET /map-spots) 곁의 펠트 유채꽃. 꽃대 세 줄기가 밑동을 축으로 바람에 살랑살랑(globals.css 의 .canola-sway).
// 누르면 onClick (그 오름 추천 카드). 동백꽃(CamelliaFlower)과 같은 크기 · 겹 · 자리(점의 오른쪽 위), 같은 HTML 버튼입니다.

/** 꽃대 끝의 꽃송이: 노란 펠트 동그라미를 모아 붙이고 가운데에 감귤빛 꽃술 몇 점 */
function Cluster({ x, y, felt }: { x: number; y: number; felt: boolean }) {
  // 뒤쪽 짙은 노랑 송이 → 앞쪽 밝은 노랑 송이 순서로 겹쳐 도톰하게
  const back: [number, number][] = [[-5, 2], [5, 2], [0, -5]];
  const front: [number, number][] = [[-3.5, -1.5], [3.5, -1.5], [0, 3], [0, -2]];
  return (
    <g>
      <g filter={felt ? "url(#felt-edge-small)" : undefined}>
        {back.map(([dx, dy]) => (
          <circle key={`b${dx}${dy}`} cx={x + dx} cy={y + dy} r="5" className="fill-canola" />
        ))}
        {front.map(([dx, dy]) => (
          <circle key={`f${dx}${dy}`} cx={x + dx} cy={y + dy} r="4.4" className="fill-stamen" />
        ))}
      </g>
      {[[-3, -1], [3, -1], [0, 2.5]].map(([dx, dy]) => (
        <circle key={`d${dx}${dy}`} cx={x + dx} cy={y + dy} r="1.1" className="fill-tangerine" />
      ))}
    </g>
  );
}

/** 펠트 유채꽃 그림 ((0,0) 이 가운데, 가로 · 세로 약 56단위). 지도와 안내 카드가 함께 씁니다 */
export function CanolaArt({ felt = false }: { felt?: boolean }) {
  return (
    <>
      <g filter={felt ? "url(#felt-shadow-small)" : undefined}>
        {/* 잎 두 장: 초록 펠트 */}
        <path d="M-2 24 C-14 22 -24 14 -26 6 C-14 6 -6 14 -2 24 Z" className="fill-green-600" filter={felt ? "url(#felt-edge-small)" : undefined} />
        <path d="M3 24 C15 22 24 15 26 8 C15 8 7 15 3 24 Z" className="fill-green-700" filter={felt ? "url(#felt-edge-small)" : undefined} />
        {/* 꽃대 세 줄기 */}
        <g fill="none" className="stroke-green-700" strokeWidth="2.6" strokeLinecap="round">
          <path d="M-1 26 C-3 12 -9 2 -12 -8" />
          <path d="M1 26 C1 10 2 -4 3 -16" />
          <path d="M3 26 C6 14 11 6 14 -2" />
        </g>
        <Cluster x={-12} y={-11} felt={felt} />
        <Cluster x={3} y={-19} felt={felt} />
        <Cluster x={14} y={-5} felt={felt} />
      </g>
      {/* 잎맥 흰 바느질 */}
      <path d="M-4 22 C-11 18 -17 13 -21 8 M5 22 C12 18 17 14 21 10" fill="none" className="stroke-white" strokeWidth="1.2" strokeDasharray="2.5 2.5" strokeLinecap="round" />
    </>
  );
}

type Props = {
  /** 추천 오름 자리 (지도 상자 안 %) */
  left: number;
  top: number;
  /** 화면 읽기 · 마우스를 올리면 보이는 이름 (예: 유채꽃 — 누르면 ○○ 추천) */
  label: string;
  onClick: () => void;
};

export function CanolaFlower({ left, top, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // 오름 아이콘(점 위쪽)을 덮지 않게 점의 오른쪽 위에 둡니다. 그림은 32px 로 작게, 누르는 과녁은 44px(손가락 크기)
      className="absolute z-[11] flex h-11 w-11 -translate-y-[75%] items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      style={{ left: `calc(${left}% + 8px)`, top: `${top}%` }}
    >
      <svg viewBox="-30 -30 60 60" className="h-8 w-8 overflow-visible" aria-hidden="true">
        <g className="canola-sway">
          <CanolaArt felt />
        </g>
      </svg>
    </button>
  );
}
