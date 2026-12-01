// 내 위치 표시: 감귤 모자를 쓴 사람 펠트 인형 (docs/design.md 2-5)
// 펠트 느낌: ① 가장자리를 살짝 일그러뜨리는 필터(오린 천) ② 흰 점선 바느질 ③ 아래 그림자 ④ 발밑에 퍼지는 감귤빛 고리
// 지도를 확대해도 크기가 그대로이도록 SVG 지도 밖(HTML)에 올립니다. 발끝이 내 위치를 가리킵니다.
// 색은 fill-* / stroke-* 클래스로 씁니다. (Tailwind 는 클래스에 쓰인 색만 CSS 변수로 만들어서, var(--color-…) 만 쓰면 색이 빠집니다)
import { useId } from "react";

type Props = {
  /** 지도 상자 안의 자리 (%) */
  left: number;
  top: number;
  /** 섬 전체(시·읍·면 이름표)일 때는 이름표가 인형 위로 오게 한 겹 아래(z-[8])에 — 확대했을 때는 오름 아이콘 위(z-[12]) */
  behindLabels?: boolean;
};

export function MyLocationMarker({ left, top, behindLabels = false }: Props) {
  // 한 화면에 이 그림이 둘 이상 생겨도 필터 이름이 겹치지 않게
  const edge = `me-edge-${useId().replace(/:/g, "")}`;

  return (
    <div
      role="img"
      aria-label="내 위치"
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-full ${behindLabels ? "z-[8]" : "z-[12]"}`}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      {/* 발밑 고리 (발끝 = 이 상자의 아래 가운데) */}
      <span aria-hidden="true" className="me-ring absolute -bottom-2 left-1/2 h-4 w-8 -translate-x-1/2" />
      <svg width="40" height="52" viewBox="0 0 40 52" aria-hidden="true" className="relative drop-shadow-[0_3px_3px_rgb(47_36_24_/_0.25)]">
        <defs>
          <filter id={edge} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.25" numOctaves="1" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
          </filter>
        </defs>

        {/* 바닥 그림자 */}
        <ellipse cx="20" cy="49.5" rx="8" ry="2" className="fill-soil-900" opacity="0.18" />

        {/* 몸 (하늘색 펠트 옷) */}
        <g filter={`url(#${edge})`}>
          <path d="M10 49 C10 39 13.5 33 20 33 C26.5 33 30 39 30 49 Z" className="fill-sky" />
          {/* 손 */}
          <circle cx="10.5" cy="42" r="2.4" className="fill-skin" />
          <circle cx="29.5" cy="42" r="2.4" className="fill-skin" />
        </g>
        <path d="M13 47 C13.5 40 16 36 20 36 C24 36 26.5 40 27 47" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2 2" strokeLinecap="round" />

        {/* 얼굴 */}
        <circle cx="20" cy="25" r="8.5" className="fill-skin" filter={`url(#${edge})`} />
        <circle cx="17" cy="25.5" r="1.1" className="fill-soil-900" />
        <circle cx="23" cy="25.5" r="1.1" className="fill-soil-900" />
        <circle cx="15" cy="28" r="1.6" className="fill-cheek" opacity="0.75" />
        <circle cx="25" cy="28" r="1.6" className="fill-cheek" opacity="0.75" />
        <path d="M18.3 28.6 Q20 30 21.7 28.6" fill="none" className="stroke-soil-800" strokeWidth="0.9" strokeLinecap="round" />

        {/* 감귤 모자: 머리 위를 덮는 둥근 감귤 + 꼭지 + 잎 */}
        <g filter={`url(#${edge})`}>
          <path d="M9.5 22 C9.5 13 14 8.5 20 8.5 C26 8.5 30.5 13 30.5 22 C27 20.2 23.5 19.6 20 19.6 C16.5 19.6 13 20.2 9.5 22 Z" className="fill-tangerine" />
          <rect x="19.1" y="5.5" width="1.8" height="3.6" rx="0.9" className="fill-soil-700" />
          <path d="M21 7.5 C23 4 27 3.6 29 5 C27.5 8 24 9 21 7.5 Z" className="fill-green-600" />
        </g>
        {/* 감귤 껍질의 작은 점과 바느질, 잎맥 */}
        <g className="fill-tangerine-light">
          <circle cx="15" cy="14" r="0.8" />
          <circle cx="24.5" cy="12.5" r="0.7" />
          <circle cx="26.5" cy="17" r="0.8" />
          <circle cx="13" cy="18" r="0.6" />
        </g>
        <path d="M12 19.5 C12.5 13.5 15.5 10.5 20 10.5 C24.5 10.5 27.5 13.5 28 19.5" fill="none" stroke="#fff" strokeWidth="0.9" strokeDasharray="1.8 1.8" strokeLinecap="round" opacity="0.9" />
        <path d="M22 7.2 C24 6.2 26 5.6 28 5.3" fill="none" stroke="#fff" strokeWidth="0.6" strokeLinecap="round" opacity="0.8" />
      </svg>
    </div>
  );
}
