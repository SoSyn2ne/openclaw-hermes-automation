# Lazyweb MCP 운영 메모

Lazyweb: AI 코딩 에이전트용 UI/UX 레퍼런스 MCP. 실제 앱 화면/플로우 레퍼런스를 검색해 에이전트가 일반론이 아니라 실제 제품 패턴 기반으로 UI를 설계·비평하게 한다.

## 언제 쓸 것

- Prototype Factory: Stitch/랜딩/데모 생성 전 유사 서비스 화면, 온보딩, 가격 페이지, 대시보드, 체크아웃 레퍼런스 조사
- dragon-build: 앱/웹 UI 개선, 설정/결제/대시보드/관리자 화면 설계 전 참고
- MOM-voice / marry1: 온보딩, 구독/paywall, 설정, 가족/초대 플로우 참고
- UI 리뷰: “이 화면이 실제 SaaS/앱 패턴과 맞는가?” 확인

## 언제 쓰지 말 것

- 백엔드 구조, DB 마이그레이션, 법률/투자 판단, 일반 코딩 문제처럼 UI 레퍼런스가 필요 없는 작업
- 레퍼런스 없이 바로 수정해도 되는 작은 텍스트/버그 수정

## 기본 사용 규칙

1. UI/UX를 새로 만들거나 크게 바꾸기 전, 먼저 Lazyweb 레퍼런스를 찾는다.
2. 에이전트에게는 결과를 그대로 베끼게 하지 말고, 공통 패턴/정보 구조/CTA 위치/마찰 제거 포인트를 추출하게 한다.
3. Prototype Factory 후보에는 “참고한 실제 UI 패턴”을 1줄로 남긴다.
4. 결제·paywall·pricing 화면은 반드시 실제 레퍼런스 기반으로 점검한다.
5. 무료 토큰이라도 bearer token은 공개 repo에 커밋하지 않는다.

## 설치 참고

- MCP URL: `https://www.lazyweb.com/mcp`
- 토큰 발급: `POST https://www.lazyweb.com/api/mcp/install-token`
- Codex 플러그인: `https://github.com/aboul3ata/lazyweb-skill`
- 토큰 저장 후보: `~/.lazyweb/lazyweb_mcp_token` 권장, 권한 `600`

## 검증 기준

설치 후 에이전트/Codex에서 다음 도구가 보이면 정상:

- `lazyweb_health`
- `lazyweb_search`
- `lazyweb_find_similar`
- `lazyweb_compare_image`

스모크 테스트 질의:

- `pricing page` 레퍼런스 3개 검색
- `mobile onboarding` 레퍼런스 검색

## 운영 판단

Lazyweb은 공장 입장에서 “UI 품질 상향 도구”다. 특히 Stitch나 Codex가 만든 화면이 평범하고 추상적일 때, 실제 앱 사례를 붙여 디자인 밀도를 올리는 데 우선 사용한다.
