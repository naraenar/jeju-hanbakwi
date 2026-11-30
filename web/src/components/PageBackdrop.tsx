// 페이지 전체 배경 = 시각(분위기) × 날씨.
// 바탕 그라데이션 위에 해·달, 별, 흐린 막, 구름을 차례로 쌓고, 그 위(카드보다는 아래)에 비를 내립니다.
// 무엇을 얼마나 보일지는 lib/weather.ts 의 skyLayers(), 모양과 움직임은 globals.css 의 .sky-*
import type { CSSProperties } from "react";
import type { Mood } from "@/lib/coast";
import { CLOUD_LAYOUT, rainDrops, skyLayers, type Weather } from "@/lib/weather";

type Props = { mood: Mood; weather: Weather };

// 빗방울 배치는 늘 같으므로 한 번만 만들어 둡니다
const RAIN_DROPS = rainDrops();

export function PageBackdrop({ mood, weather }: Props) {
  const sky = skyLayers(mood, weather);
  const isNight = mood === "night";
  const bodyStyle: CSSProperties = { opacity: sky.bodyOpacity };

  return (
    <>
      <div aria-hidden="true" className={`backdrop backdrop-${mood} weather-${weather}`}>
        {sky.bodyOpacity > 0 && (
          <>
            <div className={`sky-body ${isNight ? "sky-moon" : `sky-sun-${mood}`}`} style={bodyStyle} />
            {/* 낮의 해는 높이 떠 있어 바다에 비치지 않습니다 */}
            {mood !== "day" && <div className={`sky-glint sky-glint-${mood}`} style={bodyStyle} />}
          </>
        )}

        {sky.starOpacity > 0 && <div className="sky-stars" style={{ opacity: sky.starOpacity }} />}

        {sky.overcast && <div className="sky-overcast" />}

        {CLOUD_LAYOUT.slice(0, sky.clouds).map((cloud, i) => (
          <div
            key={i}
            className="sky-cloud"
            style={{
              top: cloud.top,
              left: `${cloud.left}%`,
              width: cloud.width,
              animationDuration: `${cloud.seconds}s`,
              // 같은 속도로 함께 움직이지 않게 출발 시점을 어긋나게 합니다
              animationDelay: `${-i * 17}s`,
            }}
          />
        ))}
      </div>

      {/* 비도 배경이지만 화면에 고정해야 해서(스크롤해도 계속 내리게) .backdrop 밖에 따로 둡니다.
          겹치는 순서는 CSS 의 z-index 로: 바탕(-10) < 비(-5) < 카드·버튼 */}
      {sky.rain && (
        <div aria-hidden="true" className="sky-rain">
          {RAIN_DROPS.map((drop, i) => (
            <span
              key={i}
              className="rain-drop"
              style={
                {
                  "--x": `${drop.x}%`,
                  "--len": `${drop.length}px`,
                  "--dur": `${drop.seconds}s`,
                  // 음수로 주면 처음부터 화면 곳곳에 빗방울이 흩어진 채로 시작합니다
                  "--delay": `${-drop.delay}s`,
                  "--alpha": drop.opacity,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
