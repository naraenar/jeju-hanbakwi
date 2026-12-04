"use client";

// 제주 지도 일러스트 + 오름 아이콘 버튼 (F1)
// 섬·한라산·구름·물결은 SVG 로 그리고, 오름 아이콘은 그 위에 HTML 버튼으로 올립니다(누르기·키보드 이동이 쉬워서).
// 펠트 느낌: ① 가장자리를 살짝 일그러뜨리는 SVG 필터(손으로 오린 듯) ② 흰 점선 바느질 ③ 위에 얹는 펠트 결(.felt-overlay)
// 확대·이동(hooks/useMapView): SVG 는 보이는 창을 viewBox 로 그리고, 아이콘은 창 안에 있는 오름만 올립니다.
// 묶음: 섬 전체일 때는 시·읍·면 단위(이름표), 확대하면 화면 거리로 가까운 오름끼리 — 더 키우면 하나씩 따로 보입니다.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Lock, Maximize2, Minus, Plus } from "lucide-react";
import { useMapView } from "@/hooks/useMapView";
import { useMyLocation } from "@/hooks/useMyLocation";
import { clusterPoints } from "@/lib/cluster";
import { COASTLINE, HALLASAN, inset, MAP_HEIGHT, MAP_WIDTH, project, shrink, smoothClosedPath, UDO_COASTLINE } from "@/lib/jeju-map";
import {
  clusterDistance, isInView, MAX_SCALE, MIN_SCALE, REGION_MODE_MAX_SCALE, toViewBox, toViewPercent,
} from "@/lib/map-view";
import { groupByRegion, spreadLabels, type Obstacle } from "@/lib/region-group";
import { REGION_BORDERS, REGION_CENTERS } from "@/lib/jeju-regions";
import {
  DEFAULT_MAP_FILTERS, DIFFICULTY_LABEL, hasLocation, MAP_FILTER_LABEL, MAP_FILTERS, mapFilterPrefix, matchesMapFilter,
  toggleMapFilter, type MapFilter, type Oreum,
} from "@/lib/oreum";
import { findPlaneSpot } from "@/lib/plane-flight";
import { findCamelliaSpot } from "@/lib/camellia";
import { CamelliaFlower } from "./CamelliaFlower";
import { CamelliaSpotCard } from "./CamelliaSpotCard";
import { findSpotByName, HORSE_SPOT_NAME, SILVER_GRASS_SPOT_NAME } from "@/lib/map-spots";
import { FeltHorse, HorseArt } from "./FeltHorse";
import { BRAND } from "@/lib/brand";
import { MapSpotCard } from "./MapSpotCard";
import { SilverGrass, SilverGrassArt } from "./SilverGrass";
import { FeltPlane } from "./FeltPlane";
import { MyLocationMarker } from "./MyLocationMarker";
import { PlaneSpotCard } from "./PlaneSpotCard";
import { difficultyBg, difficultyText } from "./ui";

/** 내 위치를 찾지 못했을 때 지도 위에 잠깐 보여 줄 말 */
const MY_LOCATION_NOTE: Record<string, string> = {
  outside: "지금은 제주 밖에 있어서 지도에 그리지 못했어요.",
  denied: "위치 권한을 허용하면 내 위치가 보여요.",
  unavailable: "내 위치를 찾지 못했어요. 잠시 뒤 다시 눌러 주세요.",
};

type Props = {
  /** 오름 전체 — 위경도가 있는 오름만 아이콘으로 그립니다 */
  oreums: Oreum[];
  /** 지금 상세가 열린 오름들 (묶음 아이콘을 누르면 여러 개) */
  selectedIds: number[];
  /** 검색 결과에 든 오름 — 아이콘에 흙빛 고리 */
  highlightIds: Set<number>;
  /** 내가 완등한 오름 — 정상에 빨간 깃발이 꽂힌 아이콘 (로그인 전이면 비어 있음) */
  summitIds?: { has: (id: number) => boolean };
  /** 아이콘을 누르면 그 아이콘에 든 오름 id 들 (하나 또는 여럿) */
  onSelect: (ids: number[]) => void;
  /** 지도의 빈 곳(아이콘·버튼이 아닌 곳)을 눌렀을 때 — 열린 상세 닫기 */
  onBackgroundClick?: () => void;
};

export function JejuMap({ oreums, selectedIds, highlightIds, summitIds, onSelect, onBackgroundClick }: Props) {
  const { boxRef, view, boxWidth, zoomIn, zoomOut, reset, reveal, fitTo, handlers } = useMapView(onBackgroundClick);

  // 위치가 없는 오름은 지도에 그리지 않습니다 (검색·코스에서는 보입니다)
  const located = useMemo(
    () => oreums.filter(hasLocation).map((oreum) => ({ oreum, point: project(oreum.lat, oreum.lng) })),
    [oreums],
  );
  // 아래 필터 버튼(쉬움 · 보통 · 어려움 · 휴식년, 여러 개 켜기). 처음엔 휴식년만 꺼 둡니다.
  // 목록에서 고른 오름은 필터와 상관없이 남겨 둡니다
  const [filters, setFilters] = useState<ReadonlySet<MapFilter>>(DEFAULT_MAP_FILTERS);
  const shown = useMemo(
    () => located.filter((l) => matchesMapFilter(l.oreum, filters) || selectedIds.includes(l.oreum.id)),
    [located, filters, selectedIds],
  );
  const visible = useMemo(() => shown.filter((l) => isInView(view, l.point)), [shown, view]);
  // 섬 전체(에 가까울) 때는 시·읍·면 이름표로 묶고 (lib/region-group.ts)
  const regionMode = view.scale < REGION_MODE_MAX_SCALE;
  const regions = useMemo(
    () => (regionMode ? groupByRegion(visible, (l) => l.oreum.region, (l) => l.point) : []),
    [regionMode, visible],
  );
  // 작은 화면에서는 이름표 글자를 줄이고, 그래도 겹치는 이름표는 조금씩 밀어 자리를 폅니다 (spreadLabels)
  const compactLabels = boxWidth > 0 && boxWidth < 520;
  // 화면에 그려진 이름표 크기와, 이름표가 피할 고정 요소(오름 수 · 내 위치 · 필터 · 확대 버튼 · 출처)의 자리.
  // 처음 한 번은 어림값으로 놓고, 그린 뒤 실제 크기를 재서 다시 폅니다 (아래 useLayoutEffect)
  const [measured, setMeasured] = useState<{ labels: Record<string, { w: number; h: number }>; obstacles: Obstacle[] }>({
    labels: {},
    obstacles: [],
  });
  const regionLabels = useMemo(() => {
    // 이름표는 그 구역(행정 경계)의 가운데에. 구역 자료가 없으면 묶인 오름들의 가운데
    const at = regions.map((region) => {
      const center = REGION_CENTERS[region.name];
      return { region, ...toViewPercent(view, center ? project(center[0], center[1]) : region) };
    });
    if (!boxWidth) return at;
    const boxHeight = (boxWidth * MAP_HEIGHT) / MAP_WIDTH;
    const fontPx = compactLabels ? 10 : 13;
    // 이름표 크기 어림: 글자 수 × 글자 크기 + 개수 칸 + 안쪽 여백
    const boxes = at.map(({ region, left, top }) => ({
      x: (left / 100) * boxWidth,
      y: (top / 100) * boxHeight,
      // 잰 크기가 있으면 그것을, 없으면 어림값(글자 수 × 글자 크기 + 개수 칸 + 안쪽 여백)
      w: measured.labels[region.name]?.w ?? region.name.length * fontPx + String(region.items.length).length * fontPx * 0.62 + 30,
      h: measured.labels[region.name]?.h ?? fontPx * 1.5 + 10,
    }));
    const spread = spreadLabels(boxes, { w: boxWidth, h: boxHeight }, measured.obstacles);
    return at.map((a, i) => ({ ...a, left: (spread[i].x / boxWidth) * 100, top: (spread[i].y / boxHeight) * 100 }));
  }, [regions, view, boxWidth, compactLabels, measured]);


  // 확대했을 때는 창 안의 오름만, 화면에서 아이콘이 겹칠 만큼 가까운 것끼리 묶기 (lib/cluster.ts · lib/map-view.ts)
  const clusters = useMemo(
    () => (regionMode ? [] : clusterPoints(visible, (l) => l.point, clusterDistance(view, boxWidth || 1000))),
    [regionMode, visible, view, boxWidth],
  );

  // 목록·검색·코스에서 고른 오름이 창 밖에 있으면 그 오름이 보이게 옮깁니다
  const selectedKey = selectedIds.join("+");
  useEffect(() => {
    if (selectedIds.length !== 1) return;
    const target = located.find((l) => l.oreum.id === selectedIds[0]);
    if (target) reveal(target.point);
    // 고른 오름이 바뀔 때만 (지도를 움직일 때마다 되돌리지 않게)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, located, reveal]);

  // 지도 모양은 바뀌지 않으므로 한 번만 계산합니다
  const shapes = useMemo(() => {
    const coast = COASTLINE.map(([lat, lng]) => project(lat, lng));
    const peak = project(HALLASAN.lat, HALLASAN.lng);
    return {
      island: smoothClosedPath(coast),
      // 바느질 선: 해안에서 어디서나 같은 간격(9단위)으로 안쪽에
      stitch: smoothClosedPath(inset(coast, 9)),
      highland: smoothClosedPath(shrink(coast, peak, 0.56)),
      highlandStitch: smoothClosedPath(inset(shrink(coast, peak, 0.56), 7)),
      udo: smoothClosedPath(UDO_COASTLINE.map(([lat, lng]) => project(lat, lng))),
      // 시·읍·면 경계 (OpenStreetMap 행정 경계를 줄인 선, data/make_jeju_regions.py)
      borders: REGION_BORDERS.map((line) =>
        line.map(([lat, lng], i) => { const p = project(lat, lng); return `${i ? "L" : "M"}${p.x} ${p.y}`; }).join(" "),
      ),
      peak,
    };
  }, []);

  const { peak } = shapes;

  // 내 위치: 찾으면 감귤 모자 인형을 그리고 그쪽으로 지도를 옮깁니다 (섬 전체일 때는 확대해서)
  const me = useMyLocation();
  const mePoint = me.state.status === "ok" ? project(me.state.lat, me.state.lng) : null;
  const meKey = mePoint ? `${mePoint.x},${mePoint.y}` : "";
  useEffect(() => {
    if (mePoint) reveal(mePoint);
    // 새 위치를 찾았을 때만 (지도를 움직일 때마다 되돌리지 않게)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meKey, reveal]);
  const meNote = MY_LOCATION_NOTE[me.state.status];

  // 그린 뒤 실제 크기 재기: 이름표(data-region-label)와 고정 요소(data-label-obstacle).
  // 값이 바뀌었을 때만 다시 그려서 무한 반복이 없습니다.
  const measuredKey = useRef("");
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el || !regionMode) return;
    const origin = el.getBoundingClientRect();
    const labels: Record<string, { w: number; h: number }> = {};
    el.querySelectorAll<HTMLElement>("[data-region-label]").forEach((b) => {
      labels[b.dataset.regionLabel ?? ""] = { w: b.offsetWidth, h: b.offsetHeight };
    });
    const obstacles = [...el.querySelectorAll<HTMLElement>("[data-label-obstacle]")].map((o) => {
      const r = o.getBoundingClientRect();
      const box = { x: Math.round(r.left - origin.left + r.width / 2), y: Math.round(r.top - origin.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) };
      // 내 위치 인형(data-label-obstacle="center")은 겹친 이름표를 지도 가운데 쪽으로 비키게
      return o.dataset.labelObstacle === "center" ? { ...box, toCenter: true } : box;
    });
    const next = { labels, obstacles };
    const key = JSON.stringify(next);
    if (key === measuredKey.current) return;
    measuredKey.current = key;
    // 그린 결과를 재야 알 수 있는 값이라 effect 안에서 상태를 고칩니다 (값이 같으면 위에서 멈춤)
    setMeasured(next);
    // view.x · view.y 도 넣는 까닭: 섬 전체로 돌아갈 때 배율이 먼저 다 바뀌고 자리만 움직이는 동안에도 인형 자리가 바뀌어서
  }, [boxRef, regionMode, regionLabels, view.x, view.y, view.scale, meNote, filters, meKey]);
  // "우도" 글자는 섬 위쪽(북쪽 끝 위)에 — 섬 안에는 망동산 아이콘이 있어서
  const udoLabel = project(UDO_COASTLINE[0][0] + 0.009, UDO_COASTLINE[0][1]);
  const zoomed = view.scale > MIN_SCALE;
  // 비행기를 눌렀을 때 뜨는 도두봉 안내 (lib/plane-flight.ts)
  // 장식(비행기 · 동백꽃 · 억새 · 말)을 눌러 뜨는 추천 카드는 한 번에 한 장만: 다른 장식을 누르면 앞 카드는 닫히고 바뀝니다
  const [openSpot, setOpenSpot] = useState<"plane" | "camellia" | "grass" | "horse" | null>(null);
  const closeSpot = () => setOpenSpot(null);
  const planeSpot = useMemo(() => findPlaneSpot(oreums), [oreums]);
  // 사라봉 곁 동백꽃과, 누르면 뜨는 사라봉 추천 (lib/camellia.ts). 필터와 상관없이 늘 그립니다(장식이자 추천이라)
  const camellia = useMemo(() => findCamelliaSpot(located, (l) => l.oreum.name), [located]);
  // 용눈이오름 곁 억새와, 누르면 뜨는 용눈이오름 추천 (lib/map-spots.ts). 동백꽃처럼 필터와 상관없이 늘 그립니다
  const grass = useMemo(() => findSpotByName(located, (l) => l.oreum.name, SILVER_GRASS_SPOT_NAME), [located]);
  // 따라비 곁을 걸어다니는 조랑말과, 누르면 뜨는 따라비 추천
  const horse = useMemo(() => findSpotByName(located, (l) => l.oreum.name, HORSE_SPOT_NAME), [located]);

  return (
    <div
      ref={boxRef}
      {...handlers}
      tabIndex={0}
      aria-label="제주 오름 지도. 화살표 키로 옮기고 + − 키로 확대·축소해요."
      // 섬 전체일 때는 손가락으로 화면을 위아래로 넘길 수 있게, 확대했을 때는 지도가 손가락을 다 받습니다
      style={{ touchAction: zoomed ? "none" : "pan-y" }}
      // isolate: 안쪽 층 번호(z)를 지도 상자 안에서만 쓰게 해, 맨 위 바느질 점선이 머리글·상세 창을 덮지 않게
      className={`felt-overlay isolate relative aspect-[1000/620] w-full select-none overflow-hidden rounded-card bg-map-sea shadow-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${
        zoomed ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
        <svg viewBox={toViewBox(view)} className="pointer-events-none absolute inset-0 h-full w-full" role="img" aria-labelledby="map-title">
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
            {/* 작은 섬(우도)용: 필터가 그리는 범위가 그림 크기의 비율이라, 작은 그림에서는 여유가 모자라
                모래 테두리 · 그림자가 네모나게 잘립니다. 범위를 넉넉히 잡은 같은 필터입니다. */}
            <filter id="felt-edge-small" x="-40%" y="-40%" width="180%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
            </filter>
            <filter id="felt-shadow-small" x="-50%" y="-50%" width="200%" height="220%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#2F2418" floodOpacity="0.18" />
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

          {/* 작은 배 — 남서쪽 해안(모래 테두리 포함)에서 30단위쯤 떨어진 바다. 아래쪽은 범례 자리라 비워 둡니다 */}
          <g transform="translate(25 478)" filter="url(#felt-shadow)">
            <path d="M0 18 L60 18 L50 32 L10 32 Z" fill="#FF9F6B" filter="url(#felt-edge)" />
            <path d="M28 18 L28 -14 L50 14 Z" fill="#fff" filter="url(#felt-edge)" />
            <path d="M6 24 L54 24" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
          </g>

          {/* 우도: 본섬보다 얇은 모래 테두리 → 낮은 땅 → 이름 */}
          <g filter="url(#felt-shadow-small)">
            <path d={shapes.udo} fill="#F6EBD2" stroke="#F6EBD2" strokeWidth="10" strokeLinejoin="round" filter="url(#felt-edge-small)" />
          </g>
          <path d={shapes.udo} fill="#D5F0C2" filter="url(#felt-edge-small)" />
          {/* 섬 전체일 때는 "우도면" 이름표가 있어 그림 글자는 감춥니다 */}
          {!regionMode && (
            <text x={udoLabel.x} y={udoLabel.y} textAnchor="middle" fontFamily="var(--font-jua), sans-serif" fontSize="13" fill="#5F4A32">
              우도
            </text>
          )}

          {/* 섬: 모래 테두리 → 낮은 땅 → 바느질 → 중산간 → 한라산 */}
          <g filter="url(#felt-shadow)">
            <path d={shapes.island} fill="#F6EBD2" stroke="#F6EBD2" strokeWidth="22" strokeLinejoin="round" filter="url(#felt-edge)" />
          </g>
          <path d={shapes.island} fill="#D5F0C2" filter="url(#felt-edge)" />
          <path d={shapes.stitch} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />
          <path d={shapes.highland} fill="#B4E394" filter="url(#felt-edge)" />
          <path d={shapes.highlandStitch} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" opacity="0.9" />

          {/* 시·읍·면 경계 점선. 그림 속 해안선은 대략의 모양이라 경계선이 바다로 삐져나가지 않게 섬 모양으로 잘라 냅니다.
              non-scaling-stroke: 확대해도 선 굵기·점 간격이 그대로 */}
          <clipPath id="island-clip">
            <path d={shapes.island} />
          </clipPath>
          <g clipPath="url(#island-clip)" fill="none" stroke="#7E6444" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" strokeLinejoin="round">
            {shapes.borders.map((d, i) => (
              <path key={i} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>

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
        </svg>

        {/* 북쪽 바다에서 공항으로 날아오는 펠트 비행기. 시·읍·면 이름표(z-10) 위를 지나가도록 따로 한 겹(z-[12]) —
            공항 자리에 "제주시" 이름표가 있어 섬 그림 안에 두면 휴대폰에서 거의 가려져 누를 수가 없어서.
            확대 · 필터 버튼(z-20)보다는 아래. 펠트 필터는 위 svg 의 defs 를 함께 씁니다 */}
        <svg viewBox={toViewBox(view)} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[12] h-full w-full">
          <FeltPlane zoom={view.scale} onClick={() => setOpenSpot("plane")} />
        </svg>

        {/* 비행기를 누르면: 도두봉 비행기 구경 안내. "지도에서 보기"는 도두봉 상세를 열고(지도도 그쪽으로) 카드를 닫습니다 */}
        {openSpot === "plane" && (
          <PlaneSpotCard
            onShow={
              planeSpot
                ? () => {
                    closeSpot();
                    onSelect([planeSpot.id]);
                  }
                : undefined
            }
            onClose={closeSpot}
          />
        )}

        {/* 사라봉 곁 동백꽃 → 누르면 사라봉 추천 카드. "지도에서 보기"는 사라봉 상세를 열고 카드를 닫습니다 */}
        {camellia && isInView(view, camellia.point) && (
          <CamelliaFlower {...toViewPercent(view, camellia.point)} onClick={() => setOpenSpot("camellia")} />
        )}
        {camellia && openSpot === "camellia" && (
          <CamelliaSpotCard
            onShow={() => {
              closeSpot();
              onSelect([camellia.oreum.id]);
            }}
            onClose={closeSpot}
          />
        )}

        {/* 용눈이오름 곁 억새 → 누르면 용눈이오름 추천 카드 */}
        {grass && isInView(view, grass.point) && (
          <SilverGrass {...toViewPercent(view, grass.point)} onClick={() => setOpenSpot("grass")} />
        )}
        {grass && openSpot === "grass" && (
          <MapSpotCard
            text={BRAND.silverGrassSpot}
            art={<SilverGrassArt />}
            skyClass="bg-autumn-sky"
            onShow={() => {
              closeSpot();
              onSelect([grass.oreum.id]);
            }}
            onClose={closeSpot}
          />
        )}

        {/* 따라비 곁 조랑말 → 누르면 따라비 추천 카드 */}
        {horse && isInView(view, horse.point) && (
          <FeltHorse {...toViewPercent(view, horse.point)} onClick={() => setOpenSpot("horse")} />
        )}
        {horse && openSpot === "horse" && (
          <MapSpotCard
            text={BRAND.horseSpot}
            art={<HorseArt />}
            skyClass="bg-meadow"
            onShow={() => {
              closeSpot();
              onSelect([horse.oreum.id]);
            }}
            onClose={closeSpot}
          />
        )}

        {/* 시·읍·면 이름표 (섬 전체일 때) — 누르면 그 지역의 오름이 모두 보이게 확대합니다 */}
        {regionLabels.map(({ region, left, top }) => {
          const matched = region.items.filter((l) => highlightIds.has(l.oreum.id)).length;
          return (
            <button
              key={region.name}
              data-region-label={region.name}
              type="button"
              onClick={() => fitTo(region.items.map((l) => l.point))}
              aria-label={`${region.name} 오름 ${region.items.length}곳${matched ? `, 검색 결과 ${matched}곳` : ""} — 눌러서 확대`}
              // 휴대폰(작은 지도)에서는 13개가 들어가도록 글자 · 여백을 한 단계 더 작게
              className={`felt absolute flex -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-pill bg-white/95 font-display text-soil-900 ${
                compactLabels ? "gap-0.5 py-0.5 pl-1.5 pr-0.5 text-[10px] leading-tight" : "gap-1 py-1 pl-2.5 pr-1 text-caption"
              } shadow-soft transition-transform hover:z-30 hover:scale-105 focus-visible:z-30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${
                matched ? "z-[15] oreum-marker-highlight" : "z-10"
              }`}
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <span className="optical-center">{region.name}</span>
              <span className={`rounded-pill bg-green-100 tabular-nums text-green-800 ${compactLabels ? "px-1" : "px-1.5"}`}>
                <span className="optical-center">{region.items.length}</span>
              </span>
            </button>
          );
        })}

        {/* 오름 아이콘 버튼 (확대했을 때) — 화면에서 가까이 붙은 오름은 하나로 묶고 "+2" 처럼 개수를 적습니다 */}
        {clusters.map((group) => {
          const cluster = { ...group, items: group.items.map((l) => l.oreum) };
          const ids = cluster.items.map((o) => o.id);
          const at = toViewPercent(view, cluster);
          const first = cluster.items[0];
          const isGroup = cluster.items.length > 1;
          const selected = ids.some((id) => selectedIds.includes(id));
          const matched = cluster.items.filter((o) => highlightIds.has(o.id));
          const highlighted = matched.length > 0;
          // 완등 깃발은 오름 하나짜리 아이콘에만 (묶음은 "+2" 그대로)
          const summited = !isGroup && Boolean(summitIds?.has(first.id));

          // 아이콘 색: 하나면 난이도 색(휴식년은 흙빛), 묶음이면 흰 펠트 + 개수
          const color = isGroup
            ? "bg-white text-soil-900"
            : first.restricted
              ? "bg-restricted text-soil-900 opacity-80"
              : `${difficultyBg[first.difficulty]} ${difficultyText[first.difficulty]}`;
          const label = isGroup
            ? `오름 ${ids.length}곳: ${cluster.items.map((o) => o.name).join(", ")}`
            : `${first.name} (${first.restricted ? "휴식년" : DIFFICULTY_LABEL[first.difficulty]}${summited ? ` · ${BRAND.summit.mapLabel}` : ""})`;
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
              // 말풍선은 버튼 안에 있어 버튼의 층(z)을 넘지 못합니다. 그래서 마우스를 올리거나 키보드로 고른 버튼은
              // 맨 앞(z-30: 확대 버튼보다 위), 선택·검색 결과로 말풍선이 늘 떠 있는 버튼은 다른 아이콘보다 위(z-[15])로 올립니다.
              className={`group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-[85%] items-end justify-center hover:z-30 focus-visible:z-30 focus-visible:outline-none ${
                selected || highlighted ? "z-[15]" : "z-10"
              }`}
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
              {/* 완등한 오름: 아이콘 꼭대기에 빨간 깃발을 꽂습니다(아이콘과 함께 커지도록 같은 group 효과) */}
              {summited && <SummitFlag selected={selected} />}
              {/* 이름 말풍선: 마우스를 올리거나, 선택했거나, 검색 결과일 때.
                  버튼(44px)의 위가 아니라 아이콘(24px) 바로 위에 붙입니다: 아래에서 28px = 아이콘 높이 + 틈 4px */}
              <span
                className={`felt-pop pointer-events-none absolute ${summited ? "bottom-11" : "bottom-7"} whitespace-nowrap rounded-pill bg-white px-2.5 py-1 font-display text-caption text-soil-900 ${
                  selected || highlighted ? "block" : "hidden group-hover:block group-focus-visible:block"
                }`}
              >
                {bubble}
              </span>
            </button>
          );
        })}

        {/* 테두리 바느질 점선은 지도 안에서 늘 맨 위(z-50): 확대해도 섬 그림 · 오름 아이콘 · 이름표가 덮지 않게.
            누르기는 그대로 아래로 통과합니다 (pointer-events-none) */}
        <div aria-hidden="true" className="stitch-soil pointer-events-none absolute inset-0 z-50 rounded-card" />

        {/* 내 위치 인형 (지도 창 안에 있을 때) */}
        {mePoint && isInView(view, mePoint) && <MyLocationMarker {...toViewPercent(view, mePoint)} behindLabels={regionMode} />}

        {/* 가장자리 요소(오름 수 · 내 위치 · 범례 · 확대 버튼)는 테두리에서 16px 안쪽:
            바느질 점선(테두리 8px 안쪽, 2px)과 6px 띄웁니다 */}
        {/* 왼쪽 위: 지금 화면의 오름 수 · 내 위치 버튼 · (못 찾았을 때) 안내 */}
        {/* 줄 자체는 누르기를 통과시키고(빈 틈 아래로 지나가는 비행기 · 지도를 누를 수 있게) 버튼만 받습니다 */}
        <div className="pointer-events-none absolute left-4 right-16 top-4 z-20 flex flex-wrap items-center gap-1.5 md:right-auto">
          <p data-label-obstacle className="felt pointer-events-none rounded-pill bg-white/90 px-3 py-1 font-display text-caption text-soil-800" aria-live="polite">
            {filters.size === 0
              ? "보고 싶은 난이도를 골라 주세요"
              : `${zoomed ? "이 화면의" : "지도 위"} ${mapFilterPrefix(filters)}오름 ${visible.length}곳`}
          </p>
          <button
            type="button"
            data-label-obstacle
            onClick={me.locate}
            disabled={me.state.status === "locating"}
            className="felt pointer-events-auto flex items-center gap-1 rounded-pill bg-white/90 px-3 py-1 font-display text-caption text-soil-800 transition-colors hover:bg-green-100 disabled:opacity-60"
          >
            <LocateFixed size={14} strokeWidth={2.5} className="text-tangerine" aria-hidden="true" />
            {me.state.status === "locating" ? "찾는 중…" : "내 위치"}
          </button>
          {meNote && (
            <p role="status" data-label-obstacle className="felt pointer-events-none rounded-pill bg-white/95 px-3 py-1 text-caption text-soil-700">
              {meNote}
            </p>
          )}
        </div>

        {/* 확대 · 축소 · 처음 크기 — 오른쪽 아래 바다 (오른쪽 위에는 우도가 있어 가림). 지도 자료 출처는 지도 상자 밖 아래(OreumHome)
            PC 에서 상세 창(오른쪽, 폭 360px)이 열려 있으면 그 왼쪽 옆으로 함께 비켜납니다 */}
        <div
          className={`absolute bottom-4 right-4 z-20 flex flex-col items-end gap-1.5 transition-[right] duration-200 ${
            selectedIds.length > 0 ? "md:right-[392px]" : ""
          }`}
        >
          {[
            // 섬 전체 보기는 + 위에. 섬 전체일 때는 필요 없어서 감춥니다 (휴대폰에서 지도가 작아 버튼 자리를 아낌)
            ...(zoomed ? [{ label: "섬 전체 보기", icon: Maximize2, onClick: reset, disabled: false }] : []),
            { label: "지도 확대", icon: Plus, onClick: zoomIn, disabled: view.scale >= MAX_SCALE },
            { label: "지도 축소", icon: Minus, onClick: zoomOut, disabled: !zoomed },
          ].map(({ label, icon: Icon, onClick, disabled }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              disabled={disabled}
              aria-label={label}
              title={label}
              data-label-obstacle
              className="felt flex h-11 w-11 items-center justify-center rounded-full bg-white text-soil-900 transition-colors hover:bg-green-100 disabled:opacity-40 disabled:hover:bg-white"
            >
              <Icon size={20} strokeWidth={2.5} aria-hidden="true" />
            </button>
          ))}
        </div>

        {/* 아이콘 색 설명이자 필터 버튼: 누를 때마다 그 난이도(또는 휴식년)를 켜고 끕니다. 여러 개를 함께 켤 수 있어요 */}
        <div
          role="group"
          aria-label="지도 오름 거르기"
          data-label-obstacle
          // 휴대폰: 글자를 줄이고, 오른쪽 아래 지도 버튼 · 출처(약 90px)를 넘지 않게 끝을 막습니다(넘치면 옆으로 밀어 봄)
          className="felt no-scrollbar absolute bottom-4 left-4 z-10 flex w-max max-w-[calc(100%-124px)] gap-0.5 overflow-x-auto rounded-pill bg-white/90 p-1 font-display text-[11px] leading-tight text-soil-800 md:max-w-none md:text-caption"
        >
          {MAP_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filters.has(f)}
              onClick={() => setFilters((on) => toggleMapFilter(on, f))}
              className={`flex shrink-0 items-center gap-1 rounded-pill px-1 py-0.5 transition-colors md:px-2 ${
                // 고른 필터: 꾹 눌린 양모펠트 (globals.css .felt-pressed)
                filters.has(f) ? "felt-pressed translate-y-px text-green-900" : "text-soil-600 hover:bg-soil-100"
              }`}
            >
              {f === "restricted" ? (
                <Lock size={11} strokeWidth={2.75} aria-hidden="true" />
              ) : (
                <span className={`inline-block h-2.5 w-3.5 rounded-t-full ${difficultyBg[f]} ${filters.has(f) ? "" : "opacity-50"}`} aria-hidden="true" />
              )}
              {MAP_FILTER_LABEL[f]}
            </button>
          ))}
        </div>
    </div>
  );
}

/**
 * 완등 깃발: 아이콘(24px) 꼭대기에 꽂힌 깃대 + 빨간 삼각 깃발.
 * 아이콘 바닥에서 20px 위(꼭대기 테두리 안쪽)에 깃대를 세워, 오름 정상에 꽂힌 것처럼 보이게 합니다.
 */
function SummitFlag({ selected }: { selected: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 22"
      className={`pointer-events-none absolute bottom-5 left-1/2 h-[22px] w-[18px] -translate-x-[3px] transition-transform group-hover:scale-110 ${
        selected ? "-translate-y-1.5 scale-125" : ""
      }`}
    >
      {/* 깃대: 굵고 끝이 둥글게 */}
      <rect x="1" y="1" width="3" height="21" rx="1.5" className="fill-soil-800" />
      {/* 깃발: 동백꽃 빨강, 테두리 없이. 같은 색의 굵은 둥근 선을 겹쳐 모서리를 동글동글하게 */}
      <path d="M5 3 L15 7.5 L5 12 Z" className="fill-camellia stroke-camellia" strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}
