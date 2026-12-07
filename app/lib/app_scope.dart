import 'package:material_ui/material_ui.dart';

import 'api/api_client.dart';
import 'controllers/auth_controller.dart';
import 'controllers/my_reviews_controller.dart';
import 'controllers/summits_controller.dart';
import 'location/locator.dart';
import 'storage/chat_store.dart';

/// 하단 탭 이동과, 어떤 오름의 상세를 열지 들고 있는 작은 컨트롤러.
/// 목록 탭에서 오름을 고르면 지도 탭으로 옮겨 그 오름 상세를 엽니다 (웹에서 지도 쪽으로 스크롤하는 것과 같음).
class ShellController extends ChangeNotifier {
  int tab = 0;

  /// 상세가 열린 오름 id 들. 묶음 아이콘을 누르면 여럿, 목록 · 추천 · 코스에서 고르면 하나. 비어 있으면 닫힘
  List<int> selectedIds = const [];

  /// 추천에서 열었을 때 보여 줄 추천 이유
  String? reason;

  /// 상세를 열어 달라는 요청 번호. 같은 오름을 다시 골라도 새 요청으로 알 수 있게 올립니다.
  int openRequest = 0;

  void goTab(int index) {
    if (tab == index) return;
    tab = index;
    notifyListeners();
  }

  /// 오름 상세 열기 (지도 탭으로 옮김)
  void open(List<int> ids, {String? reason}) {
    selectedIds = ids;
    this.reason = reason;
    tab = 0;
    openRequest++;
    notifyListeners();
  }

  void close() {
    if (selectedIds.isEmpty) return;
    selectedIds = const [];
    reason = null;
    notifyListeners();
  }
}

/// 화면 어디서든 api 와 탭 컨트롤러를 꺼내 쓰게 해 주는 통로.
/// (provider 같은 패키지 없이 Flutter 기본 InheritedWidget 만 씁니다.)
class AppScope extends InheritedWidget {
  const AppScope({super.key, required this.api, required this.shell, required this.clock, required this.locator, this.chatStore = const ChatStore(), required this.auth, required this.summits, required this.myReviews, required super.child});

  final ApiClient api;
  final ShellController shell;

  /// 지금 시각 (일출 · 일몰 명소 추천). 테스트에서 정한 시각을 넣으려고 밖에서 받습니다
  final DateTime Function() clock;

  /// 휴대폰 · 웹의 위치 기능 (테스트에서는 가짜)
  final Locator locator;

  /// 챗봇 횟수 · 본인 키를 적어 두는 곳 (테스트에서는 가짜)
  final ChatStore chatStore;

  /// 로그인 상태 (닉네임 · 아이콘 · 서버에 보낼 토큰)
  final AuthController auth;

  /// 내 완등 기록 (상세의 완등 버튼)
  final SummitsController summits;

  /// 내가 쓴 리뷰 (목록 탭의 "내 리뷰")
  final MyReviewsController myReviews;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위젯 트리에 없어요.');
    return scope!;
  }

  // 안에 든 객체들은 바뀌지 않으므로 다시 그릴 필요가 없습니다.
  @override
  bool updateShouldNotify(AppScope oldWidget) => false;
}
