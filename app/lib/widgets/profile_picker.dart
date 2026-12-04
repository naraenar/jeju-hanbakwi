// 처음 로그인했을 때 뜨는 프로필 고르기 창 (웹 ProfilePicker 와 같음).
// 닫기가 없습니다: 하나를 골라야 끝나며, 그냥 "이 친구로 할게요"를 누르면 돌하르방으로 정해집니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../profile_rules.dart';
import '../theme.dart';
import 'profile_icon.dart';
import 'profile_icon_grid.dart';

/// 바깥을 눌러도 · 끌어내려도 닫히지 않는 아래 시트로 엽니다
Future<void> showProfilePicker(BuildContext context, {required Future<bool> Function(String icon) onSave}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    isDismissible: false,
    enableDrag: false,
    useSafeArea: true,
    builder: (_) => PopScope(canPop: false, child: ProfilePicker(onSave: onSave)),
  );
}

class ProfilePicker extends StatefulWidget {
  const ProfilePicker({super.key, required this.onSave});

  /// 저장. 성공하면 true (그러면 창을 닫습니다)
  final Future<bool> Function(String icon) onSave;

  @override
  State<ProfilePicker> createState() => _ProfilePickerState();
}

class _ProfilePickerState extends State<ProfilePicker> {
  String _selected = defaultProfileIcon;
  bool _saving = false;
  bool _failed = false;

  Future<void> _save() async {
    setState(() {
      _saving = true;
      _failed = false;
    });
    final ok = await widget.onSave(_selected);
    if (!mounted) return;
    if (ok) {
      Navigator.of(context).pop();
    } else {
      setState(() {
        _saving = false;
        _failed = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = Brand.profilePicker;
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ProfileIcon(icon: _selected, size: 88),
        const SizedBox(height: 16),
        Text(text.title, style: displayText(AppText.title)),
        const SizedBox(height: 4),
        Text(text.body, textAlign: TextAlign.center, style: bodyText(AppText.body, color: AppColors.soil700)),
        const SizedBox(height: 20),
        ProfileIconGrid(selected: _selected, onSelect: (id) => setState(() => _selected = id)),
        if (_failed) ...[
          const SizedBox(height: 12),
          Text(text.error, style: bodyText(AppText.caption, color: AppColors.error)),
        ],
        const SizedBox(height: 20),
        SizedBox(
          width: double.infinity,
          child: FilledButton(onPressed: _saving ? null : _save, child: Text(_saving ? text.saving : text.confirm)),
        ),
      ]),
    );
  }
}
