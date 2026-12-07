// 목록 탭: 내 위치에서 가까운 오름부터 죽 보여 주고, 위의 검색창으로 이름 · 지역을 좁힙니다.
// (예전 검색 탭을 넓힌 것. 코스 탭은 사용자 요청으로 뺐습니다)
// - 내 위치를 알면 가까운 순 + 줄마다 거리, 모르면 가나다순 + "내 위치 찾기" 버튼
// - 순서 규칙은 oreum_rules.dart 의 byDistance (화면 없이 테스트)
// - 검색 결과는 지도 탭의 아이콘 · 이름표에도 흙빛 고리로 표시됩니다.
// - 위쪽 탭 둘: 오름 목록(위 내용) · 완등한 오름(widgets/my_lists.dart)

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/my_location_controller.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/search_controller.dart';
import '../models/oreum.dart';
import '../oreum_rules.dart';
import '../theme.dart';
import '../widgets/difficulty_badge.dart';
import '../widgets/my_lists.dart';
import '../widgets/oreum_art.dart';
import '../widgets/state_views.dart';

/// 결과가 없을 때 눌러 볼 수 있는 예시 검색어
const _examples = ['애월', '성산', '새별'];

class ListScreen extends StatefulWidget {
  const ListScreen({super.key, required this.oreums, required this.search, required this.myLocation});
  final OreumsController oreums;
  final OreumSearchController search;
  final MyLocationController myLocation;

  @override
  State<ListScreen> createState() => _ListScreenState();
}

class _ListScreenState extends State<ListScreen> {
  final TextEditingController _text = TextEditingController();

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  /// 검색. 빈 칸으로 누르면 검색을 풀고 전체 목록으로 돌아갑니다
  void _submit([String? value]) {
    if (value != null) _text.text = value;
    if (_text.text.trim().isEmpty) {
      widget.search.clear();
    } else {
      widget.search.submit(_text.text);
    }
    FocusScope.of(context).unfocus();
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Column(children: [
        TabBar(
          labelStyle: displayText(AppText.body),
          unselectedLabelStyle: displayText(AppText.body),
          labelColor: AppColors.green800,
          unselectedLabelColor: AppColors.soil600,
          indicatorColor: AppColors.green500,
          indicatorWeight: 3,
          dividerColor: AppColors.soil200,
          tabs: [Tab(text: Brand.list.tabAll), Tab(text: Brand.list.tabSummits)],
        ),
        Expanded(
          child: TabBarView(children: [
            _allTab(),
            MySummitsTab(oreums: widget.oreums),
          ]),
        ),
      ]),
    );
  }

  /// 첫 탭: 전체 오름 목록 + 검색
  Widget _allTab() {
    final c = widget.oreums;
    final s = widget.search;
    final me = widget.myLocation;
    return ListenableBuilder(
      listenable: Listenable.merge([c, s, me, _text]),
      builder: (context, _) {
        final head = <Widget>[_searchField(), const SizedBox(height: 12), _locationLine(me), const SizedBox(height: 12)];
        final rows = _rows(context);
        // 오름이 300곳이 넘어 보이는 줄만 그리는 builder 로. 맨 끝 자료 출처 바닥글은 사용자 요청으로 뺌
        return ListView.builder(
          padding: const EdgeInsets.only(top: 16, bottom: 16),
          itemCount: head.length + rows.length,
          itemBuilder: (context, i) {
            return Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: CenteredBody(child: i < head.length ? head[i] : rows[i - head.length]),
            );
          },
        );
      },
    );
  }

  Widget _searchField() {
    final s = widget.search;
    return TextField(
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
    );
  }

  /// 순서 안내: 가까운 순이면 한 줄, 아니면 왜 가나다순인지 + "내 위치 찾기" (못 찾았으면 까닭도).
  /// 권한 없음 · 제주 밖은 버튼을 누를 때 토스트로 알려서(home_shell.dart) 여기서는 가나다순 안내만
  Widget _locationLine(MyLocationController me) {
    if (me.status == MyLocationStatus.ok) {
      return Row(children: [
        const Icon(Icons.near_me, size: 16, color: AppColors.green700),
        const SizedBox(width: 4),
        Text(Brand.list.near, style: displayText(AppText.caption, color: AppColors.green800)),
      ]);
    }
    final note = switch (me.status) {
      MyLocationStatus.unavailable => Brand.myLocation.unavailable,
      _ => Brand.list.byName,
    };
    final locating = me.status == MyLocationStatus.locating;
    return Row(children: [
      Expanded(child: Text(note, style: bodyText(AppText.caption, color: AppColors.soil600))),
      const SizedBox(width: 8),
      OutlinedButton.icon(
        onPressed: locating ? null : () => me.locate(byUser: true),
        icon: locating
            ? const SizedBox.square(dimension: 14, child: CircularProgressIndicator(strokeWidth: 2))
            : const Icon(Icons.my_location, size: 16, color: AppColors.tangerine),
        label: Text(locating ? Brand.myLocation.locating : Brand.list.locate, style: displayText(AppText.caption, color: AppColors.soil800)),
      ),
    ]);
  }

  List<Widget> _rows(BuildContext context) {
    final c = widget.oreums;
    final s = widget.search;
    if (c.loading) return const [Padding(padding: EdgeInsets.all(32), child: Center(child: CircularProgressIndicator()))];
    if (c.error != null) {
      return [LoadError(message: '서버가 켜져 있는지 확인한 뒤 다시 시도해 주세요.', onRetry: c.loadOreums)];
    }
    final source = s.submitted == null ? c.oreums : s.results(c.oreums);
    if (s.submitted != null && source.isEmpty) {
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
    final list = byDistance(source, widget.myLocation.where);
    final shell = AppScope.of(context).shell;
    return [
      Padding(
        padding: const EdgeInsets.fromLTRB(8, 0, 8, 8),
        // 줄마다 CenteredBody 로 감싸 가운데로 가지 않게 왼쪽에 붙입니다
        child: Align(
          alignment: Alignment.centerLeft,
          child: Text(
            s.submitted == null ? '오름 ${list.length}곳' : "'${s.submitted}' 오름 ${list.length}곳",
            style: displayText(AppText.caption, color: AppColors.soil700),
          ),
        ),
      ),
      for (final n in list)
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: _ResultRow(oreum: n.oreum, km: n.km, onTap: () => shell.open([n.oreum.id])),
        ),
    ];
  }
}

class _ResultRow extends StatelessWidget {
  const _ResultRow({required this.oreum, required this.km, required this.onTap});
  final Oreum oreum;

  /// 내 위치에서의 거리 (모르면 null)
  final double? km;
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
                  if (km != null)
                    Text(distanceText(km!), style: displayText(AppText.caption, color: AppColors.green800)),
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
