// 앱의 기본 틀: 머리글(로고) + 하단 탭(지도 · 목록 · 마이 메뉴).
// 목록은 내 위치에서 가까운 순 + 검색, 마이 메뉴는 아직 비워 둡니다(사용자 요청).
// (지도를 손가락으로 끌 때 페이지 스크롤과 엉키지 않게, 지도는 자기 탭을 가집니다)
//
// 탭들이 함께 쓰는 상태(오름 자료 · 지도 창 · 검색어 · 내 위치)를 여기서 만들어 넘깁니다.
// 목록에서 오름을 고르면 ShellController.open → 지도 탭으로 옮기고 → 아래에서 상세 시트가 올라옵니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/auth_controller.dart';
import '../controllers/chat_controller.dart';
import '../controllers/map_controller.dart';
import '../controllers/my_location_controller.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/search_controller.dart';
import '../controllers/sun_spots_controller.dart';
import '../map/jeju_map.dart';
import '../theme.dart';
import '../widgets/chat_sheet.dart';
import '../widgets/delete_account.dart';
import '../widgets/felt_paint.dart';
import '../widgets/oreum_art.dart';
import '../widgets/oreum_detail.dart';
import '../widgets/profile_picker.dart';
import '../widgets/sun_sheet.dart';
import '../widgets/toast.dart';
import 'list_screen.dart';
import 'map_screen.dart';
import 'my_menu_screen.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  OreumsController? _oreums;
  late SunSpotsController _sun;
  late MyLocationController _me;

  /// 오름 챗봇 대화 (시트를 닫았다 열어도 이어지게 여기서 하나만)
  late ChatController _chat;

  /// 마지막으로 지도를 옮겨 간 내 위치 번호 (지도를 움직일 때마다 되돌리지 않게, 새로 찾았을 때만)
  int _shownLocation = 0;

  /// 마지막으로 반응한 위치 찾기 번호 (권한 안내 창 · 제주대 기준 맞추기를 찾기마다 한 번)
  int _handledAttempt = 0;

  /// 권한 안내 창이 떠 있는 동안은 해돋이 · 해넘이 모달을 미룹니다 (창 두 개가 겹치지 않게)
  bool _permissionOpen = false;
  final JejuMapController _map = JejuMapController();
  final OreumSearchController _search = OreumSearchController();
  late ShellController _shell;
  late AuthController _auth;

  /// 처음 로그인 프로필 고르기 창이 떠 있는지 (두 번 띄우지 않게)
  bool _profileOpen = false;

  /// 탈퇴 진행 창이 떠 있는지
  bool _deleteOpen = false;

  /// 이번에 앱을 연 뒤 해돋이 · 해넘이 모달을 띄웠는지 (앱을 열 때마다 한 번만)
  bool _sunShown = false;

  /// 마지막으로 연 상세 요청 번호 (같은 요청으로 시트를 두 번 열지 않게)
  int _shownRequest = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_oreums != null) return;
    final scope = AppScope.of(context);
    _oreums = OreumsController(api: scope.api)
      ..addListener(_maybeShowSun)
      ..load();
    _sun = SunSpotsController(api: scope.api, clock: scope.clock)
      ..addListener(_maybeShowSun)
      ..load();
    // 다른 지도 앱처럼 앱을 열면 바로 내 위치를 찾아 지도를 그쪽으로 (권한을 묻는 것도 이때). 못 찾으면 섬 전체 + 안내
    _me = MyLocationController(locator: scope.locator)..addListener(_onLocationChanged);
    _me.locate();
    _chat = ChatController(api: scope.api, store: scope.chatStore, clock: scope.clock)..load();
    _shell = scope.shell..addListener(_onShellChanged);
    _auth = scope.auth..addListener(_onAuthChanged);
    _onAuthChanged();
  }

  @override
  void dispose() {
    _shell.removeListener(_onShellChanged);
    _auth.removeListener(_onAuthChanged);
    _oreums?.dispose();
    _sun.dispose();
    _me.dispose();
    _chat.dispose();
    _map.dispose();
    _search.dispose();
    super.dispose();
  }

  /// 로그인했는데 아이콘을 아직 안 골랐으면(처음 로그인) 고르기 창을 띄웁니다 (웹과 같음).
  /// 탈퇴 2단계가 시작되면(구글에서 돌아옴) 진행 창을 띄웁니다
  void _onAuthChanged() {
    if (_auth.deleteState != null && !_deleteOpen) {
      _deleteOpen = true;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        showDeleteProgress(context, _auth).whenComplete(() => _deleteOpen = false);
      });
    }
    if (_profileOpen || !_auth.needsProfile || _auth.deleteState != null) return;
    _profileOpen = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      showProfilePicker(context, onSave: _auth.saveProfileIcon).whenComplete(() => _profileOpen = false);
    });
  }

  /// 상세를 열어 달라는 새 요청이 오면: 지도에서 그 오름이 보이게 옮기고 → 상세 시트를 띄웁니다
  void _onShellChanged() {
    if (_shell.openRequest == _shownRequest || _shell.selectedIds.isEmpty) return;
    final request = _shownRequest = _shell.openRequest;
    final list = [for (final id in _shell.selectedIds) ?_oreums!.byId(id)];
    if (list.isEmpty) return;
    if (list.length == 1 && list.first.hasLocation) {
      _map.reveal(project(list.first.lat!, list.first.lng!));
    }
    showOreumDetail(context, oreums: list, reason: _shell.reason).whenComplete(() {
      // 시트를 닫으면 선택도 지웁니다 (그사이 다른 오름을 열었으면 그대로)
      if (_shell.openRequest == request) _shell.close();
    });
  }

  /// 오름 자료와 해돋이 · 해넘이 자료가 다 오면 한 번: 바텀 모달로 안내 (날씨 서비스가 멈췄으면 띄우지 않음)
  void _maybeShowSun() {
    final oreums = _oreums;
    if (_sunShown || oreums == null || oreums.loading || oreums.oreums.isEmpty) return;
    // 앱을 열 때 위치를 찾는 중(권한 창이 뜰 수 있음)이거나 권한 안내 창이 떠 있으면 그 뒤에
    if (_me.status == MyLocationStatus.locating || _permissionOpen) return;
    if (_sun.card(oreums.oreums) == null) return;
    _sunShown = true;
    // 알림을 받는 도중이라 다음 틀에서 띄웁니다
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      showSunSheet(context, sun: _sun, oreums: oreums.oreums, onOpen: (id) => _shell.open([id]));
    });
  }

  /// 내 위치를 새로 찾으면 그쪽으로 지도를 옮깁니다 (섬 전체일 때는 확대해서).
  /// 권한이 꺼져 있으면: 앱을 열 때는 설정에서 허용하라는 안내 창, 버튼을 눌렀을 때는 토스트 경고만.
  /// 제주 밖이면 버튼을 눌렀을 때만 토스트 경고. 권한은 있는데 못 찾았으면 제주대학교 아라캠퍼스로 맞춥니다
  void _onLocationChanged() {
    if (_me.attempts != _handledAttempt && _me.status != MyLocationStatus.locating) {
      _handledAttempt = _me.attempts;
      switch (_me.status) {
        case MyLocationStatus.denied when _me.byUser:
          _toast(Brand.myLocation.deniedToast);
        case MyLocationStatus.denied:
          _showPermissionDialog();
        case MyLocationStatus.outside when _me.byUser:
          _toast(Brand.myLocation.outsideToast);
        case MyLocationStatus.unavailable:
          _map.reveal(project(fallbackWhere.lat, fallbackWhere.lng));
        default:
      }
    }
    final where = _me.where;
    if (_me.found != _shownLocation && where != null) {
      _shownLocation = _me.found;
      _map.reveal(project(where.lat, where.lng));
    }
    _maybeShowSun();
  }

  /// 탭바 위에 겹쳐 잠깐 뜨는 경고 (widgets/toast.dart)
  void _toast(String text) => showToast(context, text);

  /// 위치 권한이 꺼져 있을 때: 설정에서 허용하라는 안내 창 (휴대폰은 "설정 열기"로 바로 이동)
  void _showPermissionDialog() {
    if (_permissionOpen) return;
    _permissionOpen = true;
    final locator = AppScope.of(context).locator;
    // 알림을 받는 도중이라 다음 틀에서 띄웁니다
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      showDialog<void>(
        context: context,
        builder: (context) => AlertDialog(
          title: Text(Brand.permission.title, style: displayText(AppText.cardTitle)),
          content: Text(
            locator.canOpenSettings ? Brand.permission.body : Brand.permission.webBody,
            style: bodyText(AppText.body),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.of(context).pop(), child: Text(Brand.permission.close)),
            if (locator.canOpenSettings)
              FilledButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  locator.openSettings();
                },
                child: Text(Brand.permission.settings),
              ),
          ],
        ),
      ).whenComplete(() {
        _permissionOpen = false;
        if (mounted) _maybeShowSun();
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    final oreums = _oreums!;
    return ListenableBuilder(
      listenable: _shell,
      builder: (context, _) => Scaffold(
        // 지도 탭은 화면 가득 지도라 머리글을 감춥니다 (목록 · 마이 메뉴에만)
        appBar: _shell.tab == 0 ? null : AppBar(
          titleSpacing: 16,
          title: Row(
            children: [
              const OreumMark(size: 40),
              const SizedBox(width: 8),
              Text(Brand.name, style: displayText(AppText.title)),
            ],
          ),
          // 아래쪽 바느질 선
          bottom: const PreferredSize(preferredSize: Size.fromHeight(2), child: _DashedLine()),
        ),
        body: IndexedStack(
          index: _shell.tab,
          children: [
            MapScreen(oreums: oreums, map: _map, search: _search, myLocation: _me),
            ListScreen(oreums: oreums, search: _search, myLocation: _me),
            MyMenuScreen(oreums: oreums),
          ],
        ),
        // 오름 챗봇: 오름 자료를 받은 뒤에 (답의 오름 버튼으로 상세를 열려면 오름 자료가 있어야 함, 웹과 같음)
        // "돌하르방에게 묻기"는 지도 탭에서만 (목록 · 마이 메뉴에서는 카드를 가려서 — 사용자 요청)
        floatingActionButton: _shell.tab != 0 ? null : ListenableBuilder(
          listenable: oreums,
          builder: (context, _) => !oreums.loading && oreums.error == null
              ? ChatButton(onPressed: () => showChatSheet(context, chat: _chat, onOpen: (id) => _shell.open([id])))
              : const SizedBox.shrink(),
        ),
        // 탭바 위에 그림자를 깔아 지도와의 경계를 보여 줌 (탭바가 지도 위에 떠 있는 느낌)
        bottomNavigationBar: DecoratedBox(
          key: const ValueKey('tab-bar'),
          decoration: const BoxDecoration(color: AppColors.white, boxShadow: tabBarShadow),
          child: NavigationBar(
            selectedIndex: _shell.tab,
            onDestinationSelected: _shell.goTab,
            destinations: [
              NavigationDestination(icon: const Icon(Icons.map_outlined), selectedIcon: const Icon(Icons.map), label: Brand.tabs.map),
              NavigationDestination(icon: const Icon(Icons.list_alt_outlined), selectedIcon: const Icon(Icons.list_alt), label: Brand.tabs.list),
              NavigationDestination(icon: const Icon(Icons.person_outline), selectedIcon: const Icon(Icons.person), label: Brand.tabs.my),
            ],
          ),
        ),
      ),
    );
  }
}

/// 머리글 아래 흙빛 바느질 선
class _DashedLine extends StatelessWidget {
  const _DashedLine();

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 2,
    width: double.infinity,
    child: CustomPaint(painter: _DashedLinePainter()),
  );
}

class _DashedLinePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final line = Path()
      ..moveTo(0, 1)
      ..lineTo(size.width, 1);
    canvas.drawPath(dashed(line, 6, 4), stitchPaint(2, color: AppColors.soil300)..strokeCap = StrokeCap.butt);
  }

  @override
  bool shouldRepaint(_DashedLinePainter old) => false;
}
