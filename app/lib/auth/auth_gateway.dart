// 로그인 기능의 "문". 컨트롤러는 Supabase 를 직접 부르지 않고 이 모양만 씁니다.
// 진짜는 supabase_auth_gateway.dart, 테스트에서는 가짜를 꽂습니다. (Supabase 는 화면에서 로그인에만 씀 — AGENTS.md)

/// 로그인한 사람. 서버에 보낼 토큰과 계정의 user_metadata(닉네임 · 아이콘)만 들고 있습니다.
class AuthUser {
  const AuthUser({required this.email, required this.token, this.metadata = const {}, this.googleToken});
  final String email;

  /// 서버 요청의 Authorization: Bearer 에 넣을 토큰
  final String token;
  final Map<String, dynamic> metadata;

  /// 방금 구글 로그인을 마쳤을 때만 있는 구글 토큰 (탈퇴할 때 구글 연결 끊기에 씀). 토큰 갱신 · 저장 뒤에는 null
  final String? googleToken;
}

abstract class AuthGateway {
  /// Supabase 주소 · 공개 키가 env.json 에 있는지 (없으면 로그인 버튼 대신 안내)
  bool get configured;

  /// 이 기기에 남은 로그인 (없으면 null)
  AuthUser? get current;

  /// 로그인 · 로그아웃 · 토큰 갱신이 일어날 때마다 알려 줍니다
  Stream<AuthUser?> get changes;

  /// 이 기기에 남은 로그인이 서버에도 아직 있는지 확인하고, 없어졌으면 이 기기 정보를 지웁니다
  Future<void> checkSession();

  /// 구글 로그인 화면(브라우저)을 엽니다. 열지 못하면 false
  Future<bool> signInWithGoogle();

  Future<void> signOut();

  /// 이 기기의 로그인 정보만 지웁니다 (탈퇴로 계정이 이미 없어졌을 때)
  Future<void> signOutLocal();

  /// 계정의 user_metadata 에 넘긴 칸만 저장합니다(닉네임 · 아이콘). 실패하면 false
  Future<bool> updateMetadata(Map<String, String> data);
}

/// 설정이 없을 때 쓰는 빈 문 (테스트 기본값이기도 함)
class NoAuthGateway implements AuthGateway {
  const NoAuthGateway();

  @override
  bool get configured => false;

  @override
  AuthUser? get current => null;

  @override
  Stream<AuthUser?> get changes => const Stream.empty();

  @override
  Future<void> checkSession() async {}

  @override
  Future<bool> signInWithGoogle() async => false;

  @override
  Future<void> signOut() async {}

  @override
  Future<void> signOutLocal() async {}

  @override
  Future<bool> updateMetadata(Map<String, String> data) async => false;
}
