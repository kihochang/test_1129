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
- v3.7.0에서 벌룬컵 테스트 조작 기능 복구. 개인 프로젝트에서 기존처럼 사용 가능. 공개 서비스에서는 Render 환경변수 ENABLE_BALLOON_TEST=0으로 반드시 비활성화하세요. 기존 다빈치코드 테스트 기능 유지.
- 로컬/오프라인 검수 결과 및 사용자 확인 항목은 QA-v369.md와 CHECKLIST-v369.html 참고. CDN WebGL, Render/Neon 실제 배포, iOS/Android 오디오 및 두 기기 실제 대결은 별도 확인 필요.

[v3.7.0 버그 수정]
- 벌룬컵 BGM만 기존 설정 대비 0.35배 (-9.1 dB). 신규 효과음 그룹 게인 .48→.82. 메인/다른 게임 음량 설정 유지.
- 필드/내 보관함/상대/비행 보석을 투명 48프레임 WebP 결정 리소스로 통일. 3D 경기장 배경 유지, 기존 불투명 WebGL 보석만 제거.
- 티어 혜택: 중첩 iframe 방향 안내 제거, 간결한 UI, 화면 높이에 맞춘 레이아웃, 시연 배치 위치 중앙.
- 트로피 획득 순서 및 슬롯 인덱스를 서버에 저장(경기 단위), 다음 빈 슬롯에 정확히 안착.
- 기존 설정의 테스트 초기화/승급/점수 증가 복구 및 RP 감소 버튼 추가.
- 메인 CTA 그림자/테두리/눌림 효과. 승급전 대상 AI 자동 선택·고정 및 확인 카드.
- 변경 파일: index.html, server.py, ranks31.py, art/balloon369.js/css, art/balloon367.js, art/arena365.js, art/balloon369-gallery.html, art/gem370-*.webp.
- 전체 파일 교체 후 Render 재배포, DATABASE_URL 유지. 실제 iPhone/Neon/두 기기 온라인 QA는 직접 확인 필요.
- 테스트: python test_patch370.py / python test_rank369.py (임시 DB).

[v3.7.1 버그 및 성능 수정]
- 벌룬컵 보석 크기 복원, 선택 카드 보라색 아웃라인 복원.
- BGM과 효과음 Web Audio 통합, 벌룬컵 음원 -10dB, 효과음 중 자동 덕킹. 최초 터치 시 오디오 활성화.
- Canvas 티어 파티클, 경기장 GPU 부하 감소, 공유 이미지 분리, 백그라운드 처리 및 폼폼푸린 고정.
- 변경은 주로 프런트/음원/리소스이며 기존 서버와 랭크 데이터 유지. 전체 프로젝트 교체 후 배포. QA-v371.md / CHECKLIST-v371.html 참고.

[v3.7.4 통합 프로젝트]
QA-v374.md 필독. 기존 파일 전체 교체 후 서버와 프런트 동시 배포. 기존 다빈치 RP를 새 기준에 맞춰 1회 두 배로 이관하며 기존 티어와 확인 가능한 미션 진행도를 유지합니다. DATABASE_URL을 유지하고 운영 DB를 백업하세요. 로컬/HTTP 검수는 통과했지만 실제 iPhone/Render/Neon/WebGL 및 모든 효과음 청감은 미검증입니다.

[v3.7.5 다빈치코드 수정]
QA-v375.md 참고. 전체 ZIP을 덮어쓰고 서버와 프런트를 함께 배포하세요. 기존 DATABASE_URL 및 계정 데이터 유지. 돋보기 확정 연출, 블록 스킨, 모바일 무스크롤 레이아웃, 효과음 및 일회성 파티클 개선. 실기기 검수 필요.

[v3.7.6 다빈치코드 디자인 통합]
QA-v376.md 참고. A+B 화이트/블랙 16종, 지정한 실버/챌린저, 추리·턴 종료·조커 버튼, 티어 미리보기, 자동 크기 조절 블록 획득 영역 적용. 기존 서버 및 DB 유지. 전체 파일 교체 후 Push, 프런트 배포 완료 및 Ver. 3.7.6 확인. 실제 모바일 환경의 성능과 효과음은 별도 확인 필요.

[v3.7.7 버튼 입력 안정화]
- 다빈치코드 추리 결과 연출과 서버 입력 제한 시간을 일치시킵니다(3.2/3.45/3.65/4초).
- 진행 중인 서버 조회 때문에 유효한 입력이 사라지지 않도록 상태 검증 대기열을 사용합니다. 중복 입력 및 이전 턴의 요청은 실행하지 않습니다.
- 블록·버튼 DOM을 재사용하고 추리/조커 팝업을 유지합니다. 티어 미리보기 반복 효과 및 감정 표현 재사용 안내를 정리했습니다.
- 벌룬컵의 기존 룰/아트/이펙트는 유지하고 카드 배치 실패 시 선택 복구 및 오래된 요청 검사를 추가했습니다.
- 서버와 프런트 모두 교체하세요. DB 변경 없음. 검수 기록 QA-v377.md 참조.

[v3.7.8 통합 패치]
푸딩타워 v19 통합 / 조커 배치 선택 / 벌룬컵 AI 강화 및 배속 / 리소스 정리. QA-v378.md 참고.

v3.8.4 - 나이트폴 통합
상세 실행/배포 및 검증 범위는 PATCH-v384.txt 참고. Render 기존 시작 명령 python server.py 유지, 나이트폴 WebSocket /nf/ws 추가. 놀이터 목록에서 나이트폴 진입 후 가로 모드로 이용. 기존 DATABASE_URL 및 기존 게임 설정은 유지.

[v3.8.8] 스플렌더 추가 및 구 로딩 이미지 삭제 유지
자세한 변경/배포/테스트 내용: PATCH-v388.txt
게임 주소: splendor.html, 온라인 WebSocket: /sp/ws


v3.8.9 업데이트: PATCH-v389.txt 참고.


[v3.9.0] 변경 사항 및 검증 범위: PATCH-v390.txt 참조.


v3.9.5 - OUTBREAK 9.0 통합
나이트폴을 OUTBREAK로 교체. AI 파트너 협동 전용이며 온라인 2인 모드는 아직 없음. 기존 /nf/ws 및 나이트폴 관련 파일 제거. Render 시작 명령 python server.py 유지. GitHub 배포 시 이전 나이트폴 파일 5개를 삭제하고 이번 파일을 반영. 스플렌더 구매 가능 강조 제거 패치 포함.
