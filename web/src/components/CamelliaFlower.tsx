// 지도 위 추천 오름(GET /map-spots) 곁의 펠트 동백꽃. 바람에 흔들리듯 줄기 밑동을 축으로 살랑살랑 기울어집니다(globals.css 의 .camellia-sway).
// 누르면 onClick (그 오름 추천 카드). 비행기와 달리 한자리에 늘 있어 키보드로도 고를 수 있게 HTML 버튼으로 둡니다.
// 오름 아이콘 버튼과 같은 겹(z-10)이 아니라 바로 위(z-[11]): 섬 전체일 때 "제주시" 이름표에 가려지지 않게.

/** 펠트 동백꽃 그림 ((0,0) 이 가운데, 가로 · 세로 약 56단위). 지도와 안내 카드가 함께 씁니다 */
export function CamelliaArt({ felt = false }: { felt?: boolean }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <>
      <g filter={felt ? "url(#felt-shadow-small)" : undefined}>
        {/* 잎 두 장: 짙은 초록 펠트 + 가운데 잎맥 바느질 */}
        <path d="M-2 12 C-14 10 -24 16 -26 24 C-16 26 -6 22 -2 12 Z" className="fill-green-700" filter={felt ? "url(#felt-edge-small)" : undefined} />
        <path d="M2 12 C14 10 24 16 26 24 C16 26 6 22 2 12 Z" className="fill-green-600" filter={felt ? "url(#felt-edge-small)" : undefined} />
        {/* 꽃잎 다섯 장: 붉은 펠트 */}
        {petals.map((deg) => (
          <circle key={deg} cx="0" cy="-10" r="10" transform={`rotate(${deg})`} className="fill-camellia" filter={felt ? "url(#felt-edge-small)" : undefined} />
        ))}
        {/* 안쪽 꽃잎: 밝은 붉은 펠트 */}
        <circle r="9" className="fill-camellia-light" />
      </g>
      {/* 꽃잎 둘레 흰 바느질 · 노란 꽃술 */}
      <circle r="13" fill="none" className="stroke-white" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M-4 13 C-12 15 -18 19 -21 23 M4 13 C12 15 18 19 21 23" fill="none" className="stroke-white" strokeWidth="1.2" strokeDasharray="2.5 2.5" strokeLinecap="round" />
      <circle r="5" className="fill-stamen" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle key={deg} cx="0" cy="-6.5" r="1.6" transform={`rotate(${deg})`} className="fill-stamen" />
      ))}
    </>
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

export function CamelliaFlower({ left, top, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // 오름 아이콘(점 위쪽)을 덮지 않게 점의 오른쪽 위에 둡니다. 꽃 그림은 32px 로 작게, 누르는 과녁은 44px(손가락 크기)
      className="absolute z-[11] flex h-11 w-11 -translate-y-[75%] items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      style={{ left: `calc(${left}% + 8px)`, top: `${top}%` }}
    >
      <svg viewBox="-30 -30 60 60" className="h-8 w-8 overflow-visible" aria-hidden="true">
        <g className="camellia-sway">
          <CamelliaArt felt />
        </g>
      </svg>
    </button>
  );
}
