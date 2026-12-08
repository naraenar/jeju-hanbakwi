// 탈퇴 (웹 MyDeleteAccount · DeleteAccountDialog 와 같은 흐름).
// 1단계: 마이 메뉴 맨 아래 붉은 "탈퇴하기" → 확인 창 → 구글 로그인을 한 번 더 하러 떠남.
// 2단계: 구글에서 돌아오면 컨트롤러가 서버에 탈퇴를 요청하고, 홈(home_shell)이 진행 창을 띄웁니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../controllers/auth_controller.dart';
import '../theme.dart';

const _text = Brand.deleteAccount;

/// 마이 메뉴 맨 아래의 탈퇴 버튼: 붉은 바탕 · 흰 글자로 가로 가득 (사용자 요청으로 설명 없이 버튼만)
class DeleteAccountSection extends StatelessWidget {
  const DeleteAccountSection({super.key, required this.onDelete});

  /// 1단계(구글로 떠나기). 떠나지 못하면 보여 줄 문구, 떠나면 null
  final Future<String?> Function() onDelete;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: double.infinity,
        // 되돌릴 수 없는 일이라 누르면 확인 창을 한 번 더 띄웁니다
        child: FilledButton(
          onPressed: () => showDialog<void>(context: context, builder: (_) => DeleteConfirmDialog(onConfirm: onDelete)),
          style: FilledButton.styleFrom(backgroundColor: AppColors.error, foregroundColor: AppColors.white),
          child: Text(_text.menu),
        ),
      );
}

/// "정말 탈퇴할까요?" 확인 창
class DeleteConfirmDialog extends StatefulWidget {
  const DeleteConfirmDialog({super.key, required this.onConfirm});
  final Future<String?> Function() onConfirm;

  @override
  State<DeleteConfirmDialog> createState() => _DeleteConfirmDialogState();
}

class _DeleteConfirmDialogState extends State<DeleteConfirmDialog> {
  bool _leaving = false;
  String? _error;

  Future<void> _confirm() async {
    setState(() {
      _leaving = true;
      _error = null;
    });
    final message = await widget.onConfirm();
    if (!mounted) return;
    if (message == null) {
      // 구글 화면(브라우저)으로 넘어갔습니다. 돌아오면 진행 창이 이어 받습니다
      Navigator.of(context).pop();
    } else {
      setState(() {
        _leaving = false;
        _error = message;
      });
    }
  }

  @override
  Widget build(BuildContext context) => AlertDialog(
        title: Text(_text.askTitle, style: displayText(AppText.title)),
        content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(_text.askBody, style: bodyText(AppText.body, color: AppColors.soil700)),
          const SizedBox(height: 8),
          Text(_text.reauth, style: bodyText(AppText.caption, color: AppColors.soil600)),
          if (_error != null) ...[
            const SizedBox(height: 8),
            Text(_error!, style: bodyText(AppText.caption, color: AppColors.error)),
          ],
        ]),
        actions: [
          TextButton(onPressed: _leaving ? null : () => Navigator.of(context).pop(), child: Text(_text.cancel)),
          FilledButton(
            onPressed: _leaving ? null : _confirm,
            style: FilledButton.styleFrom(backgroundColor: AppColors.error, foregroundColor: AppColors.white),
            child: Text(_leaving ? _text.leaving : _text.confirm),
          ),
        ],
      );
}

/// 구글에서 돌아온 뒤의 진행 창: 탈퇴하는 중 → 끝(구글 연결을 끊었는지) / 실패(다시 시도). 바깥을 눌러도 닫히지 않습니다
Future<void> showDeleteProgress(BuildContext context, AuthController auth) => showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (context) => PopScope(
        canPop: false,
        child: ListenableBuilder(
          listenable: auth,
          builder: (context, _) {
            void close() {
              auth.clearDeleteState();
              Navigator.of(context).pop();
            }

            return switch (auth.deleteState) {
              DeleteDone(:final googleDisconnected) => AlertDialog(
                  title: Text(_text.doneTitle, style: displayText(AppText.title)),
                  content: Text(googleDisconnected ? _text.doneBody : _text.doneNoGoogle, style: bodyText(AppText.body, color: AppColors.soil700)),
                  actions: [FilledButton(onPressed: close, child: Text(_text.doneClose))],
                ),
              DeleteFailed(:final message) => AlertDialog(
                  title: Text(_text.askTitle, style: displayText(AppText.title)),
                  content: Text(message, style: bodyText(AppText.body, color: AppColors.error)),
                  actions: [
                    TextButton(onPressed: close, child: Text(_text.cancel)),
                    // 다시 시도는 구글 확인부터 다시 (새 구글 토큰이 필요해서)
                    FilledButton(
                      onPressed: () {
                        close();
                        // 구글을 띄우지 못하면 컨트롤러가 그 문구로 실패 창을 다시 엽니다
                        auth.retryDelete();
                      },
                      style: FilledButton.styleFrom(backgroundColor: AppColors.error, foregroundColor: AppColors.white),
                      child: Text(_text.retry),
                    ),
                  ],
                ),
              _ => AlertDialog(
                  content: Row(children: [
                    const SizedBox.square(dimension: 22, child: CircularProgressIndicator(strokeWidth: 3)),
                    const SizedBox(width: 16),
                    Text(_text.working, style: bodyText(AppText.body)),
                  ]),
                ),
            };
          },
        ),
      ),
    );
