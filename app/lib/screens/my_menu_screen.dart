// 마이 메뉴 탭: 맨 위에 내 계정(로그인 전이면 구글 로그인 버튼), 로그인 뒤에는 닉네임 · 프로필 바꾸기, 맨 아래 자료 출처 안내.
// 자료 안내는 목록 끝 바닥글을 뺀 뒤 사용자 요청으로 여기로 옮겼습니다 (공공데이터 · OpenStreetMap 출처).

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../profile_rules.dart';
import '../theme.dart';
import '../widgets/delete_account.dart';
import '../widgets/felt_paint.dart';
import '../widgets/my_profile_forms.dart';
import '../widgets/profile_icon.dart';
import '../widgets/state_views.dart';

class MyMenuScreen extends StatelessWidget {
  const MyMenuScreen({super.key});

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const CenteredBody(child: _AccountCard()),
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
  const _AccountCard();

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
        ]);
      },
    );
  }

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
