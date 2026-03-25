import type {
  DashboardPersistedState,
  HistoryRecord,
  OrganizeOperationRecord,
  OrganizePreviewItem,
  OrganizeResult,
  OrganizeRevertMeta,
  OrganizeSuggestion,
  ScanSummary,
} from '../types/models';

import {
  getOrganizePreview as getOrganizePreviewCommand,
  loadDashboardState as loadDashboardStateCommand,
  organizeFiles as organizeFilesCommand,
  revertOrganize as revertOrganizeCommand,
  revertSingleOperation as revertSingleOperationCommand,
  saveDashboardState as saveDashboardStateCommand,
  scanDesktop,
} from './tauri/desktopCommands';


export const activeResult: OrganizeResult = {
  movedCount: 42,
  createdFolders: 4,
  releasedDesktopItems: 36,
};

export const revertedResult: OrganizeResult = {
  movedCount: 0,
  createdFolders: 0,
  releasedDesktopItems: 0,
};

export async function getDashboardSummary(): Promise<ScanSummary> {
  const result = await scanDesktop();
  return result.summary;
}

export async function getOrganizeSuggestions(): Promise<OrganizeSuggestion[]> {
  const result = await scanDesktop();
  return result.suggestions;
}

export async function scanDesktopData() {
  return scanDesktop();
}

export async function getOrganizePreview(defaultTargetRoot?: string): Promise<{
  items: OrganizePreviewItem[];
  estimatedResult: OrganizeResult;
}> {
  return getOrganizePreviewCommand(defaultTargetRoot);
}

export async function runOrganize(history: HistoryRecord[], defaultTargetRoot?: string): Promise<{
  latestResult: OrganizeResult;
  history: HistoryRecord[];
  operationRecords: OrganizeOperationRecord[];
  revertMeta: OrganizeRevertMeta;
}> {
  return organizeFilesCommand(history, defaultTargetRoot);
}

export async function revertOrganize(
  history: HistoryRecord[],
  operationRecords: OrganizeOperationRecord[],
): Promise<{
  latestResult: OrganizeResult;
  history: HistoryRecord[];
  operationRecords: OrganizeOperationRecord[];
  revertMeta: OrganizeRevertMeta;
}> {
  return revertOrganizeCommand(history, operationRecords);
}

export async function revertSingleOperation(operationRecord: OrganizeOperationRecord): Promise<OrganizeOperationRecord> {
  return revertSingleOperationCommand(operationRecord);
}

export async function loadDashboardState(): Promise<DashboardPersistedState | null> {

  return loadDashboardStateCommand();
}

export async function saveDashboardState(state: DashboardPersistedState): Promise<void> {
  await saveDashboardStateCommand(state);
}


