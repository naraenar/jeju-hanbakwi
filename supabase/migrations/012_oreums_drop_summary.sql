-- 012_oreums_drop_summary.sql — 오름 "한 줄 소개"(summary) 칸 없애기
-- 화면은 긴 소개(description)만 보여 주기로 해서, 쓰지 않는 칸을 지웁니다. 지운 글은 되돌릴 수 없습니다.
-- 꼭 summary 를 읽지 않는 새 서버(api)를 먼저 배포한 다음 실행하세요. 옛 서버는 이 칸을 찾다가 오류가 납니다.
-- 여러 번 실행해도 안전합니다(if exists).
alter table public.oreums drop column if exists summary;
