import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PromptInput } from './PromptInput';

describe('PromptInput prompt length', () => {
  it('500자를 초과한 입력을 500자로 제한한다', () => {
    render(<PromptInput onGenerate={vi.fn()} isLoading={false} />);
    const textbox = screen.getByRole('textbox');

    fireEvent.change(textbox, { target: { value: 'a'.repeat(501) } });

    expect(textbox).toHaveValue('a'.repeat(500));
    expect(textbox).toHaveAttribute('maxLength', '500');
  });
});
