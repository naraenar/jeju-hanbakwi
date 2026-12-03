// 검색 · 추천 · 필터 규칙 (lib/oreum_rules.dart). 웹의 web/src/lib/oreum.test.ts 와 같은 경우를 시험해,
// 웹과 앱이 같은 결과를 내는지 확인합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/oreum.dart';
import 'package:jeju_hanbakwi/oreum_rules.dart';

import 'support.dart';

List<String> names(Iterable<Oreum> list) => [for (final o in list) o.name];

void main() {
  group('normalize', () {
    test("띄어쓰기와 '오름'을 뺀다", () {
      expect(normalize('새별 오름'), '새별');
      expect(normalize(' 다랑쉬오름 '), '다랑쉬');
    });
  });

  group('searchOreums', () {
    final list = [
      oreumOf(id: 1, name: '다랑쉬', region: '제주시 구좌읍'),
      oreumOf(id: 2, name: '새별', region: '제주시 애월읍'),
      oreumOf(id: 3, name: '성산일출봉', region: '서귀포시 성산읍'),
      oreumOf(id: 4, name: '영주산', region: '서귀포시 성산읍'),
    ];

    test("이름 일부로 찾는다 ('오름' 붙여도 같다)", () {
      expect(names(searchOreums(list, '다랑')), ['다랑쉬']);
      expect(names(searchOreums(list, '새별오름')), ['새별']);
    });

    test('지역으로 찾고, 이름이 맞는 오름이 먼저 온다', () {
      expect(names(searchOreums(list, '성산')), ['성산일출봉', '영주산']);
      expect(names(searchOreums(list, '애월')), ['새별']);
    });

    test("빈 검색어나 '오름'만 쓰면 빈 목록, 맞는 게 없어도 빈 목록", () {
      expect(searchOreums(list, '  '), isEmpty);
      expect(searchOreums(list, '오름'), isEmpty);
      expect(searchOreums(list, '한라'), isEmpty);
    });
  });

  group('추천 (F4)', () {
    test('0~1점 쉬움만, 2~3점 보통까지, 4점 어려움까지', () {
      expect(allowedDifficulties(1), [Difficulty.easy]);
      expect(allowedDifficulties(3), [Difficulty.easy, Difficulty.normal]);
      expect(allowedDifficulties(4), Difficulty.values);
      expect(idealDifficulty(0), Difficulty.easy);
      expect(idealDifficulty(2), Difficulty.normal);
      expect(idealDifficulty(4), Difficulty.hard);
    });

    final list = [
      oreumOf(id: 1, name: '쉬움짧음', difficulty: 'easy', minutes: 20),
      oreumOf(id: 2, name: '쉬움김', difficulty: 'easy', minutes: 50),
      oreumOf(id: 3, name: '보통', difficulty: 'normal', minutes: 40),
      oreumOf(id: 4, name: '어려움', difficulty: 'hard', minutes: 90, area: '동', region: '제주시 구좌읍'),
      oreumOf(id: 5, name: '휴식년', difficulty: 'easy', minutes: 10, restricted: true),
    ];
    const base = Answers(condition: 1, fitness: 1, walk: WalkLimit.long, area: AreaChoice.any);

    test('피곤하고 체력이 약하면 쉬운 오름만, 짧은 순', () {
      final r = recommendOreums(list, base.copyWith(condition: 0, fitness: 0));
      expect(names(r.map((x) => x.oreum)), ['쉬움짧음', '쉬움김']);
    });

    test('보통 힘이면 보통 난이도가 먼저, 어려움은 빠진다', () {
      final r = recommendOreums(list, base);
      expect(r.first.oreum.name, '보통');
      expect(names(r.map((x) => x.oreum)), isNot(contains('어려움')));
    });

    test('힘이 넘치면 어려운 오름도 추천, 휴식년은 항상 빠진다', () {
      final r = recommendOreums(list, base.copyWith(condition: 2, fitness: 2));
      expect(r.first.oreum.name, '어려움');
      expect(names(recommendOreums(list, base.copyWith(condition: 0)).map((x) => x.oreum)), isNot(contains('휴식년')));
    });

    test('걸을 수 있는 시간과 지역으로 거른다', () {
      expect(names(recommendOreums(list, base.copyWith(walk: WalkLimit.min30)).map((x) => x.oreum)), ['쉬움짧음']);
      expect(
        names(recommendOreums(list, base.copyWith(condition: 2, fitness: 2, area: AreaChoice.east)).map((x) => x.oreum)),
        ['어려움'],
      );
      expect(recommendOreums(list, base.copyWith(area: AreaChoice.seogwipo)), isEmpty);
    });

    test('최대 3곳, 추천 이유가 붙는다', () {
      final r = recommendOreums(list, base.copyWith(condition: 2, fitness: 2));
      expect(r, hasLength(3));
      expect(r.first.reason, contains('왕복 약 90분'));
      expect(r.first.reason, startsWith('오늘 컨디션도 체력도 좋으셔서'));
    });

    test("추천 제목에서 '오름'을 떼어 '오롬'을 붙인다", () {
      expect(withoutOreumSuffix('새별오름'), '새별');
      expect(withoutOreumSuffix('다랑쉬'), '다랑쉬');
    });
  });

  group('상세 글자', () {
    test("편의 시설은 모르면 '정보 없음'", () {
      expect(facilityText(true), '있음');
      expect(facilityText(false), '없음');
      expect(facilityText(null), '정보 없음');
    });

    test('직접 넣은 위치에만 대략이라고 적는다', () {
      expect(locationNote(LocationSource.manual), '지도 위치는 대략의 위치예요');
      expect(locationNote(LocationSource.osm), isNull);
      expect(locationNote(LocationSource.public), isNull);
      expect(locationNote(null), isNull);
    });

  });

  // 웹 directions.test.ts 와 같은 다섯 경우
  group('길찾기 (카카오맵)', () {
    final darangshi = oreumOf(name: '다랑쉬', region: '제주시 구좌읍', lat: 33.475208, lng: 126.819862);
    final noPlace = oreumOf(name: '가메옥', region: '제주시 구좌읍', lat: null, lng: null);

    test('내 위치를 모르면 도착지만', () {
      expect(directionsUrl(darangshi).toString(),
          'https://map.kakao.com/link/to/%EB%8B%A4%EB%9E%91%EC%89%AC,33.475208,126.819862');
      expect(directionsUrl(darangshi, null), directionsUrl(darangshi));
    });

    test('제주 안의 내 위치가 있으면 출발지(내 위치) → 오름, 좌표는 위도, 경도', () {
      expect(Uri.decodeComponent(directionsUrl(darangshi, jejuCityHall).toString()),
          'https://map.kakao.com/link/from/내 위치,33.4996,126.5312/to/다랑쉬,33.475208,126.819862');
      expect(usesStart(darangshi, jejuCityHall), isTrue);
    });

    test('제주 밖의 위치는 출발지로 쓰지 않는다 (섬까지 길이 이어지지 않음)', () {
      expect(directionsUrl(darangshi, seoulCityHall), directionsUrl(darangshi));
      expect(usesStart(darangshi, seoulCityHall), isFalse);
    });

    test('오름 좌표가 없으면 지역 + 이름으로 찾기 (내 위치가 있어도)', () {
      expect(Uri.decodeComponent(directionsUrl(noPlace, jejuCityHall).toString()), 'https://map.kakao.com/?q=제주시 구좌읍 가메옥');
      expect(usesStart(noPlace, jejuCityHall), isFalse);
    });

    test('이름의 빈칸 · 쉼표는 주소에 넣을 수 있게 바꾼다', () {
      final url = directionsUrl(oreumOf(name: '거린(족은)오름, 동', lat: 33.475208, lng: 126.819862)).toString();
      expect(url, isNot(contains(' ')));
      expect(url, contains(',33.475208,126.819862'));
      expect(url.split('/to/')[1].split(','), hasLength(3));
    });
  });

  group('지도 필터', () {
    final easy = oreumOf(difficulty: 'easy');
    final hard = oreumOf(difficulty: 'hard');
    final restEasy = oreumOf(difficulty: 'easy', restricted: true);

    test('처음에는 세 난이도가 켜져 있고 휴식년은 꺼져 있다', () {
      expect(matchesMapFilter(easy, defaultMapFilters), isTrue);
      expect(matchesMapFilter(hard, defaultMapFilters), isTrue);
      expect(matchesMapFilter(restEasy, defaultMapFilters), isFalse);
    });

    test("켠 난이도만, 휴식년 오름은 '휴식년'이 켜졌을 때만", () {
      const on = {MapFilter.easy, MapFilter.restricted};
      expect(matchesMapFilter(easy, on), isTrue);
      expect(matchesMapFilter(hard, on), isFalse);
      expect(matchesMapFilter(restEasy, on), isTrue);
      expect(matchesMapFilter(restEasy, {MapFilter.easy}), isFalse);
    });

    test('눌러서 켜고 끄기 (원래 묶음은 그대로)', () {
      final off = toggleMapFilter(defaultMapFilters, MapFilter.normal);
      expect(off, {MapFilter.easy, MapFilter.hard});
      expect(defaultMapFilters.contains(MapFilter.normal), isTrue);
      expect(toggleMapFilter(off, MapFilter.normal), {MapFilter.easy, MapFilter.hard, MapFilter.normal});
    });

    test('오름 수 앞말', () {
      expect(mapFilterPrefix(defaultMapFilters), '');
      expect(mapFilterPrefix({}), '');
      expect(mapFilterPrefix({MapFilter.easy, MapFilter.normal}), '쉬움·보통 ');
      expect(mapFilterPrefix(MapFilter.values.reversed.toSet()), '쉬움·보통·어려움·휴식년 ');
    });
  });

  group('목록: 가까운 순', () {
    test('distanceKm: 성산일출봉 ~ 새별오름은 약 56km, 같은 자리는 0', () {
      const seongsan = (lat: 33.4581, lng: 126.9426);
      const saebyeol = (lat: 33.3664, lng: 126.3577);
      expect(distanceKm(seongsan, saebyeol), closeTo(55.3, 1.5));
      expect(distanceKm(seongsan, seongsan), 0);
    });

    test('byDistance: 내 위치를 알면 가까운 순, 위치 없는 오름은 맨 뒤', () {
      // 성산일출봉 바로 옆에서
      final list = byDistance(sampleOreums(), (lat: 33.46, lng: 126.94));
      expect(names(list.map((n) => n.oreum)), ['성산일출봉', '아끈다랑쉬', '다랑쉬', '새별', '가메옥']);
      expect(list.first.km, lessThan(1));
      expect(list.last.km, isNull);
    });

    test('byDistance: 내 위치를 모르면 가나다순, 거리는 비움', () {
      final list = byDistance(sampleOreums(), null);
      expect(names(list.map((n) => n.oreum)), ['다랑쉬', '새별', '성산일출봉', '아끈다랑쉬', '가메옥']);
      expect(list.every((n) => n.km == null), isTrue);
    });

    test('distanceText: 1km 안은 m, 그 위는 km', () {
      expect(distanceText(0.34), '300m');
      expect(distanceText(2.345), '2.3km');
    });
  });
}
