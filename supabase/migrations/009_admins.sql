-- 009_admins.sql — 관리자 이메일 목록
-- Supabase 대시보드 > SQL Editor 에서 008 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 주인 관리자(서버 설정 OWNER_EMAIL)는 이 표에 넣지 않습니다. 표가 비거나 잘못 지워져도 주인은 늘 관리자라
-- 관리자가 한 명도 없어 아무도 고칠 수 없는 상황을 막습니다.
-- 이메일은 소문자로만 넣습니다(서버가 소문자로 바꿔 비교).

create table if not exists public.admins (
  email      text primary key check (email = lower(email)),
  added_by   text not null default '',          -- 추가한 관리자의 이메일 (누가 넣었는지 남기려고)
  created_at timestamptz not null default now()
);

-- 화면은 이 표를 직접 읽거나 쓰지 않습니다. 서버(비밀 키)만 다룹니다.
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant  all on public.admins to service_role;
