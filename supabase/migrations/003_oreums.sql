-- 003_oreums.sql — 오롬(제주 오름 소개)의 오름 테이블
-- Supabase 대시보드 > SQL Editor 에서 001·002 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 공공데이터에 있는 "사실"만 저장합니다. 난이도 · 탐방 거리 · 탐방 시간은 저장하지 않고
-- 서버(api/services/oreum_grade.py)가 비고 · 면적 · 표고로 계산합니다. 규칙을 바꿔도 DB 를 다시 넣을 필요가 없습니다.
-- 출처는 data/public/README.md

create table if not exists public.oreums (
  id               int  primary key,                   -- 공공데이터 오름현황의 연번 (같은 이름의 오름이 있어 이름을 쓰지 않음)
  name             text not null,                      -- 오름명 (예: 다랑쉬)
  city             text not null,                      -- 행정시: 제주시 · 서귀포시
  region           text not null,                      -- 시 + 읍·면·동 (예: 제주시 구좌읍)
  area             text not null,                      -- 섬 안의 쪽: 동 · 서 · 남 · 북 · 중산간
  address          text not null default '',           -- 소재지
  lat              double precision,                   -- 위도 (공공데이터에 없으면 null → 지도에 그리지 않음)
  lng              double precision,                   -- 경도
  elevation        double precision not null,          -- 표고(m): 바다 수면에서 정상까지
  relative_height  double precision not null,          -- 비고(m): 기슭에서 정상까지 (실제로 오르는 높이)
  area_m2          double precision not null,          -- 면적(㎡)
  shape            text not null default '',           -- 형태: 말굽형 · 원추형 · 원형 · 복합형
  summary          text not null default '',           -- 한 줄 소개
  description      text not null default '',           -- 긴 소개 글
  image_url        text,
  image_credit     text,                               -- 사진 저작자 · 라이선스
  image_source_url text,                               -- 사진 원본 설명 쪽 주소
  parking          boolean,                            -- 주차장 (모르면 null)
  toilet           boolean,                            -- 화장실 (모르면 null)
  restricted       boolean not null default false,     -- 휴식년(출입 금지)
  updated_at       timestamptz not null default now()
);

create index if not exists oreums_area_idx on public.oreums (area);

-- 보안: spots 와 같이 RLS 를 켜고 정책을 만들지 않습니다. 우리 서버(service_role)만 읽습니다.
alter table public.oreums enable row level security;
revoke all on public.oreums from anon, authenticated;
grant  all on public.oreums to service_role;
