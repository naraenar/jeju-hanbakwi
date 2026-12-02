/// 서비스 이름과 화면 문구를 한 곳에 모았습니다. 웹의 web/src/lib/brand.ts 와 같은 글입니다.
/// 브랜드를 바꾸려면 여기(앱)와 brand.ts(웹)를 함께 고치세요.
class Brand {
  static const String name = '오롬';
  static const String tagline = '제주 오름 길잡이';
  static const String greeting = '오늘은 어느 오롬?';
  static const String description = '제주의 오름을 지도에서 골라 보세요. 망설여지면 추천받아도 좋아요.';
  static const String recommend = '추천받기';
  static const String searchPlaceholder = '오름 이름이나 지역을 입력해 보세요';
  static const String footerNote =
      '오름 정보는 공공데이터포털의 제주특별자치도 오름현황 등을 바탕으로 했어요. '
      '공공데이터에 위치가 없는 오름의 지도 위치는 © OpenStreetMap contributors 의 자료예요. '
      '난이도·거리·시간은 높이와 넓이로 어림한 값이에요. 휴식년 오름은 출입할 수 없어요.';
}
