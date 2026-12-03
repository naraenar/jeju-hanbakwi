// 내 위치 표시: 감귤 모자 친구 펠트 인형(TangerineFriend) + 발밑에 퍼지는 감귤빛 고리
// 지도를 확대해도 크기가 그대로이도록 SVG 지도 밖(HTML)에 올립니다. 발끝이 내 위치를 가리킵니다.
import { TangerineFriend } from "./TangerineFriend";

type Props = {
  /** 지도 상자 안의 자리 (%) */
  left: number;
  top: number;
  /** 섬 전체(시·읍·면 이름표)일 때는 이름표가 인형 위로 오게 한 겹 아래(z-[8])에 — 확대했을 때는 오름 아이콘 위(z-[12]) */
  behindLabels?: boolean;
};

export function MyLocationMarker({ left, top, behindLabels = false }: Props) {
  return (
    <div
      role="img"
      aria-label="내 위치"
      // 시·읍·면 이름표가 인형을 가리지 않게 비켜 가는 기준 (JejuMap · lib/region-group.ts spreadLabels)
      data-label-obstacle="center"
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-full ${behindLabels ? "z-[8]" : "z-[12]"}`}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      {/* 발밑 고리 (발끝 = 이 상자의 아래 가운데) */}
      <span aria-hidden="true" className="me-ring absolute -bottom-2 left-1/2 h-4 w-8 -translate-x-1/2" />
      <TangerineFriend width={40} className="relative" />
    </div>
  );
}
