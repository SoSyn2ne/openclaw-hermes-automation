# Codex `/goal` 운영 가이드

목적: Codex의 `/goal` 기능을 24/7 공장 작업에 흡수해 “많이 시키기”가 아니라 “완료 조건까지 반복 검증하는 작업”으로 만든다.

## 현재 상태

- `codex-cli 0.128.0` 확인됨.
- `~/.codex/config.toml`에 `[features] goals = true` 활성화 확인됨.
- 이 워크스페이스의 기본 코딩 운영은 여전히 OMX/작업방/검증 루프 기준이다.
- `/goal`은 별도 유행 기능이 아니라, Codex 단독 코딩 작업의 반복 완료 루프로 사용한다.

## 언제 쓴다

좋은 대상:
- 버그 수정
- 테스트/빌드 실패 해결
- 작은~중간 규모 기능 구현
- 리팩터링
- UI polish 후 검증 반복
- “통과할 때까지 수정”이 필요한 작업

쓰지 않는 대상:
- 외부 발송, 댓글, 이메일, 결제, 예약
- 실제 투자/매매
- 토큰/권한/시크릿 변경
- 삭제/파괴적 명령
- 완료 기준이 불명확한 장기 자율 작업

## 기본 `/goal` 템플릿

```txt
/goal
Repo: <absolute repo path>

Goal:
<무엇을 완료할지 한 문장>

Scope:
- 포함: <할 일>
- 제외: <하지 말 일>

Acceptance criteria:
- <사용자 관점 완료 조건>
- <파일/기능/화면/동작 조건>
- <회귀 방지 조건>

Verification commands:
- <npm run typecheck / npm run lint / npm run build / test command>
- <필요하면 Playwright/browser/screenshot/manual inspection>

Budget / stop conditions:
- 최대 <N>회 수정 루프 또는 <시간> 내 진행
- 위험/파괴/외부 액션 필요 시 중단하고 보고
- 시크릿/권한/결제/배포 승인 필요 시 중단

Reporting:
- changed files
- verification results
- commit/push status if allowed
- blockers and exact next action
```

## 공장 적용 원칙

1. **작업방 명령은 Goal Brief로 보낸다.**
   - “대충 고쳐줘” 금지.
   - 목표, 완료 기준, 검증 명령, 중단 조건을 같이 준다.

2. **코드 생성보다 검증을 우선한다.**
   - 생성은 싸고 검증은 비싸다.
   - `/goal`을 쓰는 이유는 반복 생성이 아니라 반복 검증이다.

3. **아침 보고는 결과 선별 중심이다.**
   - 완료/실패/승인 필요만 남긴다.
   - 긴 로그를 그대로 전달하지 않는다.

4. **커밋/푸시는 프로젝트 규칙을 따른다.**
   - MOM/PF/dragon-blog처럼 push까지 운영 기준이 명시된 곳은 검증 후 push 가능.
   - production 리스크가 큰 경우는 승인 게이트 우선.

## Dragon 작업방용 짧은 명령 예시

```txt
Goal Brief for Codex `/goal`:
Repo: /home/sy/.openclaw/workspace/repos/dragon-blog
Goal: 새 게시글 썸네일 fallback/중복 문제를 해결하고 검증까지 완료.
Acceptance: 신규 published 글 전부 explicit thumbnail mapping, fallback 0, duplicate 0.
Verify: npm run thumbnails:check && npm run lint && npm run build.
Stop: 외부 이미지 사용/시크릿/AdSense 변경 필요하면 중단.
Report: 변경 파일, 검증 결과, 커밋/푸시 여부.
```
