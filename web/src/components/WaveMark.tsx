// 바당 보레 로고: 단순한 물결 두 줄. 테두리 원 없이 물결만 씁니다.
// 색은 글자색(currentColor)을 따라가서, 놓이는 자리에 맞춰 흰색·바다색으로 바꿔 쓸 수 있습니다.
// 같은 모양을 app/icon.svg(브라우저 탭 아이콘)에도 씁니다. 모양을 바꾸면 둘 다 고치세요.

type Props = {
  /** 가로 길이(px). 세로는 비율(40:24)에 맞춰 정해집니다. */
  width?: number;
  className?: string;
  /** 글자 없이 로고만 놓일 때 화면 읽기 프로그램이 읽을 이름. 없으면 꾸밈으로 보고 건너뜁니다. */
  label?: string;
};

export function WaveMark({ width = 32, className = "", label }: Props) {
  return (
    <svg
      viewBox="0 0 40 24"
      width={width}
      height={(width * 24) / 40}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* 앞 물결: 오르내림 네 번 */}
      <path d="M3 9c2.8-4 5.7-4 8.5 0s5.7 4 8.5 0 5.7-4 8.5 0 5.7 4 8.5 0" />
      {/* 뒤 물결: 조금 짧고 옅게 — 겹쳐 밀려오는 느낌 */}
      <path d="M8 18c2.8-4 5.7-4 8.5 0s5.7 4 8.5 0 5.7-4 8.5 0" opacity={0.55} />
    </svg>
  );
}
