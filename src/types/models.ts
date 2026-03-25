export type FileCategory = 'image' | 'document' | 'archive' | 'installer' | 'video' | 'other';

export type FileItem = {
  id: string;
  name: string;
  path: string;
  category: FileCategory;
  size: number;
  updatedAt: string;
};

export type ScanSummary = {
  total: number;
  categories: number;
  recentCount: number;
};

export type OrganizeSuggestion = {
  category: FileCategory;
  label: string;
  count: number;
};

export type OrganizePreviewItem = {
  category: FileCategory;
  label: string;
  fileCount: number;
  targetFolder: string;
};

export type OrganizeResult = {
  movedCount: number;
  createdFolders: number;
  releasedDesktopItems: number;
};

export type OrganizeOperationRecord = {
  id: string;
  fileId: string;
  fileName: string;
  category: FileCategory;
  sourcePath: string;
  targetPath: string;
  targetFolder: string;
  status: 'completed' | 'skipped' | 'failed' | 'reverted';
  reason?: string;
};

export type OperationRecordsByHistory = Record<string, OrganizeOperationRecord[]>;

export type DashboardPersistedState = {
  summary: ScanSummary;
  recentFiles: FileItem[];
  allFiles: FileItem[];
  suggestions: OrganizeSuggestion[];
  previewItems: OrganizePreviewItem[];
  latestResult: OrganizeResult;
  history: HistoryRecord[];
  operationRecords: OrganizeOperationRecord[];
  operationRecordsByHistory: OperationRecordsByHistory;
  revertMeta: OrganizeRevertMeta;
};

export type OrganizeRevertMeta = {
  canRevert: boolean;
  targetHistoryId: string | null;
  revertedHistoryId: string | null;
  operationCount: number;
};

export type HistoryRecord = {
  id: string;
  title: string;
  createdAt: string;
  movedCount: number;
  status: 'completed' | 'reverted' | 'failed';
};


export type ViewMode = 'list' | 'grid';

export type StartupActionMode = 'scan-only' | 'scan-and-organize';
export type AutoRunInterval = 'off' | '15m' | '30m' | '60m';

export type SettingsState = {
  defaultOrganizeDirectory: string;
  autoOrganizeEnabled: boolean;
  startupActionMode: StartupActionMode;
  autoRunInterval: AutoRunInterval;
  launchAtStartup: boolean;
  notificationsEnabled: boolean;
  viewMode: ViewMode;
};



