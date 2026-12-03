// 휴대폰 · 웹의 위치 기능과 통하는 유일한 문 (geolocator 패키지는 이 파일에서만 씁니다).
// 위치는 우리 서버로 보내거나 저장하지 않습니다. 지도에 그리기와, 길찾기를 누를 때 카카오맵 주소에 담는 데만 씁니다.
// 테스트에서는 이 클래스를 가짜로 바꿔 끼웁니다 (test/support.dart 의 FakeLocator).
// 웹에서 같은 일을 하는 곳은 web/src/hooks/useMyLocation.ts 입니다.

import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';

/// 위도 · 경도
typedef LatLng = ({double lat, double lng});

/// 위치를 찾은 결과
enum LocateOutcome { found, denied, unavailable }

typedef LocateResult = ({LocateOutcome outcome, LatLng? where});

class Locator {
  const Locator();

  /// "내 위치" 버튼을 눌렀을 때: 필요하면 권한을 묻고 지금 위치를 찾습니다.
  /// 거절 → denied, 위치 기능이 꺼졌거나 못 찾음 · 시간 초과(10초) → unavailable
  Future<LocateResult> locate() async {
    try {
      if (!await Geolocator.isLocationServiceEnabled()) return (outcome: LocateOutcome.unavailable, where: null);
      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
        return (outcome: LocateOutcome.denied, where: null);
      }
      final p = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.high, timeLimit: Duration(seconds: 10)),
      );
      return (outcome: LocateOutcome.found, where: (lat: p.latitude, lng: p.longitude));
    } on PermissionDeniedException {
      return (outcome: LocateOutcome.denied, where: null);
    } catch (_) {
      // 시간 초과 · 위치 기능 없음 등: 앱이 죽지 않고 "다시 눌러 주세요" 안내
      return (outcome: LocateOutcome.unavailable, where: null);
    }
  }

  /// 휴대폰 설정의 이 앱 화면을 열 수 있는지 (웹은 브라우저마다 달라 열 수 없음 → 안내 글만)
  bool get canOpenSettings => !kIsWeb;

  /// 위치 권한이 꺼져 있을 때 "설정 열기": 휴대폰 설정의 이 앱 화면을 엽니다. 못 열면 false
  Future<bool> openSettings() async {
    try {
      return await Geolocator.openAppSettings();
    } catch (_) {
      return false;
    }
  }

  /// 위치 권한을 **이미 허용한** 사람의 지금 위치 (길찾기 출발지용). 허용하지 않았으면 null.
  /// 권한 창은 절대 띄우지 않습니다: "이미 허용했나?"만 묻고, 허용했을 때만 대략의 위치를 읽습니다.
  Future<LatLng?> grantedLocation() async {
    try {
      final permission = await Geolocator.checkPermission();
      if (permission != LocationPermission.always && permission != LocationPermission.whileInUse) return null;
      final p = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.low, timeLimit: Duration(seconds: 8)),
      );
      return (lat: p.latitude, lng: p.longitude);
    } catch (_) {
      return null; // 못 찾으면 도착지만
    }
  }
}
