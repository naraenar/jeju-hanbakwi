// 지도에서 너무 가까이 붙은 오름 아이콘을 하나로 묶는 순수 함수. (cluster.test.ts)
// 묶인 아이콘에는 "+2" 처럼 개수를 적고, 누르면 그 오름들의 정보가 함께 나옵니다.
import type { Point } from "./jeju-map";

export type Cluster<T> = {
  items: T[];
  /** 묶인 점들의 가운데 (지도 좌표) */
  x: number;
  y: number;
};

/**
 * 이 거리(지도 단위)보다 가까우면 한 묶음. 아이콘 너비(약 34px)가
 * 지도 그림 위에서 차지하는 크기에 여유를 더한 값입니다. (지도 너비 1000단위 기준)
 */
export const CLUSTER_DISTANCE = 40;

/**
 * 앞에서부터 하나씩 보며, 이미 만든 묶음의 가운데와 가까우면 그 묶음에 넣고 아니면 새 묶음을 만듭니다.
 * 같은 순서로 넣으면 늘 같은 결과가 나옵니다.
 */
export function clusterPoints<T>(items: T[], pointOf: (item: T) => Point, distance = CLUSTER_DISTANCE): Cluster<T>[] {
  const clusters: Cluster<T>[] = [];
  for (const item of items) {
    const p = pointOf(item);
    const near = clusters.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < distance);
    if (near) {
      near.items.push(item);
      const n = near.items.length;
      // 가운데를 새 점 쪽으로 조금 옮깁니다 (평균)
      near.x += (p.x - near.x) / n;
      near.y += (p.y - near.y) / n;
    } else {
      clusters.push({ items: [item], x: p.x, y: p.y });
    }
  }
  return clusters;
}
