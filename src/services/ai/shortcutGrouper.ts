import type { AIShortcutGroup, AIShortcutGroupingPlan, AIShortcutUngroupedItem, DesktopShortcutItem } from '../../types/shortcut-ai';
import { scanDesktopShortcuts as scanDesktopShortcutsCommand } from '../tauri/shortcutCommands';

const mockShortcutItems: DesktopShortcutItem[] = [
  {
    id: 'shortcut-1',
    name: 'Visual Studio Code',
    sourcePath: 'C:/Users/RHZ/Desktop/Visual Studio Code.lnk',
    targetPath: 'C:/Program Files/Microsoft VS Code/Code.exe',
    iconHint: 'vscode',
    updatedAt: '今天 09:10',
  },
  {
    id: 'shortcut-2',
    name: 'Figma',
    sourcePath: 'C:/Users/RHZ/Desktop/Figma.lnk',
    targetPath: 'C:/Users/RHZ/AppData/Local/Figma/Figma.exe',
    iconHint: 'figma',
    updatedAt: '昨天 20:14',
  },
  {
    id: 'shortcut-3',
    name: '微信',
    sourcePath: 'C:/Users/RHZ/Desktop/微信.lnk',
    targetPath: 'C:/Program Files/Tencent/WeChat/WeChat.exe',
    iconHint: 'wechat',
    updatedAt: '今天 08:42',
  },
  {
    id: 'shortcut-4',
    name: '产品需求文档',
    sourcePath: 'C:/Users/RHZ/Desktop/产品需求文档.lnk',
    targetPath: 'C:/Users/RHZ/Documents/产品需求文档.docx',
    iconHint: 'document',
    updatedAt: '3 天前',
  },
  {
    id: 'shortcut-5',
    name: 'Steam',
    sourcePath: 'C:/Users/RHZ/Desktop/Steam.lnk',
    targetPath: 'C:/Program Files (x86)/Steam/Steam.exe',
    iconHint: 'steam',
    updatedAt: '昨天 22:18',
  },
  {
    id: 'shortcut-6',
    name: '项目管理后台',
    sourcePath: 'C:/Users/RHZ/Desktop/项目管理后台.url',
    url: 'https://example.com/admin',
    iconHint: 'web',
    updatedAt: '今天 11:06',
  },
];

const GROUP_RULES = [
  {
    id: 'dev',
    title: '开发工具',
    reason: '主要包含编码、终端、数据库与工程开发相关入口。',
    layoutHint: 'featured' as const,
    confidence: 0.94,
    keywords: ['code', 'cursor', 'webstorm', 'idea', 'pycharm', 'clion', 'android studio', 'git', 'github', 'gitkraken', 'postman', 'apifox', 'docker', 'terminal', 'cmd', 'powershell', 'warp', 'trae', '开发', '编程', '数据库'],
  },
  {
    id: 'design',
    title: '设计协作',
    reason: '聚合设计、原型、协作与创作类工具或站点。',
    layoutHint: 'grid' as const,
    confidence: 0.9,
    keywords: ['figma', 'sketch', 'photoshop', 'illustrator', 'xd', 'canva', 'dribbble', 'behance', '设计', '原型', '协作'],
  },
  {
    id: 'work',
    title: '办公沟通',
    reason: '适合集中展示 IM、会议、邮箱与日常办公入口。',
    layoutHint: 'grid' as const,
    confidence: 0.88,
    keywords: ['wechat', '微信', '企业微信', 'qq', '钉钉', '飞书', 'outlook', 'teams', 'zoom', 'meeting', 'slack', 'word', 'excel', 'ppt', 'office', 'pdf', '文档', '表格', '会议'],
  },
  {
    id: 'web',
    title: '网页入口',
    reason: '主要是浏览器书签或网页快捷方式，便于作为轻量入口面板展示。',
    layoutHint: 'compact' as const,
    confidence: 0.84,
    keywords: ['http://', 'https://', '.com', '.cn', '.net'],
  },
  {
    id: 'fun',
    title: '娱乐休闲',
    reason: '将游戏、影音和娱乐入口与工作类快捷方式区分开。',
    layoutHint: 'compact' as const,
    confidence: 0.85,
    keywords: ['steam', 'epic', 'game', 'bilibili', 'spotify', 'netease', 'music', '游戏', '娱乐', '影音'],
  },
] as const;

function wait(ms = 240) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeText(item: DesktopShortcutItem) {
  return [item.name, item.targetPath, item.url, item.sourcePath, item.iconHint].filter(Boolean).join(' ').toLowerCase();
}

function getFileExtension(path?: string) {
  if (!path) {
    return '';
  }

  const normalized = path.replace(/\\/g, '/');
  const fileName = normalized.split('/').pop() ?? '';
  const dotIndex = fileName.lastIndexOf('.');
  return dotIndex >= 0 ? fileName.slice(dotIndex + 1).toLowerCase() : '';
}

function classifyItem(item: DesktopShortcutItem) {
  const text = normalizeText(item);
  const targetExtension = getFileExtension(item.targetPath);

  if (item.url) {
    return GROUP_RULES.find((group) => group.id === 'web') ?? null;
  }

  if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf', 'md', 'txt'].includes(targetExtension)) {
    return GROUP_RULES.find((group) => group.id === 'work') ?? null;
  }

  const matchedRule = GROUP_RULES.find((group) => group.keywords.some((keyword) => text.includes(keyword)));
  if (matchedRule) {
    return matchedRule;
  }

  if (['exe', 'bat', 'cmd'].includes(targetExtension)) {
    return GROUP_RULES.find((group) => group.id === 'dev') ?? null;
  }

  return null;
}

function buildGroupingPlan(items: DesktopShortcutItem[], warnings: string[]): AIShortcutGroupingPlan {
  const groupedItems = new Map<string, DesktopShortcutItem[]>();
  const ungrouped: AIShortcutUngroupedItem[] = [];

  for (const item of items) {
    const group = classifyItem(item);
    if (!group) {
      ungrouped.push({
        itemId: item.id,
        reason: '当前仅通过本地规则判断，暂未识别出足够明确的类别。',
        confidence: 0.45,
      });
      continue;
    }

    const existing = groupedItems.get(group.id) ?? [];
    existing.push(item);
    groupedItems.set(group.id, existing);
  }

  const groups: AIShortcutGroup[] = GROUP_RULES.flatMap((group) => {
    const matchedItems = groupedItems.get(group.id) ?? [];
    if (matchedItems.length === 0) {
      return [];
    }

    return [{
      id: `group-${group.id}`,
      title: group.title,
      reason: `${group.reason}${matchedItems.some((item) => item.targetPath) ? ' 已结合真实目标路径辅助判断。' : ''}`,
      confidence: Number((group.confidence - Math.max(0, 0.04 * Math.max(0, matchedItems.length - 1))).toFixed(2)),
      items: matchedItems.map((item) => item.id),
      layoutHint: group.layoutHint,
    }];
  });

  if (ungrouped.length > 0) {
    warnings.push('部分快捷方式暂未命中本地规则，后续接入真实大模型后可进一步提升分组准确率。');
  }

  if (items.some((item) => item.targetPath)) {
    warnings.push('当前分组已优先使用桌面快捷方式真实 targetPath，而不是仅依赖名称。');
  }

  return {
    planId: `shortcut-plan-local-${Date.now()}`,
    groups,
    ungrouped,
    warnings,
  };
}

export async function scanDesktopShortcuts(): Promise<DesktopShortcutItem[]> {
  try {
    const items = await scanDesktopShortcutsCommand();
    return items.length > 0 ? items : mockShortcutItems;
  } catch {
    await wait();
    return mockShortcutItems;
  }
}

export async function groupShortcutsWithAI(items: DesktopShortcutItem[]): Promise<AIShortcutGroupingPlan> {
  await wait();

  if (items.length === 0) {
    return {
      planId: 'shortcut-plan-empty',
      groups: [],
      ungrouped: [],
      warnings: ['当前未扫描到可分组的桌面快捷方式。'],
    };
  }

  const usingMockItems = items.every((item) => mockShortcutItems.some((mockItem) => mockItem.id === item.id));
  const warnings = usingMockItems
    ? ['当前桌面扫描失败或处于 Web 预览环境，已回退到 mock 快捷方式数据。']
    : ['当前先使用本地规则分组，下一步可平滑替换为真实 AI 分组计划。'];

  return buildGroupingPlan(items, warnings);
}

