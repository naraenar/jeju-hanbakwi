import { describe, expect, it } from "vitest";
import { MAX_MESSAGES, replyParts, toRequest, type ChatTurn } from "./chat";

describe("toRequest (서버에 보낼 대화)", () => {
  it("지난 대화 뒤에 새 질문을 붙이고, 카드 · 링크는 보내지 않는다", () => {
    const history: ChatTurn[] = [
      { role: "user", text: "추천해 줘" },
      { role: "model", text: "「새별오름」 어때요?", oreums: [{ id: 214, name: "새별오름" }], links: [] },
    ];
    expect(toRequest(history, "후기 링크도")).toEqual([
      { role: "user", text: "추천해 줘" },
      { role: "model", text: "「새별오름」 어때요?" },
      { role: "user", text: "후기 링크도" },
    ]);
  });

  it("12줄을 넘으면 오래된 것부터 버리고, 사용자 말로 시작한다", () => {
    const history: ChatTurn[] = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "model" : "user", text: `${i}` }));
    const req = toRequest(history, "새 질문");
    expect(req.length).toBeLessThanOrEqual(MAX_MESSAGES);
    expect(req[0].role).toBe("user");
    expect(req.at(-1)).toEqual({ role: "user", text: "새 질문" });
  });

  it("챗봇의 긴 답은 500자로 자른다 (서버 한도)", () => {
    const req = toRequest([{ role: "user", text: "q" }, { role: "model", text: "가".repeat(800) }], "다음");
    expect(req[1].text).toHaveLength(500);
  });
});

describe("replyParts (「오름」 굵게)", () => {
  it("「」 안은 오름 조각, 괄호는 뺀다", () => {
    expect(replyParts("「새별오름」과 「다랑쉬」를 추천해요.")).toEqual([
      { text: "새별오름", oreum: true },
      { text: "과 ", oreum: false },
      { text: "다랑쉬", oreum: true },
      { text: "를 추천해요.", oreum: false },
    ]);
  });

  it("「」 가 없으면 통째로 한 조각", () => {
    expect(replyParts("안녕하세요")).toEqual([{ text: "안녕하세요", oreum: false }]);
  });
});
