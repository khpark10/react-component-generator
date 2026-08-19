import { describe, expect, it } from 'vitest';
import type { GeneratedComponent } from '../types';
import {
  loadAppState,
  saveAppState,
  type PersistedAppState,
} from './storage';

function createStorage(): Storage {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
    key: (index) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
  };
}

describe('app storage', () => {
  it('저장된 앱 상태를 복원한다', () => {
    const storage = createStorage();
    const component: GeneratedComponent = {
      id: 'component-1',
      prompt: '카드 컴포넌트',
      code: 'const Card = () => <div />;',
      createdAt: new Date('2026-08-19T00:00:00.000Z'),
    };
    const state: PersistedAppState = {
      apiKey: 'test-key',
      provider: 'anthropic',
      promptHistory: ['카드 컴포넌트'],
      components: [component],
    };

    saveAppState(state, storage);

    expect(loadAppState(storage)).toEqual(state);
  });

  it('저장 데이터가 없거나 손상되면 기본 상태를 반환한다', () => {
    const storage = createStorage();
    storage.setItem('react-component-generator:state', '{invalid');

    expect(loadAppState(storage)).toEqual({
      apiKey: '',
      provider: 'google',
      promptHistory: [],
      components: [],
    });
  });
});
