// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.
// 웹에서 같은 일을 하는 곳은 web/src/lib/api.ts 입니다.

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/chat.dart';
import '../models/oreum.dart';
import '../models/review.dart';
import '../models/summit.dart';
import '../models/sun_times.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 한국어 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 서버(FastAPI)와 통하는 **유일한 문**. docs/api.md 의 주소를 하나씩 메서드로 만들었습니다.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  final http.Client _client;
  final String baseUrl;

  ApiClient({http.Client? client, String? baseUrl})
      : _client = client ?? http.Client(),
        baseUrl = baseUrl ?? Config.apiUrl;

  /// 오름 전체 (GET /oreums). 쪽을 나누지 않고 368곳을 한 번에 받아, 검색 · 추천은 앱에서 합니다(웹과 같음).
  Future<List<Oreum>> getOreums() async {
    final json = await _get('/oreums') as Map<String, dynamic>;
    return [for (final o in (json['items'] as List? ?? const [])) Oreum.fromJson(o as Map<String, dynamic>)];
  }

  /// 난이도별 코스 (GET /oreum-courses)
  Future<List<CourseLevel>> getOreumCourses() async {
    final json = await _get('/oreum-courses') as Map<String, dynamic>;
    return [for (final l in (json['levels'] as List? ?? const [])) CourseLevel.fromJson(l as Map<String, dynamic>)];
  }

  /// 오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨 (GET /sun-times). 날씨 서비스가 멈추면 서버가 503 을 줍니다.
  Future<List<SunDayTimes>> getSunTimes() async {
    final json = await _get('/sun-times') as Map<String, dynamic>;
    return [for (final d in (json['days'] as List? ?? const [])) SunDayTimes.fromJson(d as Map<String, dynamic>)];
  }

  /// 오름 챗봇 (POST /chat). 대화는 서버에 저장되지 않아 앱이 들고 있다가 통째로 보냅니다.
  /// Gemini 가 검색까지 하면 느릴 수 있어 60초까지 기다립니다.
  Future<ChatTurn> postChat(List<Map<String, String>> messages, {String? apiKey}) async {
    final http.Response response;
    try {
      response = await _client
          .post(
            Uri.parse('$baseUrl/chat'),
            // 본인 키가 있으면 머리글로 보냅니다. 서버는 이 키로만 Gemini 를 부르고 저장하지 않습니다 (docs/api.md)
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
              if (apiKey != null) 'X-Gemini-Key': apiKey,
            },
            body: jsonEncode({'messages': messages}),
          )
          .timeout(const Duration(seconds: 60));
    } catch (_) {
      throw const ApiException('서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.');
    }
    if (response.statusCode == 503) {
      throw const ApiException('챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.', statusCode: 503);
    }
    if (response.statusCode == 400) {
      throw const ApiException('입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요.', statusCode: 400);
    }
    return ChatTurn.fromReply(_decode(response) as Map<String, dynamic>);
  }

  /// 탈퇴 (DELETE /me). 지울 사람은 토큰으로만 정합니다. 구글 토큰이 있으면 서버가 구글 연결도 끊습니다.
  /// 구글 연결까지 끊었으면 true. 웹 lib/api.ts 의 deleteMe 와 같은 문구.
  Future<bool> deleteMe(String token, {String? googleToken}) async {
    final http.Response response;
    try {
      response = await _client.delete(Uri.parse('$baseUrl/me'), headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer $token',
        if (googleToken != null) 'X-Google-Token': googleToken,
      }).timeout(const Duration(seconds: 30));
    } catch (_) {
      throw const ApiException('서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
    // 401 은 토큰이 만료됐을 때도, 서버가 다른 Supabase 를 보고 있어 토큰을 확인하지 못할 때도 납니다
    if (response.statusCode == 401) {
      throw const ApiException('서버가 로그인 정보를 확인하지 못했어요. 다시 로그인한 뒤 시도해 주세요.', statusCode: 401);
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException('탈퇴를 처리하지 못했어요 (${response.statusCode}). 잠시 뒤 다시 시도해 주세요.', statusCode: response.statusCode);
    }
    final body = _decode(response);
    return body is Map && body['google_disconnected'] == true;
  }

  /// 내가 완등한 오름 (GET /me/summits, 최근 순)
  Future<List<Summit>> getSummits(String token) async {
    final json = await _auth('GET', '/me/summits', token) as List;
    return [for (final s in json) Summit.fromJson(s as Map<String, dynamic>)];
  }

  /// 완등 표시 (PUT /me/summits/{id}). 이미 했으면 처음 표시한 것을 돌려받습니다
  Future<Summit> putSummit(String token, int oreumId) async =>
      Summit.fromJson(await _auth('PUT', '/me/summits/$oreumId', token) as Map<String, dynamic>);

  /// 완등 취소 (DELETE /me/summits/{id}). 그 오름의 내 리뷰 · 사진도 서버가 함께 지웁니다
  Future<void> deleteSummit(String token, int oreumId) => _auth('DELETE', '/me/summits/$oreumId', token);

  /// 내가 쓴 리뷰 전부 (GET /me/reviews, 최신순). 오름 이름은 없어서 화면이 오름 목록에서 찾습니다
  Future<List<Review>> getMyReviews(String token) async {
    final json = await _auth('GET', '/me/reviews', token) as List;
    return [for (final r in json) Review.fromJson(r as Map<String, dynamic>)];
  }

  /// 그 오름의 리뷰 한 묶음 (GET /oreums/{id}/reviews?limit=&offset=, 로그인 없이, 최신순)과 전체 개수.
  /// 전체 개수는 응답 머리글 X-Total-Count — 머리글이 없는 옛 서버면 받은 데까지만 있는 것으로 봅니다 (웹 fetchReviewPage 와 같음)
  Future<ReviewPage> getReviewPage(int oreumId, {int offset = 0, int limit = reviewPageSize}) async {
    final uri = Uri.parse('$baseUrl/oreums/$oreumId/reviews?limit=$limit&offset=$offset');
    final http.Response response;
    try {
      response = await _client.get(uri, headers: {'Accept': 'application/json'}).timeout(const Duration(seconds: 30));
    } catch (_) {
      throw const ApiException('서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.');
    }
    final json = _decode(response) as List;
    final list = [for (final r in json) Review.fromJson(r as Map<String, dynamic>)];
    // http 패키지는 머리글 이름을 소문자로 줍니다
    final total = int.tryParse(response.headers['x-total-count'] ?? '') ?? offset + list.length;
    return ReviewPage(list, total);
  }

  /// 그 오름에 내가 쓴 리뷰 (GET /me/reviews/{id}). 아직 안 썼으면(404) null
  Future<Review?> getMyReview(String token, int oreumId) async {
    try {
      return Review.fromJson(await _auth('GET', '/me/reviews/$oreumId', token) as Map<String, dynamic>);
    } on ApiException catch (e) {
      if (e.statusCode == 404) return null;
      rethrow;
    }
  }

  /// 리뷰 쓰기 · 고치기 (PUT /me/reviews/{id}, multipart/form-data — 사진 파일을 함께 보내서).
  /// 규칙 위반(422) · 완등 안 함(409) · 사진 올리기 실패(502)는 서버 문구를 그대로 던집니다 (웹 saveReview 와 같음)
  Future<Review> saveReview(String token, int oreumId, ReviewDraft draft) async {
    final request = http.MultipartRequest('PUT', Uri.parse('$baseUrl/me/reviews/$oreumId'))
      ..headers.addAll({'Accept': 'application/json', 'Authorization': 'Bearer $token'})
      ..fields['body'] = draft.body;
    // 같은 이름(keep)을 여러 번 보내야 해서 fields(지도) 대신 files 처럼 하나씩 붙입니다
    for (final url in draft.keep) {
      request.files.add(http.MultipartFile.fromString('keep', url));
    }
    for (var i = 0; i < draft.photos.length; i++) {
      // 사진 종류는 서버가 파일 앞부분(JPEG · PNG · WebP 표시)으로 확인합니다
      request.files.add(http.MultipartFile.fromBytes('photos', draft.photos[i], filename: 'photo-${i + 1}.jpg'));
    }
    final http.Response response;
    try {
      // 사진을 올리느라 오래 걸릴 수 있어 60초까지
      response = await http.Response.fromStream(await _client.send(request).timeout(const Duration(seconds: 60)));
    } catch (_) {
      throw const ApiException('서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
    if (response.statusCode == 401) {
      throw const ApiException('서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.', statusCode: 401);
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(_detail(response) ?? '리뷰를 올리지 못했어요 (${response.statusCode}).', statusCode: response.statusCode);
    }
    return Review.fromJson(_decode(response) as Map<String, dynamic>);
  }

  /// 내 리뷰 지우기 (DELETE /me/reviews/{id}). 사진도 서버가 함께 지웁니다
  Future<void> deleteReview(String token, int oreumId) => _auth('DELETE', '/me/reviews/$oreumId', token);

  /// 서버가 준 한국어 오류(detail)가 있으면 그 문구
  String? _detail(http.Response response) {
    try {
      final body = jsonDecode(utf8.decode(response.bodyBytes));
      if (body is Map && body['detail'] is String) return body['detail'] as String;
    } catch (_) {
      // 본문이 JSON 이 아니면 null
    }
    return null;
  }

  /// 로그인이 필요한 주소(/me/...)를 부릅니다. 사람은 토큰으로만 정합니다 (웹 lib/api.ts 의 authRequest 와 같은 문구)
  Future<dynamic> _auth(String method, String path, String token) async {
    final http.Response response;
    try {
      final request = http.Request(method, Uri.parse('$baseUrl$path'))
        ..headers.addAll({'Accept': 'application/json', 'Authorization': 'Bearer $token'});
      response = await http.Response.fromStream(await _client.send(request).timeout(const Duration(seconds: 30)));
    } catch (_) {
      throw const ApiException('서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
    if (response.statusCode == 401) {
      throw const ApiException('서버가 로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.', statusCode: 401);
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException('서버가 오류를 돌려줬어요 (${response.statusCode}). 잠시 뒤 다시 시도해 주세요.', statusCode: response.statusCode);
    }
    // 204(지우기)는 본문이 없습니다
    return response.bodyBytes.isEmpty ? null : _decode(response);
  }

  Future<dynamic> _get(String path) async {
    final uri = Uri.parse('$baseUrl$path');
    final http.Response response;
    try {
      response = await _client.get(uri, headers: {'Accept': 'application/json'}).timeout(const Duration(seconds: 30));
    } catch (_) {
      // 서버가 꺼져 있거나 주소가 틀린 경우. 앱이 죽지 않고 안내 문구를 보여 주게 합니다.
      throw const ApiException('서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.');
    }
    return _decode(response);
  }

  dynamic _decode(http.Response response) {
    // 한글이 깨지지 않도록 바이트를 직접 UTF-8 로 풉니다.
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      try {
        return jsonDecode(text);
      } catch (_) {
        throw const ApiException('서버의 응답을 읽지 못했어요.');
      }
    }
    throw ApiException('서버가 오류를 돌려줬어요 (${response.statusCode}).', statusCode: response.statusCode);
  }

  void close() => _client.close();
}
