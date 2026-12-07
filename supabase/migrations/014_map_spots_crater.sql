-- 014_map_spots_crater.sql — 지도 추천 그림에 분화구(crater) 더하기
-- art 검사(check)를 다시 만듭니다. 그림 목록은 서버 schemas.MapSpotArt · 웹 lib/map-spots.ts 와 같아야 합니다.
-- 013(유채꽃)을 안 했어도 이것 하나로 유채꽃 · 분화구가 함께 들어갑니다. 여러 번 실행해도 안전합니다.
alter table public.map_spots drop constraint if exists map_spots_art_check;
alter table public.map_spots
  add constraint map_spots_art_check check (art in ('grass', 'horse', 'camellia', 'canola', 'crater', 'plane'));
