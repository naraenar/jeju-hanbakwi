-- 006_reviews.sql — 오롬: 오름 리뷰 (모두에게 공개, 완등한 오름에만 한 사람당 하나)
-- Supabase 대시보드 > SQL Editor 에서 005 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 규칙을 DB 가 직접 지키게 합니다(서버 코드에 실수가 있어도 깨지지 않게):
--   · 완등한 오름에만: (user_id, oreum_id) 가 summits 의 한 줄을 가리킴
--   · 완등을 취소하면(또는 탈퇴로 완등 기록이 지워지면) 리뷰도 함께 지움: on delete cascade
--   · 한 사람당 하나: unique (user_id, oreum_id)
--   · 글 10~500자, 사진 최대 3장
-- 쓴 사람의 닉네임 · 아이콘은 쓸 때의 값을 함께 적어 둡니다(공개 목록에서 남의 계정 정보를 매번 읽지 않으려고).

create table if not exists public.reviews (
  id               bigint generated always as identity primary key,
  user_id          uuid   not null,
  oreum_id         int    not null,
  body             text   not null check (char_length(body) between 10 and 500),
  photos           text[] not null default '{}' check (cardinality(photos) <= 3),   -- Storage 안의 사진 경로 (다음 단계)
  author_nickname  text   not null,
  author_icon      text   not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, oreum_id),
  foreign key (user_id, oreum_id) references public.summits (user_id, oreum_id) on delete cascade
);

-- 오름 상세에서 그 오름의 리뷰를 최신순으로 읽기 위한 색인
create index if not exists reviews_oreum_idx on public.reviews (oreum_id, created_at desc);

-- 화면은 이 표를 직접 읽거나 쓰지 않습니다. 서버(비밀 키)만 다룹니다.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant  all on public.reviews to service_role;
