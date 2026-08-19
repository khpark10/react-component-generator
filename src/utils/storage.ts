import type { GeneratedComponent, Provider } from '../types';

export const APP_STORAGE_KEY = 'react-component-generator:state';

export interface PersistedAppState {
  apiKey: string;
  provider: Provider;
  promptHistory: string[];
  components: GeneratedComponent[];
}

const DEFAULT_STATE: PersistedAppState = {
  apiKey: '',
  provider: 'google',
  promptHistory: [],
  components: [],
};

function getDefaultStorage(): Storage | undefined {
  return typeof window === 'undefined' ? undefined : window.localStorage;
}

function isProvider(value: unknown): value is Provider {
  return value === 'anthropic' || value === 'google';
}

function isGeneratedComponent(value: unknown): value is GeneratedComponent {
  if (!value || typeof value !== 'object') return false;

  const component = value as Record<string, unknown>;
  return (
    typeof component.id === 'string' &&
    typeof component.prompt === 'string' &&
    typeof component.code === 'string' &&
    typeof component.createdAt === 'string' &&
    !Number.isNaN(new Date(component.createdAt).getTime())
  );
}

export function loadAppState(storage: Storage | undefined = getDefaultStorage()): PersistedAppState {
  if (!storage) return { ...DEFAULT_STATE };

  try {
    const raw = storage.getItem(APP_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const components = Array.isArray(parsed.components)
      ? parsed.components
          .filter(isGeneratedComponent)
          .map((component) => ({
            ...component,
            createdAt: new Date(component.createdAt),
          }))
      : [];

    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      provider: isProvider(parsed.provider) ? parsed.provider : 'google',
      promptHistory: Array.isArray(parsed.promptHistory)
        ? parsed.promptHistory.filter((prompt): prompt is string => typeof prompt === 'string')
        : [],
      components,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveAppState(
  state: PersistedAppState,
  storage: Storage | undefined = getDefaultStorage(),
): void {
  if (!storage) return;

  try {
    storage.setItem(
      APP_STORAGE_KEY,
      JSON.stringify({
        ...state,
        components: state.components.map((component) => ({
          ...component,
          createdAt: component.createdAt.toISOString(),
        })),
      }),
    );
  } catch {
    // localStorage may be unavailable or full; persistence is best effort.
  }
}
