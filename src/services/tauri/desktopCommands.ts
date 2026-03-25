import type {
  DashboardPersistedState,
  FileCategory,
  FileItem,
  HistoryRecord,
  OrganizeOperationRecord,
  OrganizePreviewItem,
  OrganizeResult,
  OrganizeRevertMeta,
  OrganizeSuggestion,
  ScanSummary,
} from '../../types/models';


import { getRuntimeMode, invokeCommand } from './invoke';


export type DesktopScanPayload = {
  summary: ScanSummary;
  recentFiles: FileItem[];
  allFiles: FileItem[];
  suggestions: OrganizeSuggestion[];
};

export type OrganizePreviewPayload = {
  items: OrganizePreviewItem[];
  estimatedResult: OrganizeResult;
};

export type OrganizeExecutionPayload = {
  latestResult: OrganizeResult;
  history: HistoryRecord[];
  operationRecords: OrganizeOperationRecord[];
  revertMeta: OrganizeRevertMeta;
};

type TauriHistoryRecord = {
  id: string;
  title: string;
  created_at: string;
  moved_count: number;
  status: HistoryRecord['status'];
};

type TauriOperationRecord = {
  id: string;
  file_id: string;
  file_name: string;
  category: OrganizeOperationRecord['category'];
  source_path: string;
  target_path: string;
  target_folder: string;
  status: OrganizeOperationRecord['status'];
  reason?: string;
};

const COMMANDS = {

  scanDesktop: 'scan_desktop',
  getOrganizePreview: 'get_organize_preview',
  organizeFiles: 'organize_files',
  revertOrganize: 'revert_organize',
  revertSingleOperation: 'revert_single_operation',
  loadDashboardState: 'load_dashboard_state',
  saveDashboardState: 'save_dashboard_state',
} as const;


const mockFiles: FileItem[] = [
  {
    id: '1',
    name: '品牌提案最终版.pdf',
    path: 'C:/Users/RHZ/Desktop/品牌提案最终版.pdf',
    category: 'document',
    size: 24_000_000,
    updatedAt: '今天 09:10',
  },
  {
    id: '2',
    name: '界面灵感参考.png',
    path: 'C:/Users/RHZ/Desktop/界面灵感参考.png',
    category: 'image',
    size: 5_200_000,
    updatedAt: '今天 08:42',
  },
  {
    id: '3',
    name: '安装包_v3.2.exe',
    path: 'C:/Users/RHZ/Desktop/安装包_v3.2.exe',
    category: 'installer',
    size: 182_000_000,
    updatedAt: '昨天 22:18',
  },
  {
    id: '4',
    name: '压缩资料归档.zip',
    path: 'C:/Users/RHZ/Desktop/压缩资料归档.zip',
    category: 'archive',
    size: 88_000_000,
    updatedAt: '昨天 20:30',
  },
  {
    id: '5',
    name: '录屏片段.mp4',
    path: 'C:/Users/RHZ/Desktop/录屏片段.mp4',
    category: 'video',
    size: 240_000_000,
    updatedAt: '3 天前',
  },
  {
    id: '6',
    name: '产品截图 2.png',
    path: 'C:/Users/RHZ/Desktop/产品截图 2.png',
    category: 'image',
    size: 3_600_000,
    updatedAt: '3 天前',
  },
];

const mockSuggestions: OrganizeSuggestion[] = [
  { category: 'image', label: '图片', count: 36 },
  { category: 'document', label: '文档', count: 28 },
  { category: 'archive', label: '压缩包', count: 15 },
  { category: 'installer', label: '安装包', count: 11 },
];

const mockPreviewItems: OrganizePreviewItem[] = [
  { category: 'image', label: '图片', fileCount: 2, targetFolder: 'Desktop/图片' },
  { category: 'document', label: '文档', fileCount: 1, targetFolder: 'Desktop/文档' },
  { category: 'archive', label: '压缩包', fileCount: 1, targetFolder: 'Desktop/压缩包' },
  { category: 'installer', label: '安装包', fileCount: 1, targetFolder: 'Desktop/安装包' },
  { category: 'video', label: '视频', fileCount: 1, targetFolder: 'Desktop/视频' },
];

const activeResult: OrganizeResult = {
  movedCount: 42,
  createdFolders: 4,
  releasedDesktopItems: 36,
};

const revertedResult: OrganizeResult = {
  movedCount: 0,
  createdFolders: 0,
  releasedDesktopItems: 0,
};

const emptyRevertMeta: OrganizeRevertMeta = {
  canRevert: false,
  targetHistoryId: null,
  revertedHistoryId: null,
  operationCount: 0,
};

function wait(ms = 280) {

  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fallbackScanDesktop(): Promise<DesktopScanPayload> {
  await wait();
  return {
    summary: {
      total: mockFiles.length,
      categories: 5,
      recentCount: 4,
    },
    recentFiles: mockFiles.slice(0, 4),
    allFiles: mockFiles,
    suggestions: mockSuggestions,
  };
}

function buildTargetFolder(baseRoot: string | undefined, label: string) {
  const root = baseRoot?.trim() ? baseRoot.trim().replace(/[\\/]+$/, '') : 'Desktop';
  return `${root}/${label}`;
}

async function fallbackGetOrganizePreview(defaultTargetRoot?: string): Promise<OrganizePreviewPayload> {
  await wait();
  return {
    items: mockPreviewItems.map((item) => ({
      ...item,
      targetFolder: buildTargetFolder(defaultTargetRoot, item.label),
    })),
    estimatedResult: activeResult,
  };
}

async function fallbackOrganizeFiles(history: HistoryRecord[], defaultTargetRoot?: string): Promise<OrganizeExecutionPayload> {
  await wait();
  const historyId = `task-${history.length + 1}`;
  const operationRecords: OrganizeOperationRecord[] = mockFiles.map((file, index) => ({
    id: `${historyId}-operation-${index + 1}`,
    fileId: file.id,
    fileName: file.name,
    category: file.category,
    sourcePath: file.path,
    targetPath: `${buildTargetFolder(defaultTargetRoot, mockPreviewItems.find((item) => item.category === file.category)?.label ?? '其他')}/${file.name}`,
    targetFolder: buildTargetFolder(defaultTargetRoot, mockPreviewItems.find((item) => item.category === file.category)?.label ?? '其他'),
    status: 'completed',

  }));


  return {
    latestResult: activeResult,
    history: [
      {
        id: historyId,
        title: '快速整理桌面内容',
        createdAt: '刚刚',
        movedCount: activeResult.movedCount,
        status: 'completed',
      },
      ...history,
    ],
    operationRecords,
    revertMeta: {
      canRevert: operationRecords.length > 0,
      targetHistoryId: historyId,
      revertedHistoryId: null,
      operationCount: operationRecords.length,
    },
  };
}

async function fallbackRevertOrganize(
  history: HistoryRecord[],
  operationRecords: OrganizeOperationRecord[],
): Promise<OrganizeExecutionPayload> {
  await wait();
  const target = history.find((item) => item.status === 'completed');

  if (!target) {
    return {
      latestResult: revertedResult,
      history,
      operationRecords,
      revertMeta: emptyRevertMeta,
    };
  }

  return {
    latestResult: revertedResult,
    history: history.map((item) =>
      item.id === target.id
        ? {
            ...item,
            status: 'reverted',
          }
        : item,
    ),
    operationRecords: operationRecords.map((item) => ({
      ...item,
      status: 'reverted',
    })),
    revertMeta: {
      canRevert: false,
      targetHistoryId: target.id,
      revertedHistoryId: target.id,
      operationCount: operationRecords.length,
    },
  };
}



function normalizeCategory(category: string): FileCategory {
  switch (category) {
    case 'image':
    case 'document':
    case 'archive':
    case 'installer':
    case 'video':
    case 'other':
      return category;
    default:
      return 'other';
  }
}

function normalizeScanPayload(payload: {
  summary: { total: number; categories: number; recent_count?: number; recentCount?: number };
  recent_files?: FileItem[];
  recentFiles?: FileItem[];
  all_files?: FileItem[];
  allFiles?: FileItem[];
  suggestions: OrganizeSuggestion[];
}): DesktopScanPayload {

  return {
    summary: {
      total: payload.summary.total,
      categories: payload.summary.categories,
      recentCount: payload.summary.recentCount ?? payload.summary.recent_count ?? 0,
    },
    recentFiles: payload.recentFiles ?? payload.recent_files ?? [],
    allFiles: payload.allFiles ?? payload.all_files ?? [],
    suggestions: payload.suggestions,
  };
}

function normalizePreviewPayload(payload: {
  items: Array<{ category: string; label: string; file_count?: number; fileCount?: number; target_folder?: string; targetFolder?: string }>;
  estimated_result?: { moved_count?: number; movedCount?: number; created_folders?: number; createdFolders?: number; released_desktop_items?: number; releasedDesktopItems?: number };
  estimatedResult?: { moved_count?: number; movedCount?: number; created_folders?: number; createdFolders?: number; released_desktop_items?: number; releasedDesktopItems?: number };
}): OrganizePreviewPayload {
  const estimated = payload.estimatedResult ?? payload.estimated_result;
  return {
    items: payload.items.map((item) => ({
      category: normalizeCategory(item.category),
      label: item.label,
      fileCount: item.fileCount ?? item.file_count ?? 0,
      targetFolder: item.targetFolder ?? item.target_folder ?? '',
    })),

    estimatedResult: {
      movedCount: estimated?.movedCount ?? estimated?.moved_count ?? 0,
      createdFolders: estimated?.createdFolders ?? estimated?.created_folders ?? 0,
      releasedDesktopItems: estimated?.releasedDesktopItems ?? estimated?.released_desktop_items ?? 0,
    },
  };
}

function toTauriHistoryRecord(item: HistoryRecord): TauriHistoryRecord {
  return {
    id: item.id,
    title: item.title,
    created_at: item.createdAt,
    moved_count: item.movedCount,
    status: item.status,
  };
}

function toTauriOperationRecord(item: OrganizeOperationRecord): TauriOperationRecord {
  return {
    id: item.id,
    file_id: item.fileId,
    file_name: item.fileName,
    category: item.category,
    source_path: item.sourcePath,
    target_path: item.targetPath,
    target_folder: item.targetFolder,
    status: item.status,
    reason: item.reason,
  };
}

function normalizeExecutionPayload(payload: {

  latest_result?: { moved_count?: number; movedCount?: number; created_folders?: number; createdFolders?: number; released_desktop_items?: number; releasedDesktopItems?: number };
  latestResult?: { moved_count?: number; movedCount?: number; created_folders?: number; createdFolders?: number; released_desktop_items?: number; releasedDesktopItems?: number };
  history: Array<{ id: string; title: string; created_at?: string; createdAt?: string; moved_count?: number; movedCount?: number; status: string }>;
  operation_records?: Array<{ id: string; file_id?: string; fileId?: string; file_name?: string; fileName?: string; category: string; source_path?: string; sourcePath?: string; target_path?: string; targetPath?: string; target_folder?: string; targetFolder?: string; status: string; reason?: string }>;
  operationRecords?: Array<{ id: string; file_id?: string; fileId?: string; file_name?: string; fileName?: string; category: string; source_path?: string; sourcePath?: string; target_path?: string; targetPath?: string; target_folder?: string; targetFolder?: string; status: string; reason?: string }>;
  revert_meta?: { can_revert?: boolean; canRevert?: boolean; target_history_id?: string | null; targetHistoryId?: string | null; reverted_history_id?: string | null; revertedHistoryId?: string | null; operation_count?: number; operationCount?: number };
  revertMeta?: { can_revert?: boolean; canRevert?: boolean; target_history_id?: string | null; targetHistoryId?: string | null; reverted_history_id?: string | null; revertedHistoryId?: string | null; operation_count?: number; operationCount?: number };
}): OrganizeExecutionPayload {
  const latest = payload.latestResult ?? payload.latest_result;
  const operationRecords = payload.operationRecords ?? payload.operation_records ?? [];
  const revertMeta = payload.revertMeta ?? payload.revert_meta;

  return {
    latestResult: {
      movedCount: latest?.movedCount ?? latest?.moved_count ?? 0,
      createdFolders: latest?.createdFolders ?? latest?.created_folders ?? 0,
      releasedDesktopItems: latest?.releasedDesktopItems ?? latest?.released_desktop_items ?? 0,
    },
    history: payload.history.map((item) => ({
      id: item.id,
      title: item.title,
      createdAt: item.createdAt ?? item.created_at ?? '',
      movedCount: item.movedCount ?? item.moved_count ?? 0,
      status: item.status as HistoryRecord['status'],
    })),
    operationRecords: operationRecords.map((item) => ({
      id: item.id,
      fileId: item.fileId ?? item.file_id ?? '',
      fileName: item.fileName ?? item.file_name ?? '',
      category: normalizeCategory(item.category),
      sourcePath: item.sourcePath ?? item.source_path ?? '',
      targetPath: item.targetPath ?? item.target_path ?? '',
      targetFolder: item.targetFolder ?? item.target_folder ?? '',
      status: item.status as OrganizeOperationRecord['status'],
      reason: item.reason,
    })),

    revertMeta: {
      canRevert: revertMeta?.canRevert ?? revertMeta?.can_revert ?? false,
      targetHistoryId: revertMeta?.targetHistoryId ?? revertMeta?.target_history_id ?? null,
      revertedHistoryId: revertMeta?.revertedHistoryId ?? revertMeta?.reverted_history_id ?? null,
      operationCount: revertMeta?.operationCount ?? revertMeta?.operation_count ?? 0,
    },
  };
}


export async function scanDesktop(): Promise<DesktopScanPayload> {
  try {
    const result = await invokeCommand<{
      summary: { total: number; categories: number; recent_count: number };
      recent_files: FileItem[];
      all_files: FileItem[];
      suggestions: OrganizeSuggestion[];
    }>(COMMANDS.scanDesktop);
    return normalizeScanPayload(result);
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }
    return fallbackScanDesktop();
  }
}

export async function getOrganizePreview(defaultTargetRoot?: string): Promise<OrganizePreviewPayload> {
  try {
    const result = await invokeCommand<{
      items: Array<{ category: string; label: string; file_count: number; target_folder: string }>;
      estimated_result: { moved_count: number; created_folders: number; released_desktop_items: number };
    }>(COMMANDS.getOrganizePreview, { defaultTargetRoot });
    return normalizePreviewPayload(result);
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }
    return fallbackGetOrganizePreview(defaultTargetRoot);
  }
}

export async function organizeFiles(history: HistoryRecord[], defaultTargetRoot?: string): Promise<OrganizeExecutionPayload> {
  try {
    const result = await invokeCommand<{
      latest_result: { moved_count: number; created_folders: number; released_desktop_items: number };
      history: Array<{ id: string; title: string; created_at: string; moved_count: number; status: string }>;
      operation_records: Array<{ id: string; file_id: string; file_name: string; category: string; source_path: string; target_path: string; target_folder: string; status: string; reason?: string }>;
      revert_meta: { can_revert: boolean; target_history_id: string | null; reverted_history_id: string | null; operation_count: number };
    }>(COMMANDS.organizeFiles, {
      history: history.map(toTauriHistoryRecord),
      defaultTargetRoot,
    });


    return normalizeExecutionPayload(result);
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }
    return fallbackOrganizeFiles(history, defaultTargetRoot);
  }
}

export async function revertOrganize(
  history: HistoryRecord[],
  operationRecords: OrganizeOperationRecord[],
): Promise<OrganizeExecutionPayload> {
  try {
    const result = await invokeCommand<{
      latest_result: { moved_count: number; created_folders: number; released_desktop_items: number };
      history: Array<{ id: string; title: string; created_at: string; moved_count: number; status: string }>;
      operation_records: Array<{ id: string; file_id: string; file_name: string; category: string; source_path: string; target_path: string; target_folder: string; status: string; reason?: string }>;
      revert_meta: { can_revert: boolean; target_history_id: string | null; reverted_history_id: string | null; operation_count: number };
    }>(COMMANDS.revertOrganize, {
      history: history.map(toTauriHistoryRecord),
      operationRecords: operationRecords.map(toTauriOperationRecord),
    });


    return normalizeExecutionPayload(result);
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }
    return fallbackRevertOrganize(history, operationRecords);
  }
}


export async function revertSingleOperation(operationRecord: OrganizeOperationRecord): Promise<OrganizeOperationRecord> {
  try {
    const result = await invokeCommand<{
      id: string;
      file_id: string;
      file_name: string;
      category: string;
      source_path: string;
      target_path: string;
      target_folder: string;
      status: string;
      reason?: string;
    }>(COMMANDS.revertSingleOperation, {
      operationRecord: toTauriOperationRecord(operationRecord),
    });

    return normalizeExecutionPayload({
      history: [],
      operation_records: [result],
      latest_result: revertedResult,
      revert_meta: emptyRevertMeta,
    }).operationRecords[0];
  } catch (error) {
    if (getRuntimeMode() === 'tauri') {
      throw error;
    }

    return {
      ...operationRecord,
      status: operationRecord.status === 'completed' ? 'reverted' : operationRecord.status,
      reason: operationRecord.status === 'completed' ? undefined : '当前状态不支持单条撤销。',
    };
  }
}

export async function loadDashboardState(): Promise<DashboardPersistedState | null> {
  try {
    return await invokeCommand<DashboardPersistedState | null>(COMMANDS.loadDashboardState);
  } catch {
    return null;
  }
}


export async function saveDashboardState(state: DashboardPersistedState): Promise<void> {
  try {
    await invokeCommand<void>(COMMANDS.saveDashboardState, { state });
  } catch {
    // 桌面端持久化失败时静默回退，避免阻塞前端主流程
  }
}

