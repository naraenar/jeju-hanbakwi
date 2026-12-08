// 일출 · 일몰 명소 추천 카드 (앱을 열면 올라오는 바텀 모달 안, sun_sheet.dart). 웹 components/SunSpots.tsx 를 옮겼습니다.
// 돌하르방이 펠트 말풍선으로 알려 줍니다. 지금 시각(sun_rules.dart spotPlanAt)으로 하늘이 바뀝니다:
//   해 뜬 뒤 ~ 해 지기 전: 남색 → 보라 → 분홍 노을 하늘 + 일몰 명소
//   해 진 뒤 ~ 해 뜨기 1시간 전: 남색(위 1/3, 달 · 별) → 아래로 갈수록 붉은 하늘 + 일출 명소
//   해 뜨기 1시간 전 ~ 해 뜰 때: 남색은 위 1/4 만, 붉은빛이 더 넓은 새벽 하늘 + 일출 명소
// 흐리거나 비가 오면 회색 구름(+빗줄기)을 덮고, 명소 대신 걷기 좋은 다른 오름 3곳과 오름 이야기를 보여 줍니다.
// 값은 밖(SunSpotsController)에서 받아 그리기만 합니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../controllers/sun_spots_controller.dart';
import '../models/oreum.dart';
import '../models/sun_times.dart';
import '../sun_rules.dart';
import '../theme.dart';
import 'difficulty_badge.dart';
import 'dolharubang.dart';
import 'felt_paint.dart';

/// 웹의 sm(640px): 이보다 좁으면(휴대폰) 바텀 모달 한 화면에 다 들어가게 촘촘히 — 돌하르방은 작게 제목 옆, 명소는 작은 타일 세 칸
const double _wide = 640;

Color _toneColor(SkyTone t) => switch (t) {
      SkyTone.navy => AppColors.skyNavy,
      SkyTone.sunrisePlum => AppColors.sunrisePlum,
      SkyTone.sunriseRed => AppColors.sunriseRed,
      SkyTone.sunriseEmber => AppColors.sunriseEmber,
      SkyTone.twilightPurple => AppColors.twilightPurple,
      SkyTone.twilightMauve => AppColors.twilightMauve,
      SkyTone.twilightPink => AppColors.twilightPink,
      SkyTone.cloudySky => AppColors.cloudySky,
      SkyTone.stone => AppColors.stone,
      SkyTone.cloudGrey => AppColors.cloudGrey,
    };

/// 오름 언덕 색 = 난이도 색
Color _hillOf(Oreum o) => o.restricted ? AppColors.restricted : difficultyColor(o.difficulty);

class SunSpotsView extends StatelessWidget {
  const SunSpotsView({super.key, required this.card, required this.onOpen});
  final SunSpotsCard card;
  final ValueChanged<int> onOpen;

  @override
  Widget build(BuildContext context) {
    final plan = card.plan;
    final sky = card.weather.sky;
    final clear = canSeeSun(sky);
    // 흐린 낮만 밝은 회색 하늘: 테두리 실 · 돌하르방 테두리를 어두운 색으로
    final dark = !(plan.sky == SkyMood.sunset && !clear);
    final copy = plan.kind == SunEvent.sunrise ? Brand.sunSpots.sunrise : Brand.sunSpots.sunset;

    return Semantics(
      container: true,
      label: '일출 · 일몰 명소 추천',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.card),
        child: Stack(children: [
          Positioned.fill(child: CustomPaint(painter: _FeltSkyPainter(skyBands(plan.sky, clear)))),
          Positioned.fill(child: CustomPaint(painter: _SkyDecorPainter(plan.sky, sky))),
          LayoutBuilder(builder: (context, box) {
            final wide = box.maxWidth >= _wide;
            return Padding(
              padding: EdgeInsets.all(wide ? 24 : 10),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                _GuideRow(card: card, wide: wide, dark: dark),
                SizedBox(height: wide ? 16 : 6),
                // 휴대폰: 작은 돌하르방을 섹션 제목 옆 빈자리에 (말풍선은 화면 폭 가득 — 칩이 한 줄에 들어가 모달이 짧아짐)
                if (wide)
                  _Pill(text: clear ? copy.heading : Brand.sunSpots.altHeading)
                else
                  Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                    Padding(
                      padding: const EdgeInsets.only(left: 12),
                      child: Dolharubang(width: 34, waving: true, talking: true, onDark: dark),
                    ),
                    const SizedBox(width: 10),
                    Flexible(child: _Pill(text: clear ? copy.heading : Brand.sunSpots.altHeading)),
                  ]),
                const SizedBox(height: 8),
                _SpotGrid(wide: wide, children: [
                  if (clear)
                    for (final s in card.picks.spots)
                      _SpotCard(
                        oreum: s.oreum,
                        onOpen: onOpen,
                        scene: _SpotScenePainter(plan.kind, _hillOf(s.oreum)),
                        wide: wide,
                        extra: [_icon(Icons.explore_outlined), TextSpan(text: ' ${s.facing}   ')],
                      )
                  else
                    for (final a in card.picks.alternatives)
                      _SpotCard(
                        oreum: a.oreum,
                        onOpen: onOpen,
                        scene: _AltScenePainter(sky, _hillOf(a.oreum)),
                        wide: wide,
                        extra: [TextSpan(text: '${a.note}   ')],
                      ),
                ]),
                if (!clear) ...[SizedBox(height: wide ? 12 : 8), _TipBox(tip: card.picks.tip, wide: wide)],
              ]),
            );
          }),
          // 카드 테두리 바느질: 하늘 그림에 가리지 않게 맨 위 층. 어두운 하늘은 흰 실, 흐린 낮은 흙빛 실
          Positioned.fill(child: StitchBorder(color: dark ? AppColors.white : AppColors.soil400)),
        ]),
      ),
    );
  }
}

/// 돌하르방 + 말풍선. 휴대폰: 말풍선만(꼬리 아래로 — 돌하르방은 아래 섹션 제목 옆) / 넓은 화면: 돌하르방 왼쪽 · 말풍선 오른쪽(꼬리 왼쪽으로)
class _GuideRow extends StatelessWidget {
  const _GuideRow({required this.card, required this.wide, required this.dark});
  final SunSpotsCard card;
  final bool wide;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    if (!wide) {
      return Stack(clipBehavior: Clip.none, children: [
        _Bubble(card: card, wide: false),
        const Positioned(left: 24, bottom: -13, child: _Tail(down: true)),
      ]);
    }
    return Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
      Dolharubang(width: 104, waving: true, talking: true, onDark: dark),
      const SizedBox(width: 14),
      Flexible(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 600),
          child: Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Stack(clipBehavior: Clip.none, children: [
              _Bubble(card: card, wide: true),
              const Positioned(left: -11, bottom: 48, child: _Tail(down: false)),
            ]),
          ),
        ),
      ),
    ]);
  }
}

/// 말풍선: 시각 칩 → 남은 시간(가장 크게) → 한마디 → 그 무렵 날씨 · 옷차림 · 챙길 것 · 돌하르방 한마디
class _Bubble extends StatelessWidget {
  const _Bubble({required this.card, required this.wide});
  final SunSpotsCard card;
  final bool wide;

  @override
  Widget build(BuildContext context) {
    final plan = card.plan;
    final sky = card.weather.sky;
    final copy = plan.kind == SunEvent.sunrise ? Brand.sunSpots.sunrise : Brand.sunSpots.sunset;
    final advice = sunAdvice(plan.kind, card.weather.tempC, sky);
    final (chipBg, chipFg) = switch (plan.sky) {
      SkyMood.sunset => (AppColors.twilightPurple, AppColors.white),
      SkyMood.night => (AppColors.skyNavy, AppColors.moon),
      SkyMood.dawn => (AppColors.sunriseEmber, AppColors.white),
    };
    final lead = sky == SkyWeather.clear
        ? copy.lead
        : '오늘 ${copy.event}${sky == SkyWeather.rain ? ' ' : '는 '}${sky == SkyWeather.rain ? Brand.sunSpots.rain : Brand.sunSpots.cloudy}.';
    final weatherIcon = switch (sky) {
      SkyWeather.clear => Icons.wb_sunny_outlined,
      SkyWeather.cloudy => Icons.cloud_outlined,
      SkyWeather.rain => Icons.water_drop_outlined,
    };
    final carryIcon = switch (advice.icon) {
      AdviceIcon.drink => Icons.coffee_outlined,
      AdviceIcon.water => Icons.local_drink_outlined,
      AdviceIcon.fan => Icons.air,
      AdviceIcon.umbrella => Icons.umbrella_outlined,
    };

    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(wide ? 14 : 10),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(AppRadius.card), boxShadow: feltShadow),
      child: Stack(children: [
        const Positioned.fill(child: StitchBorder(color: AppColors.soil300, inset: -6)),
        Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          // 시각 칩
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
            decoration: BoxDecoration(color: chipBg, borderRadius: BorderRadius.circular(AppRadius.pill)),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Icon(Icons.wb_twilight, size: 14, color: chipFg),
              const SizedBox(width: 4),
              // 좁은 폰 · 큰 글자에서 카드 밖으로 넘치지 않게 남은 폭 안에서 줄을 바꿉니다
              Flexible(
                child: Text('${plan.day} ${copy.event} ${formatClock(card.time)}', style: bodyText(AppText.caption, color: chipFg)),
              ),
            ]),
          ),
          const SizedBox(height: 6),
          // 남은 시간 (가장 크게)
          Text.rich(
            TextSpan(children: [
              const WidgetSpan(
                alignment: PlaceholderAlignment.middle,
                child: Padding(
                  padding: EdgeInsets.only(right: 4),
                  child: Icon(Icons.hourglass_bottom, size: 18, color: AppColors.soil600),
                ),
              ),
              TextSpan(text: '${copy.event}까지 '),
              TextSpan(
                text: formatRemaining(plan.minutesLeft),
                style: displayText(AppText.cardTitle, color: AppColors.green800),
              ),
              const TextSpan(text: ' 남았어요'),
            ]),
            style: displayText(AppText.cardTitle),
          ),
          const SizedBox(height: 2),
          Text(lead, style: bodyText(AppText.body)),
          SizedBox(height: wide ? 12 : 8),
          // 그 무렵 날씨 · 옷차림 · 챙길 것 · 한마디
          Container(
            width: double.infinity,
            padding: EdgeInsets.all(wide ? 12 : 8),
            decoration: BoxDecoration(color: AppColors.cream, borderRadius: BorderRadius.circular(AppRadius.inner)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Wrap(spacing: 6, runSpacing: 6, children: [
                _InfoChip(icon: weatherIcon, text: '${copy.event} 무렵 ${card.weather.label} · ${card.weather.tempC.round()}℃'),
                _InfoChip(icon: Icons.checkroom, text: advice.wear),
                _InfoChip(icon: carryIcon, text: advice.carry),
              ]),
              const SizedBox(height: 8),
              Text('“${advice.line}”', style: bodyText(AppText.body, color: AppColors.soil800)),
            ]),
          ),
        ]),
      ]),
    );
  }
}

class _InfoChip extends StatelessWidget {
  const _InfoChip({required this.icon, required this.text});
  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(AppRadius.pill)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icon, size: 14, color: AppColors.soil800),
          const SizedBox(width: 4),
          Flexible(child: Text(text, style: bodyText(AppText.caption, color: AppColors.soil800))),
        ]),
      );
}

/// 말풍선 꼬리 (아래로 또는 왼쪽으로)
class _Tail extends StatelessWidget {
  const _Tail({required this.down});
  final bool down;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: down ? 20 : 14,
        height: down ? 14 : 20,
        child: CustomPaint(painter: _TailPainter(down)),
      );
}

class _TailPainter extends CustomPainter {
  _TailPainter(this.down);
  final bool down;

  @override
  void paint(Canvas canvas, Size size) {
    // 웹의 "M14 0 L1 12 Q0 13 1.5 13.6 L14 20 Z" (왼쪽을 가리킴). 아래로는 90도 돌려 씁니다
    final p = Path()
      ..moveTo(14, 0)
      ..lineTo(1, 12)
      ..quadraticBezierTo(0, 13, 1.5, 13.6)
      ..lineTo(14, 20)
      ..close();
    if (down) {
      canvas.translate(0, size.height);
      canvas.rotate(-1.5708);
    }
    canvas.drawPath(p, Paint()..color = AppColors.white);
  }

  @override
  bool shouldRepaint(_TailPainter old) => old.down != down;
}

/// 섹션 제목: 어떤 띠 위에서도 읽히게 흰 펠트 알약
class _Pill extends StatelessWidget {
  const _Pill({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
        decoration: BoxDecoration(
          color: AppColors.white.withValues(alpha: 0.9),
          borderRadius: BorderRadius.circular(AppRadius.pill),
          boxShadow: feltShadow,
        ),
        child: Text(text, style: displayText(AppText.cardTitle)),
      );
}

/// 명소 카드 세 장을 세 칸에. 휴대폰도 세 칸(작은 타일) — 한 줄씩 쌓으면 모달이 화면보다 길어져서
class _SpotGrid extends StatelessWidget {
  const _SpotGrid({required this.wide, required this.children});
  final bool wide;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return IntrinsicHeight(
      child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (var i = 0; i < 3; i++) ...[
          if (i > 0) SizedBox(width: wide ? 12 : 8),
          Expanded(child: i < children.length ? children[i] : const SizedBox()),
        ],
      ]),
    );
  }
}

/// 명소 · 다른 오름 카드 하나. 카드 전체를 누르면 그 오름 상세가 열립니다 (흙빛 바느질 테두리)
class _SpotCard extends StatelessWidget {
  const _SpotCard({required this.oreum, required this.scene, required this.onOpen, required this.wide, required this.extra});
  final Oreum oreum;
  final CustomPainter scene;
  final ValueChanged<int> onOpen;
  final bool wide;
  /// 해를 보는 쪽 또는 권하는 까닭 (글자 한 줄에 이어 붙임 — Wrap 은 높이 맞추기(IntrinsicHeight)를 못 해서)
  final List<InlineSpan> extra;

  @override
  Widget build(BuildContext context) {
    // 휴대폰 타일은 좁아서 이름 아래에 난이도, 지역 줄은 뺌 (지역은 오름 상세에 있음)
    final name = Text(oreum.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: bodyText(AppText.body, color: AppColors.soil900));
    final badge = DifficultyBadge(difficulty: oreum.difficulty, restricted: oreum.restricted);
    final info = Padding(
      padding: EdgeInsets.all(wide ? 12 : 8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        if (wide)
          Row(children: [Flexible(child: name), const SizedBox(width: 6), badge])
        else ...[
          name,
          const SizedBox(height: 2),
          badge,
        ],
        if (wide) ...[
          const SizedBox(height: 2),
          Text(oreum.region, maxLines: 1, overflow: TextOverflow.ellipsis, style: bodyText(AppText.caption, color: AppColors.soil600)),
        ],
        const SizedBox(height: 4),
        Text.rich(
          TextSpan(children: [...extra, _icon(Icons.schedule), TextSpan(text: ' 왕복 ${oreum.minutes}분')]),
          style: bodyText(AppText.caption),
        ),
      ]),
    );
    final picture = CustomPaint(painter: scene);
    return Material(
      color: AppColors.white,
      borderRadius: BorderRadius.circular(22),
      clipBehavior: Clip.antiAlias,
      elevation: 0,
      child: InkWell(
        onTap: () => onOpen(oreum.id),
        child: Stack(children: [
          Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            AspectRatio(aspectRatio: wide ? 160 / 84 : 160 / 44, child: picture),
            info,
          ]),
          const Positioned.fill(child: StitchBorder(radius: 22, color: AppColors.soil300, inset: 5)),
        ]),
      ),
    );
  }
}

/// 글자 줄 안의 작은 그림
InlineSpan _icon(IconData icon) => WidgetSpan(
      alignment: PlaceholderAlignment.middle,
      child: Icon(icon, size: 13, color: AppColors.soil700),
    );

/// 흐리거나 비 올 때 돌하르방의 오름 이야기
class _TipBox extends StatelessWidget {
  const _TipBox({required this.tip, required this.wide});
  final String tip;
  final bool wide;

  @override
  Widget build(BuildContext context) => Container(
        width: double.infinity,
        padding: EdgeInsets.all(wide ? 12 : 10),
        decoration: BoxDecoration(
          color: AppColors.white.withValues(alpha: 0.9),
          borderRadius: BorderRadius.circular(AppRadius.inner),
          boxShadow: feltShadow,
        ),
        // 휴대폰은 책 그림 칸을 빼 글이 넓게 — 줄 수가 줄어 모달이 짧아짐
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          if (wide) ...[
            const Padding(padding: EdgeInsets.only(top: 2), child: Icon(Icons.menu_book, size: 18, color: AppColors.green700)),
            const SizedBox(width: 8),
          ],
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(Brand.sunSpots.tipTitle, style: bodyText(AppText.caption, color: AppColors.green800)),
              Text(tip, style: bodyText(wide ? AppText.body : AppText.caption, color: AppColors.soil800)),
            ]),
          ),
        ]),
      );
}

// ── 그림 ──

/// 펠트 하늘: 물결 모양으로 오린 천 띠를 위에서부터 겹치고, 띠 윗변에 밝은 테두리 · 흰 바느질 (웹 FeltSky)
class _FeltSkyPainter extends CustomPainter {
  _FeltSkyPainter(this.bands);
  final List<SkyBand> bands;

  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / 400, sy = size.height / 100;
    // 띠 윗변 물결: 높이 y 에서 시작해 오른쪽으로 네 번 출렁입니다
    Path edge(double y) {
      final p = Path()..moveTo(0, y * sy);
      for (var i = 0; i < 4; i++) {
        final x0 = i * 100.0;
        final dy = i.isEven ? -2.2 : 2.2;
        p.quadraticBezierTo((x0 + 50) * sx, (y + dy) * sy, (x0 + 100) * sx, y * sy);
      }
      return p;
    }

    for (final (i, b) in bands.indexed) {
      final paint = Paint()..color = _toneColor(b.tone);
      if (i == 0) {
        canvas.drawRect(Offset.zero & size, paint);
        continue;
      }
      final shape = edge(b.top)
        ..lineTo(size.width, size.height)
        ..lineTo(0, size.height)
        ..close();
      canvas.drawPath(shape, paint);
      // 천 가장자리: 검은 그림자 대신 밝은 테두리 (어두운 색을 쓰면 하늘이 거뭇해집니다)
      canvas.drawPath(edge(b.top), stitchPaint(3, opacity: 0.22));
      canvas.drawPath(dashed(edge(b.top + 1.6), 5, 5), stitchPaint(1.6, opacity: 0.75));
    }
  }

  @override
  bool shouldRepaint(_FeltSkyPainter old) => old.bands != bands;
}

/// 하늘 장식: 별 · 초승달(밤 · 새벽), 새벽 수평선 빛, 흐리면 회색 구름 띠, 비 오면 빗줄기
class _SkyDecorPainter extends CustomPainter {
  _SkyDecorPainter(this.sky, this.weather);
  final SkyMood sky;
  final SkyWeather weather;

  /// 별 자리 (카드 너비 %, 높이 px, 크기) — 웹과 같음
  static const _stars = [(6, 14, 5.0), (22, 34, 3.5), (38, 10, 4.0), (55, 26, 3.0), (68, 12, 4.5), (79, 40, 3.0), (90, 22, 4.0), (47, 46, 2.5), (14, 52, 3.0)];

  @override
  void paint(Canvas canvas, Size size) {
    final clear = weather == SkyWeather.clear;
    if (clear) {
      final star = Paint()..color = AppColors.moon.withValues(alpha: sky == SkyMood.night ? 0.9 : 0.45);
      for (final (x, y, r) in _stars) {
        final c = Offset(size.width * x / 100 + r * 1.2, y + r * 1.2);
        final s = r * 1.2;
        canvas.drawPath(
          Path()
            ..moveTo(c.dx, c.dy - s)
            ..quadraticBezierTo(c.dx + s * .16, c.dy - s * .16, c.dx + s, c.dy)
            ..quadraticBezierTo(c.dx + s * .16, c.dy + s * .16, c.dx, c.dy + s)
            ..quadraticBezierTo(c.dx - s * .16, c.dy + s * .16, c.dx - s, c.dy)
            ..quadraticBezierTo(c.dx - s * .16, c.dy - s * .16, c.dx, c.dy - s)
            ..close(),
          star,
        );
      }
    }
    // 초승달 (밤, 새벽엔 옅게): 노란 원에서 남색 원을 겹쳐 오려 냅니다
    if (clear && sky != SkyMood.sunset) {
      final o = sky == SkyMood.dawn ? 0.5 : 1.0;
      final c = Offset(size.width - 24 - 24, 16 + 24);
      canvas.saveLayer(Offset.zero & size, Paint()..color = Color.fromRGBO(0, 0, 0, o));
      canvas.drawCircle(c, 17.6, Paint()..color = AppColors.moon);
      canvas.drawCircle(c + const Offset(8, -4.8), 15.2, Paint()..color = AppColors.skyNavy);
      canvas.restore();
    }
    // 새벽: 수평선 너머로 번지는 해 빛
    if (clear && sky == SkyMood.dawn) {
      final w = size.width, h = size.height;
      final glow = Paint()..color = AppColors.sunriseSun.withValues(alpha: 0.35);
      canvas.drawOval(Rect.fromCenter(center: Offset(w * .75, h + 6), width: w * .7, height: 84), glow);
      canvas.drawOval(Rect.fromCenter(center: Offset(w * .75, h + 6), width: w * .4, height: 52), glow..color = AppColors.sunriseSun.withValues(alpha: 0.45));
    }
    // 흐림 · 비: 위쪽에 회색 펠트 구름 띠
    if (!clear) {
      final s = size.width / 400;
      final cloud = Paint()..color = (sky == SkyMood.sunset ? AppColors.cloudGrey : AppColors.stone).withValues(alpha: sky == SkyMood.sunset ? 1 : 0.75);
      for (final (cx, cy, rx, ry) in const [(40.0, 10.0, 70.0, 30.0), (140.0, 4.0, 60.0, 28.0), (240.0, 12.0, 75.0, 32.0), (350.0, 6.0, 70.0, 30.0)]) {
        canvas.drawOval(Rect.fromCenter(center: Offset(cx * s, cy * s), width: rx * 2 * s, height: ry * 2 * s), cloud);
      }
    }
    // 비: 빗줄기 바느질
    if (weather == SkyWeather.rain) {
      final rain = Paint()
        ..color = AppColors.rain.withValues(alpha: 0.7)
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round
        ..style = PaintingStyle.stroke;
      final sx = size.width / 400, sy = size.height / 200;
      for (var i = 0; i < 16; i++) {
        final x = 12 + i * 25.0, y = 30 + (i % 3) * 8.0;
        canvas.drawPath(
          dashed(Path()..moveTo(x * sx, y * sy)..lineTo((x - 8) * sx, (y + 160) * sy), 5, 9),
          rain,
        );
      }
    }
  }

  @override
  bool shouldRepaint(_SkyDecorPainter old) => old.sky != sky || old.weather != weather;
}

/// 160 × 84 장면을 상자를 꽉 채우게(넘치는 곳은 잘라) 그립니다 (웹의 preserveAspectRatio="xMidYMid slice")
void _slice(Canvas canvas, Size size, void Function(Canvas) draw) {
  final s = size.width / 160 > size.height / 84 ? size.width / 160 : size.height / 84;
  canvas.save();
  canvas.clipRect(Offset.zero & size);
  canvas.translate((size.width - 160 * s) / 2, (size.height - 84 * s) / 2);
  canvas.scale(s);
  draw(canvas);
  canvas.restore();
}

/// 오름 언덕 + 흰 바느질
void _hill(Canvas c, Path hill, Path stitch, Color color) {
  c.drawPath(hill, Paint()..color = color);
  c.drawPath(dashed(stitch, 4, 4), stitchPaint(1.6, opacity: 0.9));
}

/// 명소 카드 장면: 바다 위로 해가 뜨거나(햇살) 바다로 해가 지며 물에 비칩니다. 오른쪽에 오름 언덕
class _SpotScenePainter extends CustomPainter {
  _SpotScenePainter(this.kind, this.hill);
  final SunEvent kind;
  final Color hill;

  @override
  void paint(Canvas canvas, Size size) => _slice(canvas, size, (c) {
        final rise = kind == SunEvent.sunrise;
        c.drawRect(const Rect.fromLTWH(0, 0, 160, 84), Paint()..color = rise ? AppColors.sunriseSky : AppColors.twilightPink);
        c.drawCircle(const Offset(54, 58), rise ? 15 : 17, Paint()..color = rise ? AppColors.sunriseSun : AppColors.sunsetSun);
        if (rise) {
          for (final (a, b) in const [(Offset(54, 36), Offset(54, 28)), (Offset(38, 42), Offset(32, 36)), (Offset(70, 42), Offset(76, 36))]) {
            c.drawPath(dashed(Path()..moveTo(a.dx, a.dy)..lineTo(b.dx, b.dy), 3, 3), stitchPaint(2, opacity: 0.9));
          }
        }
        c.drawRect(const Rect.fromLTWH(0, 58, 160, 26), Paint()..color = AppColors.mapSea);
        if (!rise) {
          final glow = Paint()..color = AppColors.sunsetSun.withValues(alpha: 0.75);
          for (final r in const [Rect.fromLTWH(40, 62, 28, 3), Rect.fromLTWH(45, 68, 18, 3), Rect.fromLTWH(49, 74, 10, 3)]) {
            c.drawRRect(RRect.fromRectAndRadius(r, const Radius.circular(1.5)), glow);
          }
        }
        c.drawPath(
          dashed(Path()..moveTo(8, 72)..quadraticBezierTo(14, 68, 20, 72)..quadraticBezierTo(26, 76, 32, 72), 3, 3),
          stitchPaint(1.6, opacity: 0.9),
        );
        _hill(
          c,
          Path()
            ..moveTo(84, 84)
            ..cubicTo(96, 50, 116, 38, 132, 38)
            ..cubicTo(150, 38, 164, 56, 172, 84)
            ..close(),
          Path()
            ..moveTo(94, 80)
            ..cubicTo(104, 56, 120, 46, 132, 46)
            ..cubicTo(146, 46, 158, 60, 164, 80),
          hill,
        );
      });

  @override
  bool shouldRepaint(_SpotScenePainter old) => old.kind != kind || old.hill != hill;
}

/// 다른 오름 카드 장면: 회색 하늘 아래 오름 언덕과 나무, 구름, 비 오면 빗줄기
class _AltScenePainter extends CustomPainter {
  _AltScenePainter(this.weather, this.hill);
  final SkyWeather weather;
  final Color hill;

  @override
  void paint(Canvas canvas, Size size) => _slice(canvas, size, (c) {
        c.drawRect(const Rect.fromLTWH(0, 0, 160, 84), Paint()..color = AppColors.cloudySky);
        final cloud = Paint()..color = AppColors.cloudGrey;
        for (final (x, y, rx, ry) in const [(44.0, 20.0, 26.0, 11.0), (62.0, 14.0, 16.0, 10.0), (118.0, 24.0, 22.0, 9.0)]) {
          c.drawOval(Rect.fromCenter(center: Offset(x, y), width: rx * 2, height: ry * 2), cloud);
        }
        if (weather == SkyWeather.rain) {
          final rain = Paint()
            ..color = AppColors.rain
            ..strokeWidth = 1.6
            ..strokeCap = StrokeCap.round
            ..style = PaintingStyle.stroke;
          for (final x in const [30.0, 44.0, 58.0, 72.0, 106.0, 120.0, 134.0]) {
            c.drawPath(dashed(Path()..moveTo(x, 32)..lineTo(x - 4, 58), 3, 4), rain);
          }
        }
        _hill(
          c,
          Path()
            ..moveTo(-6, 84)
            ..cubicTo(14, 52, 40, 40, 66, 40)
            ..cubicTo(92, 40, 118, 56, 140, 84)
            ..close(),
          Path()
            ..moveTo(6, 80)
            ..cubicTo(22, 56, 44, 48, 66, 48)
            ..cubicTo(88, 48, 110, 60, 126, 80),
          hill,
        );
        c.drawCircle(const Offset(140, 66), 9, Paint()..color = AppColors.green700);
        c.drawRect(const Rect.fromLTWH(139, 72, 2.4, 10), Paint()..color = AppColors.soil600);
        c.drawCircle(const Offset(152, 70), 7, Paint()..color = AppColors.green600);
      });

  @override
  bool shouldRepaint(_AltScenePainter old) => old.weather != weather || old.hill != hill;
}

/// 받는 중일 때 카드 자리만 잡아 두는 상자 (웹의 animate-pulse 자리)
class SunSpotsPlaceholder extends StatelessWidget {
  const SunSpotsPlaceholder({super.key});

  @override
  Widget build(BuildContext context) => Semantics(
        label: '해돋이 · 해넘이 정보를 불러오는 중',
        child: Container(
          height: 256,
          decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(AppRadius.card), boxShadow: feltShadow),
        ),
      );
}
