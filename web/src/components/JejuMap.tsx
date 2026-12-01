"use client";

// 제주 지도 일러스트 + 오름 아이콘 버튼 (F1)
// 섬·한라산·구름·물결은 SVG 로 그리고, 오름 아이콘은 그 위에 HTML 버튼으로 올립니다(누르기·키보드 이동이 쉬워서).
// 펠트 느낌: ① 가장자리를 살짝 일그러뜨리는 SVG 필터(손으로 오린 듯) ② 흰 점선 바느질 ③ 위에 얹는 펠트 결(.felt-overlay)
import { useEffect, useMemo, useRef } from "react";
import { Lock } from "lucide-react";
import { clusterPoints } from "@/lib/cluster";
import { COASTLINE, HALLASAN, MAP_HEIGHT, MAP_WIDTH, project, shrink, smoothClosedPath, toPercent } from "@/lib/jeju-map";
import { DIFFICULTY_LABEL, hasLocation, type Oreum } from "@/lib/oreum";
import { difficultyBg, difficultyText } from "./ui";

type Props = {
  /** 오름 전체 — 위경도가 있는 오름만 아이콘으로 그립니다 */
  oreums: Oreum[];
  /** 지금 상세가 열린 오름들 (묶음 아이콘을 누르면 여러 개) */
  selectedIds: number[];
  /** 검색 결과에 든 오름 — 아이콘에 흙빛 고리 */
  highlightIds: Set<number>;
  /** 아이콘을 누르면 그 아이콘에 든 오름 id 들 (하나 또는 여럿) */
  onSelect: (ids: number[]) => void;
};

export function JejuMap({ oreums, selectedIds, highlightIds, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 아이콘이 겹칠 만큼 가까운 오름끼리 묶기 (lib/cluster.ts)
  // 공공데이터에 위치가 없는 오름은 지도에 그리지 않습니다 (검색·코스에서는 보입니다)
  const clusters = useMemo(() => clusterPoints(oreums.filter(hasLocation), (o) => project(o.lat, o.lng)), [oreums]);

  // 지도 모양은 바뀌지 않으므로 한 번만 계산합니다
  const shapes = useMemo(() => {
    const coast = COASTLINE.map(([lat, lng]) => project(lat, lng));
    const peak = project(HALLASAN.lat, HALLASAN.lng);
    return {
      island: smoothClosedPath(coast),
      stitch: smoothClosedPath(shrink(coast, peak, 0.955)),
      highland: smoothClosedPath(shrink(coast, peak, 0.56)),
      highlandStitch: smoothClosedPath(shrink(coast, peak, 0.52)),
      peak,
    };
  }, []);

  // 휴대폰에서는 지도가 화면보다 넓어 옆으로 밀어 봅니다. 처음엔 한라산(가운데)이 보이게.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const { peak } = shapes;

  return (
    <div ref={scrollRef} className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:overflow-visible md:px-0">
      <div className="felt-overlay stitch-soil relative aspect-[1000/620] min-w-[760px] rounded-card bg-map-sea shadow-soft md:min-w-0">
        <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="absolute inset-0 h-full w-full" role="img" aria-labelledby="map-title">
          <title id="map-title">제주도 지도 그림. 오름 위치에 아이콘이 있어요.</title>
          <defs>
            {/* 가장자리를 살짝 울퉁불퉁하게 — 가위로 오린 펠트처럼 */}
            <filter id="felt-edge" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" />
            </filter>
            {/* 조각 아래 살짝 드리우는 그림자 — 천이 한 겹 올라간 느낌 */}
            <filter id="felt-shadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#2F2418" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* 바다 물결 (바느질 선) */}
          <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 7" opacity="0.9">
            <path d="M70 120 q20 -14 40 0 t40 0" />
            <path d="M820 560 q20 -14 40 0 t40 0" />
            <path d="M880 330 q16 -12 32 0 t32 0" />
            <path d="M40 420 q16 -12 32 0 t32 0" />
            <path d="M560 585 q16 -12 32 0 t32 0" />
          </g>

          {/* 구름 두 조각 */}
          <g filter="url(#felt-shadow)" fill="#fff">
            <g filter="url(#felt-edge)">
              <ellipse cx="150" cy="60" rx="52" ry="20" />
              <ellipse cx="178" cy="46" rx="30" ry="22" />
              <ellipse cx="122" cy="52" rx="22" ry="16" />
            </g>
            <g filter="url(#felt-edge)">
              <ellipse cx="830" cy="72" rx="46" ry="18" />
              <ellipse cx="856" cy="58" rx="26" ry="20" />
            </g>
          </g>

          {/* 작은 배 */}
          <g transform="translate(110 520)" filter="url(#felt-shadow)">
            <path d="M0 18 L60 18 L50 32 L10 32 Z" fill="#FF9F6B" filter="url(#felt-edge)" />
            <path d="M28 18 L28 -14 L50 14 Z" fill="#fff" filter="url(#felt-edge)" />
            <path d="M6 24 L54 24" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
          </g>

          {/* 섬: 모래 테두리 → 낮은 땅 → 바느질 → 중산간 → 한라산 */}
          <g filter="url(#felt-shadow)">
            <path d={shapes.island} fill="#F6EBD2" stroke="#F6EBD2" strokeWidth="22" strokeLinejoin="round" filter="url(#felt-edge)" />
          </g>
          <path d={shapes.island} fill="#D5F0C2" filter="url(#felt-edge)" />
          <path d={shapes.stitch} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />
          <path d={shapes.highland} fill="#B4E394" filter="url(#felt-edge)" />
          <path d={shapes.highlandStitch} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" opacity="0.9" />

          {/* 한라산 */}
          <g filter="url(#felt-shadow)">
            <path
              d={`M${peak.x - 78} ${peak.y + 26} C${peak.x - 50} ${peak.y - 30} ${peak.x - 22} ${peak.y - 52} ${peak.x} ${peak.y - 52} C${peak.x + 22} ${peak.y - 52} ${peak.x + 50} ${peak.y - 30} ${peak.x + 78} ${peak.y + 26} Z`}
              fill="#6CC13A"
              filter="url(#felt-edge)"
            />
          </g>
          {/* 꼭대기 흙빛 (백록담 둘레) */}
          <path
            d={`M${peak.x - 26} ${peak.y - 36} C${peak.x - 14} ${peak.y - 52} ${peak.x + 14} ${peak.y - 52} ${peak.x + 26} ${peak.y - 36} C${peak.x + 12} ${peak.y - 30} ${peak.x - 12} ${peak.y - 30} ${peak.x - 26} ${peak.y - 36} Z`}
            fill="#DCCBB4"
            filter="url(#felt-edge)"
          />
          <path
            d={`M${peak.x - 64} ${peak.y + 20} C${peak.x - 40} ${peak.y - 26} ${peak.x - 18} ${peak.y - 42} ${peak.x} ${peak.y - 42} C${peak.x + 18} ${peak.y - 42} ${peak.x + 40} ${peak.y - 26} ${peak.x + 64} ${peak.y + 20}`}
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          <text x={peak.x} y={peak.y + 50} textAnchor="middle" fontFamily="var(--font-jua), sans-serif" fontSize="20" fill="#5F4A32">
            한라산
          </text>

          {/* 작은 나무들 */}
          <g fill="#3E8221" filter="url(#felt-edge)">
            {[
              [380, 380], [560, 260], [600, 400], [330, 250], [700, 360],
            ].map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r="10" />
                <rect x={x - 1.5} y={y + 6} width="3" height="10" fill="#7E6444" />
              </g>
            ))}
          </g>
        </svg>

        {/* 오름 아이콘 버튼 — 가까이 붙은 오름은 하나로 묶고 "+2" 처럼 개수를 적습니다 */}
        {clusters.map((cluster) => {
          const ids = cluster.items.map((o) => o.id);
          const at = toPercent(cluster);
          const first = cluster.items[0];
          const isGroup = cluster.items.length > 1;
          const selected = ids.some((id) => selectedIds.includes(id));
          const matched = cluster.items.filter((o) => highlightIds.has(o.id));
          const highlighted = matched.length > 0;

          // 아이콘 색: 하나면 난이도 색(휴식년은 흙빛), 묶음이면 흰 펠트 + 개수
          const color = isGroup
            ? "bg-white text-soil-900"
            : first.restricted
              ? "bg-restricted text-soil-900 opacity-80"
              : `${difficultyBg[first.difficulty]} ${difficultyText[first.difficulty]}`;
          const label = isGroup
            ? `오름 ${ids.length}곳: ${cluster.items.map((o) => o.name).join(", ")}`
            : `${first.name} (${first.restricted ? "휴식년" : DIFFICULTY_LABEL[first.difficulty]})`;
          // 말풍선: 하나면 이름, 묶음이면 "다랑쉬오름 외 1곳" (검색 결과가 있으면 그 이름이 앞에)
          const lead = matched[0] ?? first;
          const bubble = isGroup ? `${lead.name} 외 ${ids.length - 1}곳` : first.name;

          return (
            <button
              key={ids.join("+")}
              type="button"
              onClick={() => onSelect(ids)}
              aria-label={label}
              aria-pressed={selected}
              className="group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-[85%] items-end justify-center focus-visible:outline-none"
              style={{ left: `${at.left}%`, top: `${at.top}%` }}
            >
              <span
                className={`oreum-marker relative flex h-6 items-end justify-center pb-0.5 group-hover:scale-110 group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-green-700 ${
                  isGroup ? "w-[38px]" : "w-[34px]"
                } ${color} ${selected ? "scale-125 outline-3 outline-offset-2 outline-soil-800" : ""} ${
                  highlighted && !selected ? "oreum-marker-highlight" : ""
                }`}
              >
                {isGroup ? (
                  <span className="font-display text-caption leading-none">+{ids.length}</span>
                ) : (
                  first.restricted && <Lock size={11} strokeWidth={2.75} aria-hidden="true" />
                )}
              </span>
              {/* 이름 말풍선: 마우스를 올리거나, 선택했거나, 검색 결과일 때 */}
              <span
                className={`felt-pop pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-pill bg-white px-2.5 py-1 font-display text-caption text-soil-900 ${
                  selected || highlighted ? "block" : "hidden group-hover:block group-focus-visible:block"
                }`}
              >
                {bubble}
              </span>
            </button>
          );
        })}

        {/* 범례 */}
        <ul className="felt absolute bottom-3 left-3 z-10 flex gap-3 rounded-pill bg-white/90 px-3 py-1.5 font-display text-caption text-soil-800" aria-label="아이콘 색 뜻">
          {(["easy", "normal", "hard"] as const).map((d) => (
            <li key={d} className="flex items-center gap-1">
              <span className={`inline-block h-2.5 w-3.5 rounded-t-full ${difficultyBg[d]}`} aria-hidden="true" />
              {DIFFICULTY_LABEL[d]}
            </li>
          ))}
          <li className="flex items-center gap-1">
            <Lock size={11} strokeWidth={2.75} aria-hidden="true" />
            휴식년
          </li>
        </ul>
      </div>
    </div>
  );
}
