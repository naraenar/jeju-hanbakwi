// 코스 탭: 난이도별 오름 코스. 쉬움 → 보통 → 어려움 단계를 고르면, 섬 안의 쪽마다 짧게 걸리는 오름부터 보여 줍니다.
// 웹의 components/CourseSection.tsx 와 같은 내용입니다. (서버 GET /oreum-courses)

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../controllers/oreums_controller.dart';
import '../models/oreum.dart';
import '../theme.dart';
import '../widgets/difficulty_badge.dart';
import '../widgets/felt_paint.dart';
import '../widgets/state_views.dart';

/// 쪽마다 처음에 보여 줄 오름 수 (나머지는 "더 보기")
const int firstShown = 8;

class CourseScreen extends StatefulWidget {
  const CourseScreen({super.key, required this.oreums});
  final OreumsController oreums;

  @override
  State<CourseScreen> createState() => _CourseScreenState();
}

class _CourseScreenState extends State<CourseScreen> {
  /// 처음엔 쉬움 단계부터
  Difficulty _level = Difficulty.easy;

  /// 쪽마다 "더 보기"를 눌렀는지 (단계를 바꾸면 처음으로)
  final Set<String> _expanded = {};

  @override
  Widget build(BuildContext context) {
    final c = widget.oreums;
    return ListenableBuilder(
      listenable: c,
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
        children: [
          Text('난이도별 오름 코스', textAlign: TextAlign.center, style: displayText(AppText.title)),
          const SizedBox(height: 4),
          Text('쉬운 단계부터 하나씩 올라가 보세요. 거리·시간은 높이와 넓이로 어림한 값이에요.',
              textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)),
          const SizedBox(height: 16),
          if (c.coursesLoading)
            const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator()))
          else if (c.coursesError != null)
            LoadError(message: c.coursesError!, onRetry: c.loadCourses)
          else if (c.courses.every((l) => l.total == 0))
            const EmptyCard(message: '아직 코스에 넣을 오름이 없어요')
          else
            ..._levels(context, c.courses),
        ],
      ),
    );
  }

  List<Widget> _levels(BuildContext context, List<CourseLevel> levels) {
    final current = levels.where((l) => l.difficulty == _level).firstOrNull;
    return [
      // 단계 고르기: 고른 단계는 초록 바탕에 흰 글자, 나머지는 흰 바탕.
      // 휴대폰 폭에서 세 단계가 한 줄에 다 안 들어가면 다음 줄로 내려 모두 보이게 합니다
      Wrap(alignment: WrapAlignment.center, spacing: 8, runSpacing: 8, children: [
        for (var i = 0; i < levels.length; i++)
          _LevelTab(
            text: '${i + 1}단계 · ${levels[i].label} ${levels[i].total}곳',
            selected: levels[i].difficulty == _level,
            onTap: () => setState(() {
              _level = levels[i].difficulty;
              _expanded.clear();
            }),
          ),
      ]),
      const SizedBox(height: 16),
      if (current != null)
        FeltCard(
          stitch: true,
          padding: const EdgeInsets.all(20),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Padding(
                padding: const EdgeInsets.only(top: 5),
                child: HillDot(color: difficultyColor(current.difficulty), width: 16, height: 12),
              ),
              const SizedBox(width: 8),
              Expanded(child: Text(current.guide, style: bodyText(AppText.body))),
            ]),
            for (final area in current.areas) ..._area(context, current, area),
          ]),
        ),
    ];
  }

  List<Widget> _area(BuildContext context, CourseLevel level, CourseArea area) {
    final key = '${level.difficulty.name}-${area.area}';
    final open = _expanded.contains(key);
    final shown = open ? area.oreums : area.oreums.take(firstShown).toList();
    final shell = AppScope.of(context).shell;
    return [
      const SizedBox(height: 20),
      Text.rich(TextSpan(children: [
        TextSpan(text: area.area == '중산간' ? '중산간 (한라산 자락) ' : '${area.area}쪽 ', style: displayText(AppText.cardTitle)),
        TextSpan(text: '${area.oreums.length}곳', style: bodyText(AppText.caption, color: AppColors.soil600)),
      ])),
      const SizedBox(height: 8),
      // 넓은 화면에서는 두 줄 이상으로 나란히
      LayoutBuilder(builder: (context, box) {
        final columns = box.maxWidth >= 900 ? 4 : (box.maxWidth >= 560 ? 2 : 1);
        final w = (box.maxWidth - 8 * (columns - 1)) / columns;
        return Wrap(spacing: 8, runSpacing: 8, children: [
          for (final o in shown) SizedBox(width: w, child: _CourseItem(oreum: o, onTap: () => shell.open([o.id]))),
        ]);
      }),
      if (area.oreums.length > firstShown)
        Padding(
          padding: const EdgeInsets.only(top: 8),
          child: TextButton(
            style: TextButton.styleFrom(
              backgroundColor: difficultyColor(level.difficulty),
              foregroundColor: difficultyTextColor(level.difficulty),
              shape: const StadiumBorder(),
              textStyle: displayText(AppText.caption),
            ),
            onPressed: () => setState(() => open ? _expanded.remove(key) : _expanded.add(key)),
            child: Text(open ? '접기' : '${area.oreums.length - firstShown}곳 더 보기'),
          ),
        ),
    ];
  }
}

class _LevelTab extends StatelessWidget {
  const _LevelTab({required this.text, required this.selected, required this.onTap});
  final String text;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        selected: selected,
        button: true,
        child: Material(
          color: selected ? AppColors.green700 : AppColors.white,
          shape: const StadiumBorder(),
          elevation: 1,
          shadowColor: const Color(0x442F2418),
          child: InkWell(
            customBorder: const StadiumBorder(),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 9),
              child: Text(text, style: displayText(AppText.caption, color: selected ? AppColors.white : AppColors.soil800)),
            ),
          ),
        ),
      );
}

class _CourseItem extends StatelessWidget {
  const _CourseItem({required this.oreum, required this.onTap});
  final CourseOreum oreum;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: AppColors.cream,
        borderRadius: BorderRadius.circular(AppRadius.inner),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.inner),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Flexible(
                      child: Text(oreum.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(AppText.body)),
                    ),
                    if (!oreum.hasLocation) ...[
                      const SizedBox(width: 4),
                      const Icon(Icons.location_off, size: 13, color: AppColors.soil500, semanticLabel: '지도 위치 없음'),
                    ],
                  ]),
                  Text(oreum.region,
                      maxLines: 1, overflow: TextOverflow.ellipsis, style: bodyText(AppText.caption, color: AppColors.soil600)),
                ]),
              ),
              Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                _iconText(Icons.schedule, '${oreum.minutes}분'),
                _iconText(Icons.directions_walk, '${oreum.trailKm}km'),
              ]),
            ]),
          ),
        ),
      );

  Widget _iconText(IconData icon, String text) => Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 12, color: AppColors.soil700),
        const SizedBox(width: 3),
        Text(text, style: bodyText(AppText.caption)),
      ]);
}
