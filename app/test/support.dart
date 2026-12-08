// 테스트에서 함께 쓰는 도우미: 오름 JSON 만들기, 서버 없이 화면을 시험하는 가짜 ApiClient.

import 'dart:async';

import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/models/chat.dart';
import 'package:jeju_hanbakwi/models/oreum.dart';
import 'package:jeju_hanbakwi/models/review.dart';
import 'package:jeju_hanbakwi/models/summit.dart';
import 'package:jeju_hanbakwi/models/sun_times.dart';
import 'package:jeju_hanbakwi/storage/chat_store.dart';

/// 서버가 돌려주는 오름 한 곳 (docs/api.md 의 Oreum 모양)
Map<String, dynamic> oreumJson({
  int id = 86,
  String name = '다랑쉬',
  String region = '제주시 구좌읍',
  String area = '동',
  double? lat = 33.475208,
  double? lng = 126.819862,
  String difficulty = 'hard',
  int minutes = 60,
  bool restricted = false,
  String? locationSource = 'public',
}) =>
    {
      'id': id,
      'name': name,
      'city': region.split(' ').first,
      'region': region,
      'area': area,
      'address': '제주특별자치도 $region',
      'lat': lat,
      'lng': lng,
      'location_source': lat == null ? null : locationSource,
      'elevation': 382.4,
      'relative_height': 227.0,
      'area_m2': 800463.0,
      'shape': '원형',
      'description': '긴 소개 글',
      'image_url': null,
      'image_credit': null,
      'image_source_url': null,
      'parking': null,
      'toilet': true,
      'restricted': restricted,
      'difficulty': difficulty,
      'trail_km': 1.7,
      'minutes': minutes,
    };

Oreum oreumOf({
  int id = 1,
  String name = '새별',
  String region = '제주시 애월읍',
  String area = '서',
  String difficulty = 'easy',
  int minutes = 40,
  bool restricted = false,
  double? lat = 33.4,
  double? lng = 126.5,
}) =>
    Oreum.fromJson(oreumJson(
      id: id,
      name: name,
      region: region,
      area: area,
      difficulty: difficulty,
      minutes: minutes,
      restricted: restricted,
      lat: lat,
      lng: lng,
    ));

/// 화면 테스트용 오름 몇 곳: 동쪽 셋(다랑쉬 · 아끈다랑쉬 · 성산일출봉), 서쪽 하나(새별), 위치 없는 하나(가메옥)
List<Oreum> sampleOreums() => [
      oreumOf(id: 86, name: '다랑쉬', region: '제주시 구좌읍', area: '동', difficulty: 'hard', minutes: 60, lat: 33.475208, lng: 126.819862),
      oreumOf(id: 254, name: '아끈다랑쉬', region: '제주시 구좌읍', area: '동', difficulty: 'easy', minutes: 20, lat: 33.47413717, lng: 126.8306516),
      oreumOf(id: 300, name: '성산일출봉', region: '서귀포시 성산읍', area: '동', difficulty: 'normal', minutes: 50, lat: 33.4581, lng: 126.9426),
      oreumOf(id: 120, name: '새별', region: '제주시 애월읍', area: '서', difficulty: 'easy', minutes: 30, lat: 33.3664, lng: 126.3577),
      oreumOf(id: 3, name: '가메옥', region: '제주시 구좌읍', area: '동', difficulty: 'easy', minutes: 10, lat: null, lng: null),
    ];

Map<String, dynamic> coursesJson() => {
      'levels': [
        {
          'difficulty': 'easy',
          'label': '쉬움',
          'guide': '가볍게 걸어 오르는 오름이에요.',
          'total': 3,
          'areas': [
            {
              'area': '동',
              'oreums': [
                {'id': 3, 'name': '가메옥', 'region': '제주시 구좌읍', 'relative_height': 28.0, 'trail_km': 0.3, 'minutes': 10, 'has_location': false},
                {'id': 254, 'name': '아끈다랑쉬', 'region': '제주시 구좌읍', 'relative_height': 58.0, 'trail_km': 0.8, 'minutes': 20, 'has_location': true},
              ],
            },
            {
              'area': '서',
              'oreums': [
                {'id': 120, 'name': '새별', 'region': '제주시 애월읍', 'relative_height': 119.0, 'trail_km': 1.2, 'minutes': 30, 'has_location': true},
              ],
            },
          ],
        },
        {'difficulty': 'normal', 'label': '보통', 'guide': '조금 땀이 나요.', 'total': 1, 'areas': [
          {'area': '동', 'oreums': [
            {'id': 300, 'name': '성산일출봉', 'region': '서귀포시 성산읍', 'relative_height': 174.0, 'trail_km': 1.5, 'minutes': 50, 'has_location': true},
          ]},
        ]},
        {'difficulty': 'hard', 'label': '어려움', 'guide': '도전해 볼 만해요.', 'total': 1, 'areas': [
          {'area': '동', 'oreums': [
            {'id': 86, 'name': '다랑쉬', 'region': '제주시 구좌읍', 'relative_height': 227.0, 'trail_km': 1.7, 'minutes': 60, 'has_location': true},
          ]},
        ]},
      ],
    };

/// 서버가 돌려주는 하루치 해돋이 · 해넘이 (docs/api.md 의 GET /sun-times 모양)
Map<String, dynamic> sunDayJson({
  String date = '2026-12-02',
  String sunrise = '07:21',
  String sunset = '17:24',
  String riseSky = 'clear',
  String setSky = 'cloudy',
}) =>
    {
      'date': date,
      'sunrise': sunrise,
      'sunset': sunset,
      'sunrise_weather': {'sky': riseSky, 'label': riseSky == 'clear' ? '맑음' : '흐림', 'temp_c': 3.1},
      'sunset_weather': {'sky': setSky, 'label': setSky == 'clear' ? '맑음' : '흐림', 'temp_c': 9.4},
    };

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient. fail 을 켜면 서버가 꺼진 것처럼 오류를 냅니다.
class FakeApi extends ApiClient {
  FakeApi({List<Oreum>? oreums, this.fail = false})
      : oreums = oreums ?? sampleOreums(),
        super(baseUrl: 'http://fake');

  final List<Oreum> oreums;
  bool fail;
  int oreumCalls = 0;

  static const _down = ApiException('서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.');

  @override
  Future<List<Oreum>> getOreums() async {
    oreumCalls++;
    if (fail) throw _down;
    return oreums;
  }

  /// 해돋이 · 해넘이: sunFail 을 켜면 날씨 서비스가 멈춘 것처럼(503) 오류
  bool sunFail = false;
  List<Map<String, dynamic>> sunDays = [sunDayJson(), sunDayJson(date: '2026-12-03', sunrise: '07:22')];

  @override
  Future<List<SunDayTimes>> getSunTimes() async {
    if (fail || sunFail) throw const ApiException('서버가 오류를 돌려줬어요 (503).', statusCode: 503);
    return [for (final d in sunDays) SunDayTimes.fromJson(d)];
  }

  /// 오름 챗봇: 받은 대화를 기억하고 정한 답을 돌려줍니다. chatFail 을 켜면 Gemini 가 멈춘 것처럼(503)
  bool chatFail = false;
  final List<List<Map<String, String>>> chatRequests = [];
  Map<String, dynamic> chatReply = {
    'reply': '「새별」은 왕복 30분이라 가볍게 오르기 좋아요.',
    'oreums': [
      {'id': 120, 'name': '새별'},
    ],
    'links': [
      {'title': '네이버 블로그에서 새별오름 후기 찾기', 'url': 'https://search.naver.com/search.naver?where=blog&query=x'},
    ],
  };

  /// 질문마다 받은 본인 키 (없으면 null). 'wrong' 은 Gemini 가 거절한 키처럼 400
  final List<String?> chatKeys = [];

  @override
  Future<ChatTurn> postChat(List<Map<String, String>> messages, {String? apiKey}) async {
    chatRequests.add(messages);
    chatKeys.add(apiKey);
    if (fail || chatFail) throw const ApiException('챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.', statusCode: 503);
    if (apiKey == 'wrong') throw const ApiException('입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요.', statusCode: 400);
    return ChatTurn.fromReply(chatReply);
  }

  @override
  Future<List<CourseLevel>> getOreumCourses() async {
    if (fail) throw _down;
    return [for (final l in coursesJson()['levels'] as List) CourseLevel.fromJson(l as Map<String, dynamic>)];
  }

  /// 완등 기록 (서버에 있는 것처럼 들고 있음). summitFail 을 켜면 서버 오류(500)
  List<Summit> summits = [];
  bool summitFail = false;
  final List<String> summitCalls = [];

  @override
  Future<List<Summit>> getSummits(String token) async {
    summitCalls.add('GET $token');
    if (fail || summitFail) throw const ApiException('서버가 오류를 돌려줬어요 (500). 잠시 뒤 다시 시도해 주세요.', statusCode: 500);
    return summits;
  }

  @override
  Future<Summit> putSummit(String token, int oreumId) async {
    summitCalls.add('PUT $oreumId');
    if (summitFail) throw const ApiException('서버가 오류를 돌려줬어요 (500). 잠시 뒤 다시 시도해 주세요.', statusCode: 500);
    final saved = Summit(oreumId: oreumId, createdAt: '2026-12-04T03:00:00+00:00');
    summits = withSummit(summits, saved);
    return saved;
  }

  @override
  Future<void> deleteSummit(String token, int oreumId) async {
    summitCalls.add('DELETE $oreumId');
    if (summitFail) throw const ApiException('서버가 오류를 돌려줬어요 (500). 잠시 뒤 다시 시도해 주세요.', statusCode: 500);
    summits = withoutSummit(summits, oreumId);
  }

  /// 내 리뷰 (서버 모양 JSON). reviewFail 을 켜면 서버 오류(500)
  List<Map<String, dynamic>> myReviews = [];
  bool reviewFail = false;
  int myReviewCalls = 0;

  @override
  Future<List<Review>> getMyReviews(String token) async {
    myReviewCalls++;
    if (fail || reviewFail) throw const ApiException('서버가 오류를 돌려줬어요 (500). 잠시 뒤 다시 시도해 주세요.', statusCode: 500);
    return [for (final r in myReviews) Review.fromJson(r)];
  }

  /// 남이 쓴 리뷰 (공개 목록에 내 리뷰와 함께 나옴)
  List<Map<String, dynamic>> otherReviews = [];

  /// 마지막으로 보낸 쓰기 · 고치기
  ReviewDraft? lastDraft;
  final List<String> reviewCalls = [];

  /// 리뷰 묶음을 받은 offset 들 (맨 아래 불러오기 확인용)
  final List<int> reviewPageOffsets = [];

  @override
  Future<ReviewPage> getReviewPage(int oreumId, {int offset = 0, int limit = reviewPageSize}) async {
    if (fail || reviewFail) throw _down;
    reviewPageOffsets.add(offset);
    final all = [for (final r in [...myReviews, ...otherReviews]) if (r['oreum_id'] == oreumId) Review.fromJson(r)];
    return ReviewPage(all.skip(offset).take(limit).toList(), all.length);
  }

  @override
  Future<Review?> getMyReview(String token, int oreumId) async {
    if (fail || reviewFail) throw _down;
    for (final r in myReviews) {
      if (r['oreum_id'] == oreumId) return Review.fromJson(r);
    }
    return null;
  }

  @override
  Future<Review> saveReview(String token, int oreumId, ReviewDraft draft) async {
    reviewCalls.add('PUT $oreumId');
    lastDraft = draft;
    if (reviewFail) throw const ApiException('사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요.', statusCode: 502);
    if (!summits.any((s) => s.oreumId == oreumId)) {
      throw const ApiException('완등한 오름에만 리뷰를 쓸 수 있어요.', statusCode: 409);
    }
    final old = myReviews.where((r) => r['oreum_id'] == oreumId).firstOrNull;
    final saved = {
      ...reviewJson(id: 100 + oreumId, oreumId: oreumId, body: draft.body),
      'photos': [...draft.keep, for (var i = 0; i < draft.photos.length; i++) 'https://x/new-${i + 1}.jpg'],
      if (old != null) 'updated_at': '2026-12-05T03:00:00+00:00',
    };
    myReviews = old == null ? [saved, ...myReviews] : [for (final r in myReviews) r == old ? saved : r];
    return Review.fromJson(saved);
  }

  @override
  Future<void> deleteReview(String token, int oreumId) async {
    reviewCalls.add('DELETE $oreumId');
    if (reviewFail) throw const ApiException('서버가 오류를 돌려줬어요 (500). 잠시 뒤 다시 시도해 주세요.', statusCode: 500);
    myReviews = [for (final r in myReviews) if (r['oreum_id'] != oreumId) r];
  }
}

/// 서버가 돌려주는 리뷰 하나 (docs/api.md 의 Review 모양)
Map<String, dynamic> reviewJson({
  int id = 7,
  int oreumId = 120,
  String body = '억새가 바람에 반짝여요.',
  List<String> photos = const [],
  String nickname = '오름왕',
}) =>
    {
      'id': id,
      'oreum_id': oreumId,
      'nickname': nickname,
      'profile_icon': 'camellia',
      'body': body,
      'photos': photos,
      'created_at': '2026-12-04T03:00:00+00:00',
      'updated_at': '2026-12-04T03:00:00+00:00',
    };

/// 제주시청 (지도 안)과 서울시청 (지도 밖)
const LatLng jejuCityHall = (lat: 33.4996, lng: 126.5312);
const LatLng seoulCityHall = (lat: 37.5663, lng: 126.9779);

/// 가짜 위치 기능: 정해 둔 결과를 돌려주고, 몇 번 불렸는지 셉니다
class FakeLocator extends Locator {
  FakeLocator({this.result = (outcome: LocateOutcome.found, where: jejuCityHall), this.granted});

  LocateResult result;

  /// 이미 허용한 위치 (null 이면 허용 안 함)
  LatLng? granted;
  int locateCalls = 0;
  int grantedCalls = 0;
  int settingsCalls = 0;

  /// 휴대폰처럼 "설정 열기"가 되는지 (false 면 웹처럼 안내 글만)
  bool settingsAvailable = true;

  @override
  bool get canOpenSettings => settingsAvailable;

  @override
  Future<bool> openSettings() async {
    settingsCalls++;
    return true;
  }

  @override
  Future<LocateResult> locate() async {
    locateCalls++;
    return result;
  }

  @override
  Future<LatLng?> grantedLocation() async {
    grantedCalls++;
    return granted;
  }
}

/// 가짜 챗봇 저장소: 기기 대신 메모리에 적습니다
class FakeChatStore extends ChatStore {
  FakeChatStore([Map<String, String>? values]) : values = values ?? {};

  final Map<String, String> values;

  @override
  Future<String?> read(String name) async => values[name];

  @override
  Future<void> write(String name, String? value) async {
    if (value == null) {
      values.remove(name);
    } else {
      values[name] = value;
    }
  }
}

/// 가짜 로그인: 구글 화면 없이 [login] 으로 로그인한 것처럼 만듭니다
class FakeAuthGateway implements AuthGateway {
  FakeAuthGateway({AuthUser? user, this.opens = true}) : current = user;

  /// false 면 구글 화면을 열지 못한 것으로
  bool opens;
  int signInCalls = 0;
  int signOutCalls = 0;
  int checkCalls = 0;
  final _changes = StreamController<AuthUser?>.broadcast();

  @override
  AuthUser? current;

  @override
  bool get configured => true;

  @override
  Stream<AuthUser?> get changes => _changes.stream;

  /// 구글에서 돌아와 로그인된 것처럼
  void login(AuthUser user) {
    current = user;
    _changes.add(user);
  }

  @override
  Future<void> checkSession() async => checkCalls++;

  @override
  Future<bool> signInWithGoogle() async {
    signInCalls++;
    return opens;
  }

  /// false 면 저장이 실패한 것으로
  bool saves = true;
  final saved = <Map<String, String>>[];

  @override
  Future<bool> updateMetadata(Map<String, String> data) async {
    saved.add(data);
    if (!saves || current == null) return false;
    final user = current!;
    login(AuthUser(email: user.email, token: user.token, metadata: {...user.metadata, ...data}));
    return true;
  }

  @override
  Future<void> signOut() async {
    signOutCalls++;
    current = null;
    _changes.add(null);
  }

  int signOutLocalCalls = 0;

  @override
  Future<void> signOutLocal() async {
    signOutLocalCalls++;
    current = null;
    _changes.add(null);
  }

  /// 탈퇴 2단계: 구글 로그인을 한 번 더 하고 돌아온 것처럼 (새 구글 토큰이 실림)
  void returnFromGoogle({String googleToken = 'google-token'}) {
    final user = current!;
    login(AuthUser(email: user.email, token: user.token, metadata: user.metadata, googleToken: googleToken));
  }
}

/// 탈퇴 요청을 받는 가짜 서버 (실패하게도 만들 수 있음)
class FakeDeleteApi extends FakeApi {
  FakeDeleteApi({this.deleteFails = false, this.disconnects = true});
  bool deleteFails;
  bool disconnects;
  final deletes = <(String, String?)>[];

  @override
  Future<bool> deleteMe(String token, {String? googleToken}) async {
    deletes.add((token, googleToken));
    if (deleteFails) throw const ApiException('탈퇴를 처리하지 못했어요 (502). 잠시 뒤 다시 시도해 주세요.', statusCode: 502);
    return disconnects && googleToken != null;
  }
}

const testUser = AuthUser(email: 'tester@example.com', token: 'test-token', metadata: {'nickname': '오름왕', 'profile_icon': 'camellia'});

/// 1×1 투명 PNG (사진 고르기를 흉내 낼 때)
const transparentPng = <int>[
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, //
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
  0x89, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
  0x42, 0x60, 0x82,
];
