// 마이 메뉴 탭: 맨 위에 내 계정(로그인 전이면 구글 로그인 버튼), 로그인 뒤에는 메뉴 버튼 둘, 맨 아래 자료 출처 안내.
// - 계정 설정: 닉네임 · 프로필 바꾸기, 로그아웃, 탈퇴 (화면 하나를 위에 엶)
// - 리뷰 관리: 내가 쓴 리뷰 목록 (widgets/my_lists.dart 의 MyReviewsView)
// 자료 안내는 목록 끝 바닥글을 뺀 뒤 사용자 요청으로 여기로 옮겼습니다 (공공데이터 · OpenStreetMap 출처).

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/auth_controller.dart';
import '../controllers/oreums_controller.dart';
import '../profile_rules.dart';
import '../theme.dart';
import '../widgets/delete_account.dart';
import '../widgets/felt_paint.dart';
import '../widgets/my_lists.dart';
import '../widgets/my_profile_forms.dart';
import '../widgets/profile_icon.dart';
import '../widgets/state_views.dart';

class MyMenuScreen extends StatelessWidget {
  const MyMenuScreen({super.key, required this.oreums});

  /// 리뷰 관리에서 오름 이름을 찾으려고
  final OreumsController oreums;

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.all(16),
        children: [
          CenteredBody(child: _AccountCard(oreums: oreums)),
          const SizedBox(height: 16),
          const CenteredBody(child: _SourceCard()),
        ],
      );
}

/// 자료 출처 안내 카드
class _SourceCard extends StatelessWidget {
  const _SourceCard();

  @override
  Widget build(BuildContext context) => FeltCard(
        color: AppColors.white,
        padding: const EdgeInsets.all(16),
        child: SizedBox(
          width: double.infinity,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              const Icon(Icons.info_outline, size: 18, color: AppColors.green700),
              const SizedBox(width: 6),
              Text(Brand.myMenu.sourceTitle, style: displayText(AppText.cardTitle)),
            ]),
            const SizedBox(height: 8),
            Text(Brand.myMenu.source, style: bodyText(AppText.caption, color: AppColors.soil700)),
          ]),
        ),
      );
}

/// 내 계정 카드: 설정 없음 · 로그인 전 · 로그인 뒤(아이콘 · 닉네임 · 이메일 · 로그아웃)
class _AccountCard extends StatelessWidget {
  const _AccountCard({required this.oreums});
  final OreumsController oreums;

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return ListenableBuilder(
      listenable: auth,
      builder: (context, _) {
        if (!auth.configured) return EmptyCard(message: Brand.myMenu.notConfigured);
        Widget card(Widget child) => FeltCard(color: AppColors.white, padding: const EdgeInsets.all(16), child: child);
        if (!auth.loggedIn) return card(_loggedOut(auth.error, auth.signIn));
        final icon = auth.profileIcon ?? defaultProfileIcon;
        return Column(children: [
          card(_loggedIn(icon, auth.nickname, auth.email ?? '')),
          const SizedBox(height: 16),
          _MenuButton(
            icon: Icons.manage_accounts,
            label: Brand.myMenu.settings,
            onTap: () => _push(context, Brand.myMenu.settings, const _AccountSettings()),
          ),
          const SizedBox(height: 12),
          _MenuButton(
            icon: Icons.rate_review,
            label: Brand.myMenu.reviews,
            onTap: () => _push(context, Brand.myMenu.reviews, MyReviewsView(oreums: oreums)),
          ),
        ]);
      },
    );
  }

  /// 마이 메뉴 위에 화면 하나를 엽니다. 로그아웃 · 탈퇴로 로그인이 풀리면 저절로 닫힙니다
  void _push(BuildContext context, String title, Widget body) => Navigator.of(context).push(MaterialPageRoute<void>(
        builder: (context) => _SubPage(title: title, child: body),
      ));

  Widget _loggedOut(String? error, VoidCallback onLogin) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(Brand.myMenu.needLogin, style: bodyText(AppText.body, color: AppColors.soil800)),
        const SizedBox(height: 12),
        FilledButton.icon(onPressed: onLogin, icon: const Icon(Icons.login, size: 18), label: Text(Brand.myMenu.login)),
        if (error != null) ...[
          const SizedBox(height: 8),
          Text(error, style: bodyText(AppText.caption, color: AppColors.error)),
        ],
      ]);

  Widget _loggedIn(String icon, String? nickname, String email) => Row(children: [
        ProfileIcon(icon: icon, size: 56),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            // 구글 이메일 대신 닉네임을 크게, 이메일은 그 밑에 작게 (웹 마이페이지와 같음)
            Text(nickname ?? Brand.myMenu.noNickname, style: displayText(AppText.cardTitle)),
            Text(email, maxLines: 1, overflow: TextOverflow.ellipsis, style: bodyText(AppText.caption, color: AppColors.soil600)),
          ]),
        ),
      ]);
}

/// 메뉴 버튼: 흰 펠트 카드 한 줄 (아이콘 · 이름 · 꺾쇠)
class _MenuButton extends StatelessWidget {
  const _MenuButton({required this.icon, required this.label, required this.onTap});
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppRadius.card),
        elevation: 1,
        shadowColor: const Color(0x442F2418),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
            child: Row(children: [
              Icon(icon, color: AppColors.green700),
              const SizedBox(width: 12),
              Expanded(child: Text(label, style: displayText(AppText.cardTitle))),
              const Icon(Icons.chevron_right, color: AppColors.soil500),
            ]),
          ),
        ),
      );
}

/// 메뉴 버튼으로 연 화면. 로그인이 풀리면(로그아웃 · 탈퇴) 마이 메뉴로 돌아갑니다
class _SubPage extends StatefulWidget {
  const _SubPage({required this.title, required this.child});
  final String title;
  final Widget child;

  @override
  State<_SubPage> createState() => _SubPageState();
}

class _SubPageState extends State<_SubPage> {
  late final AuthController _auth = AppScope.of(context).auth;
  bool _listening = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_listening) return;
    _listening = true;
    _auth.addListener(_onAuth);
  }

  void _onAuth() {
    if (_auth.loggedIn || !mounted) return;
    _auth.removeListener(_onAuth);
    // pop 이 아니라 이 화면을 콕 집어 뺍니다 — 탈퇴 진행 창이 위에 떠 있어도 그 창은 그대로 두게
    final route = ModalRoute.of(context);
    if (route != null && route.isActive) Navigator.of(context).removeRoute(route);
  }

  @override
  void dispose() {
    _auth.removeListener(_onAuth);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(widget.title, style: displayText(AppText.title))),
        body: widget.child,
      );
}

/// 계정 설정: 닉네임 · 프로필 바꾸기, 맨 아래 로그아웃 · 탈퇴
class _AccountSettings extends StatelessWidget {
  const _AccountSettings();

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return ListenableBuilder(
      listenable: auth,
      builder: (context, _) {
        if (!auth.loggedIn) return const SizedBox.shrink();
        final icon = auth.profileIcon ?? defaultProfileIcon;
        Widget card(Widget child) => FeltCard(color: AppColors.white, padding: const EdgeInsets.all(16), child: child);
        return ListView(padding: const EdgeInsets.all(16), children: [
          for (final w in [
            // key: 다른 곳(웹 등)에서 바뀌면 칸을 새 값으로 다시 시작
            card(NicknameForm(key: ValueKey('nickname-${auth.nickname}'), current: auth.nickname, onSave: auth.saveNickname)),
            const SizedBox(height: 16),
            card(ProfileIconForm(key: ValueKey('icon-$icon'), current: icon, onSave: auth.saveProfileIcon)),
            const SizedBox(height: 16),
            // 맨 아래 긴 버튼 두 개: 로그아웃(흰 바탕) 밑에 탈퇴(붉은 바탕)
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: auth.signOut,
                style: OutlinedButton.styleFrom(backgroundColor: AppColors.white),
                child: Text(Brand.myMenu.logout),
              ),
            ),
            const SizedBox(height: 12),
            DeleteAccountSection(onDelete: auth.deleteAccount),
          ])
            CenteredBody(child: w),
        ]);
      },
    );
  }
}
