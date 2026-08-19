import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { saveAppState } from './utils/storage';

describe('App persisted state', () => {
  it('저장된 Provider와 API 키를 복원한다', async () => {
    saveAppState({
      apiKey: 'stored-api-key',
      provider: 'anthropic',
      promptHistory: ['저장된 프롬프트'],
      components: [],
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          json: () => Promise.resolve({ envKeys: { anthropic: false, google: false } }),
        }),
      ),
    );

    render(<App />);

    expect(screen.getByLabelText('Provider')).toHaveValue('anthropic');
    expect(screen.getByLabelText('API Key')).toHaveValue('stored-api-key');
  });
});
