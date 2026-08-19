# AGENTS.md

## Operational Commands

- 의존성 설치: `bun install`
- 개발 실행: `bun run dev`
- API 서버만 실행: `bun run server`
- 타입 검사 및 프로덕션 빌드: `bun run build`
- 전체 테스트: `bun run test`
- 테스트 감시 모드: `bun run test:watch`
- 린트: `bun run lint`

프로젝트의 패키지 매니저와 서버 실행 방식은 `README.md`와 `package.json`의 Bun 스크립트를 따른다. API 호출이 필요한 UI 작업은 Vite가 `/api`를 `http://localhost:3002`로 프록시한다 (`vite.config.ts:8-15`).

## Golden Rules

### Immutable

- 생성 결과는 `react-live`의 `noInline` 미리보기 계약을 지켜야 한다. 서버는 코드 펜스를 제거하고 `render(...)` 호출이 없을 때 컴포넌트 선언 뒤에 삽입한다 (`server/generator.ts:5-23`).
- AI 생성 코드에는 import, TypeScript 문법, 외부 CSS를 허용하지 않는다. 생성 시스템 프롬프트가 inline style, 전역 React, plain JavaScript, 마지막 `render(...)` 호출을 요구한다 (`server/index.ts:7-20`).

### Do's & Don'ts

- API 공급자 추가·변경 시 `Provider` 타입, 클라이언트 설정, 서버 키 매핑, 실제 호출 경로를 함께 확인한다. 현재 공급자는 `anthropic`과 `google`이며 서버의 분기와 키 매핑이 각각 존재한다 (`src/App.tsx:8-11`, `server/index.ts:57-65`, `server/index.ts:183-186`).
- Google 모델 호출을 수정할 때 모델 목록과 fallback 동작을 함께 보존한다. 첫 모델 실패 시 다음 모델을 시도하고 모두 실패하면 마지막 오류를 전달하는 동작이 테스트로 고정되어 있다 (`server/index.ts:4-5`, `server/fallback.ts:3-19`, `server/fallback.test.ts:4-41`).
- 프론트엔드 생성 상태는 `useComponentGenerator`를 통해 관리한다. 컴포넌트 추가는 최신 항목을 앞에 두고, 실패 시 error를 설정하며, 요청 종료 시 loading을 해제하는 흐름을 유지한다 (`src/hooks/useComponentGenerator.ts:13-59`).
- API 키를 소스에 하드코딩하거나 로그에 출력하지 않는다. 환경 키는 서버에서 읽고, `.env`는 `.gitignore`로 제외되어 있다 (`server/index.ts:59-65`, `.gitignore:29-33`).

### Evidence Boundaries

- 테스트 경계: 서버의 코드 정규화와 모델 fallback은 단위 테스트가 있고 (`server/generator.test.ts:4-40`, `server/fallback.test.ts:4-41`), UI 입력 컴포넌트도 상호작용 테스트가 있다 (`src/components/PromptInput.test.tsx:6-28`). 해당 경계를 수정하면 같은 영역의 테스트를 함께 갱신한다.
- 이중 방어: 클라이언트는 키가 없을 때 생성 요청을 막고 (`src/App.tsx:33-39`), 서버도 해석된 키가 없으면 400을 반환한다 (`server/index.ts:164-180`). 어느 한쪽의 검사를 제거하지 않는다.
- 보안 경계: UI에서 직접 입력한 키는 생성 요청에만 전달되고 (`src/hooks/useComponentGenerator.ts:22-27`), 서버 환경 키는 `/api/config`에서 존재 여부만 boolean으로 노출한다 (`server/index.ts:147-156`). 키 값 자체를 응답·상태·로그에 노출하지 않는다.

## TDD Rule

> **이 규칙은 Rigid — 상황에 맞게 변형하지 마라.**

### 적용 기준

**TDD를 반드시 적용한다:** 비즈니스 로직, API, 유틸리티, 버그 수정.

**TDD가 불필요하다:** 타입 정의, 설정 파일, 순수 UI, SQL.

### RED-GREEN-REFACTOR

1. **RED:** 하나의 동작마다 테스트 하나를 작성한다. 반드시 실행해 실패를 확인한다. 실패 이유는 **기능 미구현**이어야 한다.
2. **GREEN:** 테스트를 통과하는 최소한의 코드만 작성한다. **YAGNI**를 지킨다. 신규 테스트와 기존 테스트가 모두 통과하는지 확인한다.
3. **REFACTOR:** 중복 제거, 이름 개선, 헬퍼 추출만 수행한다. **green 상태를 유지**하며 새 동작을 추가하지 않는다.
4. **반복:** 다음 동작에 대한 **RED**로 돌아간다.

### 삭제 강제 규칙

테스트보다 프로덕션 코드를 먼저 작성했다면 해당 코드를 삭제하고 **RED부터 재시작**한다. 코드를 “참고용”으로 남기는 것도 금지한다.

### 변명 차단표

| 변명 | 반론 |
|---|---|
| 너무 단순해서 테스트 불필요 | 단순한 동작일수록 테스트가 명세와 회귀 방지를 동시에 제공한다. |
| 나중에 추가하겠다 | 나중에는 구현 의도와 실패 원인을 잃으므로 지금 작성한다. |
| 시간이 없다 | RED-GREEN-REFACTOR가 재작업과 디버깅 시간을 줄인다. |
| 삭제하면 낭비다 | 테스트 없이 먼저 작성한 코드는 검증되지 않은 비용이므로 삭제가 규칙이다. |
| 프로토타입이다 | 프로토타입도 동작을 만들면 같은 회귀 위험을 가지므로 TDD 대상이다. |

하위 디렉토리의 `AGENTS.md`에 TDD 규칙이 별도로 있으면 **하위 규칙을 우선**한다. 이 섹션은 하위 규칙이 없을 때 적용하는 **전역 기본값(fallback)**이다.

## Project Context

프롬프트를 받아 Anthropic 또는 Google 모델로 React 컴포넌트를 생성하고, 생성 코드를 즉시 미리보기와 코드 보기로 제공하는 개발 도구다.

Tech Stack: React 19, TypeScript, Vite, Bun, react-live, Vitest, Testing Library

## Standards & References

- 기존 실행 방법과 제품 범위는 `README.md`를 기준으로 한다. AGENTS.md에는 에이전트 전용 제약만 둔다.
- TypeScript는 `tsconfig.app.json`과 `tsconfig.node.json`의 strict 설정 및 no-unused 규칙을 만족해야 한다.
- 커밋 메시지는 프로젝트의 기존 형식을 우선하며, 변경 목적을 드러내는 Conventional Commit 접두사를 사용한다.
- 규칙과 코드의 동작이 어긋나면 해당 규칙의 근거와 함께 AGENTS.md 갱신을 제안한다.

## Context Map

- **[API 서버·모델 연동 수정](./server/AGENTS.md)** — Bun 서버, AI provider 호출, 생성 코드 정규화, 서버 테스트를 수정할 때.
- **[React UI·미리보기 수정](./src/AGENTS.md)** — React 상태, 입력·결과 컴포넌트, 스타일, 클라이언트 테스트를 수정할 때.
