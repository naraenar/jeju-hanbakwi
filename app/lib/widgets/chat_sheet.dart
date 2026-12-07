// 오름 챗봇 대화 시트 (웹 components/ChatBot.tsx 와 같은 내용). 상태는 ChatController 가 갖고, 여기서는 그리기만 합니다.
// 답의 「오름」은 굵게, DB 에 있는 오름은 "지도에서 보기" 버튼(누르면 시트를 닫고 지도에서 상세), 링크는 답 아래에 따로.

import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import 'chat_key_form.dart';
import 'dolharubang.dart';

/// 오른쪽 아래 떠 있는 "돌하르방에게 묻기" 버튼
class ChatButton extends StatelessWidget {
  const ChatButton({super.key, required this.onPressed});
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => FloatingActionButton.extended(
        onPressed: onPressed,
        backgroundColor: AppColors.white,
        foregroundColor: AppColors.soil900,
        shape: const StadiumBorder(),
        icon: const Dolharubang(width: 26, waving: true),
        label: Text(Brand.chat.open, style: displayText(AppText.body)),
      );
}

/// 대화 시트를 엽니다. 오름 버튼을 누르면 시트를 닫고 [onOpen] 으로 그 오름 상세를 엽니다
Future<void> showChatSheet(BuildContext context, {required ChatController chat, required void Function(int id) onOpen}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.cream,
    builder: (sheet) => FractionallySizedBox(
      heightFactor: 0.9,
      child: ChatView(
        chat: chat,
        onOpen: (id) {
          Navigator.of(sheet).pop();
          onOpen(id);
        },
        onClose: () => Navigator.of(sheet).pop(),
      ),
    ),
  );
}

class ChatView extends StatefulWidget {
  const ChatView({super.key, required this.chat, required this.onOpen, required this.onClose});
  final ChatController chat;
  final void Function(int id) onOpen;
  final VoidCallback onClose;

  @override
  State<ChatView> createState() => _ChatViewState();
}

class _ChatViewState extends State<ChatView> {
  final _draft = TextEditingController();

  @override
  void dispose() {
    _draft.dispose();
    super.dispose();
  }

  void _submit(String text) {
    if (text.trim().isEmpty || widget.chat.status == ChatStatus.sending) return;
    widget.chat.send(text);
    _draft.clear();
  }

  @override
  Widget build(BuildContext context) {
    final chat = widget.chat;
    return ListenableBuilder(
      listenable: chat,
      builder: (context, _) {
        final sending = chat.status == ChatStatus.sending;
        // 새 말이 늘 아래에 보이게 거꾸로 쌓습니다 (reverse)
        final items = <Widget>[
          _Bubble.model(child: Text(Brand.chat.hello, style: bodyText(AppText.body, color: AppColors.soil800))),
          if (chat.turns.isEmpty && !chat.needsKey)
            Wrap(spacing: 8, runSpacing: 8, children: [
              for (final q in Brand.chat.examples)
                ActionChip(
                  label: Text(q, style: bodyText(AppText.caption, color: AppColors.soil800)),
                  backgroundColor: AppColors.green100,
                  side: BorderSide.none,
                  shape: const StadiumBorder(),
                  onPressed: () => _submit(q),
                ),
            ]),
          for (final turn in chat.turns) _Turn(turn: turn, onOpen: widget.onOpen),
          if (sending)
            _Bubble.model(child: Text(Brand.chat.thinking, style: bodyText(AppText.body, color: AppColors.soil600))),
          if (chat.status == ChatStatus.error)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(AppRadius.inner), boxShadow: feltShadow),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(chat.errorMessage, style: bodyText(AppText.body, color: AppColors.error)),
                const SizedBox(height: 8),
                OutlinedButton.icon(onPressed: chat.retry, icon: const Icon(Icons.refresh, size: 16), label: const Text('다시 보내기')),
              ]),
            ),
        ];
        return Column(children: [
          // 머리: 돌하르방 · 제목 · 새 대화 · 닫기
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 8, 8),
            child: Row(children: [
              const Dolharubang(width: 26, talking: true),
              const SizedBox(width: 8),
              Expanded(child: Text(Brand.chat.title, style: displayText(AppText.cardTitle))),
              if (chat.turns.isNotEmpty)
                TextButton(
                  onPressed: sending ? null : chat.reset,
                  child: Text('새 대화', style: bodyText(AppText.caption, color: AppColors.soil600)),
                ),
              IconButton(onPressed: widget.onClose, tooltip: '닫기', icon: const Icon(Icons.close, color: AppColors.soil700)),
            ]),
          ),
          const Divider(height: 1, color: AppColors.soil200),
          Expanded(
            child: ListView(
              reverse: true,
              padding: const EdgeInsets.all(16),
              children: [
                for (final item in items.reversed) Padding(padding: const EdgeInsets.only(bottom: 12), child: item),
              ],
            ),
          ),
          const Divider(height: 1, color: AppColors.soil200),
          if (chat.needsKey)
            Padding(
              padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
              child: ChatKeyForm(onSave: chat.saveKey),
            )
          else
            Padding(
              padding: EdgeInsets.fromLTRB(12, 8, 12, 8 + MediaQuery.viewInsetsOf(context).bottom),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Expanded(
                    child: TextField(
                      controller: _draft,
                      maxLength: maxChatText,
                      textInputAction: TextInputAction.send,
                      onSubmitted: _submit,
                      style: bodyText(AppText.body, color: AppColors.soil900),
                      decoration: InputDecoration(hintText: Brand.chat.placeholder, counterText: '', isDense: true),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    onPressed: sending ? null : () => _submit(_draft.text),
                    tooltip: '보내기',
                    style: IconButton.styleFrom(backgroundColor: AppColors.green500, foregroundColor: AppColors.white),
                    icon: const Icon(Icons.arrow_upward),
                  ),
                ]),
                const SizedBox(height: 4),
                // 서버 키로는 하루 3번 — 남은 횟수를 미리 알려 줍니다. 본인 키로 묻는 중이면 지울 수 있게
                Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: 6, children: [
                  if (chat.hasKey) ...[
                    Text(Brand.chat.usingKey, style: bodyText(11, color: AppColors.green800)),
                    InkWell(
                      onTap: chat.forgetKey,
                      child: Text(Brand.chat.forgetKey,
                          style: bodyText(11, color: AppColors.soil600).copyWith(decoration: TextDecoration.underline)),
                    ),
                  ] else
                    Text('${Brand.chat.remaining} ${chat.remaining}번', style: bodyText(11, color: AppColors.green800)),
                  Text('· ${Brand.chat.note}', style: bodyText(11, color: AppColors.soil500)),
                ]),
              ]),
            ),
        ]);
      },
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble.model({required this.child}) : user = false;
  const _Bubble.user({required this.child}) : user = true;
  final Widget child;
  final bool user;

  @override
  Widget build(BuildContext context) => Align(
        alignment: user ? Alignment.centerRight : Alignment.centerLeft,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * (user ? 0.8 : 0.9)),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: user ? AppColors.green200 : AppColors.white,
              borderRadius: BorderRadius.circular(AppRadius.inner),
              boxShadow: user ? null : feltShadow,
            ),
            child: child,
          ),
        ),
      );
}

class _Turn extends StatelessWidget {
  const _Turn({required this.turn, required this.onOpen});
  final ChatTurn turn;
  final void Function(int id) onOpen;

  @override
  Widget build(BuildContext context) {
    if (turn.role == ChatRole.user) {
      return _Bubble.user(child: Text(turn.text, style: bodyText(AppText.body, color: AppColors.soil900)));
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      _Bubble.model(
        child: Text.rich(TextSpan(
          style: bodyText(AppText.body, color: AppColors.soil800),
          children: [
            for (final part in replyParts(turn.text))
              TextSpan(text: part.text, style: part.oreum ? displayText(AppText.body, color: AppColors.green800) : null),
          ],
        )),
      ),
      if (turn.oreums.isNotEmpty) ...[
        const SizedBox(height: 8),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final o in turn.oreums)
            ActionChip(
              label: Text('${o.name} 지도에서 보기', style: displayText(AppText.caption, color: AppColors.white)),
              backgroundColor: AppColors.green500,
              side: BorderSide.none,
              shape: const StadiumBorder(),
              onPressed: () => onOpen(o.id),
            ),
        ]),
      ],
      if (turn.links.isNotEmpty) ...[
        const SizedBox(height: 8),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
          decoration: BoxDecoration(
            color: AppColors.white.withValues(alpha: 0.6),
            borderRadius: BorderRadius.circular(AppRadius.inner),
            border: Border.all(color: AppColors.soil200, width: 2),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(Brand.chat.links, style: displayText(AppText.caption, color: AppColors.soil600)),
            for (final link in turn.links)
              InkWell(
                onTap: () => launchUrl(Uri.parse(link.url), mode: LaunchMode.externalApplication),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(children: [
                    const Icon(Icons.open_in_new, size: 14, color: AppColors.soil700),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(link.title,
                          style: bodyText(AppText.caption, color: AppColors.soil800).copyWith(decoration: TextDecoration.underline)),
                    ),
                  ]),
                ),
              ),
          ]),
        ),
      ],
    ]);
  }
}
