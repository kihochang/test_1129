Python 3.10 이상 필요. server.py 실행: python server.py
같은 Wi-Fi: PC의 내부 IP:8000으로 두 휴대폰에서 접속.
외부 인터넷: Python 웹 서버를 지원하는 호스팅에 폴더 전체 배포, 시작 명령 python server.py, PORT 환경변수 지원. GitHub Pages 단독으로는 서버 실행 불가.
방 정보는 서버 메모리에 저장되므로 재시작하면 사라짐. 공개 배포 전 HTTPS, 인증 및 요청 제한 필요.
프로토타입: 카드 숫자 구성 및 세부 교환 공개 절차 등 원판과 완전 동일한지 검증하지 않음.
v2.8: 발바닥 버튼, 감정 말풍선, 오리지널 합성 피아노 BGM 및 음량 저장.

v3.1 승수 저장
로컬: python server.py (SQLite 자동 생성). 같은 브라우저의 저장된 비밀 ID로 승수 유지.
Render: 영구 PostgreSQL DB를 준비하고 환경변수 DATABASE_URL에 연결 문자열 설정.
Build Command: pip install -r requirements.txt
Start Command: python server.py
DATABASE_URL 미설정 시 SQLite 사용: 무료 Render 재배포/재시작에서 데이터 유실 가능.
브라우저 데이터 삭제 또는 다른 기기에서는 별도 계정 복구 기능이 없으므로 기록 연결 불가.
기존 v3.0 승수 기록은 없으므로 0승부터 시작. 진행 중 방은 재배포 시 종료.


v3.2.4: 티어 효과 테스트 해금 제거, 현재 티어 이하만 적용(서버 검증). 모든 티어 미리보기 유지. 대기실 노란 배경, 카드 및 보석 파티클 개선.

3.4.0: landscape CSS; Da Vinci Code local AI prototype (24 tiles, no jokers, no multiplayer/rank writes). Existing database unchanged.

3.4.4: Da Vinci server rooms, independent rank tables, standalone manifest, status and history UI, audio routing. Uses existing DATABASE_URL. Rooms are in memory; server restart ends active games. Base 24 tiles (no joker). iOS standalone requires home-screen installation; system status bar may remain. AI levels beyond easy share deduction logic. Actual mobile/Neon deployment not tested.

v3.4.5: PWA head 명시, manifest MIME 및 id 설정, 기존 URL 유지. Safari에서 v3.4.5 확인 후 홈 화면에 새로 추가하여 실행. 일반 Safari에서는 주소창 강제 제거 불가. 기존 홈 아이콘과 Safari 데이터는 랭크 확인 전 삭제하지 마세요. iOS 독립 실행 저장소가 별도일 수 있습니다.
설정: 기존 디자인 유지, 하단 저장 버튼, 소리 설정 저장/취소, iOS용 Web Audio gain. 메인/게임 선택 전용 오리지널 BGM 추가. 다빈치 로비는 벌룬컵 랭크 패널 공통 함수 사용, 랭크 DB는 독립 유지.

3.4.6: unified music selection, Da Vinci tile preview and compact portrait UI.

3.4.8: Optional rank testing: set RANK_TEST_PIN in Render Environment, then enter it on first footer tap. Remove variable after testing.

v3.5.0: BGM 단일 HTMLAudioElement, 효과음 오프라인 합성 WAV 스프라이트와 단일 AudioContext, 동시 효과음 최대 4개. iOS에서는 HTMLAudioElement 볼륨 제어가 제한될 수 있으며 기기 볼륨을 사용해야 할 수 있음. 미디어 HTTP Range 및 정적 이미지/음원 캐시 적용. 설정 UI 공통화, 이미지에 포함된 이전 버전 제거, 좌측 푸딩 브론즈 초기화(승점/티어/미션/효과), 우측 점수 입력, 중앙 승급 1승. 임시 테스트 API는 공개 상태이므로 테스트 후 제거 필요. 손패 아웃라인 CSS 및 필드 소형 입자. 실제 iOS 청감/성능 검증 필요.
v3.5.1: 상시 아웃라인 강화, 티어별 닉네임 색상(달성 티어 기준), 두 게임 티어 보상 미리보기 추가. 오디오 변경 없음.

v3.5.3: 푸딩타워 싱글 모드 추가. 최고 기록과 효과 선택은 브라우저 localStorage에 저장되며 기기 간 동기화되지 않습니다. 기존 두 게임 서버 및 랭크 로직 유지. 브라우저 실행 검증은 환경 제한으로 완료하지 못했습니다.


v3.6.5 통합 작업본: v3.6.4 partial 기반. 폼폼푸린 벌룬컵의 실시간 3D 경기장(사계절 평지/산), 실제 보상 보석, 카드 배치 모션, 다빈치 블록 크기 조정, 푸딩타워 46% 시작 너비 및 절단 조각 탄력 연출 적용. 3D는 Three.js CDN 연결과 WebGL 필요; 실패 시 기존 2D 경기장 유지. 게임 규칙 및 저장 구조는 유지. 실제 iOS/Android 및 외부 DB 배포 테스트 필요.

메인 타이틀의 기존 캐릭터 확대, 별빛 장식 및 벌룬컵/다빈치코드 결과 화면 시안의 상단 일러스트 적용. 랭크 값은 시안에 있는 고정 예시가 아니라 서버 응답을 사용합니다. 3D는 폼폼푸린 테마에 적용하고 기본 테마는 기존 방식 유지.
검증: Python/JS 문법 검사 및 로컬 HTTP API(벌룬컵 AI 방, 다빈치코드 AI 방, 신규 리소스 응답) 성공. 실제 브라우저 접속은 실행 환경 정책에 의해 차단되어 모바일 및 WebGL 화면 테스트 미완료. 기존 DB 및 계정 토큰은 유지해야 합니다. 테스트 중 생성된 SQLite 파일은 배포 압축에 포함하지 않았습니다.

v3.6.6 수정 검수본: QA-v366.md 참조. 승인 타이틀 원본 미확인 및 실기기 테스트 미완료이므로 최종 검수 통과본이 아님. 기존 데이터베이스 및 브라우저 저장 키 유지. 다빈치 재대결 API 추가, 기존 DB 테이블 구조 변경 없음.


[v3.6.7 벌룬컵 패치]
QA-v367.md 참고. 기존 DB/환경변수 유지, 프런트 및 server.py 동시 배포.

[v3.6.9 벌룬컵 통합 수정본]
- v3.6.8 전체 프로젝트 기반. index.html만 교체하지 말고 art 폴더, server.py, ranks31.py 등 전체를 함께 배포하세요.
- DATABASE_URL 및 기존 사이트 주소/브라우저 저장 데이터를 유지하세요. PostgreSQL profiles에 passed, progress, preferred 컬럼을 자동 추가합니다. 현재 티어를 최초 승급 완료 기록으로 이관합니다. 이미 강등되어 과거 기록이 사라진 티어는 복구할 근거가 없습니다. 운영 DB 백업 후 배포 권장.
- 일반 대결 RP ±1, 승급전 RP 불변. 최초 승급 순차, 다승 미션 누적, 강등 및 자동 복귀. 달성 기록은 서버 저장, 장착 가능 범위는 현재 티어 이하. 강등 전 선호 효과는 재승급하면 복구(중간에 직접 다른 효과를 선택하면 새 선택 우선).
- 방을 직접 나갈 경우 기권 처리, 단순 연결 단절은 방을 즉시 종료하지 않음. 기존처럼 서버 재시작 시 진행 중인 방은 사라짐. 계정 토큰 분실/다른 기기 복구 기능은 없음.
- 벌룬컵 공개 랭크 조작 버튼 제거. 로컬 테스트는 python test_rank369.py (임시 SQLite만 사용). 테스트 API는 ENABLE_BALLOON_TEST=1과 BALLOON_TEST_PIN을 동시에 설정한 경우에만 허용. 운영 서버에서는 두 환경변수를 설정하지 마세요. 다빈치코드 테스트 기능은 이번 작업 범위 밖이며 변경하지 않음.
- 로컬/오프라인 검수 결과 및 사용자 확인 항목은 QA-v369.md와 CHECKLIST-v369.html 참고. CDN WebGL, Render/Neon 실제 배포, iOS/Android 오디오 및 두 기기 실제 대결은 별도 확인 필요.
