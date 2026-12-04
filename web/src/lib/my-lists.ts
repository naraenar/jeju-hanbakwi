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

/** 마이페이지 목록 두 개 */
export type MyListsData<S, R> = { summits: WithOreum<S>[]; reviews: WithOreum<R>[] };

/** 완등 취소 뒤: 그 오름의 완등과 내 리뷰를 함께 뺍니다(서버도 리뷰를 함께 지움) */
export function afterSummitCancel<S extends { oreumId: number }, R extends { oreumId: number }>(
  data: MyListsData<S, R>,
  oreumId: number,
): MyListsData<S, R> {
  return { summits: data.summits.filter((s) => s.oreumId !== oreumId), reviews: data.reviews.filter((r) => r.oreumId !== oreumId) };
}

/** 리뷰를 고친 뒤: 같은 오름의 리뷰를 새 것으로 바꿉니다(오름 이름 · 지역은 그대로, 자리도 그대로) */
export function afterReviewSave<S, R extends { oreumId: number }>(data: MyListsData<S, R>, saved: R): MyListsData<S, R> {
  return {
    ...data,
    reviews: data.reviews.map((r) => (r.oreumId === saved.oreumId ? { ...saved, oreumName: r.oreumName, region: r.region } : r)),
  };
}

/** 리뷰를 지운 뒤: 그 오름의 리뷰만 뺍니다(완등은 그대로) */
export function afterReviewRemove<S, R extends { oreumId: number }>(data: MyListsData<S, R>, oreumId: number): MyListsData<S, R> {
  return { ...data, reviews: data.reviews.filter((r) => r.oreumId !== oreumId) };
}
