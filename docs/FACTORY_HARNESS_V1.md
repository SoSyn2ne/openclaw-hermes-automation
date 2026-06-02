# Factory Harness v1

공장 전체에 적용하는 공용 하네스 설계 문서.

목표:
- 프롬프트 중심이 아니라 **하네스 중심**으로 운영한다.
- 각 프로젝트는 단일 에이전트 만능주의 대신 **역할 분리**를 기본으로 한다.
- 작업은 가능하면 **Planner → Generator/Executor → Evaluator → Finalizer** 흐름으로 나눈다.
- 긴 작업은 대화보다 **파일/아티팩트 기반 handoff** 를 우선한다.

---

## Core Principles

### 1) Pattern-first
작업 시작 전에 먼저 **아키텍처 패턴**을 정한다.

기본 패턴:
- **Pipeline**: 순차 의존 작업
- **Producer-Reviewer**: 생성 후 검수
- **Supervisor**: 큰 작업 총괄 + 서브태스크 분배
- **Expert Pool**: 특정 문제를 전문가 역할로 선택 호출

### 2) Role separation
기본 역할:
- **Planner**: 목표/범위/완료 조건/리스크 정의
- **Generator / Executor**: 실제 산출물 생성
- **Evaluator / Reviewer**: 품질 검수, 누락 점검, 실패 감지
- **Finalizer**: 커밋/배포/보고/마감

### 3) Artifact handoff
다음은 가능한 한 파일로 남긴다:
- spec
- checklist
- package
- storyboard
- prompts
- review notes
- deployment notes

### 4) Validation is mandatory
긴 작업은 반드시 검수 단계를 가진다.
- UI는 가독성/first viewport/실사용성 검수
- PF는 build/index/preview 검수
- MOM은 shorts suitability / final media suitability 검수

---

## Project Mapping

### Prototype Factory (PF)
**Pattern:** Pipeline + Producer-Reviewer

Roles:
- **PF Planner**
  - 오늘 프로토타입 아이디어 3개 제안
  - Stitch prompt 작성
  - 완료 조건 정의
- **PF Generator**
  - scaffold 생성
  - ingest/build/index/preview 실행
- **PF Reviewer**
  - preview 품질 확인
  - build/index/pass 여부 확인
  - push 가능 여부 판단
- **PF Finalizer**
  - commit/push/report
  - drop folder 정리

Default flow:
1. Phase A 아이디어/스캐폴드
2. 사람의 Stitch 개입
3. ingest/build
4. reviewer 확인
5. finalizer가 push/report

### MOM-voice
**Pattern:** Pipeline + Producer-Reviewer + Expert Pool

Roles:
- **MOM Planner**
  - 오늘 원본 소스 선택
  - shorts 방향/훅 정의
- **MOM Generator**
  - script/storyboard/prompts/package 생성
- **Shorts Evaluator**
  - 쇼츠로서 훅이 있는지
  - 장면 전개가 맞는지
  - 영상화 적합성 검수
- **MOM Finalizer**
  - MOM 방 보고
  - 최종 영상 수동/반자동 마감 기준 전달

Default flow:
1. source selection
2. package generation
3. evaluator review
4. MOM room operator brief
5. human final video creation or final render step

### Factory Dashboard / UI work
**Pattern:** Producer-Reviewer

Roles:
- **UI Planner**
  - 정보구조 정의
  - page responsibilities 분리
  - first viewport 기준 정리
- **UI Generator**
  - Stitch / Codex 구현
- **UI Evaluator**
  - 가독성
  - 인지 부하
  - 스크롤 의존도
  - 운영 적합성 검수
- **UI Finalizer**
  - build/push/deploy notes

### General Codex engineering
**Pattern:** Supervisor or Producer-Reviewer

Rules:
- 작은 수정: 바로 구현 가능
- 큰 기능/리팩터링/UI 작업: planner/evaluator 포함
- Codex 작업 기본값은 **OMX(oh-my-codex)** 기준

---

## Sprint Contract Template

중대형 작업 시작 전 최소 계약:
- Goal
- Scope
- Done definition
- Risks
- Deliverables
- Reviewer check

짧은 예시:
- Goal: dashboard를 multipage operator console로 재구성
- Scope: overview/pf/mom/cron/server/repos
- Done: build pass, push, Vercel deployable
- Risks: local-only path usage, Vercel fallback 필요
- Deliverables: routes, shared shell, repo scan
- Reviewer check: first viewport clutter / cron readability

---

## Adoption Rules

1. PF / MOM / dashboard 작업은 앞으로 **패턴을 먼저 정한다.**
2. 큰 작업은 **review step 없이는 완료로 보지 않는다.**
3. Codex는 기본적으로 **OMX workflow** 를 전제로 사용한다.
4. 반자동 파이프라인은 반드시 **human approval or review point** 를 명시한다.
5. 세션보다 **문서와 산출물 파일**을 진실의 원천으로 본다.

---

## One-line Rule

**우리 공장은 단일 에이전트 프롬프트 운영이 아니라, 패턴 기반 역할 분리 하네스로 운영한다.**
