// 오름 추천 질문 · 결과 시트 (F4). 상태는 RecommendController 가 갖고, 여기서는 그리기만 합니다.
// 웹의 components/RecommendDialog.tsx 와 같은 질문 · 같은 결과입니다.

import 'package:material_ui/material_ui.dart';

import '../controllers/recommend_controller.dart';
import '../models/oreum.dart';
import '../oreum_rules.dart';
import '../theme.dart';
import 'difficulty_badge.dart';
import 'oreum_art.dart';

/// 추천 시트를 엽니다. 결과에서 오름을 고르면 그 오름과 추천 이유를 돌려줍니다(그냥 닫으면 null).
Future<Recommendation?> showRecommendSheet(BuildContext context, {required List<Oreum> oreums}) {
  final controller = RecommendController()..start();
  return showModalBottomSheet<Recommendation>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.cream,
    builder: (context) => RecommendSheet(controller: controller, oreums: oreums),
  ).whenComplete(controller.dispose);
}

/// 질문 하나: 제목과 고르는 답들
class _Question {
  const _Question(this.title, this.choices);
  final String title;
  final List<String> choices;
}

const _questions = [
  _Question('오늘 컨디션은 어때요?', ['가뿐해요', '보통이에요', '조금 피곤해요']),
  _Question('평소 체력은요?', ['자주 걷거나 운동해요', '가끔 걸어요', '거의 안 움직여요']),
  _Question('얼마나 걸을 수 있어요?', ['30분 정도', '1시간 정도', '2시간도 괜찮아요']),
  _Question('어디 쪽이 좋아요?', ['상관없어요', '제주시 쪽', '서귀포 쪽', '동쪽', '서쪽']),
];

class RecommendSheet extends StatelessWidget {
  const RecommendSheet({super.key, required this.controller, required this.oreums});
  final RecommendController controller;
  final List<Oreum> oreums;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) => SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 28),
        child: !controller.done
            ? _question(context)
            : controller.results.isEmpty
                ? _empty()
                : _results(context),
      ),
    );
  }

  /// 지금 질문에서 이미 고른 답의 번호 (뒤로 갔을 때 표시)
  int? _chosen(int step) => switch (step) {
        0 => controller.condition == null ? null : 2 - controller.condition!,
        1 => controller.fitness == null ? null : 2 - controller.fitness!,
        2 => controller.walk?.index,
        _ => controller.area?.index,
      };

  void _answer(int step, int i) {
    switch (step) {
      case 0:
        controller.answerCondition(2 - i); // 가뿐 2 · 보통 1 · 피곤 0
      case 1:
        controller.answerFitness(2 - i);
      case 2:
        controller.answerWalk(WalkLimit.values[i]);
      default:
        controller.answerArea(AreaChoice.values[i], oreums);
    }
  }

  Widget _question(BuildContext context) {
    final step = controller.step;
    final q = _questions[step];
    final chosen = _chosen(step);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 진행 점 (+ 이전 질문으로)
        Row(children: [
          if (step > 0)
            IconButton(tooltip: '이전 질문', onPressed: controller.back, icon: const Icon(Icons.chevron_left)),
          Semantics(
            label: '질문 ${step + 1} / ${RecommendController.questionCount}',
            child: Row(children: [
              for (var i = 0; i < RecommendController.questionCount; i++)
                AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  margin: const EdgeInsets.only(right: 8),
                  width: i == step ? 32 : 12,
                  height: 12,
                  decoration: BoxDecoration(
                    color: i == step ? AppColors.green500 : (i < step ? AppColors.green400 : AppColors.soil300),
                    borderRadius: BorderRadius.circular(AppRadius.pill),
                  ),
                ),
            ]),
          ),
        ]),
        const SizedBox(height: 16),
        Text('질문 ${step + 1}', style: displayText(AppText.caption, color: AppColors.green700)),
        Text(q.title, style: displayText(AppText.title)),
        const SizedBox(height: 18),
        for (var i = 0; i < q.choices.length; i++) ...[
          Material(
            color: chosen == i ? AppColors.green500 : AppColors.white,
            shape: const StadiumBorder(),
            elevation: 1,
            shadowColor: const Color(0x442F2418),
            child: InkWell(
              customBorder: const StadiumBorder(),
              onTap: () => _answer(step, i),
              child: Container(
                constraints: const BoxConstraints(minHeight: 56),
                alignment: Alignment.centerLeft,
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Text(q.choices[i], style: displayText(AppText.cardTitle, color: AppColors.soil800)),
              ),
            ),
          ),
          const SizedBox(height: 12),
        ],
      ],
    );
  }

  Widget _empty() => Padding(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(children: [
          const OreumMark(size: 72),
          const SizedBox(height: 12),
          Text('조건에 꼭 맞는 오름이 없어요', style: displayText(AppText.title)),
          const SizedBox(height: 4),
          Text('걷는 시간을 조금 늘려 볼까요?', style: bodyText(AppText.body)),
          const SizedBox(height: 16),
          FilledButton(onPressed: controller.retryWalk, child: const Text('걷는 시간 다시 고르기')),
        ]),
      );

  Widget _results(BuildContext context) {
    final results = controller.results;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(children: [
          const Icon(Icons.auto_awesome, size: 16, color: AppColors.green700),
          const SizedBox(width: 6),
          Text('오늘의 추천', style: displayText(AppText.caption, color: AppColors.green700)),
        ]),
        Text('오늘은 ${withoutOreumSuffix(results.first.oreum.name)}오롬!', style: displayText(AppText.displaySm)),
        const SizedBox(height: 16),
        for (var i = 0; i < results.length; i++) ...[
          _ResultCard(rank: i + 1, rec: results[i], onTap: () => Navigator.of(context).pop(results[i])),
          const SizedBox(height: 12),
        ],
        const SizedBox(height: 8),
        OutlinedButton.icon(onPressed: controller.start, icon: const Icon(Icons.refresh, size: 16), label: const Text('다시 고르기')),
      ],
    );
  }
}

class _ResultCard extends StatelessWidget {
  const _ResultCard({required this.rank, required this.rec, required this.onTap});
  final int rank;
  final Recommendation rec;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final o = rec.oreum;
    return Material(
      color: AppColors.white,
      borderRadius: BorderRadius.circular(AppRadius.card),
      elevation: 1,
      shadowColor: const Color(0x442F2418),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.card),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(
              width: 88,
              height: 88,
              child: Stack(children: [
                Positioned(left: 8, top: 8, child: OreumArt(oreum: o, width: 80, height: 80)),
                Container(
                  width: 32,
                  height: 32,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(color: AppColors.green500, shape: BoxShape.circle),
                  child: Text('$rank', style: displayText(AppText.body)),
                ),
              ]),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Wrap(spacing: 8, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                  Text(o.name, style: displayText(AppText.cardTitle)),
                  DifficultyBadge(difficulty: o.difficulty, restricted: o.restricted),
                ]),
                Text('${o.region} · ${o.minutes}분', style: bodyText(AppText.caption, color: AppColors.soil600)),
                const SizedBox(height: 4),
                Text(rec.reason, style: bodyText(AppText.caption)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}
