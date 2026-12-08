// 오름 상세 정보 (F2). 웹의 components/OreumDetail.tsx 와 같은 내용을 아래에서 올라오는 시트로 보여 줍니다.
// 묶음 아이콘("+2")을 누르면 그 자리의 오름들이 차례로 함께 나옵니다.

import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../location/locator.dart' show LatLng;
import '../models/oreum.dart';
import '../oreum_rules.dart';
import '../theme.dart';
import 'difficulty_badge.dart';
import 'felt_paint.dart';
import 'oreum_art.dart';
import 'review_section.dart';
import 'summit_button.dart';

/// 아래에서 올라오는 상세 시트를 엽니다. 닫히면(끌어내리기 · 바깥 누르기) Future 가 끝납니다.
Future<void> showOreumDetail(BuildContext context, {required List<Oreum> oreums, String? reason}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    // 리뷰를 쓸 때 자판이 올라오면 시트를 자판 위로 올립니다. 목록 아래 여백만 늘리면 보이는 칸은 그대로 자판 밑까지라,
    // 입력칸에 초점이 가도 "보인다"고 여겨 자판 뒤에 남습니다.
    builder: (context) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.72,
        minChildSize: 0.3,
        maxChildSize: 0.95,
        builder: (context, scroll) => OreumDetail(oreums: oreums, reason: reason, scrollController: scroll),
      ),
    ),
  );
}

class OreumDetail extends StatefulWidget {
  const OreumDetail({super.key, required this.oreums, this.reason, this.scrollController});

  /// 보여 줄 오름 (하나 또는 묶음 아이콘의 여럿)
  final List<Oreum> oreums;

  /// 추천에서 열었을 때 보여 줄 추천 이유
  final String? reason;
  final ScrollController? scrollController;

  @override
  State<OreumDetail> createState() => _OreumDetailState();
}

class _OreumDetailState extends State<OreumDetail> {
  /// 길찾기 출발지. 위치 권한을 이미 허용했을 때만 채워집니다 (권한 창은 띄우지 않음, 웹 useGrantedLocation)
  LatLng? _from;
  bool _asked = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_asked) return;
    _asked = true;
    AppScope.of(context).locator.grantedLocation().then((where) {
      // 시트를 닫은 뒤 늦게 온 위치는 버립니다
      if (mounted && where != null) setState(() => _from = where);
    });
  }

  @override
  Widget build(BuildContext context) {
    final oreums = widget.oreums;
    final reason = widget.reason;
    final from = _from;
    final many = oreums.length > 1;
    return ListView(
      controller: widget.scrollController,
      // 자판은 시트가 그 위로 올라가며 피합니다 (showOreumDetail)
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
      children: many
          ? [
              Text('이 근처 오름 ${oreums.length}곳', style: displayText(AppText.title)),
              Text('가까이 모여 있어 한 아이콘으로 묶었어요.', style: bodyText(AppText.caption, color: AppColors.soil600)),
              const SizedBox(height: 14),
              for (var i = 0; i < oreums.length; i++) ...[
                FeltCard(
                    color: AppColors.cream,
                    stitch: true,
                    child: OreumInfo(oreum: oreums[i], compact: true, index: i + 1, from: from)),
                const SizedBox(height: 14),
              ],
            ]
          : [OreumInfo(oreum: oreums.first, reason: reason, from: from)],
    );
  }
}

/// 오름 하나의 정보. 상세 하나일 때는 크게, 묶음일 때는 작게 씁니다.
class OreumInfo extends StatelessWidget {
  const OreumInfo({super.key, required this.oreum, this.reason, this.compact = false, this.index, this.from});
  final Oreum oreum;
  final String? reason;
  final bool compact;
  final int? index;

  /// 길찾기 출발지 (위치 권한을 이미 허용했을 때만)
  final LatLng? from;

  @override
  Widget build(BuildContext context) {
    final note = locationNote(oreum.locationSource);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (oreum.restricted) ...[
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            decoration: BoxDecoration(color: AppColors.restricted, borderRadius: BorderRadius.circular(AppRadius.pill)),
            child: Row(children: [
              const Icon(Icons.lock, size: 14, color: AppColors.soil900),
              const SizedBox(width: 8),
              // 좁은 폰 · 큰 글자에서 오른쪽으로 넘치지 않게 남은 폭 안에서 줄을 바꿉니다
              Expanded(child: Text('지금은 휴식년이라 들어갈 수 없어요', style: displayText(AppText.caption))),
            ]),
          ),
          const SizedBox(height: 12),
        ],
        if (compact) _compactHead() else ..._fullHead(),
        if (reason != null) ...[
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: AppColors.green100, borderRadius: BorderRadius.circular(AppRadius.inner)),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Icon(Icons.auto_awesome, size: 18, color: AppColors.green700),
              const SizedBox(width: 8),
              Expanded(child: Text(reason!, style: bodyText(AppText.body, color: AppColors.soil800))),
            ]),
          ),
        ],
        SizedBox(height: compact ? 12 : 16),
        // 숫자 세 칸: 비고(기슭에서 정상까지 = 실제로 오르는 높이) · 왕복 거리 · 왕복 시간
        Row(
          children: [
            for (final (label, value, icon) in [
              ('오르는 높이', '${_num(oreum.relativeHeight)}m', Icons.landscape),
              ('왕복 거리', '${_num(oreum.trailKm)}km', Icons.directions_walk),
              ('왕복 시간', '${oreum.minutes}분', Icons.schedule),
            ]) ...[
              Expanded(child: _Stat(label: label, value: value, icon: icon, compact: compact)),
              if (label != '왕복 시간') const SizedBox(width: 8),
            ],
          ],
        ),
        if (!compact) ...[
          const SizedBox(height: 8),
          Text('거리·시간은 높이와 넓이로 어림한 값이에요.',
              maxLines: 1, overflow: TextOverflow.ellipsis, style: bodyText(AppText.caption, color: AppColors.soil600)),
        ],
        if (!compact) ...[
          const SizedBox(height: 12),
          Text(oreum.description, style: bodyText(AppText.body)),
          if (note != null) ...[
            const SizedBox(height: 4),
            Text(note, style: bodyText(AppText.caption, color: AppColors.soil500)),
          ],
        ],
        const SizedBox(height: 12),
        Wrap(spacing: 8, runSpacing: 6, children: [
          _FacilityChip(label: '주차장', value: oreum.parking, icon: Icons.local_parking),
          _FacilityChip(label: '화장실', value: oreum.toilet, icon: Icons.wc),
        ]),
        // 완등 도장 (웹과 같은 자리: 주차장 · 화장실 아래)
        if (!compact) ...[
          const SizedBox(height: 16),
          SummitButton(oreumId: oreum.id),
          // 리뷰 칸 (웹과 같은 자리: 완등 버튼 아래. 묶음의 작은 카드에는 넣지 않음)
          ReviewSection(oreumId: oreum.id),
        ],
        // 묶음의 작은 카드는 길찾기를 맨 아래에 (상세 하나일 때는 소재지 옆, 웹과 같음)
        if (compact) ...[
          const SizedBox(height: 12),
          DirectionsButton(oreum: oreum, from: from, compact: true),
          // 출발지를 내 위치로 넣었을 때만 알려 줍니다 (위치는 우리 서버가 아니라 카카오맵으로만 넘어감)
          if (usesStart(oreum, from))
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(Brand.myLocation.startNote,
                  textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)),
            ),
          const SizedBox(height: 8),
          SummitButton(oreumId: oreum.id, compact: true),
        ],
      ],
    );
  }

  // 오름 사진은 저작권 때문에 싣지 않습니다. 이름이 맨 위, 소재지 옆에 작은 길찾기 (웹과 같음)
  List<Widget> _fullHead() => [
        Row(children: [
          Flexible(child: Text(oreum.name, style: displayText(AppText.displaySm))),
          const SizedBox(width: 8),
          DifficultyBadge(difficulty: oreum.difficulty, restricted: oreum.restricted),
        ]),
        const SizedBox(height: 4),
        Row(children: [
          Expanded(
            child: Text(oreum.address.isNotEmpty ? oreum.address : oreum.region,
                style: bodyText(AppText.caption, color: AppColors.soil600)),
          ),
          const SizedBox(width: 12),
          DirectionsButton(oreum: oreum, from: from),
        ]),
      ];

  Widget _compactHead() => Row(
        children: [
          SizedBox(
            width: 72,
            height: 72,
            child: Stack(clipBehavior: Clip.none, children: [
              Positioned(left: 6, top: 6, child: OreumArt(oreum: oreum, width: 64, height: 64)),
              if (index != null)
                Container(
                  width: 28,
                  height: 28,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(color: AppColors.green500, shape: BoxShape.circle, boxShadow: feltShadow),
                  child: Text('$index', style: displayText(AppText.caption)),
                ),
            ]),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Wrap(spacing: 8, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                Text(oreum.name, style: displayText(AppText.cardTitle)),
                DifficultyBadge(difficulty: oreum.difficulty, restricted: oreum.restricted),
              ]),
              Text(oreum.region, style: bodyText(AppText.caption, color: AppColors.soil600)),
            ]),
          ),
        ],
      );
}

/// 카카오맵 길찾기 버튼. 누르면 바깥 앱(또는 브라우저)으로 엽니다.
/// 상세 하나일 때는 소재지 옆의 작은 버튼(아이콘 없음), 묶음 카드에서는 맨 아래 넓은 버튼.
class DirectionsButton extends StatelessWidget {
  const DirectionsButton({super.key, required this.oreum, this.from, this.compact = false});
  final Oreum oreum;
  final LatLng? from;
  final bool compact;

  /// 열 주소 (출발지를 넣었는지 테스트에서 확인)
  Uri get uri => directionsUrl(oreum, from);

  @override
  Widget build(BuildContext context) {
    void open() => launchUrl(uri, mode: LaunchMode.externalApplication);
    if (compact) {
      return OutlinedButton.icon(
        onPressed: open,
        icon: const Icon(Icons.navigation, size: 16),
        label: Text('${oreum.name} 길찾기', overflow: TextOverflow.ellipsis),
      );
    }
    return OutlinedButton(
      onPressed: open,
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(0, 32),
        padding: const EdgeInsets.symmetric(horizontal: 12),
        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
        side: const BorderSide(color: AppColors.soil200, width: 2),
        backgroundColor: AppColors.white,
        foregroundColor: AppColors.soil800,
        textStyle: displayText(AppText.caption),
      ),
      child: const Text('길찾기'),
    );
  }
}

/// 382.0 → "382", 1.7 → "1.7" (웹과 같은 글자)
String _num(double v) => v == v.roundToDouble() ? v.toInt().toString() : v.toString();

class _Stat extends StatelessWidget {
  const _Stat({required this.label, required this.value, required this.icon, required this.compact});
  final String label;
  final String value;
  final IconData icon;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 4, vertical: compact ? 8 : 12),
      decoration: BoxDecoration(
        color: compact ? AppColors.white : AppColors.soil100,
        borderRadius: BorderRadius.circular(AppRadius.inner),
        boxShadow: feltShadow,
      ),
      child: Column(children: [
        // 좁은 칸이라 이름표가 두 줄로 넘어가지 않게 한 줄로
        FittedBox(
          fit: BoxFit.scaleDown,
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(icon, size: 12, color: AppColors.soil600),
            const SizedBox(width: 2),
            Text(label, style: bodyText(compact ? 12 : AppText.caption, color: AppColors.soil600)),
          ]),
        ),
        const SizedBox(height: 4),
        Text(value, style: displayText(compact ? AppText.cardTitle : AppText.number)),
      ]),
    );
  }
}

class _FacilityChip extends StatelessWidget {
  const _FacilityChip({required this.label, required this.value, required this.icon});
  final String label;
  final bool? value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final has = value == true;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      decoration: BoxDecoration(
        color: has ? AppColors.green100 : AppColors.soil100,
        borderRadius: BorderRadius.circular(AppRadius.pill),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 14, color: AppColors.soil700),
        const SizedBox(width: 4),
        Text(
          '$label ${facilityText(value)}',
          style: bodyText(AppText.caption, color: value == null ? AppColors.soil600 : AppColors.soil700).copyWith(
            // 없는 시설은 줄을 그어 한눈에 보이게 (웹과 같음)
            decoration: value == false ? TextDecoration.lineThrough : null,
          ),
        ),
      ]),
    );
  }
}
