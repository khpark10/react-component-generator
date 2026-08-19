---
name: commit
description: Analyze repository changes, propose convention-aligned Korean commits, and create commits only after the user approves the proposed commit plan. Use when the user asks to commit, save changes as a commit, or says 커밋해줘.
---

# Commit

변경사항을 검토해 논리적인 단위로 나누고, 프로젝트 컨벤션에 맞는 한국어 커밋 메시지를 제안한 뒤 승인된 내용만 커밋한다.

## Trigger

다음 요청에 사용한다.

- `커밋`
- `커밋해줘`
- `변경사항 저장해줘`
- 변경사항을 커밋해 달라는 동등한 표현

단순히 변경사항을 설명하거나 diff를 검토해 달라는 요청에는 커밋을 진행하지 않는다.

## Workflow

1. `git status --short`와 `git diff`를 확인한다. 필요한 경우 `git diff --cached`도 확인해 작업 트리와 스테이징 영역을 구분한다.
2. 변경된 파일과 내용을 기능, 버그 수정, 리팩터링, 설정·문서 등 논리적 단위로 분류한다.
3. 사용자가 직접 만든 기존 변경사항과 현재 작업에서 발생한 변경사항을 구분한다. 의도가 불명확한 변경이나 비밀정보, 생성 산출물, unrelated 변경은 임의로 포함하지 않는다.
4. 각 논리적 단위에 대해 Conventional Commits 접두사를 사용한 한국어 메시지를 작성한다.

   형식: `<type>: <한국어 요약>`

   허용하는 기본 type은 다음과 같다.

   - `feat`: 사용자에게 보이는 기능 추가
   - `fix`: 버그 수정
   - `refactor`: 동작 변경 없는 구조 개선
   - `chore`: 설정, 의존성, 도구, 기타 유지보수

   필요하면 `docs`, `test`, `style`, `perf`를 사용하되 프로젝트의 기존 커밋 컨벤션이 있으면 그것을 우선한다.
5. 커밋 전에 다음 정보를 사용자에게 제안한다.

   - 커밋별 메시지
   - 각 커밋에 포함할 파일
   - 분리한 이유와 확인한 테스트 결과

6. 사용자가 명시적으로 승인하기 전에는 `git add`, `git commit`, `git push`를 실행하지 않는다. 승인은 제안된 커밋 계획을 확인했다는 의미로 해석하고, 모호한 응답이면 다시 확인한다.
7. 승인 후에는 각 논리적 단위만 선택적으로 스테이징하고 커밋한다. 이미 스테이징된 사용자의 변경사항을 덮어쓰거나 전체 파일을 무심코 스테이징하지 않는다.
8. 커밋 후 `git status --short`와 `git log -n <커밋 수> --oneline`으로 결과를 확인하고, 생성된 커밋과 남은 변경사항을 요약한다.

## Commit message rules

- 제목은 한 줄로 간결하게 쓴다.
- 제목 끝에 마침표를 붙이지 않는다.
- 구현 세부사항보다 사용자가 체감하는 변경 또는 변경 목적을 요약한다.
- 하나의 커밋에 서로 다른 목적이 섞이지 않도록 한다.
- 테스트만 추가한 경우 `test:`, 문서만 수정한 경우 `docs:`를 우선 고려한다.

## Safety boundaries

- 승인 전에는 어떠한 커밋도 생성하지 않는다.
- `git reset --hard`, `git checkout --`, 강제 push 등 데이터 손실 가능 명령은 사용하지 않는다.
- 변경 범위가 불명확하거나 사용자의 변경과 현재 작업을 분리할 수 없으면 커밋하지 말고 상황을 설명한다.
- 사용자가 요청하지 않은 push, 브랜치 변경, amend, rebase는 수행하지 않는다.
