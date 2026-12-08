// 우리 서버(api)를 부르는 곳. 화면 파일은 fetch 를 직접 부르지 않고 여기 함수만 씁니다.
// 서버는 snake_case(relative_height), 화면은 camelCase(relativeHeight)라서 여기서 이름을 바꿉니다.
// 주소와 응답 모양은 docs/api.md 의 Oreum · /oreum-courses · /sun-times 와 같습니다.
import type { ChatMessage, ChatReply } from "./chat";
import type { Area, CourseLevel, Difficulty, Oreum } from "./oreum";
import type { SunDayTimes, SunWeatherAt } from "./sun";
import { REVIEW_PAGE_SIZE, reviewIcon, type Review } from "./reviews";
import type { Summit } from "./summits";

/** 서버 주소. web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 서버) */
import type { AdminAccount } from "./admin";
import type { AdminOreum, OreumInputBody } from "./admin-oreum";
import type { MapSpot, MapSpotArt, SpotTextKey } from "./map-spots";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

/** 서버가 돌려주는 오름 한 곳 (docs/api.md 의 Oreum) */
export type OreumResponse = {
  id: number;
  name: string;
  city: string;
  region: string;
  area: Area;
  address: string;
  lat: number | null;
  lng: number | null;
  location_source: "public" | "osm" | "manual" | null;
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
  difficulty: Difficulty;
  trail_km: number;
  minutes: number;
};

type CourseResponse = {
  levels: {
    difficulty: Difficulty;
    label: string;
    guide: string;
    total: number;
    areas: {
      area: Area;
      oreums: {
        id: number;
        name: string;
        region: string;
        relative_height: number;
        trail_km: number;
        minutes: number;
        has_location: boolean;
      }[];
    }[];
  }[];
};

/** 서버의 오름 → 화면의 오름 */
export function toOreum(r: OreumResponse): Oreum {
  return {
    id: r.id,
    name: r.name,
    city: r.city,
    region: r.region,
    area: r.area,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    locationSource: r.location_source,
    elevation: r.elevation,
    relativeHeight: r.relative_height,
    areaM2: r.area_m2,
    shape: r.shape,
    difficulty: r.difficulty,
    trailKm: r.trail_km,
    minutes: r.minutes,
    description: r.description,
    imageUrl: r.image_url,
    imageCredit: r.image_credit,
    imageSourceUrl: r.image_source_url,
    parking: r.parking,
    toilet: r.toilet,
    restricted: r.restricted,
  };
}

/** 서버의 코스 → 화면의 코스 */
export function toCourses(r: CourseResponse): CourseLevel[] {
  return r.levels.map((level) => ({
    ...level,
    areas: level.areas.map((a) => ({
      area: a.area,
      oreums: a.oreums.map((o) => ({
        id: o.id,
        name: o.name,
        region: o.region,
        relativeHeight: o.relative_height,
        trailKm: o.trail_km,
        minutes: o.minutes,
        hasLocation: o.has_location,
      })),
    })),
  }));
}

/** 서버를 부르고 JSON 을 받습니다. 서버가 꺼져 있거나 오류면 화면에 보여 줄 한국어 오류를 던집니다. */
async function getJson<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.");
  }
  if (!res.ok) throw new Error(`서버가 오류를 돌려줬어요 (${res.status}).`);
  return (await res.json()) as T;
}

/** 오름 전체 (GET /oreums) */
// ---------- 지도 추천 (GET /map-spots, 관리자 /admin/map-spots) ----------
type MapSpotResponse = { id: number; art: MapSpotArt; oreum_id: number; tag: string; title: string; body: string; tip: string };
const toMapSpot = (r: MapSpotResponse): MapSpot => ({ id: r.id, art: r.art, oreumId: r.oreum_id, tag: r.tag, title: r.title, body: r.body, tip: r.tip });

/** 지도 장식을 누르면 뜨는 오름 추천 (로그인 없이) */
export async function fetchMapSpots(): Promise<MapSpot[]> {
  return (await getJson<MapSpotResponse[]>("/map-spots")).map(toMapSpot);
}

export async function fetchOreums(): Promise<Oreum[]> {
  const body = await getJson<{ items: OreumResponse[] }>("/oreums");
  return body.items.map(toOreum);
}

/** 난이도별 코스 (GET /oreum-courses) */
export async function fetchOreumCourses(): Promise<CourseLevel[]> {
  return toCourses(await getJson<CourseResponse>("/oreum-courses"));
}

type SunWeatherResponse = { sky: SunWeatherAt["sky"]; label: string; temp_c: number };
type SunTimesResponse = {
  days: { date: string; sunrise: string; sunset: string; sunrise_weather: SunWeatherResponse; sunset_weather: SunWeatherResponse }[];
};

const toSunWeather = (w: SunWeatherResponse): SunWeatherAt => ({ sky: w.sky, label: w.label, tempC: w.temp_c });

/** 서버의 해돋이 · 해넘이 → 화면의 모양 */
export function toSunDays(r: SunTimesResponse): SunDayTimes[] {
  return r.days.map((d) => ({
    date: d.date,
    sunrise: d.sunrise,
    sunset: d.sunset,
    sunriseWeather: toSunWeather(d.sunrise_weather),
    sunsetWeather: toSunWeather(d.sunset_weather),
  }));
}

/** 오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨 (GET /sun-times) */
export async function fetchSunTimes(): Promise<SunDayTimes[]> {
  return toSunDays(await getJson<SunTimesResponse>("/sun-times"));
}

/** 사용자가 넣은 본인 Gemini 키를 Gemini 가 받지 않음 (서버의 400). 화면은 키를 지우고 다시 받습니다 */
export class ChatKeyRejected extends Error {}

/**
 * 오름 챗봇 (POST /chat). 대화는 서버에 저장되지 않아 화면이 들고 있다가 통째로 보냅니다.
 * apiKey(사용자 본인 키)가 있으면 X-Gemini-Key 머리글로 보내고, 서버는 그 키로만 Gemini 를 부릅니다.
 */
export async function postChat(messages: ChatMessage[], apiKey?: string): Promise<ChatReply> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) headers["X-Gemini-Key"] = apiKey;
  let res: Response;
  try {
    res = await fetch(`${API_URL}/chat`, { method: "POST", headers, body: JSON.stringify({ messages }) });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.");
  }
  if (res.status === 503) throw new Error("챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.");
  if (res.status === 400) throw new ChatKeyRejected("입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요.");
  if (!res.ok) throw new Error(`서버가 오류를 돌려줬어요 (${res.status}).`);
  return (await res.json()) as ChatReply;
}

/**
 * 탈퇴 (DELETE /me). 로그인 토큰을 Authorization 머리글로 보내고, 서버는 그 토큰 주인의 계정만 지웁니다.
 * googleToken(구글 로그인을 한 번 더 해 받은 토큰)이 있으면 X-Google-Token 으로 보내, 서버가 구글 "연결된 앱"도 끊습니다.
 * 실패하면 화면에 보여 줄 한국어 오류를 던집니다.
 */
export async function deleteMe(token: string, googleToken?: string | null): Promise<{ googleDisconnected: boolean }> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (googleToken) headers["X-Google-Token"] = googleToken;
  let res: Response;
  try {
    res = await fetch(`${API_URL}/me`, { method: "DELETE", headers });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  // 401 은 토큰이 만료됐을 때도, 서버가 다른 Supabase 를 보고 있어 토큰을 확인하지 못할 때도 납니다.
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인한 뒤 시도해 주세요.");
  if (!res.ok) throw new Error(`탈퇴를 처리하지 못했어요 (${res.status}). 잠시 뒤 다시 시도해 주세요.`);
  const body = (await res.json()) as { google_disconnected?: boolean };
  return { googleDisconnected: body.google_disconnected === true };
}

/**
 * 로그인이 필요한 주소를 부릅니다(토큰은 Authorization 머리글로). 서버는 토큰 주인의 기록만 다룹니다.
 * 실패하면 화면에 보여 줄 한국어 오류를 던집니다.
 */
async function authRequest(path: string, token: string, method: "GET" | "PUT" | "DELETE"): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.");
  if (!res.ok) throw new Error(`서버가 오류를 돌려줬어요 (${res.status}). 잠시 뒤 다시 시도해 주세요.`);
  return res;
}

/** 내가 관리자인지 (GET /me/admin). 메뉴를 보여 줄지만 정하고, 막는 것은 서버입니다 */
export async function fetchAdminStatus(token: string): Promise<boolean> {
  const res = await authRequest("/me/admin", token, "GET");
  return ((await res.json()) as { is_admin: boolean }).is_admin === true;
}

type SummitResponse = { oreum_id: number; created_at: string };
const toSummit = (r: SummitResponse): Summit => ({ oreumId: r.oreum_id, createdAt: r.created_at });

/** 내가 완등한 오름 (GET /me/summits, 최근 순) */
export async function fetchSummits(token: string): Promise<Summit[]> {
  const res = await authRequest("/me/summits", token, "GET");
  return ((await res.json()) as SummitResponse[]).map(toSummit);
}

/** 완등 표시 (PUT /me/summits/{id}). 이미 했으면 처음 표시한 것을 돌려받습니다 */
export async function putSummit(token: string, oreumId: number): Promise<Summit> {
  const res = await authRequest(`/me/summits/${oreumId}`, token, "PUT");
  return toSummit((await res.json()) as SummitResponse);
}

/** 완등 취소 (DELETE /me/summits/{id}) */
export async function deleteSummit(token: string, oreumId: number): Promise<void> {
  await authRequest(`/me/summits/${oreumId}`, token, "DELETE");
}

// ---------- 리뷰 (docs/api.md 의 리뷰) ----------
type ReviewResponse = {
  id: number;
  oreum_id: number;
  nickname: string;
  profile_icon: string;
  body: string;
  photos: string[];
  created_at: string;
  updated_at: string;
};

const toReview = (r: ReviewResponse): Review => ({
  id: r.id,
  oreumId: r.oreum_id,
  nickname: r.nickname,
  profileIcon: reviewIcon(r.profile_icon),
  body: r.body,
  photos: r.photos ?? [],
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** 서버가 준 한국어 오류(detail)가 있으면 그 문구를, 없으면 상태 번호로 */
async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: unknown };
    if (typeof body.detail === "string") return body.detail;
  } catch {
    // 본문이 JSON 이 아니면 아래 문구
  }
  return `${fallback} (${res.status})`;
}

/**
 * 그 오름의 리뷰 한 묶음 (GET /oreums/{id}/reviews?limit=&offset=, 로그인 없이, 최신순)과 전체 개수.
 * 전체 개수는 응답 머리글 X-Total-Count — 머리글이 없는 옛 서버면 받은 데까지만 있는 것으로 봅니다.
 */
export async function fetchReviewPage(oreumId: number, offset = 0, limit = REVIEW_PAGE_SIZE): Promise<{ list: Review[]; total: number }> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/oreums/${oreumId}/reviews?limit=${limit}&offset=${offset}`, { cache: "no-store" });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.");
  }
  if (!res.ok) throw new Error(`서버가 오류를 돌려줬어요 (${res.status}).`);
  const list = ((await res.json()) as ReviewResponse[]).map(toReview);
  const header = Number(res.headers.get("X-Total-Count"));
  const total = res.headers.has("X-Total-Count") && Number.isFinite(header) ? header : offset + list.length;
  return { list, total };
}

/** 내가 쓴 리뷰 전부 (GET /me/reviews, 최신순 — 마이페이지 목록) */
export async function fetchMyReviews(token: string): Promise<Review[]> {
  const res = await authRequest("/me/reviews", token, "GET");
  return ((await res.json()) as ReviewResponse[]).map(toReview);
}

/** 그 오름에 내가 쓴 리뷰 (GET /me/reviews/{id}). 아직 안 썼으면 null */
export async function fetchMyReview(token: string, oreumId: number): Promise<Review | null> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/me/reviews/${oreumId}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (res.status === 404) return null;
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.");
  if (!res.ok) throw new Error(await errorMessage(res, "리뷰를 불러오지 못했어요"));
  return toReview((await res.json()) as ReviewResponse);
}

export type ReviewDraft = {
  body: string;
  /** 남길 기존 사진 주소 */
  keep: string[];
  /** 새로 올릴 사진 (화면에서 줄인 JPEG) */
  photos: Blob[];
};

/**
 * 리뷰 쓰기 · 고치기 (PUT /me/reviews/{id}, multipart/form-data).
 * 서버의 규칙 위반(422) · 완등 안 함(409) · 사진 올리기 실패(502)는 서버 문구를 그대로 던집니다.
 */
export async function saveReview(token: string, oreumId: number, draft: ReviewDraft): Promise<Review> {
  const form = new FormData();
  form.append("body", draft.body);
  draft.keep.forEach((url) => form.append("keep", url));
  draft.photos.forEach((photo, i) => form.append("photos", photo, `photo-${i + 1}.jpg`));
  let res: Response;
  try {
    // Content-Type 은 적지 않습니다: 브라우저가 multipart 경계(boundary)와 함께 알아서 붙입니다.
    res = await fetch(`${API_URL}/me/reviews/${oreumId}`, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: form });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.");
  if (res.status === 413) throw new Error("사진이 너무 커서 보내지 못했어요. 사진 수를 줄여 주세요.");
  if (!res.ok) throw new Error(await errorMessage(res, "리뷰를 저장하지 못했어요"));
  return toReview((await res.json()) as ReviewResponse);
}

/** 리뷰 지우기 (DELETE /me/reviews/{id}) */
export async function deleteReview(token: string, oreumId: number): Promise<void> {
  await authRequest(`/me/reviews/${oreumId}`, token, "DELETE");
}

/** 관리자: 아무 리뷰나 지우기 (DELETE /admin/reviews/{리뷰 번호}). 이미 지워졌으면(404) 지운 것으로 봅니다 */
export async function deleteReviewAsAdmin(token: string, reviewId: number): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin/reviews/${reviewId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.");
  if (res.status === 403) throw new Error("관리자만 지울 수 있어요.");
  if (res.status === 404) return;
  if (!res.ok) throw new Error(await errorMessage(res, "리뷰를 지우지 못했어요"));
}

type AdminAccountResponse = { email: string; added_by: string; created_at: string };
const toAdminAccount = (r: AdminAccountResponse): AdminAccount => ({ email: r.email, addedBy: r.added_by, createdAt: r.created_at });

/** 관리자가 부르는 주소: 401 · 403 · 서버 꺼짐을 알아듣는 문구로, 그 밖의 오류는 서버가 준 문구로 */
async function adminRequest(path: string, token: string, init: RequestInit, fallback: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers }, cache: "no-store" });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (res.status === 401) throw new Error("서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.");
  if (res.status === 403) throw new Error("관리자만 쓸 수 있어요.");
  if (!res.ok) throw new Error(await errorMessage(res, fallback));
  return res;
}

/** 관리자 목록 (GET /admin/admins) */
export async function fetchAdmins(token: string): Promise<{ owner: string; admins: AdminAccount[] }> {
  const res = await adminRequest("/admin/admins", token, { method: "GET" }, "관리자 목록을 불러오지 못했어요");
  const body = (await res.json()) as { owner: string; admins: AdminAccountResponse[] };
  return { owner: body.owner, admins: body.admins.map(toAdminAccount) };
}

/** 관리자 넣기 (POST /admin/admins) */
export async function addAdmin(token: string, email: string): Promise<AdminAccount> {
  const res = await adminRequest(
    "/admin/admins",
    token,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) },
    "관리자를 넣지 못했어요",
  );
  return toAdminAccount((await res.json()) as AdminAccountResponse);
}

/** 관리자 빼기 (DELETE /admin/admins/{email}) */
export async function removeAdmin(token: string, email: string): Promise<void> {
  await adminRequest(`/admin/admins/${encodeURIComponent(email)}`, token, { method: "DELETE" }, "관리자를 빼지 못했어요");
}

// ---------- 관리자: 오름 정보 편집 (/admin/oreums) ----------
type AdminOreumResponse = OreumResponse & { hidden: boolean };
const toAdminOreum = (r: AdminOreumResponse): AdminOreum => ({ ...toOreum(r), hidden: r.hidden });

/** 오름 전부, 숨긴 것까지 (GET /admin/oreums) */
export async function fetchAdminOreums(token: string): Promise<AdminOreum[]> {
  const res = await adminRequest("/admin/oreums", token, { method: "GET" }, "오름 목록을 불러오지 못했어요");
  const body = (await res.json()) as { items: AdminOreumResponse[] };
  return body.items.map(toAdminOreum);
}

/** 오름 넣기(id 가 null) 또는 고치기 (POST /admin/oreums · PUT /admin/oreums/{id}) */
export async function saveAdminOreum(token: string, id: number | null, input: OreumInputBody): Promise<AdminOreum> {
  const res = await adminRequest(
    id === null ? "/admin/oreums" : `/admin/oreums/${id}`,
    token,
    { method: id === null ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) },
    "오름 정보를 저장하지 못했어요",
  );
  return toAdminOreum((await res.json()) as AdminOreumResponse);
}

/** 오름 숨기기 (DELETE /admin/oreums/{id}) — 지우지 않음 */
export async function hideAdminOreum(token: string, id: number): Promise<void> {
  await adminRequest(`/admin/oreums/${id}`, token, { method: "DELETE" }, "오름을 숨기지 못했어요");
}

/** 숨긴 오름 다시 보이기 (POST /admin/oreums/{id}/restore) */
export async function restoreAdminOreum(token: string, id: number): Promise<AdminOreum> {
  const res = await adminRequest(`/admin/oreums/${id}/restore`, token, { method: "POST" }, "오름을 다시 보이게 하지 못했어요");
  return toAdminOreum((await res.json()) as AdminOreumResponse);
}

/** 지도 추천 전부, 숨긴 오름의 것까지 (GET /admin/map-spots) */
export async function fetchAdminMapSpots(token: string): Promise<MapSpot[]> {
  const res = await adminRequest("/admin/map-spots", token, { method: "GET" }, "지도 추천을 불러오지 못했어요");
  return ((await res.json()) as MapSpotResponse[]).map(toMapSpot);
}

/** 지도 추천에서 보내는 칸 (id 없이) */
export type MapSpotInput = Omit<MapSpot, "id">;

/** 지도 추천 넣기(id 가 null) 또는 고치기 */
export async function saveAdminMapSpot(token: string, id: number | null, spot: MapSpotInput): Promise<MapSpot> {
  const body = { art: spot.art, oreum_id: spot.oreumId, tag: spot.tag, title: spot.title, body: spot.body, tip: spot.tip };
  const res = await adminRequest(
    id === null ? "/admin/map-spots" : `/admin/map-spots/${id}`,
    token,
    { method: id === null ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
    "지도 추천을 저장하지 못했어요",
  );
  return toMapSpot((await res.json()) as MapSpotResponse);
}

/** 지도 추천 지우기. 404(다른 관리자가 먼저 지움)도 지운 것으로 봅니다 */
export async function deleteAdminMapSpot(token: string, id: number): Promise<void> {
  try {
    await adminRequest(`/admin/map-spots/${id}`, token, { method: "DELETE" }, "지도 추천을 지우지 못했어요");
  } catch (e) {
    if (e instanceof Error && e.message === "지도 추천을 찾을 수 없어요.") return;
    throw e;
  }
}

/** AI(Gemini) 문구 초안 — 서버가 만들고 저장하지 않음 (POST /admin/map-spots/draft) */
export async function draftMapSpot(token: string, art: MapSpotArt, oreumId: number): Promise<Record<SpotTextKey, string>> {
  const res = await adminRequest(
    "/admin/map-spots/draft",
    token,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ art, oreum_id: oreumId }) },
    "AI 초안을 만들지 못했어요. 직접 적어 주세요.",
  );
  return (await res.json()) as Record<SpotTextKey, string>;
}
