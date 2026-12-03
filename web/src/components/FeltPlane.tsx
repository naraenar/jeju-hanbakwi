// 지도 위 펠트 비행기: 북쪽 바다에서 제주국제공항으로 스톱모션처럼 띄엄띄엄 날아와 작아지며 사라집니다.
// JejuMap 의 <svg> 안에 넣는 조각이라, 지도를 확대 · 이동하면 비행기도 함께 움직입니다.
// 칸(자세)들은 lib/plane-flight.ts 가 계산하고, 여기서는 @keyframes 글로 바꿔 넣기만 합니다.
// 반복 시간 · 움직임 줄이기 설정은 globals.css 의 .felt-plane. 펠트 가장자리 · 그림자 필터는 JejuMap 의 것을 씁니다.
// 누르면 onClick (도두봉 비행기 구경 안내). 지도 svg 는 누르기를 통과시키지만 비행기만은 받습니다(.felt-plane 의 pointer-events).
import { BRAND } from "@/lib/brand";
import { airportFlight, planeKeyframesCss } from "@/lib/plane-flight";

// 지도 모양처럼 바뀌지 않아서 한 번만 만듭니다
const KEYFRAMES = planeKeyframesCss("felt-plane-flight", airportFlight());

/**
 * 펠트 비행기 그림 (코가 오른쪽 +x, (0,0) 이 가운데, 가로 약 75단위).
 * felt: 지도 안에서는 지도의 펠트 가장자리 · 그림자 필터를 씌웁니다 (안내 카드의 작은 그림에서는 없이)
 */
export function PlaneArt({ felt = false }: { felt?: boolean }) {
  return (
    <>
      <g filter={felt ? "url(#felt-shadow-small)" : undefined}>
        {/* 주 날개 · 꼬리 날개: 감귤빛 펠트 */}
        <path d="M8 -5 L-10 -32 L-19 -32 L-7 -5 Z M8 5 L-10 32 L-19 32 L-7 5 Z" className="fill-tangerine" filter={felt ? "url(#felt-edge-small)" : undefined} />
        <path d="M-24 -4 L-32 -15 L-38 -15 L-33 -4 Z M-24 4 L-32 15 L-38 15 L-33 4 Z" className="fill-tangerine-light" filter={felt ? "url(#felt-edge-small)" : undefined} />
        {/* 몸통: 흰 펠트 */}
        <path
          d="M-36 0 C-36 -6 -30 -7 -22 -7 L22 -7 C32 -7 38 -3 38 0 C38 3 32 7 22 7 L-22 7 C-30 7 -36 6 -36 0 Z"
          className="fill-white"
          filter={felt ? "url(#felt-edge-small)" : undefined}
        />
      </g>
      {/* 조종석 창 · 몸통 바느질 · 날개 바느질 */}
      <path d="M27 -4 C32 -3 35 -1.5 35 0 C35 1.5 32 3 27 4 Z" className="fill-sky" />
      <path d="M-28 0 L22 0" className="stroke-soil-400" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" fill="none" />
      <path d="M2 -9 L-11 -28 M2 9 L-11 28" className="stroke-white" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" fill="none" />
    </>
  );
}

/** zoom: 지금 지도 배율. 자리는 지도를 따라가되 그림 크기는 화면에서 늘 같게(확대하면 비행기가 화면을 덮지 않게) */
export function FeltPlane({ zoom = 1, onClick }: { zoom?: number; onClick?: () => void }) {
  return (
    <g>
      <style>{KEYFRAMES}</style>
      {/* 바깥 g 가 칸마다 자리 · 기울기 · 크기를 바꿉니다.
          data-map-button: 지도의 "빈 곳 누름"(상세 닫기)으로 치지 않게 (hooks/useMapView).
          키보드로는 고르지 않습니다 — 1분에 몇 초만 보이며 움직이는 과녁이라. 같은 안내는 장식일 뿐 다른 기능을 막지 않습니다 */}
      <g className="felt-plane" data-map-button aria-label={BRAND.planeSpot.planeLabel} onClick={onClick}>
        {/* 손가락으로 누르기 쉽게 비행기보다 넓은 투명 과녁 (작아질수록 함께 작아짐) */}
        <g transform={`scale(${1 / zoom})`}>
          <circle r="48" fill="transparent" />
          <PlaneArt felt />
        </g>
      </g>
    </g>
  );
}
