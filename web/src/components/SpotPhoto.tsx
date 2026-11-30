"use client";

// 명소 사진. 사진이 없거나 불러오지 못하면 바다색 그라데이션 대체 그림을 보여 줍니다.
import { useState } from "react";
import { WaveMark } from "./WaveMark";

type Props = { src: string | null; alt: string; className?: string };

export function SpotPhoto({ src, alt, className = "" }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} (사진 없음)`}
        className={`flex items-center justify-center bg-gradient-to-b from-blue-300 to-blue-600 text-white ${className}`}
      >
        <WaveMark width={44} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
