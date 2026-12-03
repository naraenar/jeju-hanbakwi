// 화면 아래 탭바 위에 겹쳐 잠깐 뜨는 경고 (토스트). 3초 뒤 저절로 사라집니다.
// 머티리얼 SnackBar 는 탭바 위(지도 쪽)에 떠서 확대 버튼을 가려, 사용자 요청으로 탭바에 겹치는 오버레이로 띄웁니다.
// 누르기는 막지 않아(IgnorePointer) 떠 있는 동안에도 탭을 바꿀 수 있습니다.

import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../theme.dart';

/// 지금 떠 있는 토스트 (새로 띄우면 앞의 것은 바로 치움)
OverlayEntry? _current;

void showToast(BuildContext context, String text, {Duration duration = const Duration(seconds: 3)}) {
  _hide();
  late final OverlayEntry entry;
  entry = OverlayEntry(
    builder: (context) => _Toast(
      text: text,
      duration: duration,
      onDone: () {
        if (_current == entry) _hide();
      },
    ),
  );
  _current = entry;
  Overlay.of(context).insert(entry);
}

void _hide() {
  final entry = _current;
  _current = null;
  if (entry != null && entry.mounted) entry.remove();
}

class _Toast extends StatefulWidget {
  const _Toast({required this.text, required this.duration, required this.onDone});
  final String text;
  final Duration duration;
  final VoidCallback onDone;

  @override
  State<_Toast> createState() => _ToastState();
}

class _ToastState extends State<_Toast> with SingleTickerProviderStateMixin {
  late final AnimationController _fade = AnimationController(vsync: this, duration: const Duration(milliseconds: 200))..forward();
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer(widget.duration, () async {
      await _fade.reverse();
      if (mounted) widget.onDone();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _fade.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Positioned(
        left: 12,
        right: 12,
        // 탭바(약 80px) 안쪽 높이에 겹치게: 휴대폰 아래 안전 여백 위로 12px
        bottom: MediaQuery.paddingOf(context).bottom + 12,
        child: IgnorePointer(
          child: FadeTransition(
            opacity: _fade,
            child: Material(
              color: AppColors.soil900,
              elevation: 6,
              borderRadius: BorderRadius.circular(AppRadius.inner),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                child: Semantics(
                  liveRegion: true,
                  child: Text(widget.text, style: bodyText(AppText.body, color: AppColors.white)),
                ),
              ),
            ),
          ),
        ),
      );
}
