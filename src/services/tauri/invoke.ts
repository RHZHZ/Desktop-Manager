import { invoke } from '@tauri-apps/api/core';

export function isTauriRuntimeAvailable() {
  if (typeof window === 'undefined') {
    return false;
  }

  const runtimeWindow = window as Window & {
    __TAURI__?: unknown;
    __TAURI_INTERNALS__?: unknown;
  };

  return Boolean(runtimeWindow.__TAURI__ || runtimeWindow.__TAURI_INTERNALS__);
}

export function getRuntimeMode() {
  return isTauriRuntimeAvailable() ? 'tauri' : 'web';
}

export async function invokeCommand<T>(command: string, payload?: Record<string, unknown>): Promise<T> {
  return invoke<T>(command, payload ?? {});
}


