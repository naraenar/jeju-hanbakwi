// 프로필 아이콘: 동그란 펠트 배지 여덟 가지 (돌하르방 · 감귤 · 흑돼지 · 노루 · 동백꽃 · 바다 · 유채꽃 · 해녀)
// 다른 펠트 그림(Dolharubang · TangerineFriend)과 같은 방식: 오린 가장자리 필터 · 흰 점선 바느질 · 점 눈 · 볼터치.
// 배지 둘레에는 흙빛 바느질 고리를 둘러 모두 같은 "천 배지"로 보이게 합니다.
// 색은 fill-* / stroke-* 클래스로 씁니다. (Tailwind 는 클래스에 쓰인 색만 CSS 변수로 만들어서, var(--color-…) 만 쓰면 색이 빠집니다)
import { useId, type ReactNode } from "react";
import type { ProfileIconId } from "@/lib/profile";

type Props = {
  icon: ProfileIconId;
  /** 지름(px) */
  size?: number;
  className?: string;
};

/** 바탕색: 그림이 잘 보이는 밝은 색으로 */
const BACKGROUND: Record<ProfileIconId, string> = {
  dolharubang: "fill-green-200",
  tangerine: "fill-map-sand",
  blackpig: "fill-meadow",
  roedeer: "fill-autumn-sky",
  camellia: "fill-green-100",
  sea: "fill-map-sea",
  canola: "fill-map-sea",
  haenyeo: "fill-map-sea",
};

export function ProfileIcon({ icon, size = 48, className = "" }: Props) {
  // 한 화면에 배지가 여럿 있어도(고르기 창) 필터 · 잘라내기 이름이 겹치지 않게
  const uid = useId().replace(/:/g, "");
  const edge = `profile-edge-${uid}`;
  const clip = `profile-clip-${uid}`;
  const art = ART[icon](`url(#${edge})`);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`drop-shadow-[0_2px_2px_rgb(47_36_24_/_0.25)] ${className}`}
    >
      <defs>
        <filter id={edge} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.25" numOctaves="1" seed="9" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" />
        </filter>
        <clipPath id={clip}>
          <circle cx="24" cy="24" r="23" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="23" className={BACKGROUND[icon]} />
      <g clipPath={`url(#${clip})`}>{art}</g>
      {/* 배지 둘레 바느질 */}
      <circle cx="24" cy="24" r="21.3" fill="none" className="stroke-soil-400" strokeWidth="0.9" strokeDasharray="2 2" />
    </svg>
  );
}

/** 점 눈 두 개 + 볼터치 + 웃는 입 (얼굴 있는 친구들이 함께 씀) */
function Face({ y, gap, mouthY, eye = "fill-soil-900", mouth = "stroke-soil-800" }: { y: number; gap: number; mouthY: number; eye?: string; mouth?: string }) {
  return (
    <>
      <circle cx={24 - gap} cy={y} r="1.4" className={eye} />
      <circle cx={24 + gap} cy={y} r="1.4" className={eye} />
      <circle cx={24 - gap - 2.8} cy={y + 4} r="2" className="fill-cheek" opacity="0.8" />
      <circle cx={24 + gap + 2.8} cy={y + 4} r="2" className="fill-cheek" opacity="0.8" />
      <path d={`M22 ${mouthY} Q24 ${mouthY + 1.6} 26 ${mouthY}`} fill="none" className={mouth} strokeWidth="1" strokeLinecap="round" />
    </>
  );
}

/** 흰 점선 바느질 (그림 위에 얹는 실) */
function Stitch({ d, width = 0.9 }: { d: string; width?: number }) {
  return <path d={d} fill="none" stroke="#fff" strokeWidth={width} strokeDasharray="1.8 1.8" strokeLinecap="round" opacity="0.9" />;
}

/** 유채꽃 한 송이: 작은 노란 꽃잎 덩이 */
function CanolaCluster({ x, y }: { x: number; y: number }) {
  const dots: [number, number][] = [[0, -3.2], [3, -1], [2, 2.6], [-2, 2.6], [-3, -1], [0, 0]];
  return (
    <g>
      {dots.map(([dx, dy], i) => (
        <circle key={i} cx={x + dx} cy={y + dy} r={i === 5 ? 1.6 : 2.3} className={i === 5 ? "fill-tangerine" : "fill-stamen"} />
      ))}
    </g>
  );
}

/** 아이콘마다 그림. filter 는 오린 가장자리 필터 주소 */
const ART: Record<ProfileIconId, (filter: string) => ReactNode> = {
  // 돌하르방: 벙거지 모자 · 동글한 코 · 현무암 구멍 (상반신)
  dolharubang: (filter) => (
    <>
      <path d="M7 50 C8 43 14 40.5 24 40.5 C34 40.5 40 43 41 50 Z" className="fill-stone" filter={filter} />
      <circle cx="24" cy="29.5" r="11.5" className="fill-stone-light stroke-stone-dark" strokeWidth="0.6" filter={filter} />
      <g filter={filter}>
        <path d="M12.5 21 C12.5 12.5 17.5 7.5 24 7.5 C30.5 7.5 35.5 12.5 35.5 21 Z" className="fill-stone-dark" />
        <ellipse cx="24" cy="21" rx="13.5" ry="2.6" className="fill-stone-dark" />
      </g>
      <Stitch d="M15 19 C15.5 13 19 9.3 24 9.3 C29 9.3 32.5 13 33 19" />
      <g className="fill-stone-dark" opacity="0.5">
        <circle cx="14.8" cy="31" r="0.55" />
        <circle cx="33" cy="26" r="0.5" />
        <circle cx="32.4" cy="34" r="0.55" />
        <circle cx="13" cy="45" r="0.6" />
        <circle cx="35" cy="45.5" r="0.55" />
      </g>
      <Face y={28.6} gap={4.6} mouthY={36} />
      <circle cx="24" cy="32" r="2" className="fill-stone" />
    </>
  ),

  // 감귤: 동그란 감귤에 꼭지 · 잎, 껍질의 작은 점
  tangerine: (filter) => (
    <>
      <circle cx="24" cy="27.5" r="14" className="fill-tangerine" filter={filter} />
      <g filter={filter}>
        <rect x="23" y="10" width="2" height="4.5" rx="1" className="fill-soil-700" />
        <path d="M25 12.2 C27.5 6.5 33.5 6 36 8 C34 12.3 28.8 14 25 12.2 Z" className="fill-green-600" />
      </g>
      <path d="M26.5 11.6 C29 10.2 31.5 9.2 34 8.6" fill="none" stroke="#fff" strokeWidth="0.6" strokeLinecap="round" opacity="0.8" />
      <g className="fill-tangerine-light">
        <circle cx="16" cy="21" r="0.9" />
        <circle cx="31" cy="19.5" r="0.8" />
        <circle cx="34.5" cy="27" r="0.9" />
        <circle cx="14" cy="30" r="0.7" />
        <circle cx="29" cy="37" r="0.8" />
      </g>
      <Stitch d="M13 24 C14 18 18.5 15 24 15 C29.5 15 34 18 35 24" />
      <Face y={27} gap={5} mouthY={32.5} />
    </>
  ),

  // 흑돼지: 검은 털 · 세모 귀 · 분홍 코. 어두운 얼굴이라 눈에 밝은 흰자를 둡니다
  blackpig: (filter) => (
    <>
      <g filter={filter} className="fill-blackpig">
        <path d="M11 20 L13.5 8.5 L21.5 14.5 Z" />
        <path d="M37 20 L34.5 8.5 L26.5 14.5 Z" />
      </g>
      <g className="fill-blackpig-light">
        <path d="M13.2 17 L14.6 11.6 L18.6 14.6 Z" />
        <path d="M34.8 17 L33.4 11.6 L29.4 14.6 Z" />
      </g>
      <ellipse cx="24" cy="28" rx="14.5" ry="13" className="fill-blackpig" filter={filter} />
      <Stitch d="M12.5 25 C13.5 19 18 16.5 24 16.5 C30 16.5 34.5 19 35.5 25" />
      <circle cx="18.5" cy="25" r="2.2" className="fill-cream" />
      <circle cx="29.5" cy="25" r="2.2" className="fill-cream" />
      <circle cx="18.8" cy="25.3" r="1.2" className="fill-soil-900" />
      <circle cx="29.2" cy="25.3" r="1.2" className="fill-soil-900" />
      <circle cx="14.5" cy="31" r="2" className="fill-cheek" opacity="0.6" />
      <circle cx="33.5" cy="31" r="2" className="fill-cheek" opacity="0.6" />
      <ellipse cx="24" cy="32" rx="6" ry="4.3" className="fill-cheek" filter={filter} />
      <ellipse cx="22" cy="32" rx="0.9" ry="1.3" className="fill-soil-800" />
      <ellipse cx="26" cy="32" rx="0.9" ry="1.3" className="fill-soil-800" />
    </>
  ),

  // 노루: 짧은 뿔 · 큰 귀 · 밝은 주둥이와 까만 코
  roedeer: (filter) => (
    <>
      <g fill="none" className="stroke-soil-700" strokeWidth="1.7" strokeLinecap="round">
        <path d="M19 15 L16.5 5.5 M17.3 9 L13.5 7.3" />
        <path d="M29 15 L31.5 5.5 M30.7 9 L34.5 7.3" />
      </g>
      <g filter={filter}>
        <ellipse cx="11.5" cy="19" rx="5.5" ry="2.8" transform="rotate(-30 11.5 19)" className="fill-horse" />
        <ellipse cx="36.5" cy="19" rx="5.5" ry="2.8" transform="rotate(30 36.5 19)" className="fill-horse" />
      </g>
      <ellipse cx="11.8" cy="19" rx="3.4" ry="1.4" transform="rotate(-30 11.8 19)" className="fill-horse-muzzle" />
      <ellipse cx="36.2" cy="19" rx="3.4" ry="1.4" transform="rotate(30 36.2 19)" className="fill-horse-muzzle" />
      <ellipse cx="24" cy="27.5" rx="11.5" ry="12.5" className="fill-horse" filter={filter} />
      <Stitch d="M15 24 C15.8 19 19.3 16.5 24 16.5 C28.7 16.5 32.2 19 33 24" />
      <ellipse cx="24" cy="34" rx="6.2" ry="4.6" className="fill-horse-muzzle" filter={filter} />
      <Face y={25.5} gap={4.6} mouthY={36} mouth="stroke-horse-dark" />
      <ellipse cx="24" cy="32" rx="2.1" ry="1.5" className="fill-horse-dark" />
    </>
  ),

  // 동백꽃: 붉은 꽃잎 다섯 장 · 노란 꽃술 · 짙은 초록 잎 두 장
  camellia: (filter) => (
    <>
      <g filter={filter}>
        <path d="M24 27 C14 30 9 38 10 43 C17 43 23 36 24 27 Z" className="fill-green-700" />
        <path d="M24 27 C34 30 39 38 38 43 C31 43 25 36 24 27 Z" className="fill-green-600" />
      </g>
      <Stitch d="M23 30 C19 34 15 38 12.5 41" width={0.7} />
      <Stitch d="M25 30 C29 34 33 38 35.5 41" width={0.7} />
      <g filter={filter} className="fill-camellia">
        <circle cx="24" cy="14" r="6.3" />
        <circle cx="30.2" cy="18.5" r="6.3" />
        <circle cx="27.8" cy="25.8" r="6.3" />
        <circle cx="20.2" cy="25.8" r="6.3" />
        <circle cx="17.8" cy="18.5" r="6.3" />
      </g>
      <circle cx="24" cy="20.5" r="5" className="fill-camellia-light" />
      <circle cx="24" cy="20.5" r="7.5" fill="none" stroke="#fff" strokeWidth="0.8" strokeDasharray="1.6 1.6" opacity="0.8" />
      <circle cx="24" cy="20.5" r="2.8" className="fill-stamen" />
      <g className="fill-stamen">
        <circle cx="21" cy="18" r="0.9" />
        <circle cx="27" cy="18" r="0.9" />
        <circle cx="21.5" cy="23.5" r="0.9" />
        <circle cx="26.5" cy="23.5" r="0.9" />
      </g>
    </>
  ),

  // 바다: 해와 겹겹의 물결, 물마루마다 흰 바느질
  sea: (filter) => (
    <>
      <circle cx="31" cy="17" r="5.5" className="fill-sunrise-sun" filter={filter} />
      <g filter={filter}>
        <path d="M0 27 Q6 23 12 27 T24 27 T36 27 T48 27 V48 H0 Z" className="fill-map-wave" />
        <path d="M0 34 Q6 30 12 34 T24 34 T36 34 T48 34 V48 H0 Z" className="fill-sky" />
        <path d="M0 41 Q6 37 12 41 T24 41 T36 41 T48 41 V48 H0 Z" className="fill-rain" />
      </g>
      <Stitch d="M2 27.5 Q6 24.5 12 27.5 T24 27.5 T36 27.5 T46 27.5" />
      <Stitch d="M2 34.5 Q6 31.5 12 34.5 T24 34.5 T36 34.5 T46 34.5" />
      <Stitch d="M2 41.5 Q6 38.5 12 41.5 T24 41.5 T36 41.5 T46 41.5" />
      {/* 갈매기 한 마리 */}
      <path d="M12 15 Q14 13 16 15 Q18 13 20 15" fill="none" className="stroke-soil-600" strokeWidth="1" strokeLinecap="round" />
    </>
  ),

  // 유채꽃: 초록 들판 위로 노란 꽃송이 셋
  canola: (filter) => (
    <>
      <path d="M0 35 C12 31 36 31 48 35 V48 H0 Z" className="fill-green-300" filter={filter} />
      <g fill="none" className="stroke-green-600" strokeWidth="1.4" strokeLinecap="round">
        <path d="M16 40 C16 32 15.5 26 15.5 22" />
        <path d="M25 40 C25 30 26 22 26.5 16" />
        <path d="M33 40 C33 34 33.5 29 34 26" />
        <path d="M25.5 30 C28 28 29.5 27.5 31 27.8" />
      </g>
      <g filter={filter}>
        <CanolaCluster x={15.5} y={20} />
        <CanolaCluster x={26.5} y={14} />
        <CanolaCluster x={34} y={24.5} />
      </g>
      <Stitch d="M3 37 C14 34 34 34 45 37" />
    </>
  ),

  // 해녀: 검은 고무옷 두건 · 이마에 올린 물안경 · 물 위에 띄운 주황 테왁(그물 바느질)
  haenyeo: (filter) => (
    <>
      <path d="M9 50 C10 41 15.5 37.5 24 37.5 C32.5 37.5 38 41 39 50 Z" className="fill-blackpig" filter={filter} />
      <circle cx="24" cy="24.5" r="12.5" className="fill-blackpig" filter={filter} />
      <Stitch d="M13.5 27 C13.5 18 18 13.5 24 13.5 C30 13.5 34.5 18 34.5 27" />
      <ellipse cx="24" cy="27" rx="8.6" ry="8.2" className="fill-skin" filter={filter} />
      {/* 이마에 올린 물안경: 둥근 유리 한 장 + 테 */}
      <rect x="15.5" y="15.5" width="17" height="7" rx="3.5" className="fill-sky stroke-blackpig-light" strokeWidth="1.2" filter={filter} />
      <path d="M18 17.6 L21 17.6" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
      <Face y={27} gap={3.6} mouthY={31} />
      {/* 물결 */}
      <g filter={filter}>
        <path d="M0 42 Q6 39 12 42 T24 42 T36 42 T48 42 V48 H0 Z" className="fill-sky" />
      </g>
      <Stitch d="M2 42.5 Q6 39.5 12 42.5 T24 42.5 T36 42.5 T46 42.5" />
      {/* 테왁: 물 위에 뜬 주황 공 + 그물 */}
      <circle cx="37.5" cy="39" r="6" className="fill-tangerine" filter={filter} />
      <g fill="none" className="stroke-soil-700" strokeWidth="0.6" opacity="0.7">
        <path d="M31.8 37.5 Q37.5 35 43.2 37.5" />
        <path d="M31.6 40.5 Q37.5 43 43.4 40.5" />
        <path d="M35 33.6 Q33.5 39 35 44.4" />
        <path d="M40 33.6 Q41.5 39 40 44.4" />
      </g>
      <circle cx="37.5" cy="39" r="4.4" fill="none" stroke="#fff" strokeWidth="0.7" strokeDasharray="1.5 1.5" opacity="0.85" />
    </>
  ),
};
