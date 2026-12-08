// 서버 부르기 (lib/api/api_client.dart): 응답 모양 읽기와, 서버가 꺼졌거나 오류일 때의 한국어 메시지.

import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/config.dart';
import 'package:jeju_hanbakwi/models/oreum.dart';
import 'package:jeju_hanbakwi/models/review.dart';
import 'package:jeju_hanbakwi/models/sun_times.dart';

import 'support.dart';

/// 한글이 깨지지 않도록 UTF-8 로 응답을 만들어 주는 도우미.
http.Response jsonResponse(Object body, [int status = 200]) => http.Response.bytes(
      utf8.encode(jsonEncode(body)),
      status,
      headers: {'content-type': 'application/json; charset=utf-8'},
    );

void main() {
  test('postChat: POST /chat 에 대화를 보내고 답 · 오름 · 링크를 읽는다, 503 은 쉬는 중 안내', () async {
    late http.Request seen;
    var status = 200;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req;
        return status == 200
            ? jsonResponse({
                'reply': '「다랑쉬」 좋아요',
                'oreums': [
                  {'id': 86, 'name': '다랑쉬'},
                ],
                'links': [
                  {'title': '유튜브에서 다랑쉬오름 영상 찾기', 'url': 'https://www.youtube.com/results?search_query=x'},
                ],
              })
            : jsonResponse({'detail': '…'}, status);
      }),
    );
    final turn = await api.postChat([
      {'role': 'user', 'text': '다랑쉬 어때?'},
    ]);
    expect((seen.method, seen.url.toString()), ('POST', 'http://fake/chat'));
    expect(jsonDecode(seen.body), {
      'messages': [
        {'role': 'user', 'text': '다랑쉬 어때?'},
      ],
    });
    expect((turn.text, turn.oreums.single.id, turn.links.single.title), ('「다랑쉬」 좋아요', 86, '유튜브에서 다랑쉬오름 영상 찾기'));

    status = 503;
    await expectLater(
      api.postChat([
        {'role': 'user', 'text': '안녕'},
      ]),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', '챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.')),
    );
    expect(seen.headers.containsKey('X-Gemini-Key'), isFalse);

    // 본인 키는 머리글로, 거절(400)은 키 확인 안내
    status = 400;
    await expectLater(
      api.postChat([
        {'role': 'user', 'text': '안녕'},
      ], apiKey: 'my-key'),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 400)),
    );
    expect(seen.headers['X-Gemini-Key'], 'my-key');
  });

  test('getOreums: GET /oreums 의 items 를 읽고 snake_case 를 바꾼다', () async {
    late Uri seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req.url;
        return jsonResponse({
          'items': [oreumJson(), oreumJson(id: 3, name: '가메옥', lat: null, lng: null, difficulty: 'easy')],
          'total': 2,
        });
      }),
    );
    final list = await api.getOreums();
    expect(seen.toString(), 'http://fake/oreums');
    expect(list, hasLength(2));
    final o = list.first;
    expect(o.name, '다랑쉬');
    expect(o.relativeHeight, 227.0);
    expect(o.trailKm, 1.7);
    expect(o.difficulty, Difficulty.hard);
    expect(o.locationSource, LocationSource.public);
    expect(o.parking, isNull);
    expect(o.toilet, isTrue);
    expect(o.hasLocation, isTrue);
    expect(list.last.hasLocation, isFalse);
    expect(list.last.locationSource, isNull);
  });

  test('getOreumCourses: 단계 → 쪽 → 오름', () async {
    final api = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => jsonResponse(coursesJson())));
    final levels = await api.getOreumCourses();
    expect([for (final l in levels) l.difficulty], Difficulty.values);
    expect(levels.first.areas.first.area, '동');
    final first = levels.first.areas.first.oreums.first;
    expect((first.name, first.minutes, first.hasLocation), ('가메옥', 10, false));
  });

  test('서버가 꺼져 있으면 연결 안내, 오류면 상태 번호를 담은 안내', () async {
    final down = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => throw http.ClientException('끊김')));
    await expectLater(
      down.getOreums(),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', contains('서버에 연결하지 못했어요'))),
    );
    final broken = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => jsonResponse({'detail': 'x'}, 500)));
    await expectLater(
      broken.getOreums(),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 500)),
    );
  });

  test('getSunTimes: GET /sun-times 의 days 를 읽고, 날씨 서비스가 멈추면(503) 오류', () async {
    late Uri seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req.url;
        return jsonResponse({'days': [sunDayJson()]});
      }),
    );
    final days = await api.getSunTimes();
    expect(seen.toString(), 'http://fake/sun-times');
    final d = days.single;
    expect((d.date, d.sunrise, d.sunset), ('2026-12-02', '07:21', '17:24'));
    expect((d.sunriseWeather.sky, d.sunriseWeather.label, d.sunriseWeather.tempC), (SkyWeather.clear, '맑음', 3.1));
    expect(d.sunsetWeather.sky, SkyWeather.cloudy);

    final down = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => jsonResponse({'detail': 'x'}, 503)));
    await expectLater(down.getSunTimes(), throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 503)));
  });

  test('모르는 난이도 값이 와도 죽지 않고 보통으로 본다', () {
    expect(Oreum.fromJson(oreumJson(difficulty: 'unknown')).difficulty, Difficulty.normal);
  });

  group('resolveApiUrl', () {
    test('비어 있으면 크롬은 localhost, 에뮬레이터는 10.0.2.2', () {
      expect(resolveApiUrl('', isWeb: true), 'http://localhost:8000');
      expect(resolveApiUrl('', isWeb: false), 'http://10.0.2.2:8000');
    });

    test('크롬에서는 10.0.2.2 를 localhost 로, 끝의 / 는 뗀다', () {
      expect(resolveApiUrl('http://10.0.2.2:8000/', isWeb: true), 'http://localhost:8000');
      expect(resolveApiUrl('http://10.0.2.2:8000', isWeb: false), 'http://10.0.2.2:8000');
      expect(resolveApiUrl('https://api.example.com/', isWeb: true), 'https://api.example.com');
    });
  });
  test('deleteMe: DELETE /me 에 토큰 · 구글 토큰 머리글, 401 · 502 · 서버 꺼짐은 한국어 안내', () async {
    late http.Request seen;
    var status = 200;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req;
        if (status == 0) throw Exception('down');
        return jsonResponse(status == 200 ? {'google_disconnected': true} : {'detail': '…'}, status);
      }),
    );
    expect(await api.deleteMe('tok', googleToken: 'g'), isTrue);
    expect((seen.method, seen.url.path, seen.headers['Authorization'], seen.headers['X-Google-Token']), ('DELETE', '/me', 'Bearer tok', 'g'));
    await api.deleteMe('tok');
    expect(seen.headers.containsKey('X-Google-Token'), isFalse);
    status = 401;
    await expectLater(api.deleteMe('tok'), throwsA(predicate((e) => '$e'.contains('다시 로그인'))));
    status = 502;
    await expectLater(api.deleteMe('tok'), throwsA(predicate((e) => '$e'.contains('(502)'))));
    status = 0;
    await expectLater(api.deleteMe('tok'), throwsA(predicate((e) => '$e'.contains('서버에 연결하지 못했어요'))));
  });

  test('완등: 토큰을 머리글로 GET · PUT · DELETE /me/summits, 204 는 본문 없음, 401 은 다시 로그인 안내', () async {
    final seen = <String>[];
    var status = 200;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen.add('${req.method} ${req.url.path} ${req.headers['Authorization']}');
        if (status == 401) return jsonResponse({'detail': '…'}, 401);
        if (req.method == 'DELETE') return http.Response('', 204);
        if (req.method == 'PUT') return jsonResponse({'oreum_id': 86, 'created_at': '2026-12-04T03:00:00+00:00'});
        return jsonResponse([
          {'oreum_id': 86, 'created_at': '2026-12-04T03:00:00+00:00'},
        ]);
      }),
    );
    expect((await api.getSummits('t')).single.oreumId, 86);
    expect((await api.putSummit('t', 86)).createdAt, '2026-12-04T03:00:00+00:00');
    await api.deleteSummit('t', 86);
    expect(seen, ['GET /me/summits Bearer t', 'PUT /me/summits/86 Bearer t', 'DELETE /me/summits/86 Bearer t']);

    status = 401;
    await expectLater(
      api.getSummits('old'),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', '서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.')),
    );
  });

  test('리뷰: 공개 목록, 내 리뷰(404 는 null), 쓰기는 multipart(글 · 남길 사진 · 새 사진), 규칙 위반은 서버 문구', () async {
    final seen = <http.BaseRequest>[];
    var putStatus = 200;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient.streaming((req, body) async {
        seen.add(req);
        final bytes = await body.toBytes();
        http.Response res;
        if (req.url.path == '/oreums/86/reviews') {
          res = http.Response.bytes(utf8.encode(jsonEncode([reviewJson(oreumId: 86)])), 200,
              headers: {'content-type': 'application/json; charset=utf-8', 'x-total-count': '75'});
        } else if (req.method == 'GET') {
          res = jsonResponse({'detail': '아직 리뷰를 쓰지 않았어요.'}, 404);
        } else if (req.method == 'DELETE') {
          res = http.Response('', 204);
        } else {
          // 보낸 본문에 칸 이름이 들어 있는지 확인
          final text = latin1.decode(bytes);
          expect(text, contains('name="body"'));
          expect('name="keep"'.allMatches(text).length, 2);
          expect(text, contains('name="photos"; filename="photo-1.jpg"'));
          res = putStatus == 200 ? jsonResponse(reviewJson(oreumId: 86)) : jsonResponse({'detail': '리뷰는 10~500자로 써 주세요.'}, putStatus);
        }
        return http.StreamedResponse(Stream.value(res.bodyBytes), res.statusCode, headers: res.headers);
      }),
    );
    final page = await api.getReviewPage(86, offset: 30);
    expect(page.list.single.oreumId, 86);
    expect(page.total, 75);
    expect(seen.first.url.query, 'limit=30&offset=30');
    expect(await api.getMyReview('t', 86), isNull);
    const draft = ReviewDraft(body: '억새가 바람에 반짝여요.', keep: ['https://x/a.jpg', 'https://x/b.jpg'], photos: [[0xff, 0xd8, 0xff]]);
    expect((await api.saveReview('t', 86, draft)).body, '억새가 바람에 반짝여요.');
    expect((seen.last.method, seen.last.headers['Authorization']), ('PUT', 'Bearer t'));
    putStatus = 422;
    await expectLater(
      api.saveReview('t', 86, draft),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', '리뷰는 10~500자로 써 주세요.')),
    );
    await api.deleteReview('t', 86);
    expect(seen.last.url.path, '/me/reviews/86');
  });
}
