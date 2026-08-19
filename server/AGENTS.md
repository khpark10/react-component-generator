# Server Agent Rules

## Module Context

`server/`는 Bun HTTP 서버와 AI provider 연동을 담당한다. 생성 응답을 `react-live`가 실행할 수 있는 코드로 정규화하고, 모델 오류를 provider별 정책에 따라 반환한다.

## Tech Stack & Constraints

- Bun의 `Bun.serve`를 사용한다 (`server/index.ts:138-140`).
- 외부 AI SDK 대신 표준 `fetch`로 Anthropic과 Google API를 호출한다 (`server/index.ts:68-109`).
- 생성 결과는 plain JavaScript이며 import, TypeScript 문법, 외부 CSS를 포함하지 않아야 한다 (`server/index.ts:7-20`).
- 모든 API 응답은 현재 CORS 헤더 정책을 유지한다 (`server/index.ts:51-55`, `server/index.ts:141-156`).

## Implementation Patterns

- 새 provider는 `Provider` 타입, `ENV_KEYS`, API 키 해석, 호출 분기, 오류 메시지를 함께 추가한다 (`server/index.ts:57-65`, `server/index.ts:167-186`).
- Google 모델 변경은 `GOOGLE_MODELS` 배열과 `withModelFallback` 호출을 기준으로 한다. 모델 순서가 fallback 우선순위다 (`server/index.ts:4-5`, `server/index.ts:134-135`).
- 응답 텍스트를 반환하기 전에 `stripCodeFences`와 `ensureRenderCall`을 적용한다 (`server/index.ts:183-190`).
- 요청 오류는 키 없음 400, prompt 없음 400, 503·429 매핑, 기타 500의 현재 분기를 유지한다 (`server/index.ts:167-217`).

## Testing Strategy

- 서버 단위 테스트: `bun run test -- server/**/*.test.ts` 또는 전체 `bun run test`.
- `generator.ts`를 수정하면 fence 제거와 render 삽입 경계를 `server/generator.test.ts`에서 검증한다 (`server/generator.test.ts:4-40`).
- `fallback.ts` 또는 모델 순서를 수정하면 성공·부분 실패·전체 실패·빈 목록을 `server/fallback.test.ts`에서 검증한다 (`server/fallback.test.ts:4-41`).
- 실제 provider 호출은 단위 테스트에 넣지 말고, 순수 함수와 실패 분기를 테스트한다.

## Local Golden Rules

- API 키는 `process.env` 또는 요청 본문에서 해석하되, 키 값은 `/api/config` 응답에 포함하지 않는다. 해당 응답은 provider별 존재 여부만 boolean으로 반환한다 (`server/index.ts:59-65`, `server/index.ts:147-156`).
- fallback에서 첫 성공 결과를 즉시 반환하고, 모든 시도가 실패하면 마지막 오류를 throw하는 계약을 유지한다 (`server/fallback.ts:11-19`).
- generated code의 `render(...)`가 이미 있으면 중복 삽입하지 않는다 (`server/generator.ts:16-17`).
