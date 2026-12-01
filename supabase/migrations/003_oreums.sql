-- 003_oreums.sql — 오롬(제주 오름 소개)의 오름 테이블
-- Supabase 대시보드 > SQL Editor 에서 001·002 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 칸 이름은 docs/api.md 의 Oreum 모양과 같습니다.
-- 표고·비고·형태·주소는 공공데이터(제주특별자치도_오름현황)에서 옵니다. (data/public/README.md)

create table if not exists public.oreums (
  id               text primary key,                   -- 주소에 쓰는 영문 이름 (예: saebyeol)
  name             text not null,                      -- 새별오름
  region           text not null,                      -- 시 + 읍·면·동 (예: 제주시 애월읍)
  area             text not null,                      -- 동 · 서 · 남 · 북 · 중산간
  address          text not null default '',           -- 공공데이터의 소재지
  lat              double precision not null,
  lng              double precision not null,
  elevation        double precision not null,          -- 표고(m): 바다 수면에서 정상까지
  relative_height  double precision not null,          -- 비고(m): 기슭에서 정상까지 (실제로 오르는 높이)
  shape            text not null default '',           -- 형태: 말굽형 · 원추형 · 원형 · 복합형
  minutes          int  not null,                      -- 왕복 탐방 시간(분)
  difficulty       text not null check (difficulty in ('easy', 'normal', 'hard')),
  summary          text not null default '',           -- 한 줄 소개
  description      text not null default '',           -- 긴 소개 글
  image_url        text,
  image_credit     text,                               -- 사진 저작자 · 라이선스
  image_source_url text,                               -- 사진 원본 설명 쪽 주소
  parking          boolean not null default false,
  toilet           boolean not null default false,
  restricted       boolean not null default false,     -- 휴식년(출입 금지)
  updated_at       timestamptz not null default now()
);

create index if not exists oreums_area_idx on public.oreums (area);

-- 보안: spots 와 같이 RLS 를 켜고 정책을 만들지 않습니다. 우리 서버(service_role)만 읽습니다.
alter table public.oreums enable row level security;
revoke all on public.oreums from anon, authenticated;
grant  all on public.oreums to service_role;
