import { describe, expect, it } from 'vitest';
import { isPromptWithinLimit, MAX_PROMPT_LENGTH } from './prompt';

describe('isPromptWithinLimit', () => {
  it('500자 이하의 프롬프트를 허용한다', () => {
    expect(isPromptWithinLimit('a'.repeat(MAX_PROMPT_LENGTH))).toBe(true);
  });

  it('500자를 초과하는 프롬프트를 거부한다', () => {
    expect(isPromptWithinLimit('a'.repeat(MAX_PROMPT_LENGTH + 1))).toBe(false);
  });
});
