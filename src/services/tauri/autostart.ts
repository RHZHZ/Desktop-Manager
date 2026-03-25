import { disable, enable, isEnabled } from '@tauri-apps/plugin-autostart';
import { getRuntimeMode } from './invoke';

export async function getAutostartEnabled(): Promise<boolean> {
  if (getRuntimeMode() !== 'tauri') {
    return false;
  }

  try {
    return await isEnabled();
  } catch {
    return false;
  }
}

export async function setAutostartEnabled(enabled: boolean): Promise<boolean> {
  if (getRuntimeMode() !== 'tauri') {
    return false;
  }

  try {
    if (enabled) {
      await enable();
    } else {
      await disable();
    }

    return await isEnabled();
  } catch {
    return false;
  }
}
