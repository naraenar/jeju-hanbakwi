"use client";

// 지도 장식(억새 · 말 · 동백꽃 · 비행기)을 누르면 지도 위에 뜨는 펠트 추천 카드. 네 가지가 같은 모양에,
// 동그란 창 안의 그림 · 문구만 바꿔 씁니다. Esc · 닫기 버튼으로 닫고, "지도에서 ○○ 보기"는 그 오름 상세를 엽니다.
import { useEffect, useRef, type ReactNode } from "react";
import { Footprints, X } from "lucide-react";
import { claimEscape } from "@/lib/escape";

export type SpotCardText = {
  tag: string;
  title: string;
  body: string;
  tip: string;
  show: string;
  close: string;
};

type Props = {
  /** 문구 (서버의 지도 추천 + "보기" · "닫기"는 brand.ts) */
  text: SpotCardText;
  /** 동그란 창 안의 그림 (viewBox -30 -30 60 60) */
  art: ReactNode;
  /** 동그란 창 · 태그 바탕색 클래스 */
  skyClass: string;
  onShow: () => void;
  onClose: () => void;
};

export function MapSpotCard({ text, art, skyClass, onShow, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // 열리면 카드로 포커스를 옮겨 화면 읽기 · 키보드가 바로 안내를 만나게
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={text.title}
      tabIndex={-1}
      data-map-button
      // 카드 위에서 시작한 누름 · 끌기는 지도를 옮기지 않게
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        // 지도 카드만 닫고, 뒤의 오름 상세는 그대로 (lib/escape.ts)
        if (claimEscape(e)) onClose();
      }}
      // 휴대폰: 지도 상자가 낮아(375px 폭에서 213px) 카드를 가운데 띄우면 위아래가 잘립니다 → 상자 안을 채우고 카드 안에서 스크롤.
      // 넓은 화면(md): 지도 가운데에 띄움
      className="felt-pop stitch-soil animate-slide-up absolute inset-2 z-40 flex cursor-auto items-start gap-4 overflow-y-auto overscroll-contain rounded-card bg-white p-4 text-left focus-visible:outline-none md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(440px,calc(100%-24px))] md:-translate-x-1/2 md:-translate-y-1/2 md:overflow-visible md:p-5"
    >
      <div className={`felt mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${skyClass} md:h-16 md:w-16`} aria-hidden="true">
        <svg viewBox="-30 -30 60 60" className="h-11 w-11 overflow-visible md:h-12 md:w-12">
          {art}
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <span className={`inline-block rounded-pill ${skyClass} px-2 py-0.5 font-display text-[11px] leading-tight text-soil-800 md:text-caption`}>
          {text.tag}
        </span>
        <h3 className="mt-2 font-display text-body leading-snug text-soil-900 md:text-card-title">{text.title}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-soil-700 md:text-caption">{text.body}</p>
        <p className="mt-2 flex items-center gap-1 text-[13px] leading-snug text-green-800 md:text-caption">
          <Footprints size={13} strokeWidth={2.5} aria-hidden="true" />
          {text.tip}
        </p>
        <button
          type="button"
          onClick={onShow}
          className="felt mt-3 rounded-pill bg-green-500 px-3 py-1.5 font-display text-caption text-white transition-colors hover:bg-green-400"
        >
          {text.show}
        </button>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label={text.close}
        title={text.close}
        className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-soil-600 transition-colors hover:bg-soil-100"
      >
        <X size={18} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
