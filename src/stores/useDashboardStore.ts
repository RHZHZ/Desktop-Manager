import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  activeResult,
  getOrganizePreview,
  getOrganizeSuggestions,
  getDashboardSummary,
  loadDashboardState,
  revertedResult,
  revertOrganize,
  revertSingleOperation,
  runOrganize,
  saveDashboardState,
  scanDesktopData,
} from '../services/dashboardService';

import { getRuntimeMode } from '../services/tauri/invoke';
import { useNoticeStore } from './useNoticeStore';
import { useSettingsStore } from './useSettingsStore';
import type {


  DashboardPersistedState,
  FileItem,
  HistoryRecord,
  OperationRecordsByHistory,
  OrganizeOperationRecord,
  OrganizePreviewItem,
  OrganizeResult,
  OrganizeRevertMeta,
  OrganizeSuggestion,
  ScanSummary,
} from '../types/models';


type DashboardState = {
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
  isScanning: boolean;
  isPreparingPreview: boolean;
  isOrganizing: boolean;
  isReverting: boolean;
  initializePersistence: () => Promise<void>;
  simulateScan: () => Promise<void>;
  preparePreview: () => Promise<void>;
  organizeNow: () => Promise<void>;
  revertLatestOrganize: () => Promise<void>;
  revertOperationById: (historyId: string, operationId: string) => Promise<void>;
};




const emptyRevertMeta: OrganizeRevertMeta = {
  canRevert: false,
  targetHistoryId: null,
  revertedHistoryId: null,
  operationCount: 0,
};

const initialHistory: HistoryRecord[] = [
  {
    id: 'task-1',
    title: '按类型整理桌面文件',
    createdAt: '今天 10:25',
    movedCount: 42,
    status: 'completed',
  },
  {
    id: 'task-0',
    title: '清理下载与压缩包',
    createdAt: '昨天 18:40',
    movedCount: 17,
    status: 'reverted',
  },
];

function buildPersistedState(
  state: Pick<DashboardState, 'summary' | 'recentFiles' | 'allFiles' | 'suggestions' | 'previewItems' | 'latestResult' | 'history' | 'operationRecords' | 'operationRecordsByHistory' | 'revertMeta'>,
): DashboardPersistedState {
  return {
    summary: state.summary,
    recentFiles: state.recentFiles,
    allFiles: state.allFiles,
    suggestions: state.suggestions,
    previewItems: state.previewItems,
    latestResult: state.latestResult,
    history: state.history,
    operationRecords: state.operationRecords,
    operationRecordsByHistory: state.operationRecordsByHistory,
    revertMeta: state.revertMeta,
  };
}

async function persistDesktopState(
  state: Pick<DashboardState, 'summary' | 'recentFiles' | 'allFiles' | 'suggestions' | 'previewItems' | 'latestResult' | 'history' | 'operationRecords' | 'operationRecordsByHistory' | 'revertMeta'>,
) {
  if (getRuntimeMode() !== 'tauri') {
    return;
  }

  await saveDashboardState(buildPersistedState(state));
}

export const useDashboardStore = create<DashboardState>()(
  persist((set, get) => ({
  summary: {
    total: 128,
    categories: 6,
    recentCount: 23,
  },
  recentFiles: [],
  allFiles: [],
  suggestions: [],
  previewItems: [],
  latestResult: activeResult,
  history: initialHistory,
  operationRecords: [],
  operationRecordsByHistory: {},
  revertMeta: emptyRevertMeta,
  isScanning: false,

  isPreparingPreview: false,
  isOrganizing: false,
  isReverting: false,
  initializePersistence: async () => {
    if (getRuntimeMode() !== 'tauri') {
      return;
    }

    const persistedState = await loadDashboardState();
    if (!persistedState) {
      return;
    }

    set({
      summary: persistedState.summary,
      recentFiles: persistedState.recentFiles,
      allFiles: persistedState.allFiles,
      suggestions: persistedState.suggestions,
      previewItems: persistedState.previewItems,
      latestResult: persistedState.latestResult,
      history: persistedState.history,
      operationRecords: persistedState.operationRecords,
      operationRecordsByHistory: persistedState.operationRecordsByHistory,
      revertMeta: persistedState.revertMeta,
    });
  },
  simulateScan: async () => {
    set({ isScanning: true });
    const [scanResult, summary, suggestions] = await Promise.all([
      scanDesktopData(),
      getDashboardSummary(),
      getOrganizeSuggestions(),
    ]);
    set({
      summary,
      suggestions,
      recentFiles: scanResult.recentFiles,
      allFiles: scanResult.allFiles,
      isScanning: false,
    });
  },
  preparePreview: async () => {
    set({ isPreparingPreview: true });
    const defaultTargetRoot = useSettingsStore.getState().defaultOrganizeDirectory;
    const preview = await getOrganizePreview(defaultTargetRoot);
    set({
      previewItems: preview.items,
      latestResult: preview.estimatedResult,
      isPreparingPreview: false,
    });
  },
  organizeNow: async () => {
    set({ isOrganizing: true });
    const currentHistory = get().history;
    const defaultTargetRoot = useSettingsStore.getState().defaultOrganizeDirectory;
    const notificationsEnabled = useSettingsStore.getState().notificationsEnabled;

    try {
      const result = await runOrganize(currentHistory, defaultTargetRoot);
      const latestHistoryId = result.history[0]?.id;
      const completedCount = result.operationRecords.filter((item) => item.status === 'completed').length;
      const attentionCount = result.operationRecords.filter((item) => item.status === 'failed' || item.status === 'skipped').length;
      const currentState = get();
      const nextPersistedState = {
        summary: currentState.summary,
        recentFiles: currentState.recentFiles,
        allFiles: currentState.allFiles,
        suggestions: currentState.suggestions,
        previewItems: currentState.previewItems,
        latestResult: result.latestResult,
        history: result.history,
        operationRecords: result.operationRecords,
        operationRecordsByHistory: latestHistoryId
          ? {
              ...currentState.operationRecordsByHistory,
              [latestHistoryId]: result.operationRecords,
            }
          : currentState.operationRecordsByHistory,
        revertMeta: result.revertMeta,
      };

      set({
        ...nextPersistedState,
        isOrganizing: false,
      });

      await persistDesktopState(nextPersistedState);

      if (notificationsEnabled) {
        useNoticeStore.getState().pushNotice({
          title: completedCount > 0 ? '整理已完成' : '整理未完成',
          description:
            attentionCount > 0
              ? `本次成功处理 ${completedCount} 个文件，另有 ${attentionCount} 个文件需要关注。`
              : `本次共成功处理 ${completedCount} 个文件。`,
          tone: attentionCount > 0 ? 'warning' : 'success',
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (notificationsEnabled) {
        useNoticeStore.getState().pushNotice({
          title: '整理执行失败',
          description: message || '桌面端整理命令执行失败，请检查目标目录、文件占用或权限设置。',
          tone: 'warning',
        });
      }
    } finally {
      set({ isOrganizing: false });
    }

  },



  revertLatestOrganize: async () => {
    set({ isReverting: true });
    const notificationsEnabled = useSettingsStore.getState().notificationsEnabled;
    const { history, operationRecords, operationRecordsByHistory, revertMeta } = get();
    const targetHistoryId = revertMeta.targetHistoryId ?? history.find((item) => item.status === 'completed')?.id ?? null;
    const currentRecords = targetHistoryId ? operationRecordsByHistory[targetHistoryId] ?? operationRecords : operationRecords;
    const result = await revertOrganize(history, currentRecords);
    const revertedCount = result.operationRecords.filter((item) => item.status === 'reverted').length;
    const failedCount = result.operationRecords.filter((item) => item.status !== 'reverted' && Boolean(item.reason)).length;
    const nextOperationRecordsByHistory = targetHistoryId
      ? {
          ...operationRecordsByHistory,
          [targetHistoryId]: result.operationRecords,
        }
      : operationRecordsByHistory;
    const nextState = {
      summary: get().summary,
      recentFiles: get().recentFiles,
      allFiles: get().allFiles,
      suggestions: get().suggestions,
      previewItems: get().previewItems,
      latestResult: result.history.some((item) => item.status === 'completed') ? result.latestResult : revertedResult,
      history: result.history,
      operationRecords: result.operationRecords,
      operationRecordsByHistory: nextOperationRecordsByHistory,
      revertMeta: result.revertMeta,
    };

    set({
      ...nextState,
      isReverting: false,
    });

    await persistDesktopState(nextState);

    if (notificationsEnabled) {
      useNoticeStore.getState().pushNotice({
        title: failedCount > 0 ? '撤销部分完成' : '撤销已完成',
        description:
          failedCount > 0
            ? `已恢复 ${revertedCount} 个文件，另有 ${failedCount} 个文件撤销失败。`
            : `本次共恢复 ${revertedCount} 个文件。`,
        tone: failedCount > 0 ? 'warning' : 'info',
      });
    }
  },

  revertOperationById: async (historyId, operationId) => {
    set({ isReverting: true });
    const notificationsEnabled = useSettingsStore.getState().notificationsEnabled;
    const state = get();
    const targetRecords = state.operationRecordsByHistory[historyId] ?? [];
    const targetRecord = targetRecords.find((item) => item.id === operationId);

    if (!targetRecord) {
      set({ isReverting: false });
      if (notificationsEnabled) {
        useNoticeStore.getState().pushNotice({
          title: '未找到目标记录',
          description: '当前无法定位要撤销的文件操作，请刷新后重试。',
          tone: 'warning',
        });
      }
      return;
    }

    try {
      const updatedRecord = await revertSingleOperation(targetRecord);
      const nextItemRecords = targetRecords.map((item) => (item.id === operationId ? updatedRecord : item));
      const completedCount = nextItemRecords.filter((item) => item.status === 'completed').length;
      const nextHistory = state.history.map((item) =>
        item.id === historyId
          ? {
              ...item,
              movedCount: completedCount,
              status: completedCount > 0 ? item.status : 'reverted',
            }
          : item,
      );
      const nextOperationRecordsByHistory = {
        ...state.operationRecordsByHistory,
        [historyId]: nextItemRecords,
      };
      const nextLatestRecords = state.revertMeta.targetHistoryId === historyId ? nextItemRecords : state.operationRecords;
      const nextRevertMeta =
        state.revertMeta.targetHistoryId === historyId
          ? {
              ...state.revertMeta,
              canRevert: nextItemRecords.some((item) => item.status === 'completed'),
              operationCount: nextItemRecords.filter((item) => item.status === 'completed').length,
            }
          : state.revertMeta;
      const nextState = {
        summary: state.summary,
        recentFiles: state.recentFiles,
        allFiles: state.allFiles,
        suggestions: state.suggestions,
        previewItems: state.previewItems,
        latestResult: state.latestResult,
        history: nextHistory,
        operationRecords: nextLatestRecords,
        operationRecordsByHistory: nextOperationRecordsByHistory,
        revertMeta: nextRevertMeta,
      };

      set({
        ...nextState,
        isReverting: false,
      });

      await persistDesktopState(nextState);

      if (notificationsEnabled) {
        useNoticeStore.getState().pushNotice({
          title: updatedRecord.status === 'reverted' ? '单条撤销已完成' : '单条撤销未完成',
          description:
            updatedRecord.status === 'reverted'
              ? `已恢复文件 ${updatedRecord.fileName}。`
              : updatedRecord.reason ?? '当前文件暂未能完成撤销。',
          tone: updatedRecord.status === 'reverted' ? 'info' : 'warning',
        });
      }
    } catch (error) {
      set({ isReverting: false });
      const message = error instanceof Error ? error.message : String(error);
      if (notificationsEnabled) {
        useNoticeStore.getState().pushNotice({
          title: '单条撤销失败',
          description: message || '当前文件撤销失败，请检查文件占用、路径或权限设置。',
          tone: 'warning',
        });
      }
      throw error;
    }
  },


  }), {
    name: 'desktop-manager-dashboard-store',
    storage: createJSONStorage(() => localStorage),
    partialize: (state: DashboardState) => ({
      summary: state.summary,
      recentFiles: state.recentFiles,
      allFiles: state.allFiles,
      suggestions: state.suggestions,
      previewItems: state.previewItems,
      latestResult: state.latestResult,
      history: state.history,
      operationRecords: state.operationRecords,
      operationRecordsByHistory: state.operationRecordsByHistory,
      revertMeta: state.revertMeta,
    }),
  }),
);
