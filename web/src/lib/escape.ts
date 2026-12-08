// Esc 한 번에 창 하나만 닫기.
// 창마다 Esc 를 따로 듣기 때문에, 위에 뜬 창(탈퇴 확인 · 프로필 메뉴 · 챗봇 · 지도 카드)을 닫은 Esc 가
// 그 뒤에서 듣는 오름 상세까지 닫아 버렸습니다. 먼저 닫은 쪽이 preventDefault 로 "처리함" 표시를 남기고,
// 나중에 듣는 쪽은 표시가 있으면 지나갑니다.

type KeyEventLike = { key: string; defaultPrevented: boolean; preventDefault: () => void };

/** 아직 아무도 처리하지 않은 Esc 이면 처리함으로 표시하고 true (이때만 닫습니다) */
export function claimEscape(event: KeyEventLike): boolean {
  if (event.key !== "Escape" || event.defaultPrevented) return false;
  event.preventDefault();
  return true;
}
