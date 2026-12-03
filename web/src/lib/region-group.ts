// 섬 전체를 볼 때 오름을 시 · 읍 · 면 단위로 묶는 순수 함수 (region-group.test.ts)
//
// 오름 368곳을 섬 전체 지도에 "+29" 같은 묶음으로만 보여 주면 어디가 어디인지 알기 어렵습니다.
// 그래서 섬 전체일 때는 행정 구역 이름("애월읍 26")으로 묶고, 확대하면 가까운 오름끼리 묶습니다(cluster.ts).
import type { Point } from "./jeju-map";

export type RegionGroup<T> = {
  /** 지도에 적는 이름: 읍·면은 그 이름(애월읍), 동 지역은 시 이름(제주시 · 서귀포시) */
  name: string;
  items: T[];
  /** 묶인 오름들의 가운데 (지도 좌표) — 이름표를 놓는 자리 */
  x: number;
  y: number;
};

/**
 * "제주시 애월읍" → "애월읍", "서귀포시 호근동" → "서귀포시".
 * 동(洞)은 하나하나가 작고 수가 많아(시내) 시 이름 하나로 모읍니다.
 */
export function regionGroupName(region: string): string {
  const [city, town = ""] = region.trim().split(/\s+/);
  return town && !town.endsWith("동") ? town : city;
}

/** 오름을 시·읍·면으로 묶고, 이름표 자리는 그 오름들의 가운데. 이름 가나다순 */
export function groupByRegion<T>(
  items: T[],
  regionOf: (item: T) => string,
  pointOf: (item: T) => Point,
): RegionGroup<T>[] {
  const groups = new Map<string, { items: T[]; sx: number; sy: number }>();
  for (const item of items) {
    const name = regionGroupName(regionOf(item));
    const p = pointOf(item);
    const g = groups.get(name) ?? { items: [], sx: 0, sy: 0 };
    g.items.push(item);
    g.sx += p.x;
    g.sy += p.y;
    groups.set(name, g);
  }
  return [...groups.entries()]
    .map(([name, g]) => ({ name, items: g.items, x: g.sx / g.items.length, y: g.sy / g.items.length }))
    .sort((a, b) => a.name.localeCompare(b.name, "ko"));
}

/** 화면 위 이름표 상자 (px). x, y 는 가운데 */
export type LabelBox = { x: number; y: number; w: number; h: number };
/** 움직이지 않는 요소. toCenter: 겹친 이름표를 덜 겹친 쪽이 아니라 지도 가운데 쪽으로 비키게 (내 위치 인형 — 바깥으로 밀면 바다로 나가서) */
export type Obstacle = LabelBox & { toCenter?: boolean };

/** 이름표 l 이 장애물 o 를 넘어 가운데 쪽으로 비켜날 때 x · y 로 각각 옮길 양 (작은 쪽을 고릅니다) */
function moveTowardCenter(l: LabelBox, o: LabelBox, bounds: { w: number; h: number }, gap: number) {
  const reachX = (l.w + o.w) / 2 + gap;
  const reachY = (l.h + o.h) / 2 + gap;
  const dx = bounds.w / 2 >= o.x ? o.x + reachX - l.x : o.x - reachX - l.x;
  const dy = bounds.h / 2 >= o.y ? o.y + reachY - l.y : o.y - reachY - l.y;
  return Math.abs(dy) <= Math.abs(dx) ? { dx: 0, dy } : { dx, dy: 0 };
}

/**
 * 겹치는 이름표끼리 조금씩 밀어내 자리를 폅니다 (작은 화면에서 구좌읍 · 성산읍 · 조천읍처럼 가까운 지역).
 * 겹친 만큼의 절반씩 서로 반대로 옮기기를 몇 번 되풀이하는 단순한 방법이고, 상자(bounds) 밖으로는 나가지 않게 합니다.
 * obstacles: 움직이지 않는 다른 요소(오름 수 · 필터 버튼 · 확대 버튼 등). 이름표가 겹치면 그 밖으로 비켜납니다.
 * 들어온 순서대로 같은 결과가 나옵니다.
 */
export function spreadLabels(
  labels: LabelBox[],
  bounds: { w: number; h: number },
  obstacles: Obstacle[] = [],
  gap = 2,
  rounds = 60,
): LabelBox[] {
  const out = labels.map((l) => ({ ...l }));
  const keepInside = (l: LabelBox) => {
    l.x = Math.min(Math.max(l.x, l.w / 2), bounds.w - l.w / 2);
    l.y = Math.min(Math.max(l.y, l.h / 2), bounds.h - l.h / 2);
  };
  for (let round = 0; round < rounds; round++) {
    let moved = false;
    // 고정된 요소와 겹치면 이름표만 그 밖으로 (덜 겹친 쪽으로) 다 비켜납니다
    for (const l of out) {
      for (const o of obstacles) {
        const ox = (l.w + o.w) / 2 + gap - Math.abs(l.x - o.x);
        const oy = (l.h + o.h) / 2 + gap - Math.abs(l.y - o.y);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (o.toCenter) {
          const { dx, dy } = moveTowardCenter(l, o, bounds, gap);
          l.x += dx;
          l.y += dy;
        } else if (oy < ox) l.y += l.y < o.y ? -oy : oy;
        else l.x += l.x < o.x ? -ox : ox;
        keepInside(l);
      }
    }
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        const ox = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) / 2 + gap - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        // 덜 겹친 쪽(보통 위아래)으로 밀어야 덜 움직입니다
        if (oy < ox) {
          const dir = a.y < b.y || (a.y === b.y && i < j) ? -1 : 1;
          a.y += (dir * oy) / 2;
          b.y -= (dir * oy) / 2;
        } else {
          const dir = a.x < b.x || (a.x === b.x && i < j) ? -1 : 1;
          a.x += (dir * ox) / 2;
          b.x -= (dir * ox) / 2;
        }
        keepInside(a);
        keepInside(b);
      }
    }
    if (!moved) break;
  }
  return out;
}
