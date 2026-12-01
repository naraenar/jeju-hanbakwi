# OpenStreetMap 봉우리 위치

`jeju-peaks.json` 은 OpenStreetMap 에서 받은 제주 봉우리(산·오름) 403곳의 이름 · 높이 · 위치입니다.
`python data/fetch_osm_peaks.py` 로 다시 받을 수 있고, 받은 날짜는 파일 안 `fetched` 에 있습니다.

- **왜 쓰나:** 공공데이터 「오름현황」에는 위도·경도가 없어서, 공공데이터만으로는 368곳 중 110곳만 지도에 그릴 수 있습니다.
- **어떻게 쓰나:** `make_oreum_seed.py` 가 공공데이터에 위치가 없는 오름만, 이름이 같고 OSM 높이가 공공데이터 표고와 20m 안으로 맞는 봉우리가 **딱 한 곳**일 때 그 위치를 씁니다. (137곳)
- **저작권:** © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/). 이 위치를 쓰는 화면에는 출처를 보여 줍니다.
- 더 정확한 공공데이터 위치(예: 제주데이터허브 「오름 위치 정보」)가 생기면 DB 의 `location_source = 'osm'` 인 줄만 골라 바꾸면 됩니다.
