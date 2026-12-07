-- 010_oreums_hidden.sql — 관리자가 오름을 "숨기는" 칸
-- Supabase 대시보드 > SQL Editor 에서 009 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜 지우지 않고 숨기나: summits · reviews 가 oreums 를 on delete cascade 로 물고 있어서,
-- 오름을 지우면 사용자의 완등 · 리뷰가 함께 사라집니다. 숨기면 누구나 보는 목록에서만 빠지고 기록은 남습니다.
-- 서버를 새 코드로 켜기 전에 실행해야 합니다(새 서버는 이 칸으로 거릅니다).

alter table public.oreums add column if not exists hidden boolean not null default false;
