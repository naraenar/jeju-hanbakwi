// 닉네임 · 프로필 아이콘 규칙 (화면 없이 테스트하려고 따로 뺐습니다).
// 웹의 lib/nickname.ts · lib/profile.ts 와 같은 규칙입니다. 값은 로그인 계정의 user_metadata 에 둡니다(새 테이블 없음).

const nicknameMin = 2;
const nicknameMax = 16;

/// 저장을 눌렀는데 규칙에 맞지 않을 때 보여 주는 문구 (처음부터 적어 두지 않고 이때만 알려 줍니다)
const nicknameRule = '닉네임은 $nicknameMin~$nicknameMax자의 한글, 영문, 숫자, _ 만 쓸 수 있어요.';

/// 완성된 한글 글자 · 영문 · 숫자 · 밑줄(_)만. 띄어쓰기 · 다른 기호 · 이모지 · 낱자(ㄱ, ㅏ)는 안 됨
final _allowed = RegExp(r'^[가-힣A-Za-z0-9_]+$');

/// 쓸 수 있으면 null, 아니면 화면에 보여 줄 문구
String? nicknameError(String input) {
  final value = input.trim();
  if (value.isEmpty) return '닉네임을 적어 주세요.';
  // 허락한 글자는 모두 한 칸짜리라 length 가 곧 글자 수입니다
  if (value.length < nicknameMin || value.length > nicknameMax || !_allowed.hasMatch(value)) return nicknameRule;
  return null;
}

/// 계정에 저장된 닉네임. 없거나 규칙에 맞지 않으면 null (화면은 기본 이름 "오롬 친구"를 씁니다)
String? readNickname(Map<String, dynamic>? metadata) {
  final value = metadata?['nickname'];
  return value is String && nicknameError(value) == null ? value.trim() : null;
}

/// 고를 수 있는 프로필 아이콘 (웹과 같은 이름 · 순서). 사진 올리기는 없습니다.
const profileIcons = [
  ('dolharubang', '돌하르방'),
  ('tangerine', '감귤'),
  ('blackpig', '흑돼지'),
  ('roedeer', '노루'),
  ('camellia', '동백꽃'),
  ('sea', '바다'),
  ('canola', '유채꽃'),
  ('haenyeo', '해녀'),
];

/// 아직 안 골랐을 때 보여 줄 아이콘
const defaultProfileIcon = 'dolharubang';

/// 계정에 저장된 아이콘 이름. 아직 안 골랐거나 지금은 없는 이름이면 null
String? readProfileIcon(Map<String, dynamic>? metadata) {
  final value = metadata?['profile_icon'];
  return profileIcons.any((icon) => icon.$1 == value) ? value as String : null;
}
