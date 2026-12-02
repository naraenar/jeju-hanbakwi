// 검색 탭: 오름 이름이나 지역으로 찾기 (F3). 웹의 components/SearchSection.tsx 와 같은 내용입니다.
// 검색 결과는 지도 탭의 아이콘 · 이름표에도 흙빛 고리로 표시됩니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/search_controller.dart';
import '../models/oreum.dart';
import '../theme.dart';
import '../widgets/difficulty_badge.dart';
import '../widgets/oreum_art.dart';
import '../widgets/state_views.dart';

/// 결과가 없을 때 눌러 볼 수 있는 예시 검색어
const _examples = ['애월', '성산', '새별'];

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key, required this.oreums, required this.search});
  final OreumsController oreums;
  final OreumSearchController search;

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _text = TextEditingController();

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  void _submit([String? value]) {
    if (value != null) _text.text = value;
    widget.search.submit(_text.text);
    FocusScope.of(context).unfocus();
  }

  @override
  Widget build(BuildContext context) {
    final c = widget.oreums;
    final s = widget.search;
    return ListenableBuilder(
      listenable: Listenable.merge([c, s, _text]),
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
        children: [
          CenteredBody(
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              TextField(
                controller: _text,
                textInputAction: TextInputAction.search,
                onSubmitted: (_) => _submit(),
                onChanged: (_) => s.typing(),
                style: bodyText(AppText.body, color: AppColors.soil900),
                decoration: InputDecoration(
                  hintText: Brand.searchPlaceholder,
                  prefixIcon: const Icon(Icons.search, color: AppColors.soil500),
                  suffixIcon: Row(mainAxisSize: MainAxisSize.min, children: [
                    if (_text.text.isNotEmpty)
                      IconButton(
                        tooltip: '검색어 지우기',
                        icon: const Icon(Icons.close, size: 18),
                        onPressed: () {
                          _text.clear();
                          s.clear();
                        },
                      ),
                    Padding(
                      padding: const EdgeInsets.only(right: 6),
                      child: FilledButton(
                        onPressed: _submit,
                        style: FilledButton.styleFrom(
                          padding: const EdgeInsets.symmetric(horizontal: 18),
                          minimumSize: const Size(0, 40),
                          textStyle: displayText(AppText.body),
                        ),
                        child: const Text('검색'),
                      ),
                    ),
                  ]),
                ),
              ),
              if (s.needsText)
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 0),
                  child: Text('오름 이름이나 지역을 입력해 주세요.', style: bodyText(AppText.caption, color: AppColors.error)),
                ),
              const SizedBox(height: 16),
              ..._results(context),
            ]),
          ),
        ],
      ),
    );
  }

  List<Widget> _results(BuildContext context) {
    final c = widget.oreums;
    final s = widget.search;
    // 검색어를 넣었을 때만 목록 자리를 그립니다
    if (s.submitted == null) {
      return [
        Text('예: ${_examples.join(' · ')}', textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil500)),
      ];
    }
    if (c.loading) return const [Padding(padding: EdgeInsets.all(32), child: Center(child: CircularProgressIndicator()))];
    if (c.error != null) {
      return [LoadError(message: '서버가 켜져 있는지 확인한 뒤 다시 시도해 주세요.', onRetry: c.loadOreums)];
    }
    final results = s.results(c.oreums);
    if (results.isEmpty) {
      return [
        EmptyCard(
          message: "'${s.submitted}'에 맞는 오름이 없어요",
          child: Wrap(spacing: 8, children: [
            for (final word in _examples)
              ActionChip(
                label: Text(word, style: displayText(AppText.caption, color: AppColors.soil800)),
                backgroundColor: AppColors.green100,
                side: BorderSide.none,
                shape: const StadiumBorder(),
                onPressed: () => _submit(word),
              ),
          ]),
        ),
      ];
    }
    final shell = AppScope.of(context).shell;
    return [
      Padding(
        padding: const EdgeInsets.fromLTRB(8, 0, 8, 8),
        child: Text("'${s.submitted}' 오름 ${results.length}곳", style: displayText(AppText.caption, color: AppColors.soil700)),
      ),
      for (final o in results) ...[
        _ResultRow(oreum: o, onTap: () => shell.open([o.id])),
        const SizedBox(height: 12),
      ],
    ];
  }
}

class _ResultRow extends StatelessWidget {
  const _ResultRow({required this.oreum, required this.onTap});
  final Oreum oreum;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppRadius.card),
        elevation: 1,
        shadowColor: const Color(0x442F2418),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 16, 12),
            child: Row(children: [
              OreumArt(oreum: oreum, width: 64, height: 64),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(oreum.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(AppText.cardTitle)),
                  Text(
                    oreum.hasLocation ? oreum.region : '${oreum.region} · 지도 위치 없음',
                    style: bodyText(AppText.caption, color: AppColors.soil600),
                  ),
                ]),
              ),
              Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                DifficultyBadge(difficulty: oreum.difficulty, restricted: oreum.restricted),
                const SizedBox(height: 4),
                Row(mainAxisSize: MainAxisSize.min, children: [
                  const Icon(Icons.schedule, size: 12, color: AppColors.soil600),
                  const SizedBox(width: 3),
                  Text('${oreum.minutes}분', style: bodyText(AppText.caption, color: AppColors.soil600)),
                ]),
              ]),
            ]),
          ),
        ),
      );
}
