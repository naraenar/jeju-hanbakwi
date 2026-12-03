"use client";

// 지도 비행기를 누르면 지도 위에 뜨는 펠트 안내 카드: "도두봉에서 비행기가 뜨고 내려요".
// 동그란 하늘 창 안의 작은 펠트 비행기 + 이름표 · 제목 · 설명 + "지도에서 도두봉 보기".
// 도두봉 자료가 없으면(onShow 없음) 보기 버튼만 뺍니다. Esc · 닫기 버튼으로 닫습니다.
import { useEffect, useRef } from "react";
import { Footprints, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { PlaneArt } from "./FeltPlane";

type Props = {
  /** 도두봉을 지도에서 보여 주기 (자료에 도두봉이 없으면 undefined) */
  onShow?: () => void;
  onClose: () => void;
};

export function PlaneSpotCard({ onShow, onClose }: Props) {
  const text = BRAND.planeSpot;
  const ref = useRef<HTMLDivElement>(null);
  // 열리면 카드로 포커스를 옮겨 화면 읽기 · 키보드가 바로 안내를 만나게
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby="plane-spot-title"
      tabIndex={-1}
      data-map-button
      // 카드 위에서 시작한 누름 · 끌기는 지도를 옮기지 않게
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      className="felt-pop stitch-soil animate-slide-up absolute left-1/2 top-1/2 z-40 flex w-[min(360px,calc(100%-24px))] -translate-x-1/2 -translate-y-1/2 cursor-auto items-start gap-3 rounded-card bg-white p-3 text-left focus-visible:outline-none md:p-4"
    >
      {/* 동그란 하늘 창 안에 펠트 비행기 (살짝 비스듬히 날아오르는 모습) */}
      <div className="felt mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-map-sea md:h-16 md:w-16" aria-hidden="true">
        <svg viewBox="-44 -44 88 88" className="h-11 w-11 -rotate-[24deg] md:h-12 md:w-12">
          <PlaneArt />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <span className="inline-block rounded-pill bg-tangerine-light/60 px-2 py-0.5 font-display text-[11px] leading-tight text-soil-800 md:text-caption">
          {text.tag}
        </span>
        <h3 id="plane-spot-title" className="mt-1 font-display text-body leading-snug text-soil-900 md:text-card-title">
          {text.title}
        </h3>
        <p className="mt-1 text-[12px] leading-snug text-soil-700 md:text-caption">{text.body}</p>
        <p className="mt-1 flex items-center gap-1 text-[12px] leading-snug text-green-800 md:text-caption">
          <Footprints size={13} strokeWidth={2.5} aria-hidden="true" />
          {text.tip}
        </p>
        {onShow && (
          <button
            type="button"
            onClick={onShow}
            className="felt mt-2 rounded-pill bg-green-500 px-3 py-1.5 font-display text-caption text-soil-900 transition-colors hover:bg-green-400"
          >
            {text.show}
          </button>
        )}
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
