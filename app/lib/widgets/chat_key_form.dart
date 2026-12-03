// 오늘 무료 질문(3번)을 다 쓰면 대화 시트 아래 입력칸 대신 보이는 "본인 Gemini 키 넣기" (웹 components/ChatKeyForm.tsx 와 같음).
// 키 확인 · 저장은 ChatController.saveKey 가 합니다. 여기서는 그리기만 합니다.

import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../brand.dart';
import '../models/chat_quota.dart';
import '../theme.dart';

class ChatKeyForm extends StatefulWidget {
  const ChatKeyForm({super.key, required this.onSave});

  /// 키 넣기. 모양이 틀리면 false
  final bool Function(String key) onSave;

  @override
  State<ChatKeyForm> createState() => _ChatKeyFormState();
}

class _ChatKeyFormState extends State<ChatKeyForm> {
  final _key = TextEditingController();
  bool _invalid = false;

  @override
  void dispose() {
    _key.dispose();
    super.dispose();
  }

  void _save() => setState(() => _invalid = !widget.onSave(_key.text));

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(Brand.chat.keyTitle, style: displayText(AppText.body)),
        const SizedBox(height: 4),
        Text(Brand.chat.keyBody, style: bodyText(AppText.caption, color: AppColors.soil700)),
        TextButton.icon(
          onPressed: () => launchUrl(Uri.parse(Brand.chat.keyGetUrl), mode: LaunchMode.externalApplication),
          style: TextButton.styleFrom(padding: EdgeInsets.zero, foregroundColor: AppColors.soil800),
          icon: const Icon(Icons.open_in_new, size: 14),
          label: Text(Brand.chat.keyGet, style: bodyText(AppText.caption).copyWith(decoration: TextDecoration.underline)),
        ),
        Row(children: [
          Expanded(
            // 키는 남에게 보이지 않게 가려 둡니다
            child: TextField(
              controller: _key,
              obscureText: true,
              autocorrect: false,
              enableSuggestions: false,
              maxLength: maxKeyLength + 20,
              textInputAction: TextInputAction.done,
              onChanged: (_) => setState(() => _invalid = false),
              onSubmitted: (_) => _save(),
              style: bodyText(AppText.body, color: AppColors.soil900),
              decoration: InputDecoration(hintText: Brand.chat.keyPlaceholder, counterText: '', isDense: true),
            ),
          ),
          const SizedBox(width: 8),
          FilledButton.icon(
            onPressed: _key.text.trim().isEmpty ? null : _save,
            style: FilledButton.styleFrom(backgroundColor: AppColors.green500, foregroundColor: AppColors.soil900),
            icon: const Icon(Icons.key, size: 16),
            label: Text(Brand.chat.keySave),
          ),
        ]),
        if (_invalid) ...[
          const SizedBox(height: 4),
          Text(Brand.chat.keyInvalid, style: bodyText(AppText.caption, color: AppColors.error)),
        ],
        const SizedBox(height: 4),
        Text(Brand.chat.keyNote, style: bodyText(11, color: AppColors.soil500)),
      ]),
    );
  }
}
