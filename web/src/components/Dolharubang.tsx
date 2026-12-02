// 돌하르방 친구: 현무암 펠트로 만든 작고 동글동글한 돌하르방 인형 (docs/design.md 1-1, 일출 · 일몰 명소 추천의 안내 캐릭터)
// '내 위치'의 감귤 모자 친구(TangerineFriend)와 같은 비율 · 같은 방식으로 그렸습니다:
//   큰 둥근 머리 + 둥글게 굴린 작은 몸, 점 눈 · 볼터치, 펠트 가장자리 필터 · 흰 점선 바느질 · 바닥 그림자
// 돌하르방다운 곳: 벙거지 모자, 동글한 코, 배 위에 얹은 손, 숭숭 뚫린 현무암 구멍. 눈은 작은 점 두 개로 단순하게
// 색은 fill-* / stroke-* 클래스로 씁니다. (Tailwind 는 클래스에 쓰인 색만 CSS 변수로 만들어서, var(--color-…) 만 쓰면 색이 빠집니다)
import { useId } from "react";

type Props = {
  /** 그림 너비(px). 높이는 비율대로 (40 : 52, 감귤 친구와 같음) */
  width?: number;
  /** 한 손을 들어 인사하는 모습 (안내할 때) */
  waving?: boolean;
  /** 입을 동그랗게 벌린 모습 (말하는 중) */
  talking?: boolean;
  /** 밤하늘처럼 어두운 바탕 위: 테두리를 밝게 해서 모습이 묻히지 않게 */
  onDark?: boolean;
  className?: string;
};

export function Dolharubang({ width = 40, waving = false, talking = false, onDark = false, className = "" }: Props) {
  // 한 화면에 이 그림이 여럿 있어도 필터 이름이 겹치지 않게
  const edge = `harubang-edge-${useId().replace(/:/g, "")}`;
  const outline = onDark ? "stroke-stone-light" : "stroke-stone-dark";

  return (
    <svg
      width={width}
      height={(width * 52) / 40}
      viewBox="0 0 40 52"
      aria-hidden="true"
      className={`drop-shadow-[0_3px_3px_rgb(47_36_24_/_0.25)] ${className}`}
    >
      <defs>
        <filter id={edge} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.25" numOctaves="1" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
        </filter>
      </defs>

      {/* 바닥 그림자 */}
      <ellipse cx="20" cy="49.5" rx="8.5" ry="2" className="fill-soil-900" opacity="0.18" />

      {/* 몸 (아래까지 둥글게 굴린 통통한 몸) + 인사하는 팔 */}
      <g filter={`url(#${edge})`}>
        <path d="M10.5 44.5 C10.5 38.5 14.5 34.5 20 34.5 C25.5 34.5 29.5 38.5 29.5 44.5 C29.5 48 25.5 49.3 20 49.3 C14.5 49.3 10.5 48 10.5 44.5 Z" className={`fill-stone ${outline}`} strokeWidth="0.6" />
        {waving && <path d="M27.5 38 C30 35.5 31.5 33 32.5 30" fill="none" className="stroke-stone" strokeWidth="3.4" strokeLinecap="round" />}
        {waving && <circle cx="33" cy="29" r="2.4" className="fill-stone-light" />}
      </g>
      {/* 배 위에 얹은 손: 인사할 때는 한 손, 아니면 위아래로 포갠 두 손 */}
      <g className="fill-stone-light">
        <ellipse cx="17.5" cy="41" rx="4.6" ry="2" />
        {!waving && <ellipse cx="22.5" cy="44.6" rx="4.6" ry="2" />}
      </g>
      <path d="M13 45.5 C13.5 40.5 16 37.3 20 37.3 C24 37.3 26.5 40.5 27 45.5" fill="none" stroke="#fff" strokeWidth="0.9" strokeDasharray="2 2" strokeLinecap="round" opacity="0.85" />

      {/* 머리 (크고 동그랗게): 얼굴은 밝은 돌빛이라 모자 · 몸과 구분됩니다 */}
      <circle cx="20" cy="24.5" r="10" className={`fill-stone-light ${outline}`} strokeWidth="0.6" filter={`url(#${edge})`} />

      {/* 벙거지 모자: 둥근 꼭대기 + 챙 */}
      <g filter={`url(#${edge})`}>
        <path d="M11 18.5 C11 11.5 15 7.5 20 7.5 C25 7.5 29 11.5 29 18.5 C29 19.6 11 19.6 11 18.5 Z" className="fill-stone-dark" />
        <ellipse cx="20" cy="19" rx="11" ry="2.3" className="fill-stone-dark" />
      </g>
      <path d="M13 17 C13.5 11.5 16.3 8.8 20 8.8 C23.7 8.8 26.5 11.5 27 17" fill="none" stroke="#fff" strokeWidth="0.9" strokeDasharray="1.8 1.8" strokeLinecap="round" opacity="0.9" />

      {/* 숭숭 뚫린 현무암 구멍 (작게, 몇 개만) */}
      <g className="fill-stone-dark" opacity="0.5">
        <circle cx="12.6" cy="27" r="0.5" />
        <circle cx="27.6" cy="22" r="0.45" />
        <circle cx="26.8" cy="30" r="0.5" />
        <circle cx="12.6" cy="43.5" r="0.55" />
        <circle cx="27.2" cy="44.5" r="0.5" />
        <circle cx="16" cy="12" r="0.4" className="fill-stone" />
        <circle cx="24.5" cy="10.5" r="0.4" className="fill-stone" />
      </g>

      {/* 눈: 작은 점 두 개 (감귤 친구처럼 단순하게) */}
      <circle cx="16.3" cy="24.3" r="1.15" className="fill-soil-900" />
      <circle cx="23.7" cy="24.3" r="1.15" className="fill-soil-900" />

      {/* 동글한 코 (얼굴보다 진한 돌빛) */}
      <circle cx="20" cy="27.3" r="1.6" className="fill-stone" />

      {/* 볼터치 */}
      <circle cx="14.2" cy="28" r="1.7" className="fill-cheek" opacity="0.8" />
      <circle cx="25.8" cy="28" r="1.7" className="fill-cheek" opacity="0.8" />

      {/* 입: 웃는 입 / 말할 때는 동그랗게 */}
      {talking ? (
        <ellipse cx="20" cy="30.6" rx="1" ry="0.85" className="fill-soil-800" />
      ) : (
        <path d="M18.5 30.2 Q20 31.5 21.5 30.2" fill="none" className="stroke-soil-800" strokeWidth="0.9" strokeLinecap="round" />
      )}
    </svg>
  );
}
