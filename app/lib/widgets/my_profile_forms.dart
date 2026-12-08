// 마이 메뉴의 닉네임 칸 · 프로필 바꾸기 칸 (웹 MyNicknameForm · MyProfileIconForm 과 같음).
// 닉네임 규칙은 처음부터 적어 두지 않고, "저장"을 눌렀는데 맞지 않을 때만 칸 밑에 알려 줍니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../profile_rules.dart';
import '../theme.dart';
import 'profile_icon_grid.dart';

enum _Status { idle, saving, saved, failed }

/// 저장 뒤 한 줄 안내 (저장했어요 / 저장하지 못했어요)
Widget _statusLine(_Status status) => switch (status) {
      _Status.saved => Text(Brand.myMenu.saved, style: bodyText(AppText.caption, color: AppColors.green700)),
      _Status.failed => Text(Brand.myMenu.saveError, style: bodyText(AppText.caption, color: AppColors.error)),
      _ => const SizedBox.shrink(),
    };

class NicknameForm extends StatefulWidget {
  const NicknameForm({super.key, required this.current, required this.onSave});

  /// 지금 저장된 닉네임 (없으면 빈칸에서 시작)
  final String? current;
  final Future<bool> Function(String nickname) onSave;

  @override
  State<NicknameForm> createState() => _NicknameFormState();
}

class _NicknameFormState extends State<NicknameForm> {
  late final _field = TextEditingController(text: widget.current ?? '');
  String? _warning;
  var _status = _Status.idle;

  bool get _unchanged => _field.text.trim() == (widget.current ?? '');

  @override
  void dispose() {
    _field.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    // 버튼은 막혀 있어도 자판의 완료(Enter)는 여기로 바로 오므로, 같은 조건을 한 번 더 봅니다 (두 번 저장 · 안 바꿨는데 "저장했어요" 막기)
    if (_status == _Status.saving || _unchanged) return;
    final problem = nicknameError(_field.text);
    if (problem != null) {
      setState(() => _warning = problem);
      return;
    }
    setState(() => _status = _Status.saving);
    final ok = await widget.onSave(_field.text);
    if (mounted) setState(() => _status = ok ? _Status.saved : _Status.failed);
  }

  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(Brand.myMenu.nicknameTitle, style: displayText(AppText.cardTitle)),
        const SizedBox(height: 8),
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(
            child: TextField(
              controller: _field,
              onChanged: (_) => setState(() {
                _warning = null;
                _status = _Status.idle;
              }),
              onSubmitted: (_) => _submit(),
              decoration: InputDecoration(hintText: Brand.myMenu.nicknamePlaceholder, errorText: _warning, errorMaxLines: 2),
            ),
          ),
          const SizedBox(width: 8),
          FilledButton(
            onPressed: _status == _Status.saving || _unchanged ? null : _submit,
            child: Text(_status == _Status.saving ? Brand.myMenu.saving : Brand.myMenu.save),
          ),
        ]),
        const SizedBox(height: 4),
        _statusLine(_status),
      ]);
}

class ProfileIconForm extends StatefulWidget {
  const ProfileIconForm({super.key, required this.current, required this.onSave});
  final String current;
  final Future<bool> Function(String icon) onSave;

  @override
  State<ProfileIconForm> createState() => _ProfileIconFormState();
}

class _ProfileIconFormState extends State<ProfileIconForm> {
  late String _selected = widget.current;
  var _status = _Status.idle;

  Future<void> _save() async {
    setState(() => _status = _Status.saving);
    final ok = await widget.onSave(_selected);
    if (mounted) setState(() => _status = ok ? _Status.saved : _Status.failed);
  }

  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(Brand.myMenu.profileTitle, style: displayText(AppText.cardTitle)),
        const SizedBox(height: 12),
        ProfileIconGrid(
          selected: _selected,
          onSelect: (id) => setState(() {
            _selected = id;
            _status = _Status.idle;
          }),
        ),
        const SizedBox(height: 12),
        // 바꿨을 때만 저장할 수 있습니다
        Center(
          child: FilledButton(
            onPressed: _status == _Status.saving || _selected == widget.current ? null : _save,
            child: Text(_status == _Status.saving ? Brand.myMenu.saving : Brand.myMenu.save),
          ),
        ),
        const SizedBox(height: 4),
        Center(child: _statusLine(_status)),
      ]);
}
