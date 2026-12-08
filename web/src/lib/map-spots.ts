// 지도 위 장식 겸 추천: 억새 · 말 · 동백꽃은 그 오름 곁에, 비행기는 북쪽 바다 → 공항으로 날아오는 한 대.
// 누르면 그 오름을 권하는 펠트 카드(components/MapSpotCard.tsx)를 띄웁니다.
// 무엇을 어디에 둘지는 서버(GET /map-spots)가 주고 관리자가 /admin 에서 고칩니다. 그림은 화면에 그려 둔 네 가지뿐입니다.
// (map-spots.test.ts)

export type MapSpotArt = "grass" | "horse" | "camellia" | "canola" | "crater" | "plane";

export type MapSpot = {
  id: number;
  art: MapSpotArt;
  oreumId: number;
  tag: string;
  title: string;
  body: string;
  tip: string;
};

/** 고를 수 있는 그림 (관리자 화면의 순서) */
export const MAP_SPOT_ARTS: MapSpotArt[] = ["grass", "horse", "camellia", "canola", "crater", "plane"];

/** 그림 이름 (화면 읽기 · 관리자 고르기) */
export const ART_LABEL: Record<MapSpotArt, string> = {
  grass: "억새",
  horse: "말",
  camellia: "동백꽃",
  canola: "유채꽃",
  crater: "분화구",
  plane: "비행기",
};

/** 카드 한 장에 들어가는 길이 (서버 services/map_spots.py 의 LIMITS 와 같음) */
export const SPOT_TEXT_LIMITS = { tag: 20, title: 40, body: 160, tip: 40 } as const;
export type SpotTextKey = keyof typeof SPOT_TEXT_LIMITS;

/** 오름 곁에 그릴 장식: 비행기는 공항 쪽으로 따로 날아서 빼고, 위치가 있는(지도에 그린) 오름만 */
export function spotsBeside<T>(spots: MapSpot[], located: T[], idOf: (item: T) => number): { spot: MapSpot; at: T }[] {
  return spots.flatMap((spot) => {
    if (spot.art === "plane") return [];
    const at = located.find((item) => idOf(item) === spot.oreumId);
    return at ? [{ spot, at }] : [];
  });
}

/** 비행기 추천 (하나뿐, 없으면 null — 그때는 비행기를 그리지 않습니다) */
export function planeSpot(spots: MapSpot[]): MapSpot | null {
  return spots.find((s) => s.art === "plane") ?? null;
}

/** 장식 버튼의 이름: "억새 — 누르면 용눈이오름 추천" */
export function spotButtonLabel(art: MapSpotArt, oreumName: string): string {
  return `${ART_LABEL[art]} — 누르면 ${oreumName} 추천`;
}

/** 관리자 입력 확인: 문구마다 1자 이상 · 길이 안. 맞으면 null (서버도 같은 규칙으로 다시 확인) */
export function spotTextError(text: Record<SpotTextKey, string>): string | null {
  const names: Record<SpotTextKey, string> = { tag: "이름표", title: "제목", body: "설명", tip: "한마디" };
  for (const key of Object.keys(SPOT_TEXT_LIMITS) as SpotTextKey[]) {
    const length = text[key].trim().length;
    if (length < 1 || length > SPOT_TEXT_LIMITS[key]) return `${names[key]}은(는) 1~${SPOT_TEXT_LIMITS[key]}자로 적어 주세요.`;
  }
  return null;
}

/**
 * 추천 카드의 "지도에서 ○○ 보기"를 눌렀을 때 상세를 새로 열어야 하는지.
 * 지도의 오름 고르기는 "같은 것을 다시 누르면 닫힘"이라, 그 오름 하나가 이미 열려 있으면 부르지 않아야 상세가 닫히지 않습니다.
 */
export function needsOpen(selectedIds: readonly number[], oreumId: number): boolean {
  return !(selectedIds.length === 1 && selectedIds[0] === oreumId);
}
