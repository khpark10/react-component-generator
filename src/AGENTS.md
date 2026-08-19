# React UI Agent Rules

## Module Context

`src/`는 프롬프트 입력, provider 설정, 생성 결과 상태, live preview와 코드 보기로 구성된 React 클라이언트다. API 호출은 `useComponentGenerator`가 담당하고 화면 컴포넌트는 그 상태를 표시·조작한다.

## Tech Stack & Constraints

- React 19와 TypeScript strict 설정을 사용한다.
- API 요청은 `fetch('/api/...')`로 보내며 Vite 개발 프록시 경로를 우회하지 않는다 (`src/hooks/useComponentGenerator.ts:22-27`, `vite.config.ts:8-15`).
- 생성 결과 미리보기는 `react-live`를 통해 렌더링하므로 서버가 요구하는 plain JavaScript와 `render(...)` 계약을 깨지 않는다 (`src/components/LivePreview.tsx`, `server/generator.ts:12-23`).
- API 키 입력값은 기본 password 타입으로 유지하고, provider 변경 시 입력값을 초기화한다 (`src/App.tsx:14-16`, `src/App.tsx:41-44`, `src/App.tsx:98-115`).

## Implementation Patterns

- 생성·삭제·전체 삭제·loading·error 상태는 `useComponentGenerator`를 통해 변경한다 (`src/hooks/useComponentGenerator.ts:13-59`).
- 생성 결과는 `GeneratedComponent` 구조를 따르고, 새 결과를 배열 앞에 추가한다 (`src/hooks/useComponentGenerator.ts:35-42`).
- 프롬프트 입력은 빈 값 또는 loading 상태에서 제출을 막고, Ctrl/Cmd+Enter 제출을 지원한다 (`src/components/PromptInput.tsx:18-29`).
- 결과 카드는 preview/code 탭과 regenerate/remove 액션을 제공하므로 action 추가 시 해당 상태와 접근 가능한 label을 함께 확인한다 (`src/components/ComponentCard.tsx`).
- 전역 화면 색상과 레이아웃은 `src/App.css` 및 `src/index.css`의 토큰을 우선 수정하고, 컴포넌트에 임의 색상을 반복해서 넣지 않는다.

## Testing Strategy

- 클라이언트 테스트: `bun run test -- src/**/*.test.{ts,tsx}` 또는 전체 `bun run test`.
- `PromptInput`의 비활성·활성·제출·loading 상태는 기존 테스트 계약을 유지한다 (`src/components/PromptInput.test.tsx:6-28`).
- hook 또는 API 응답 처리를 수정하면 성공·오류·loading 종료 상태를 우선 검증한다 (`src/hooks/useComponentGenerator.ts:18-49`).
- UI 변경 후 `bun run build`로 TypeScript와 Vite 번들 검사를 함께 실행한다.

## Local Golden Rules

- 클라이언트는 API 키가 없을 때 사전 경고하지만, 이 검사는 서버 검증을 대체하지 않는다 (`src/App.tsx:33-39`, `server/index.ts:167-180`).
- `useComponentGenerator`의 `finally`에서 loading을 해제하는 흐름을 제거하지 않는다. 실패한 요청도 UI를 영구 loading 상태로 남기지 않아야 한다 (`src/hooks/useComponentGenerator.ts:43-49`).
- API 키 입력값을 localStorage, URL, 로그, 생성 결과 객체에 저장하지 않는다. 요청 body에 필요한 경우에만 전달한다 (`src/hooks/useComponentGenerator.ts:22-27`).
