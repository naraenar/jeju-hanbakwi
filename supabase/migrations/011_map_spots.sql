-- 011_map_spots.sql — 지도 위 장식(억새 · 말 · 동백꽃 · 비행기)을 누르면 뜨는 오름 추천
-- Supabase 대시보드 > SQL Editor 에서 010 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜 표로 옮기나: 전에는 화면 코드(brand.ts)에 4곳이 박혀 있어 고치려면 배포해야 했습니다.
-- 이제 관리자가 /admin 에서 넣고 고칩니다. 그림은 화면에 미리 그려 둔 네 가지 중에서만 고릅니다.

create table if not exists public.map_spots (
  id         bigint generated always as identity primary key,
  art        text not null check (art in ('grass', 'horse', 'camellia', 'plane')),
  -- 오름은 지우지 않고 숨기므로(010) 보통 cascade 가 일어나지 않지만, 혹시 지워지면 추천도 함께 지웁니다
  oreum_id   int  not null references public.oreums (id) on delete cascade,
  tag        text not null,
  title      text not null,
  body       text not null,
  tip        text not null,
  created_at timestamptz not null default now()
);

-- 비행기는 공항으로 날아오는 한 대뿐이라 하나만 (서버도 409 로 막지만, 두 관리자가 동시에 넣는 경우까지 DB 가 막음)
create unique index if not exists map_spots_one_plane on public.map_spots (art) where art = 'plane';

alter table public.map_spots enable row level security;
revoke all on public.map_spots from anon, authenticated;
grant  all on public.map_spots to service_role;

-- 전에 화면에 있던 4곳. 같은 그림 · 같은 오름이 이미 있으면 넣지 않습니다(다시 실행해도 두 번 들어가지 않게)
insert into public.map_spots (art, oreum_id, tag, title, body, tip)
select v.art, o.id, v.tag, v.title, v.body, v.tip
from (values
  ('grass', '용눈이오름', '억새 산책 추천', '용눈이오름에 억새 보러 가요',
   '부드러운 곡선 능선을 따라 가을부터 겨울까지 은빛 억새가 바람에 일렁여요. 꼭대기에서는 다랑쉬오름과 성산일출봉이 한눈에 보여요.',
   '완만한 길이라 왕복 1시간쯤이에요', 1),
  ('horse', '따라비', '조랑말 만나는 오름', '따라비오름에서 말 구경해요',
   '''오름의 여왕''이라 불리는 따라비는 굼부리 세 개가 이어진 능선이 아름다워요. 둘레 목장에서 풀을 뜯는 제주 조랑말도 만날 수 있어요.',
   '가을 억새도 좋아요 · 왕복 1시간쯤', 2),
  ('camellia', '사라봉', '동백꽃 산책 추천', '사라봉에 동백꽃 보러 가요',
   '제주항 바로 옆 동네 오름이에요. 겨울부터 이른 봄까지 붉은 동백꽃이 핀 길을 걷고, 꼭대기에서는 제주항 노을도 볼 수 있어요.',
   '산책길이라 30분이면 올라요', 3),
  ('plane', '도두봉', '비행기 구경 명소', '도두봉에서 이착륙 구경해요',
   '제주공항 바로 옆 바닷가 오름이에요. 꼭대기에 서면 머리 위로 비행기가 뜨고 내리는 모습이 아주 가까이 보여요.',
   '계단길이라 15분이면 올라요', 4)
) as v(art, name, tag, title, body, tip, ord)
-- 같은 이름의 오름이 여럿이면 연번이 가장 작은 곳 (이 4곳은 이름이 하나뿐)
join lateral (select id from public.oreums where name = v.name order by id limit 1) o on true
where not exists (select 1 from public.map_spots m where m.art = v.art and m.oreum_id = o.id)
  and not (v.art = 'plane' and exists (select 1 from public.map_spots m where m.art = 'plane'))
order by v.ord;
