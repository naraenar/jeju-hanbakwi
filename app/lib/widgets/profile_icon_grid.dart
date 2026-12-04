// 프로필 아이콘 여덟 칸 (처음 고르기 창 · 마이 메뉴 "프로필 바꾸기"가 함께 씀, 웹 ProfileIconGrid 와 같음)

import 'package:material_ui/material_ui.dart';

import '../profile_rules.dart';
import '../theme.dart';
import 'profile_icon.dart';

class ProfileIconGrid extends StatelessWidget {
  const ProfileIconGrid({super.key, required this.selected, required this.onSelect});
  final String selected;
  final ValueChanged<String> onSelect;

  @override
  Widget build(BuildContext context) => GridView.count(
        crossAxisCount: 4,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        mainAxisSpacing: 8,
        crossAxisSpacing: 8,
        childAspectRatio: 0.8,
        children: [
          for (final (id, label) in profileIcons)
            Semantics(
              button: true,
              selected: id == selected,
              label: label,
              child: InkWell(
                onTap: () => onSelect(id),
                borderRadius: BorderRadius.circular(AppRadius.inner),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                  // 고른 칸은 초록 고리로 (웹과 같음)
                  Container(
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: id == selected ? AppColors.green500 : Colors.transparent, width: 3),
                    ),
                    child: ProfileIcon(icon: id, size: 52),
                  ),
                  const SizedBox(height: 4),
                  ExcludeSemantics(
                    child: Text(label,
                        style: id == selected
                            ? displayText(AppText.caption, color: AppColors.green800)
                            : bodyText(AppText.caption, color: AppColors.soil700)),
                  ),
                ]),
              ),
            ),
        ],
      );
}
