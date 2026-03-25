import { useDashboardStore } from '../stores/useDashboardStore';

export function useDashboard() {
  const summary = useDashboardStore((state) => state.summary);
  const suggestions = useDashboardStore((state) => state.suggestions);
  const recentFiles = useDashboardStore((state) => state.recentFiles);
  const allFiles = useDashboardStore((state) => state.allFiles);
  const previewItems = useDashboardStore((state) => state.previewItems);
  const latestResult = useDashboardStore((state) => state.latestResult);
  const history = useDashboardStore((state) => state.history);
  const operationRecords = useDashboardStore((state) => state.operationRecords);
  const operationRecordsByHistory = useDashboardStore((state) => state.operationRecordsByHistory);
  const revertMeta = useDashboardStore((state) => state.revertMeta);
  const isScanning = useDashboardStore((state) => state.isScanning);

  const initializePersistence = useDashboardStore((state) => state.initializePersistence);
  const isPreparingPreview = useDashboardStore((state) => state.isPreparingPreview);
  const isOrganizing = useDashboardStore((state) => state.isOrganizing);
  const isReverting = useDashboardStore((state) => state.isReverting);
  const simulateScan = useDashboardStore((state) => state.simulateScan);
  const preparePreview = useDashboardStore((state) => state.preparePreview);
  const organizeNow = useDashboardStore((state) => state.organizeNow);
  const revertLatestOrganize = useDashboardStore((state) => state.revertLatestOrganize);
  const revertOperationById = useDashboardStore((state) => state.revertOperationById);

  return {

    summary,
    suggestions,
    recentFiles,
    allFiles,
    previewItems,
    latestResult,
    history,
    operationRecords,
    operationRecordsByHistory,
    revertMeta,
    isScanning,

    initializePersistence,
    isPreparingPreview,
    isOrganizing,
    isReverting,
    simulateScan,
    preparePreview,
    organizeNow,
    revertLatestOrganize,
    revertOperationById,


  };
}
