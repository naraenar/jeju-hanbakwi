import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchMapSpots, fetchAdminMapSpots, saveAdminMapSpot, deleteAdminMapSpot, draftMapSpot, addAdmin, fetchAdmins, removeAdmin, fetchAdminOreums, saveAdminOreum, hideAdminOreum, restoreAdminOreum, ChatKeyRejected, deleteMe, deleteReviewAsAdmin, fetchAdminStatus, deleteReview, deleteSummit, fetchMyReview, fetchReviewPage, saveReview, fetchSummits, putSummit, fetchOreumCourses, fetchOreums, fetchSunTimes, postChat, toOreum, type OreumResponse } from "./api";
import { formToInput, oreumToForm } from "./admin-oreum";

const DARANGSHI: OreumResponse = {
  id: 86, name: "다랑쉬", city: "제주시", region: "제주시 구좌읍", area: "동",
  address: "제주특별자치도 제주시 구좌읍 세화리 산6", lat: 33.475208, lng: 126.819862,
  location_source: "osm", elevation: 382.4, relative_height: 227, area_m2: 800463, shape: "원형",
  description: "긴 소개", image_url: null, image_credit: null, image_source_url: null,
  parking: null, toilet: null, restricted: false, difficulty: "hard", trail_km: 1.7, minutes: 60,
};

afterEach(() => vi.unstubAllGlobals());

describe("toOreum", () => {
  it("서버의 snake_case 이름을 화면의 camelCase 로 바꾼다", () => {
    const o = toOreum(DARANGSHI);
    expect(o.relativeHeight).toBe(227);
    expect(o.areaM2).toBe(800463);
    expect(o.trailKm).toBe(1.7);
    expect(o.imageUrl).toBeNull();
    expect(o.locationSource).toBe("osm");
    // 모르는 값(null)은 그대로 null — 화면이 "정보 없음"으로 보여 줍니다
    expect(o.parking).toBeNull();
  });
});

describe("fetchOreums", () => {
  it("목록을 받아 바꿔 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [DARANGSHI], total: 1 }))));
    const list = await fetchOreums();
    expect(list.map((o) => o.name)).toEqual(["다랑쉬"]);
  });

  it("서버가 꺼져 있으면 알아듣기 쉬운 오류", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(fetchOreums()).rejects.toThrow("서버에 연결하지 못했어요");
  });

  it("서버 오류 번호를 알려 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    await expect(fetchOreums()).rejects.toThrow("(500)");
  });
});

describe("fetchOreumCourses", () => {
  it("코스 안의 오름 이름도 바꿔 준다", async () => {
    const body = {
      levels: [{
        difficulty: "easy", label: "쉬움", guide: "설명", total: 1,
        areas: [{ area: "동", oreums: [{ id: 3, name: "가메옥", region: "제주시 구좌읍", relative_height: 28, trail_km: 0.3, minutes: 10, has_location: false }] }],
      }],
    };
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body))));
    const [easy] = await fetchOreumCourses();
    expect(easy.label).toBe("쉬움");
    expect(easy.areas[0].oreums[0]).toEqual({ id: 3, name: "가메옥", region: "제주시 구좌읍", relativeHeight: 28, trailKm: 0.3, minutes: 10, hasLocation: false });
  });
});

describe("fetchSunTimes", () => {
  it("GET /sun-times 를 부르고 temp_c 를 tempC 로 바꾼다", async () => {
    const body = {
      days: [
        {
          date: "2026-12-02", sunrise: "07:18", sunset: "17:27",
          sunrise_weather: { sky: "clear", label: "맑음", temp_c: 3.1 },
          sunset_weather: { sky: "rain", label: "비", temp_c: 9.4 },
        },
      ],
    };
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(body)));
    vi.stubGlobal("fetch", fetchMock);
    const days = await fetchSunTimes();
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toMatch(/\/sun-times$/);
    expect(days[0]).toEqual({
      date: "2026-12-02", sunrise: "07:18", sunset: "17:27",
      sunriseWeather: { sky: "clear", label: "맑음", tempC: 3.1 },
      sunsetWeather: { sky: "rain", label: "비", tempC: 9.4 },
    });
  });

  it("날씨 서비스가 멈추면(503) 오류를 던진다 — 화면은 카드를 감춤", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
    await expect(fetchSunTimes()).rejects.toThrow("503");
  });
});

describe("postChat (본인 키)", () => {
  const question = [{ role: "user" as const, text: "추천해 줘" }];
  const reply = { reply: "네", oreums: [], links: [] };

  it("본인 키가 있을 때만 X-Gemini-Key 머리글로 보낸다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(reply)));
    vi.stubGlobal("fetch", fetchMock);
    await postChat(question);
    await postChat(question, "my-key");
    const headers = fetchMock.mock.calls.map((call) => ((call as unknown[])[1] as RequestInit).headers as Record<string, string>);
    expect(headers[0]["X-Gemini-Key"]).toBeUndefined();
    expect(headers[1]["X-Gemini-Key"]).toBe("my-key");
  });

  it("400 이면 키가 거절됐다는 따로 된 오류", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 400 })));
    await expect(postChat(question, "wrong")).rejects.toBeInstanceOf(ChatKeyRejected);
  });
});

describe("deleteMe", () => {
  it("토큰을 Authorization 머리글에 담아 DELETE /me 를 부른다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ google_disconnected: false })));
    vi.stubGlobal("fetch", fetchMock);
    await expect(deleteMe("abc")).resolves.toEqual({ googleDisconnected: false });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/me$/);
    expect(init.method).toBe("DELETE");
    expect(init.headers).toEqual({ Authorization: "Bearer abc" });
  });

  it("구글 토큰이 있으면 X-Google-Token 으로 보내고, 끊었는지 알려 준다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ google_disconnected: true })));
    vi.stubGlobal("fetch", fetchMock);
    await expect(deleteMe("abc", "google-xyz")).resolves.toEqual({ googleDisconnected: true });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).toEqual({ Authorization: "Bearer abc", "X-Google-Token": "google-xyz" });
  });

  it("로그인이 만료됐으면(401) 다시 로그인하라고 알려 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));
    await expect(deleteMe("old")).rejects.toThrow("다시 로그인");
  });

  it("서버가 지우지 못했거나(502) 꺼져 있으면 오류", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 502 })));
    await expect(deleteMe("abc")).rejects.toThrow("탈퇴를 처리하지 못했어요 (502)");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(deleteMe("abc")).rejects.toThrow("서버에 연결하지 못했어요");
  });
});

describe("완등 (fetchSummits · putSummit · deleteSummit)", () => {
  it("토큰을 담아 부르고, 서버 이름을 화면 이름으로 바꾼다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{ oreum_id: 86, created_at: "2026-12-04T03:00:00+00:00" }])));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchSummits("abc")).resolves.toEqual([{ oreumId: 86, createdAt: "2026-12-04T03:00:00+00:00" }]);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/me\/summits$/);
    expect(init.headers).toEqual({ Authorization: "Bearer abc" });
  });

  it("표시는 PUT, 취소는 DELETE 로 그 오름 주소를 부른다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ oreum_id: 214, created_at: "2026-12-04T03:00:00+00:00" })))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(putSummit("abc", 214)).resolves.toEqual({ oreumId: 214, createdAt: "2026-12-04T03:00:00+00:00" });
    await expect(deleteSummit("abc", 214)).resolves.toBeUndefined();
    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url, init]) => [url.replace(/^.*(\/me)/, "$1"), init.method])).toEqual([
      ["/me/summits/214", "PUT"],
      ["/me/summits/214", "DELETE"],
    ]);
  });

  it("401 · 서버 꺼짐은 알아듣는 문구로", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 401 })));
    await expect(fetchSummits("old")).rejects.toThrow("다시 로그인");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(putSummit("abc", 86)).rejects.toThrow("서버에 연결하지 못했어요");
  });
});

describe("리뷰 (fetchReviews · fetchMyReview · saveReview · deleteReview)", () => {
  const RAW = {
    id: 7, oreum_id: 86, nickname: "오름산책러", profile_icon: "unicorn", body: "정상에서 본 분화구가 둥글어요.",
    photos: ["https://x.supabase.co/storage/v1/object/public/review-photos/u/86/a.jpg"],
    created_at: "2026-12-04T03:00:00+00:00", updated_at: "2026-12-04T03:00:00+00:00",
  };

  it("공개 목록 한 묶음: 화면 이름으로 바꾸고(모르는 아이콘은 돌하르방), 전체 개수는 머리글", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () => new Response(JSON.stringify([RAW]), { headers: { "X-Total-Count": "75" } }));
    vi.stubGlobal("fetch", fetchMock);
    const { list, total } = await fetchReviewPage(86, 30);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/oreums\/86\/reviews\?limit=30&offset=30$/);
    expect(total).toBe(75);
    expect(list[0].oreumId).toBe(86);
    expect(list[0].profileIcon).toBe("dolharubang");
    expect(list[0].photos).toHaveLength(1);
  });

  it("머리글이 없는 옛 서버면 받은 데까지만 있는 것으로", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([RAW]))));
    await expect(fetchReviewPage(86, 30)).resolves.toMatchObject({ total: 31 });
  });

  it("내 리뷰가 없으면(404) null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "아직 리뷰를 쓰지 않았어요." }), { status: 404 })));
    await expect(fetchMyReview("abc", 86)).resolves.toBeNull();
  });

  it("저장은 multipart 로 글 · 남길 사진 · 새 사진을 보낸다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(RAW)));
    vi.stubGlobal("fetch", fetchMock);
    await saveReview("abc", 86, { body: "글입니다 열 글자 넘게", keep: ["https://k/1.jpg"], photos: [new Blob(["x"], { type: "image/jpeg" })] });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/me\/reviews\/86$/);
    expect(init.method).toBe("PUT");
    expect(init.headers).toEqual({ Authorization: "Bearer abc" }); // Content-Type 은 브라우저가
    const form = init.body as FormData;
    expect(form.get("body")).toBe("글입니다 열 글자 넘게");
    expect(form.getAll("keep")).toEqual(["https://k/1.jpg"]);
    expect(form.getAll("photos")).toHaveLength(1);
  });

  it("서버의 한국어 오류 문구를 그대로 보여 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "완등한 오름에만 리뷰를 쓸 수 있어요." }), { status: 409 })));
    await expect(saveReview("abc", 86, { body: "열 글자 넘는 글입니다", keep: [], photos: [] })).rejects.toThrow("완등한 오름에만");
  });

  it("지우기는 DELETE", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await deleteReview("abc", 86);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/me\/reviews\/86$/);
    expect(init.method).toBe("DELETE");
  });
});

describe("fetchAdminStatus", () => {
  it("토큰을 담아 /me/admin 을 부르고 is_admin 을 돌려준다", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ is_admin: true })));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchAdminStatus("abc")).resolves.toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/me\/admin$/);
    expect(init.headers).toEqual({ Authorization: "Bearer abc" });
  });

  it("관리자가 아니면 false, 서버가 꺼지면 오류", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ is_admin: false }))));
    await expect(fetchAdminStatus("abc")).resolves.toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(fetchAdminStatus("abc")).rejects.toThrow("서버에 연결하지 못했어요");
  });
});

describe("deleteReviewAsAdmin", () => {
  it("토큰을 담아 DELETE /admin/reviews/{번호} 를 부른다", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(deleteReviewAsAdmin("abc", 7)).resolves.toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/admin\/reviews\/7$/);
    expect(init.method).toBe("DELETE");
    expect(init.headers).toEqual({ Authorization: "Bearer abc" });
  });

  it("이미 지워졌으면(404) 지운 것으로, 관리자가 아니면(403) 알아듣는 문구로", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    await expect(deleteReviewAsAdmin("abc", 7)).resolves.toBeUndefined();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 403 })));
    await expect(deleteReviewAsAdmin("abc", 7)).rejects.toThrow("관리자만 지울 수 있어요");
  });
});

describe("관리자 계정 (fetchAdmins · addAdmin · removeAdmin)", () => {
  it("목록 · 넣기 · 빼기 주소를 토큰과 함께 부르고, 서버 이름을 화면 이름으로 바꾼다", async () => {
    const row = { email: "helper@example.com", added_by: "owner@example.com", created_at: "2026-12-07T00:00:00+00:00" };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ owner: "owner@example.com", admins: [row] })))
      .mockResolvedValueOnce(new Response(JSON.stringify(row), { status: 201 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const account = { email: "helper@example.com", addedBy: "owner@example.com", createdAt: "2026-12-07T00:00:00+00:00" };
    await expect(fetchAdmins("abc")).resolves.toEqual({ owner: "owner@example.com", admins: [account] });
    await expect(addAdmin("abc", "helper@example.com")).resolves.toEqual(account);
    await expect(removeAdmin("abc", "a+b@example.com")).resolves.toBeUndefined();
    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url, init]) => [url.replace(/^https?:\/\/[^/]+/, ""), init.method])).toEqual([
      ["/admin/admins", "GET"],
      ["/admin/admins", "POST"],
      ["/admin/admins/a%2Bb%40example.com", "DELETE"],
    ]);
    expect(calls[1][1].body).toBe(JSON.stringify({ email: "helper@example.com" }));
    expect((calls[1][1].headers as Record<string, string>).Authorization).toBe("Bearer abc");
  });

  it("서버가 준 한국어 문구(409 등)를 그대로 보여 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "이미 관리자예요." }), { status: 409 })));
    await expect(addAdmin("abc", "owner@example.com")).rejects.toThrow("이미 관리자예요.");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 403 })));
    await expect(fetchAdmins("abc")).rejects.toThrow("관리자만 쓸 수 있어요");
  });
});

describe("관리자 오름 편집 (fetchAdminOreums · saveAdminOreum · hideAdminOreum · restoreAdminOreum)", () => {
  it("넣기는 POST, 고치기는 PUT, 숨기기는 DELETE, 다시 보이기는 restore 를 부르고 hidden 을 붙인다", async () => {
    const row = { ...DARANGSHI, hidden: false };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ ...row, hidden: true }], total: 1 })))
      .mockResolvedValueOnce(new Response(JSON.stringify(row), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(row)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(row)));
    vi.stubGlobal("fetch", fetchMock);

    const [listed] = await fetchAdminOreums("abc");
    expect(listed.hidden).toBe(true);
    expect(listed.relativeHeight).toBe(227);
    const made = formToInput(oreumToForm(listed));
    if (!("input" in made)) throw new Error(made.error);
    await expect(saveAdminOreum("abc", null, made.input)).resolves.toMatchObject({ id: 86, hidden: false });
    await saveAdminOreum("abc", 86, made.input);
    await expect(hideAdminOreum("abc", 86)).resolves.toBeUndefined();
    await expect(restoreAdminOreum("abc", 86)).resolves.toMatchObject({ hidden: false });

    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url, init]) => [url.replace(/^https?:\/\/[^/]+/, ""), init.method])).toEqual([
      ["/admin/oreums", "GET"],
      ["/admin/oreums", "POST"],
      ["/admin/oreums/86", "PUT"],
      ["/admin/oreums/86", "DELETE"],
      ["/admin/oreums/86/restore", "POST"],
    ]);
    expect(JSON.parse(String(calls[1][1].body))).toMatchObject({ relative_height: 227, location_source: "osm" });
  });

  it("서버가 준 이유(422)를 그대로 보여 준다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "위치가 제주 밖이에요." }), { status: 422 })));
    const made = formToInput(oreumToForm(toOreum(DARANGSHI)));
    if (!("input" in made)) throw new Error(made.error);
    await expect(saveAdminOreum("abc", 86, made.input)).rejects.toThrow("위치가 제주 밖이에요.");
  });
});

describe("지도 추천 (fetchMapSpots · 관리자 편집 · AI 초안)", () => {
  const row = { id: 1, art: "grass", oreum_id: 224, tag: "억새", title: "가요", body: "좋아요", tip: "1시간" };
  const spot = { id: 1, art: "grass" as const, oreumId: 224, tag: "억새", title: "가요", body: "좋아요", tip: "1시간" };

  it("서버 이름을 화면 이름으로 바꾸고, 관리자 주소를 알맞게 부른다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([row])))
      .mockResolvedValueOnce(new Response(JSON.stringify([row])))
      .mockResolvedValueOnce(new Response(JSON.stringify(row), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(row)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ tag: "a", title: "b", body: "c", tip: "d" })));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchMapSpots()).resolves.toEqual([spot]);
    await expect(fetchAdminMapSpots("abc")).resolves.toEqual([spot]);
    const { id: _id, ...input } = spot;
    void _id;
    await saveAdminMapSpot("abc", null, input);
    await saveAdminMapSpot("abc", 1, input);
    await deleteAdminMapSpot("abc", 1);
    await expect(draftMapSpot("abc", "grass", 224)).resolves.toEqual({ tag: "a", title: "b", body: "c", tip: "d" });

    const calls = fetchMock.mock.calls as unknown as [string, RequestInit | undefined][];
    expect(calls.map(([url, init]) => [url.replace(/^https?:\/\/[^/]+/, ""), init?.method ?? "GET"])).toEqual([
      ["/map-spots", "GET"],
      ["/admin/map-spots", "GET"],
      ["/admin/map-spots", "POST"],
      ["/admin/map-spots/1", "PUT"],
      ["/admin/map-spots/1", "DELETE"],
      ["/admin/map-spots/draft", "POST"],
    ]);
    expect(JSON.parse(String(calls[2][1]?.body))).toEqual({ art: "grass", oreum_id: 224, tag: "억새", title: "가요", body: "좋아요", tip: "1시간" });
    expect(JSON.parse(String(calls[5][1]?.body))).toEqual({ art: "grass", oreum_id: 224 });
  });

  it("비행기 409 · 이미 지운 404 · AI 실패 503", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "비행기는 하나만 둘 수 있어요." }), { status: 409 })));
    await expect(saveAdminMapSpot("abc", null, { art: "plane", oreumId: 1, tag: "a", title: "b", body: "c", tip: "d" })).rejects.toThrow("비행기는 하나만");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "지도 추천을 찾을 수 없어요." }), { status: 404 })));
    await expect(deleteAdminMapSpot("abc", 9)).resolves.toBeUndefined();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ detail: "AI 초안을 만들지 못했어요. 직접 적어 주세요." }), { status: 503 })));
    await expect(draftMapSpot("abc", "grass", 224)).rejects.toThrow("직접 적어 주세요");
  });
});
