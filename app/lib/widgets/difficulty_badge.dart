import 'package:material_ui/material_ui.dart';

import '../models/oreum.dart';
import '../theme.dart';

/// 난이도 뱃지 (쉬움 · 보통 · 어려움 · 휴식년). 웹의 components/DifficultyBadge.tsx
class DifficultyBadge extends StatelessWidget {
  const DifficultyBadge({super.key, required this.difficulty, this.restricted = false});
  final Difficulty difficulty;
  final bool restricted;

  @override
  Widget build(BuildContext context) {
    final bg = restricted ? AppColors.restricted : difficultyColor(difficulty);
    final fg = restricted ? AppColors.soil900 : difficultyTextColor(difficulty);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(AppRadius.pill)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (restricted) ...[Icon(Icons.lock, size: 12, color: fg), const SizedBox(width: 4)],
          Text(restricted ? '휴식년' : difficulty.label, style: displayText(AppText.caption, color: fg)),
        ],
      ),
    );
  }
}

/// 난이도 색의 작은 언덕 모양 (코스 단계 설명 · 필터 버튼 앞)
class HillDot extends StatelessWidget {
  const HillDot({super.key, required this.color, this.width = 14, this.height = 10});
  final Color color;
  final double width;
  final double height;

  @override
  Widget build(BuildContext context) => Container(
        width: width,
        height: height,
        decoration: BoxDecoration(color: color, borderRadius: BorderRadius.vertical(top: Radius.circular(width))),
      );
}
