// 관리자 "오름 정보 편집" 칸의 계산 (화면 없이 admin-oreum.test.ts 에서 시험)
// 입력 칸은 모두 글자라서 숫자 · 빈칸 바꾸기를 여기서 합니다. 이름 길이 · 위치 범위 같은 규칙은
// 서버(services/admin_oreums.py)가 이유와 함께 다시 확인하므로, 여기서는 보내기 전에 꼭 필요한 것만 봅니다.
import type { Area, LocationSource, Oreum } from "./oreum";

export type AdminOreum = Oreum & { hidden: boolean };

/** 서버로 보내는 모양 (docs/api.md 의 OreumInput, 서버 칸 이름 그대로) */
export type OreumInputBody = {
  name: string;
  city: string;
  region: string;
  area: string;
  address: string;
  lat: number | null;
  lng: number | null;
  location_source: LocationSource | null;
  elevation: number;
  relative_height: number;
  area_m2: number;
  shape: string;
  description: string;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  parking: boolean | null;
  toilet: boolean | null;
  restricted: boolean;
};

/** 모르면 "" (null 로 보냄) */
export type YesNo = "" | "yes" | "no";

/** 입력 칸 그대로의 값. 숫자 칸도 지우는 중일 수 있어 글자로 둡니다 */
export type OreumForm = {
  name: string;
  city: string;
  region: string;
  area: Area;
  address: string;
  lat: string;
  lng: string;
  locationSource: LocationSource | null;
  elevation: string;
  relativeHeight: string;
  areaM2: string;
  shape: string;
  description: string;
  imageUrl: string;
  imageCredit: string;
  imageSourceUrl: string;
  parking: YesNo;
  toilet: YesNo;
  restricted: boolean;
};

export const CITIES = ["제주시", "서귀포시"] as const;
export const AREAS: Area[] = ["동", "서", "남", "북", "중산간"];

export function emptyOreumForm(): OreumForm {
  return {
    name: "", city: "제주시", region: "제주시 ", area: "동", address: "",
    lat: "", lng: "", locationSource: null,
    elevation: "", relativeHeight: "", areaM2: "", shape: "",
    description: "",
    imageUrl: "", imageCredit: "", imageSourceUrl: "",
    parking: "", toilet: "", restricted: false,
  };
}

const yesNo = (v: boolean | null): YesNo => (v === null ? "" : v ? "yes" : "no");
const fromYesNo = (v: YesNo): boolean | null => (v === "" ? null : v === "yes");
const numText = (v: number | null) => (v === null ? "" : String(v));

export function oreumToForm(o: Oreum): OreumForm {
  return {
    name: o.name, city: o.city, region: o.region, area: o.area, address: o.address,
    lat: numText(o.lat), lng: numText(o.lng), locationSource: o.locationSource,
    elevation: String(o.elevation), relativeHeight: String(o.relativeHeight), areaM2: String(o.areaM2),
    shape: o.shape, description: o.description,
    imageUrl: o.imageUrl ?? "", imageCredit: o.imageCredit ?? "", imageSourceUrl: o.imageSourceUrl ?? "",
    parking: yesNo(o.parking), toilet: yesNo(o.toilet), restricted: o.restricted,
  };
}

/** 빈칸이면 null, 숫자가 아니면 NaN */
function toNumber(text: string): number | null {
  const t = text.trim();
  return t === "" ? null : Number(t);
}

const orNull = (text: string) => (text.trim() === "" ? null : text.trim());

/** 입력 칸 → 서버로 보낼 모양. 숫자로 바꿀 수 없으면 { error } */
export function formToInput(form: OreumForm): { input: OreumInputBody } | { error: string } {
  if (form.name.trim() === "") return { error: "이름을 적어 주세요." };
  const elevation = toNumber(form.elevation);
  const relativeHeight = toNumber(form.relativeHeight);
  const areaM2 = toNumber(form.areaM2);
  for (const v of [elevation, relativeHeight, areaM2]) {
    if (v === null || Number.isNaN(v)) return { error: "표고 · 비고 · 면적은 숫자로 적어 주세요." };
  }
  const lat = toNumber(form.lat);
  const lng = toNumber(form.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return { error: "위도 · 경도는 숫자로 적어 주세요." };
  if ((lat === null) !== (lng === null)) return { error: "위도와 경도는 둘 다 넣거나 둘 다 비워 주세요." };

  return {
    input: {
      name: form.name.trim(),
      city: form.city,
      region: form.region.trim(),
      area: form.area,
      address: form.address.trim(),
      lat,
      lng,
      // 위치가 없으면 출처도 없음. 새로 찍은 위치의 출처(manual)는 서버가 정합니다.
      location_source: lat === null ? null : form.locationSource,
      elevation: elevation as number,
      relative_height: relativeHeight as number,
      area_m2: areaM2 as number,
      shape: form.shape.trim(),
      description: form.description.trim(),
      image_url: orNull(form.imageUrl),
      image_credit: orNull(form.imageCredit),
      image_source_url: orNull(form.imageSourceUrl),
      parking: fromYesNo(form.parking),
      toilet: fromYesNo(form.toilet),
      restricted: form.restricted,
    },
  };
}

/** 관리자 목록 거르기: 이름 · 지역 · 연번으로 찾기, "숨긴 것만" 보기 (순서는 서버가 준 가나다순 그대로) */
export function filterAdminOreums(list: AdminOreum[], query: string, onlyHidden: boolean): AdminOreum[] {
  const q = query.replace(/\s/g, "").toLowerCase();
  return list.filter((o) => {
    if (onlyHidden && !o.hidden) return false;
    if (!q) return true;
    return (o.name + o.region).replace(/\s/g, "").toLowerCase().includes(q) || String(o.id) === q;
  });
}

/** 관리자 오름 목록 한 쪽에 보이는 줄 수 */
export const ADMIN_PAGE_SIZE = 15;

/**
 * 목록을 쪽으로 나눠 page 번째 쪽(1부터)만 돌려줍니다.
 * 찾기 · 숨기기로 목록이 줄어 page 가 끝을 넘으면 마지막 쪽으로 맞춥니다. 빈 목록도 1쪽짜리.
 */
export function pageOf<T>(list: T[], page: number, size = ADMIN_PAGE_SIZE): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { items: list.slice((current - 1) * size, current * size), page: current, pages };
}

/**
 * 쪽 버튼에 보일 번호들. 쪽이 많으면(368곳 ÷ 15 = 25쪽) 다 늘어놓지 않고
 * 첫 쪽 · 끝 쪽 · 지금 쪽 앞뒤 2쪽만 두고, 건너뛴 곳은 "…" 로 표시합니다.
 */
export function pageNumbers(page: number, pages: number): (number | "…")[] {
  const keep = new Set([1, pages]);
  for (let n = page - 2; n <= page + 2; n++) if (n >= 1 && n <= pages) keep.add(n);
  const sorted = [...keep].sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    const gap = i > 0 ? n - sorted[i - 1] : 1;
    // 한 쪽만 빠졌으면 "…" 대신 그 번호를 그대로 (… 가 숫자 하나보다 쓸모없어서)
    if (gap === 2) result.push(n - 1);
    else if (gap > 2) result.push("…");
    result.push(n);
  });
  return result;
}

/** 행정시를 바꾸면 지역 앞머리도 함께 바꿉니다 (서버는 지역이 행정시로 시작하는지 봄) */
export function changeCity(form: OreumForm, city: string): OreumForm {
  const region = form.region.startsWith(form.city) ? city + form.region.slice(form.city.length) : form.region;
  return { ...form, city, region };
}
