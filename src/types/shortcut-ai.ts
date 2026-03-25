export type ShortcutGroupLayoutHint = 'grid' | 'compact' | 'featured';

export type DesktopShortcutItem = {
  id: string;
  name: string;
  sourcePath: string;
  targetPath?: string;
  url?: string;
  iconHint?: string;
  updatedAt: string;
};

export type AIShortcutGroup = {
  id: string;
  title: string;
  reason: string;
  confidence: number;
  items: string[];
  layoutHint?: ShortcutGroupLayoutHint;
};

export type AIShortcutUngroupedItem = {
  itemId: string;
  reason: string;
  confidence: number;
};

export type AIShortcutGroupingPlan = {
  planId: string;
  groups: AIShortcutGroup[];
  ungrouped: AIShortcutUngroupedItem[];
  warnings: string[];
};
