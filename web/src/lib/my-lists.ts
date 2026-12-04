// 마이페이지 목록(내 완등 · 내 리뷰)에 쓰는 순수 함수. 화면 없이 테스트하려고 따로 뺐습니다.
// 서버는 오름 번호(oreum_id)만 주므로, 이름 · 지역은 오름 목록에서 찾아 붙입니다.
import type { Oreum } from "./oreum";

export type WithOreum<T> = T & { oreumName: string; region: string };

/** 목록 각 줄에 오름 이름 · 지역을 붙입니다. 순서는 그대로, 목록에 없는 오름은 fallback 이름 · 빈 지역 */
export function withOreumNames<T extends { oreumId: number }>(
  items: T[],
  oreums: Pick<Oreum, "id" | "name" | "region">[],
  fallback: string,
): WithOreum<T>[] {
  const byId = new Map(oreums.map((o) => [o.id, o]));
  return items.map((item) => {
    const oreum = byId.get(item.oreumId);
    return { ...item, oreumName: oreum?.name ?? fallback, region: oreum?.region ?? "" };
  });
}
