// 해돋이 · 해넘이 무렵 날씨로 정하는 것들 (순수 함수, sun-weather.test.ts)
// - 해를 볼 수 있는 날씨인지 (흐리거나 비가 오면 명소 대신 다른 오름을 추천)
// - 기온에 맞는 옷차림 · 챙길 것 · 돌하르방의 한마디
import type { SunEvent } from "./sun";

/** 해돋이 · 해넘이 무렵 하늘: 맑음 · 흐림 · 비 */
export type SkyWeather = "clear" | "cloudy" | "rain";

export const WEATHER_LABEL: Record<SkyWeather, string> = { clear: "맑음", cloudy: "흐림", rain: "비" };

/** 해를 볼 수 있는 날씨인지 — 흐리거나 비가 오면 일출 · 일몰 명소를 추천하지 않습니다 */
export function canSeeSun(weather: SkyWeather): boolean {
  return weather === "clear";
}

/** 기온으로 고르는 옷차림 · 챙길 것. icon 은 화면이 고를 그림 이름 */
export type SunAdvice = {
  wear: string;
  carry: string;
  icon: "drink" | "water" | "fan" | "umbrella";
  /** 돌하르방이 건네는 한마디 */
  line: string;
};

/**
 * 해돋이 · 해넘이 무렵 기온(℃)에 맞는 옷차림과 챙길 것.
 * 오름 꼭대기는 바람이 세서 실제보다 춥게 느껴지므로, 새벽(해돋이)은 한 단계 더 따뜻하게 권합니다.
 * 비가 오면 옷차림은 기온대로 두고, 챙길 것을 우산 · 미끄럽지 않은 신발로 바꿉니다.
 */
export function sunAdvice(kind: SunEvent, tempC: number, weather: SkyWeather = "clear"): SunAdvice {
  const byTemp = adviceByTemp(kind, tempC);
  if (weather !== "rain") return byTemp;
  return { ...byTemp, carry: "우산 · 미끄럽지 않은 신발", icon: "umbrella", line: "비 온 뒤 오름 흙길은 미끄러워요. 조심조심 다니세요." };
}

function adviceByTemp(kind: SunEvent, tempC: number): SunAdvice {
  // 새벽 꼭대기는 더 춥게: 3℃ 낮춰서 봅니다
  const feel = kind === "sunrise" ? tempC - 3 : tempC;
  if (feel <= 4) {
    return {
      wear: "두꺼운 패딩 · 장갑 · 목도리",
      carry: "보온병에 따뜻한 음료",
      icon: "drink",
      line: kind === "sunrise" ? "새벽 꼭대기는 손이 꽁꽁 얼어요. 단단히 싸매고 오세요!" : "해 지면 금방 추워져요. 단단히 싸매고 오세요!",
    };
  }
  if (feel <= 11) {
    return { wear: "두툼한 겉옷", carry: "따뜻한 음료", icon: "drink", line: "꼭대기 바람이 차가우니 겉옷을 꼭 챙기세요." };
  }
  if (feel <= 19) {
    return { wear: "가벼운 겉옷", carry: kind === "sunrise" ? "따뜻한 음료" : "물 한 병", icon: kind === "sunrise" ? "drink" : "water", line: "걷기 좋은 날씨예요. 바람막이 하나면 넉넉해요." };
  }
  if (feel <= 26) {
    return { wear: "반팔 + 얇은 겉옷", carry: "물 한 병", icon: "water", line: "오르다 보면 땀이 나요. 물을 꼭 챙기세요." };
  }
  return { wear: "가벼운 반팔 · 모자", carry: "손풍기와 시원한 물", icon: "fan", line: "후텁지근한 날이에요. 손풍기 챙겨서 천천히 오르세요." };
}
