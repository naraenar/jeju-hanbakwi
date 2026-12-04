-- 005_summits.sql — 오롬: 완등(오름에 올랐다고 표시하는 스탬프)
-- Supabase 대시보드 > SQL Editor 에서 004 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 한 사람이 한 오름에 한 번만 표시합니다(기본 키가 user_id + oreum_id).
-- 탈퇴하면(auth.users 가 지워지면) 완등 기록도 함께 지워집니다(on delete cascade).
-- 다음 단계의 리뷰는 이 표를 가리켜, "완등한 오름에만 리뷰"와 "완등 취소 → 리뷰도 지움"을 DB 가 지키게 합니다.

create table if not exists public.summits (
  user_id     uuid not null references auth.users (id) on delete cascade,
  oreum_id    int  not null references public.oreums (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, oreum_id)
);

-- 내 완등 목록을 최근 순으로 읽기 위한 색인
create index if not exists summits_user_idx on public.summits (user_id, created_at desc);

-- 화면은 이 표를 직접 읽거나 쓰지 않습니다. 서버(비밀 키)만 다룹니다. (001 의 찜 · 일정과 같은 규칙)
alter table public.summits enable row level security;
revoke all on public.summits from anon, authenticated;
grant  all on public.summits to service_role;
