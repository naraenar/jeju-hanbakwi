// 제주 지도 + 오름 아이콘 (F1). 웹의 components/JejuMap.tsx 를 앱으로 옮겼습니다.
//
// - 섬 · 한라산 · 구름은 IslandPainter 가 그리고, 오름 아이콘 · 이름표는 그 위에 누를 수 있는 위젯으로 올립니다.
// - 확대 · 이동: 두 손가락으로 벌리고 끌거나 + / − 버튼. 지금 보이는 창은 JejuMapController 가 들고 있습니다.
// - 묶음: 섬 전체일 때는 시 · 읍 · 면 이름표, 확대하면 화면에서 가까운 오름끼리 "+2" — 더 키우면 하나씩 보입니다.
// - 휴대폰 화면이 좁아서, 웹에서 지도 안에 겹쳐 두던 오름 수와 필터 버튼은 지도 위 · 아래 줄로 뺐습니다.

import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../brand.dart';
import '../controllers/map_controller.dart';
import '../controllers/my_location_controller.dart';
import '../map/grouping.dart';
import '../map/jeju_map.dart';
import '../map/jeju_regions.dart';
import '../map/camellia.dart';
import '../map/map_view.dart';
import '../map/plane_flight.dart';
import '../models/oreum.dart';
import '../oreum_rules.dart';
import '../theme.dart';
import 'camellia_flower.dart';
import 'camellia_spot_card.dart';
import 'difficulty_badge.dart';
import 'felt_paint.dart';
import 'felt_plane.dart';
import 'island_painter.dart';
import 'plane_spot_card.dart';
import 'tangerine_friend.dart';

/// 지도에 그릴 수 있는 오름과 그 지도 좌표
class _Located {
  _Located(this.oreum) : point = project(oreum.lat!, oreum.lng!);
  final Oreum oreum;
  final MapPoint point;
}

class JejuMap extends StatefulWidget {
  const JejuMap({
    super.key,
    required this.oreums,
    required this.controller,
    required this.selectedIds,
    required this.highlightIds,
    required this.onSelect,
    required this.onBackgroundTap,
    required this.myLocation,
  });

  /// 오름 전체 — 위경도가 있는 오름만 아이콘으로 그립니다
  final List<Oreum> oreums;
  final JejuMapController controller;

  /// 지금 상세가 열린 오름들
  final List<int> selectedIds;

  /// 검색 결과에 든 오름 — 아이콘에 흙빛 고리
  final Set<int> highlightIds;

  /// 아이콘을 누르면 그 아이콘에 든 오름 id 들 (하나 또는 여럿)
  final ValueChanged<List<int>> onSelect;

  /// 지도의 빈 곳을 눌렀을 때 — 열린 상세 닫기
  final VoidCallback onBackgroundTap;

  /// 내 위치 (버튼을 누르면 찾고, 찾으면 감귤 모자 인형을 그림)
  final MyLocationController myLocation;

  @override
  State<JejuMap> createState() => _JejuMapState();
}

class _JejuMapState extends State<JejuMap> {
  late List<_Located> _located = _locate(widget.oreums);

  // 두 손가락 확대 · 끌기를 시작할 때의 창과 손가락 자리
  MapView? _startView;
  Offset? _startFocal;

  static List<_Located> _locate(List<Oreum> list) => [for (final o in list) if (o.hasLocation) _Located(o)];

  // 비행기를 눌렀을 때 뜨는 도두봉 안내 (map/plane_flight.dart)
  bool _planeSpotOpen = false;
  late Oreum? _planeSpot = findPlaneSpot(widget.oreums, (o) => o.name);

  // 사라봉 곁 동백꽃과, 누르면 뜨는 사라봉 추천 (map/camellia.dart). 필터와 상관없이 늘 그립니다(장식이자 추천이라)
  bool _camelliaOpen = false;
  late _Located? _camellia = findCamelliaSpot(_located, (l) => l.oreum.name);

  @override
  void didUpdateWidget(JejuMap old) {
    super.didUpdateWidget(old);
    if (!identical(old.oreums, widget.oreums)) {
      _located = _locate(widget.oreums);
      _planeSpot = findPlaneSpot(widget.oreums, (o) => o.name);
      _camellia = findCamelliaSpot(_located, (l) => l.oreum.name);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge([widget.controller, widget.myLocation]),
      builder: (context, _) {
        final c = widget.controller;
        final me = widget.myLocation;
        final meNote = switch (me.status) {
          MyLocationStatus.outside => Brand.myLocation.outside,
          MyLocationStatus.denied => Brand.myLocation.denied,
          MyLocationStatus.unavailable => Brand.myLocation.unavailable,
          _ => null,
        };
        final view = c.view;
        // 켜 둔 필터에 맞는 오름 (상세가 열린 오름은 필터와 상관없이 남겨 둡니다) 중 창 안에 있는 것
        final shown = _located.where((l) => matchesMapFilter(l.oreum, c.filters) || widget.selectedIds.contains(l.oreum.id));
        final visible = shown.where((l) => isInView(view, l.point)).toList();

        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // 지금 화면의 오름 수 · 내 위치 버튼 · (못 찾았을 때) 안내
            Wrap(spacing: 6, runSpacing: 6, crossAxisAlignment: WrapCrossAlignment.center, children: [
              _CountPill(
                text: c.filters.isEmpty
                    ? '보고 싶은 난이도를 골라 주세요'
                    : '${c.zoomed ? '이 화면의' : '지도 위'} ${mapFilterPrefix(c.filters)}오름 ${visible.length}곳',
              ),
              _LocateButton(locating: me.status == MyLocationStatus.locating, onTap: me.locate),
              if (meNote != null) _NotePill(text: meNote),
            ]),
            const SizedBox(height: 8),
            AspectRatio(
              aspectRatio: mapWidth / mapHeight,
              child: LayoutBuilder(builder: (context, box) => _map(context, box.biggest, visible)),
            ),
            // ODbL: 오름 위치 일부와 시·읍·면 경계가 OpenStreetMap 자료라 지도 상자 바로 아래 오른쪽에 출처를 밝힙니다
            // (지도 안에 두면 휴대폰에서 이름표 · 버튼과 자리를 다퉈서 — 웹과 같은 자리)
            const _MapCredit(),
            const SizedBox(height: 10),
            _FilterBar(filters: c.filters, onToggle: c.toggleFilter),
          ],
        );
      },
    );
  }

  Widget _map(BuildContext context, Size size, List<_Located> visible) {
    final c = widget.controller;
    final view = c.view;
    final regionMode = c.regionMode;

    /// 지도 좌표 → 지도 상자 안의 px
    Offset toPx(MapPoint p) {
      final f = toViewFraction(view, p);
      return Offset(f.left * size.width, f.top * size.height);
    }

    // 내 위치 인형: 발끝(아래 가운데)이 내 위치. 섬 전체일 때는 이름표가 인형 위로(인형을 먼저), 확대했을 때는 오름 아이콘 위
    final where = widget.myLocation.status == MyLocationStatus.ok ? widget.myLocation.where : null;
    final mePoint = where == null ? null : project(where.lat, where.lng);
    final mePx = mePoint != null && isInView(view, mePoint) ? toPx(mePoint) : null;
    final meMarker = [
      if (mePx != null)
        Positioned(left: mePx.dx - MyLocationMarker.width / 2, top: mePx.dy - MyLocationMarker.height, child: const MyLocationMarker()),
    ];
    // 이름표가 비켜 갈 인형 자리 (지도 가운데 쪽으로 비키게)
    final meBox = mePx == null
        ? null
        : LabelBox(mePx.dx, mePx.dy - MyLocationMarker.height / 2, MyLocationMarker.width, MyLocationMarker.height, toCenter: true);

    final camellia = _camellia;
    final camelliaPx = camellia != null && isInView(view, camellia.point) ? toPx(camellia.point) : null;

    final layers = <Widget>[
      Positioned.fill(child: CustomPaint(painter: IslandPainter(view: view, regionMode: regionMode))),
      if (regionMode) ...[
        ...meMarker,
        ..._regionLabels(size, visible, toPx, meBox),
      ] else ...[
        ..._markers(size, visible, toPx),
        ...meMarker,
      ],
      // 사라봉 곁 동백꽃: 사라봉 점의 오른쪽 위(오름 아이콘을 덮지 않게). 이름표 · 아이콘보다 위라 섬 전체일 때도 가려지지 않습니다
      if (camelliaPx != null)
        Positioned(
          left: camelliaPx.dx + 8,
          top: camelliaPx.dy - CamelliaFlower.size * 0.75,
          child: CamelliaFlower(onTap: () => setState(() => _camelliaOpen = true)),
        ),
      // 북쪽 바다에서 공항으로 날아오는 펠트 비행기. 이름표 · 아이콘 위를 지나가게(공항 자리에 "제주시" 이름표가 있어
      // 아래에 두면 거의 가려져 누를 수 없어서), 확대 버튼보다는 아래. 누르면 도두봉 비행기 구경 안내
      Positioned.fill(child: FeltPlane(view: view, onTap: () => setState(() => _planeSpotOpen = true))),
      // 테두리 바느질 점선은 늘 맨 위 (확대해도 섬 그림 · 아이콘이 덮지 않게)
      const Positioned.fill(child: StitchBorder(color: AppColors.soil300)),
      Positioned(right: _ZoomButtons.right, bottom: _ZoomButtons.bottom, child: _ZoomButtons(controller: c)),
      // 비행기를 눌렀을 때: 지도 가운데 도두봉 안내. "지도에서 보기"는 카드를 닫고 도두봉 상세를 엽니다(지도도 그쪽으로)
      if (_planeSpotOpen)
        Positioned.fill(
          child: Padding(
            padding: const EdgeInsets.all(10),
            child: Center(
              child: PlaneSpotCard(
                onShow: _planeSpot == null
                    ? null
                    : () {
                        setState(() => _planeSpotOpen = false);
                        widget.onSelect([_planeSpot!.id]);
                      },
                onClose: () => setState(() => _planeSpotOpen = false),
              ),
            ),
          ),
        ),
      // 동백꽃을 눌렀을 때: 지도 가운데 사라봉 추천. "지도에서 보기"는 카드를 닫고 사라봉 상세를 엽니다
      if (_camelliaOpen && camellia != null)
        Positioned.fill(
          child: Padding(
            padding: const EdgeInsets.all(10),
            child: Center(
              child: CamelliaSpotCard(
                onShow: () {
                  setState(() => _camelliaOpen = false);
                  widget.onSelect([camellia.oreum.id]);
                },
                onClose: () => setState(() => _camelliaOpen = false),
              ),
            ),
          ),
        ),
    ];

    return Semantics(
      label: '제주 오름 지도. 두 손가락으로 벌려 확대하고 끌어서 옮겨요.',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.card),
        child: GestureDetector(
          // 빈 곳을 누르면 상세 닫기 (아이콘 · 이름표 · 버튼을 누르면 그쪽이 먼저 받습니다)
          behavior: HitTestBehavior.opaque,
          onTap: widget.onBackgroundTap,
          onScaleStart: (d) {
            _startView = view;
            _startFocal = d.localFocalPoint;
          },
          onScaleUpdate: (d) => _onScale(d, size),
          child: Stack(clipBehavior: Clip.hardEdge, children: layers),
        ),
      ),
    );
  }

  /// 손가락 두 개로 벌리면 그 자리 기준으로 확대하고, 끌면 옮깁니다 (웹의 핀치 · 끌기와 같은 계산)
  void _onScale(ScaleUpdateDetails d, Size size) {
    final start = _startView, f0 = _startFocal;
    if (start == null || f0 == null || size.width == 0) return;
    // 1) 시작할 때 손가락 아래 있던 지도 점을 기준으로 배율만큼 확대
    final focus = fractionToMap(start, f0.dx / size.width, f0.dy / size.height);
    var next = zoomAt(start, d.scale, focus);
    // 2) 손가락이 움직인 만큼 창을 반대로 옮기기 (화면 px → 지도 단위)
    final s = viewSize(next.scale);
    next = panBy(
      next,
      -(d.localFocalPoint.dx - f0.dx) / size.width * s.w,
      -(d.localFocalPoint.dy - f0.dy) / size.height * s.h,
    );
    widget.controller.setView(next);
  }

  /// 섬 전체일 때: 시·읍·면 이름표. 누르면 그 지역 오름이 모두 보이게 확대합니다
  List<Widget> _regionLabels(Size size, List<_Located> visible, Offset Function(MapPoint) toPx, LabelBox? meBox) {
    final groups = groupByRegion<_Located>(visible, (l) => l.oreum.region, (l) => l.point);
    // 작은 화면에서는 글자를 줄이고, 그래도 겹치는 이름표는 조금씩 밀어 자리를 폅니다 (spreadLabels)
    final compact = size.width < 520;
    final font = compact ? 10.0 : 13.0;
    final boxes = [
      for (final g in groups)
        () {
          final center = regionCenters[g.name];
          final at = toPx(center != null ? project(center[0], center[1]) : MapPoint(g.x, g.y));
          // 이름표 크기 어림: 글자 수 × 글자 크기 + 개수 칸 + 안쪽 여백
          final w = g.name.length * font * 1.05 + '${g.items.length}'.length * font * 0.62 + (compact ? 22 : 30);
          return LabelBox(at.dx, at.dy, w, font * 1.5 + (compact ? 6 : 10));
        }(),
    ];
    // 오른쪽 아래 확대 버튼 자리는 비켜 갑니다 (크기는 _ZoomButtons 와 같은 값)
    final buttonCount = widget.controller.zoomed ? 3 : 2;
    final buttonsH = buttonCount * (_ZoomButtons.size + _ZoomButtons.gap);
    final right = size.width - _ZoomButtons.right;
    final bottom = size.height - _ZoomButtons.bottom;
    final obstacles = [
      LabelBox(right - _ZoomButtons.size / 2, bottom - buttonsH / 2, _ZoomButtons.size, buttonsH),
      ?meBox,
    ];
    final spread = spreadLabels(boxes, boundsW: size.width, boundsH: size.height, obstacles: obstacles);

    return [
      for (var i = 0; i < groups.length; i++)
        Positioned(
          left: spread[i].x - spread[i].w / 2,
          top: spread[i].y - spread[i].h / 2,
          width: spread[i].w,
          height: spread[i].h,
          child: _RegionLabel(
            name: groups[i].name,
            count: groups[i].items.length,
            matched: groups[i].items.where((l) => widget.highlightIds.contains(l.oreum.id)).length,
            fontSize: font,
            onTap: () => widget.controller.fitTo([for (final l in groups[i].items) l.point]),
          ),
        ),
    ];
  }

  /// 확대했을 때: 오름 아이콘. 화면에서 가까이 붙은 오름은 하나로 묶고 "+2" 처럼 개수를 적습니다
  List<Widget> _markers(Size size, List<_Located> visible, Offset Function(MapPoint) toPx) {
    final clusters = clusterPoints<_Located>(visible, (l) => l.point, clusterDistance(widget.controller.view, size.width));
    final markers = [
      for (final cluster in clusters)
        () {
          final items = [for (final l in cluster.items) l.oreum];
          final ids = [for (final o in items) o.id];
          final matched = items.where((o) => widget.highlightIds.contains(o.id)).toList();
          return (
            at: toPx(MapPoint(cluster.x, cluster.y)),
            items: items,
            ids: ids,
            selected: ids.any(widget.selectedIds.contains),
            matched: matched,
          );
        }(),
    ];
    // 선택 · 검색 결과 아이콘은 이웃 아이콘보다 위에 그립니다 (뒤에 둘수록 위)
    int rank(bool selected, List<Oreum> matched) => selected ? 2 : (matched.isNotEmpty ? 1 : 0);
    markers.sort((a, b) => rank(a.selected, a.matched) - rank(b.selected, b.matched));

    const boxW = 180.0, iconBox = 44.0, bubbleH = 30.0;
    return [
      for (final m in markers)
        Positioned(
          key: ValueKey(m.ids.join('+')),
          // 아이콘 아래 끝이 오름 자리 조금 아래(웹의 translate -85%)에 오도록
          left: m.at.dx - boxW / 2,
          top: m.at.dy - iconBox * 0.85 - bubbleH,
          width: boxW,
          height: iconBox + bubbleH,
          child: _OreumMarker(
            items: m.items,
            selected: m.selected,
            matched: m.matched,
            onTap: () => widget.onSelect(m.ids),
          ),
        ),
    ];
  }
}

/// 지도 위 "지도 위 오름 250곳"
class _CountPill extends StatelessWidget {
  const _CountPill({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(AppRadius.pill),
          boxShadow: feltShadow,
        ),
        child: Semantics(liveRegion: true, child: Text(text, style: displayText(AppText.caption, color: AppColors.soil800))),
      );
}

/// "내 위치" 버튼 (누를 때만 위치 권한을 묻습니다)
class _LocateButton extends StatelessWidget {
  const _LocateButton({required this.locating, required this.onTap});
  final bool locating;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppRadius.pill),
        elevation: 0,
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.pill),
          onTap: locating ? null : onTap,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(AppRadius.pill), boxShadow: feltShadow, color: AppColors.white),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              const Icon(Icons.my_location, size: 14, color: AppColors.tangerine),
              const SizedBox(width: 4),
              Text(
                locating ? Brand.myLocation.locating : Brand.myLocation.button,
                style: displayText(AppText.caption, color: AppColors.soil800.withValues(alpha: locating ? 0.6 : 1)),
              ),
            ]),
          ),
        ),
      );
}

/// 내 위치를 못 그렸을 때의 안내 (제주 밖 · 권한 거절 · 못 찾음)
class _NotePill extends StatelessWidget {
  const _NotePill({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(
          color: AppColors.white.withValues(alpha: 0.95),
          borderRadius: BorderRadius.circular(AppRadius.pill),
          boxShadow: feltShadow,
        ),
        child: Semantics(liveRegion: true, child: Text(text, style: bodyText(AppText.caption))),
      );
}

/// 시·읍·면 이름표: 흰 알약 + 이름 + 오름 수
class _RegionLabel extends StatelessWidget {
  const _RegionLabel({
    required this.name,
    required this.count,
    required this.matched,
    required this.fontSize,
    required this.onTap,
  });
  final String name;
  final int count;

  /// 이 지역에 든 검색 결과 수 (있으면 흙빛 고리)
  final int matched;
  final double fontSize;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: '$name 오름 $count곳${matched > 0 ? ', 검색 결과 $matched곳' : ''} — 눌러서 확대',
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            color: AppColors.white.withValues(alpha: 0.95),
            borderRadius: BorderRadius.circular(AppRadius.pill),
            boxShadow: feltShadow,
            border: matched > 0 ? Border.all(color: AppColors.soil600, width: 2.5) : null,
          ),
          padding: EdgeInsets.only(left: fontSize * 0.6, right: 3),
          child: ExcludeSemantics(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Flexible(
                  child: Text(name, maxLines: 1, overflow: TextOverflow.clip, style: displayText(fontSize)),
                ),
                const SizedBox(width: 3),
                Container(
                  padding: EdgeInsets.symmetric(horizontal: fontSize * 0.4),
                  decoration: BoxDecoration(color: AppColors.green100, borderRadius: BorderRadius.circular(AppRadius.pill)),
                  child: Text('$count', style: displayText(fontSize, color: AppColors.green800)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 오름 아이콘: 둥근 언덕 모양 펠트. 하나면 난이도 색(휴식년은 흙빛 + 자물쇠), 묶음이면 흰 펠트 + "+3".
/// 선택했거나 검색 결과면 위에 이름 말풍선이 뜹니다.
class _OreumMarker extends StatelessWidget {
  const _OreumMarker({required this.items, required this.selected, required this.matched, required this.onTap});
  final List<Oreum> items;
  final bool selected;
  final List<Oreum> matched;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final first = items.first;
    final isGroup = items.length > 1;
    final highlighted = matched.isNotEmpty;
    final color = isGroup
        ? AppColors.white
        : first.restricted
            ? AppColors.restricted
            : difficultyColor(first.difficulty);
    final label = isGroup
        ? '오름 ${items.length}곳: ${items.map((o) => o.name).join(', ')}'
        : '${first.name} (${first.restricted ? '휴식년' : first.difficulty.label})';
    // 말풍선: 하나면 이름, 묶음이면 "다랑쉬 외 1곳" (검색 결과가 있으면 그 이름이 앞에)
    final lead = highlighted ? matched.first : first;
    final bubble = isGroup ? '${lead.name} 외 ${items.length - 1}곳' : first.name;

    final icon = AnimatedScale(
      scale: selected ? 1.25 : 1,
      duration: const Duration(milliseconds: 180),
      child: Container(
        width: isGroup ? 38 : 34,
        height: 24,
        alignment: Alignment.bottomCenter,
        padding: const EdgeInsets.only(bottom: 2),
        decoration: BoxDecoration(
          color: color,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(999), bottom: Radius.circular(10)),
          border: Border.all(color: selected ? AppColors.soil800 : AppColors.white, width: 3),
          boxShadow: [
            const BoxShadow(color: Color(0x2E2F2418), offset: Offset(0, 4), blurRadius: 10),
            // 검색 결과: 바깥에 흙빛 고리 (웹은 퍼지는 고리 애니메이션)
            if (highlighted && !selected) const BoxShadow(color: AppColors.soil600, spreadRadius: 4),
          ],
        ),
        child: isGroup
            ? Text('+${items.length}', style: displayText(11, color: AppColors.soil900).copyWith(height: 1))
            : first.restricted
                ? const Icon(Icons.lock, size: 11, color: AppColors.soil900)
                : null,
      ),
    );

    return Column(
      mainAxisAlignment: MainAxisAlignment.end,
      children: [
        if (selected || highlighted)
          IgnorePointer(
            child: Container(
              margin: const EdgeInsets.only(bottom: 3),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
              decoration: BoxDecoration(
                color: AppColors.white,
                borderRadius: BorderRadius.circular(AppRadius.pill),
                boxShadow: feltShadow,
              ),
              child: Text(bubble, maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(AppText.caption)),
            ),
          ),
        // 누르는 자리는 44 × 44 (손가락 크기), 아이콘은 그 아래쪽에
        Semantics(
          button: true,
          selected: selected,
          label: label,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: onTap,
            child: SizedBox(width: 44, height: 44, child: Align(alignment: const Alignment(0, 0.6), child: icon)),
          ),
        ),
      ],
    );
  }
}

/// 지도 자료 출처 한 줄: 지도 상자 바로 아래 오른쪽, 위 여백 4px · 흙빛 글자 (웹과 같음)
class _MapCredit extends StatelessWidget {
  const _MapCredit();

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 4),
        // Wrap: 아주 좁은 화면이나 큰 글자 설정에서는 넘치지 않고 둘째 줄로 내려가게
        child: Wrap(
          alignment: WrapAlignment.end,
          children: [
            Text('지도 자료 ', style: bodyText(AppText.caption, color: AppColors.soil600)),
            GestureDetector(
              onTap: () => launchUrl(Uri.parse('https://www.openstreetmap.org/copyright'), mode: LaunchMode.externalApplication),
              child: Text(
                '© OpenStreetMap contributors',
                style: bodyText(AppText.caption, color: AppColors.soil600).copyWith(decoration: TextDecoration.underline),
              ),
            ),
          ],
        ),
      );
}

/// 확대 · 축소 · 섬 전체 보기 (오른쪽 아래 바다)
class _ZoomButtons extends StatelessWidget {
  const _ZoomButtons({required this.controller});
  final JejuMapController controller;

  // 자리 값. 섬 전체일 때 시·읍·면 이름표가 이 자리를 비켜 가도록 _regionLabels 도 같은 값을 씁니다.
  static const double size = 40; // 버튼 지름
  static const double gap = 6; // 버튼 사이
  static const double right = 12; // 지도 오른쪽 끝에서
  static const double bottom = 10; // 지도 아래 끝에서

  @override
  Widget build(BuildContext context) {
    final c = controller;
    Widget button(String label, IconData icon, VoidCallback? onTap) => Padding(
          padding: const EdgeInsets.only(bottom: gap),
          child: Material(
            color: AppColors.white,
            shape: const CircleBorder(),
            elevation: 2,
            shadowColor: const Color(0x552F2418),
            child: IconButton(
              tooltip: label,
              onPressed: onTap,
              icon: Icon(icon, size: 20, color: AppColors.soil900),
              // 머티리얼 기본(48px)보다 작게 딱 맞춥니다 — 휴대폰에서 지도 높이가 200px 남짓이라
              style: IconButton.styleFrom(
                fixedSize: const Size.square(size),
                minimumSize: const Size.square(size),
                padding: EdgeInsets.zero,
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
            ),
          ),
        );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        // 섬 전체일 때는 필요 없어서 감춥니다. 확대했을 때는 맨 위 (웹과 같은 순서: 섬 전체 보기 → + → −)
        if (c.zoomed) button('섬 전체 보기', Icons.fullscreen, c.reset),
        button('지도 확대', Icons.add, c.view.scale >= maxScale ? null : c.zoomIn),
        button('지도 축소', Icons.remove, c.zoomed ? c.zoomOut : null),
      ],
    );
  }
}

/// 아이콘 색 설명이자 필터 버튼: 누를 때마다 그 난이도(또는 휴식년)를 켜고 끕니다. 여러 개를 함께 켤 수 있어요
class _FilterBar extends StatelessWidget {
  const _FilterBar({required this.filters, required this.onToggle});
  final Set<MapFilter> filters;
  final ValueChanged<MapFilter> onToggle;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '지도 오름 거르기',
      child: Wrap(
        spacing: 6,
        runSpacing: 6,
        children: [
          for (final f in MapFilter.values)
            () {
              final on = filters.contains(f);
              final dot = f == MapFilter.restricted
                  ? const Icon(Icons.lock, size: 12, color: AppColors.soil700)
                  : HillDot(
                      color: difficultyColor(Difficulty.values.byName(f.name)).withValues(alpha: on ? 1 : 0.5),
                    );
              return Semantics(
                button: true,
                toggled: on,
                child: Material(
                  // 고른 필터: 꾹 눌린 연두 펠트, 안 고른 필터: 흰 펠트
                  color: on ? AppColors.green100 : AppColors.white,
                  shape: StadiumBorder(side: BorderSide(color: on ? AppColors.green400 : AppColors.soil200, width: 1.5)),
                  child: InkWell(
                    customBorder: const StadiumBorder(),
                    onTap: () => onToggle(f),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          dot,
                          const SizedBox(width: 5),
                          Text(f.label, style: displayText(AppText.caption, color: on ? AppColors.green900 : AppColors.soil600)),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            }(),
        ],
      ),
    );
  }
}
