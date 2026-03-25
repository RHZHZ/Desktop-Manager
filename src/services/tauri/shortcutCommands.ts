import type { DesktopShortcutItem } from '../../types/shortcut-ai';
import { getRuntimeMode, invokeCommand } from './invoke';

const COMMANDS = {
  scanDesktopShortcuts: 'scan_desktop_shortcuts',
} as const;

function wait(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const mockShortcutItems: DesktopShortcutItem[] = [
  {
    id: 'shortcut-1',
    name: 'Visual Studio Code',
    sourcePath: 'C:/Users/RHZ/Desktop/Visual Studio Code.lnk',
    targetPath: 'C:/Program Files/Microsoft VS Code/Code.exe',
    iconHint: 'shortcut',
    updatedAt: '今天 09:10',
  },
  {
    id: 'shortcut-2',
    name: '项目管理后台',
    sourcePath: 'C:/Users/RHZ/Desktop/项目管理后台.url',
    url: 'https://example.com/admin',
    iconHint: 'web',
    updatedAt: '今天 11:06',
  },
];

export async function scanDesktopShortcuts(): Promise<DesktopShortcutItem[]> {
  try {
    const result = await invokeCommand<
      Array<{
        id: string;
        name: string;
        source_path: string;
        target_path?: string | null;
        url?: string | null;
        icon_hint?: string | null;
        updated_at: string;
      }>
    >(COMMANDS.scanDesktopShortcuts);

    return result.map((item) => ({
      id: item.id,
      name: item.name,
      sourcePath: item.source_path,
      targetPath: item.target_path ?? undefined,
      url: item.url ?? undefined,
      iconHint: item.icon_hint ?? undefined,
      updatedAt: item.updated_at,
    }));
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }

    await wait();
    return mockShortcutItems;
  }
}
