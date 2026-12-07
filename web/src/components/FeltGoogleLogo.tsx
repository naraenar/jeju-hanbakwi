// 로그인 버튼의 펠트 구글 "G": 네 색 펠트 조각을 둥글게 이어 붙이고, 가운데를 흰 실로 꿰맨 모양.
// "구글로 로그인"이라는 걸 글자 없이도 알 수 있게 로고 모양과 색은 원래대로, 질감만 펠트(가장자리 보풀 · 바느질)로 바꿨습니다.
// 꾸밈 그림이라 읽어 주지 않습니다(aria-hidden) — 버튼 이름은 버튼이 따로 갖습니다.
import { useId } from "react";

// 링: 가운데 (24,24), 반지름 15, 두께 9. 각도는 오른쪽 0° 에서 시계 방향.
// 파랑 0~45° + 가로 막대, 초록 45~145°, 노랑 145~215°, 빨강 215~315°, 315~360° 는 G 의 열린 틈
const BLUE = "M39 24 A15 15 0 0 1 34.61 34.61 M24 24 H43.5";
const GREEN = "M34.61 34.61 A15 15 0 0 1 11.71 32.6";
const YELLOW = "M11.71 32.6 A15 15 0 0 1 11.71 15.4";
const RED = "M11.71 15.4 A15 15 0 0 1 34.61 13.39";
/** 바느질: 링 한가운데를 틈 앞까지 한 줄로, 그리고 막대 위로 */
const STITCH = "M34.61 13.39 A15 15 0 1 0 39 24 M26 24 H40";

export function FeltGoogleLogo({ size = 20 }: { size?: number }) {
  // 한 쪽에 버튼이 여러 개 있어도 필터 id 가 겹치지 않게
  const edge = `google-edge-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        {/* 가장자리를 살짝 일그러뜨려 오려 낸 펠트처럼 */}
        <filter id={edge} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.8" floodColor="#2F2418" floodOpacity="0.25" />
        </filter>
      </defs>
      <g fill="none" strokeWidth="9" filter={`url(#${edge})`}>
        <path d={RED} className="stroke-google-red" />
        <path d={YELLOW} className="stroke-google-yellow" />
        <path d={GREEN} className="stroke-google-green" />
        <path d={BLUE} className="stroke-google-blue" />
      </g>
      <path d={STITCH} fill="none" className="stroke-white" strokeWidth="1.4" strokeDasharray="2.4 2.4" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}
