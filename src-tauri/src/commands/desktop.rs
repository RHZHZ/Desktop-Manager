use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::core::desktop::{
    load_dashboard_state_data, organize_files_data, organize_preview_data, revert_organize_data,
    revert_single_operation_data, save_dashboard_state_data, scan_desktop_data,
    scan_desktop_shortcuts_data,
};



#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScanSummary {
    pub total: usize,
    pub categories: usize,
    pub recent_count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileItem {
    pub id: String,
    pub name: String,
    pub path: String,
    pub category: String,
    pub size: u64,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizeSuggestion {
    pub category: String,
    pub label: String,
    pub count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizePreviewItem {
    pub category: String,
    pub label: String,
    pub file_count: usize,
    pub target_folder: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizeResult {
    pub moved_count: usize,
    pub created_folders: usize,
    pub released_desktop_items: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizeOperationRecord {
    pub id: String,
    pub file_id: String,
    pub file_name: String,
    pub category: String,
    pub source_path: String,
    pub target_path: String,
    pub target_folder: String,
    pub status: String,
    pub reason: Option<String>,
}


#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizeRevertMeta {
    pub can_revert: bool,
    pub target_history_id: Option<String>,
    pub reverted_history_id: Option<String>,
    pub operation_count: usize,
}

pub type OperationRecordsByHistory = BTreeMap<String, Vec<OrganizeOperationRecord>>;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DashboardPersistedState {
    pub summary: ScanSummary,
    pub recent_files: Vec<FileItem>,
    pub all_files: Vec<FileItem>,
    pub suggestions: Vec<OrganizeSuggestion>,
    pub preview_items: Vec<OrganizePreviewItem>,
    pub latest_result: OrganizeResult,
    pub history: Vec<HistoryRecord>,
    pub operation_records: Vec<OrganizeOperationRecord>,
    pub operation_records_by_history: OperationRecordsByHistory,
    pub revert_meta: OrganizeRevertMeta,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HistoryRecord {
    pub id: String,
    pub title: String,
    pub created_at: String,
    pub moved_count: usize,
    pub status: String,
}


#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DesktopScanPayload {
    pub summary: ScanSummary,
    pub recent_files: Vec<FileItem>,
    pub all_files: Vec<FileItem>,
    pub suggestions: Vec<OrganizeSuggestion>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DesktopShortcutItem {
    pub id: String,
    pub name: String,
    pub source_path: String,
    pub target_path: Option<String>,
    pub url: Option<String>,
    pub icon_hint: Option<String>,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizePreviewPayload {

    pub items: Vec<OrganizePreviewItem>,
    pub estimated_result: OrganizeResult,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OrganizeExecutionPayload {
    pub latest_result: OrganizeResult,
    pub history: Vec<HistoryRecord>,
    pub operation_records: Vec<OrganizeOperationRecord>,
    pub revert_meta: OrganizeRevertMeta,
}


#[tauri::command]
pub fn scan_desktop() -> DesktopScanPayload {
    scan_desktop_data()
}

#[tauri::command]
pub fn scan_desktop_shortcuts() -> Vec<DesktopShortcutItem> {
    scan_desktop_shortcuts_data()
}

#[tauri::command]
pub fn get_organize_preview(default_target_root: Option<String>) -> OrganizePreviewPayload {

    organize_preview_data(default_target_root)
}

#[tauri::command]
pub fn organize_files(
    history: Vec<HistoryRecord>,
    default_target_root: Option<String>,
) -> OrganizeExecutionPayload {
    organize_files_data(history, default_target_root)
}

#[tauri::command]
pub fn revert_organize(
    history: Vec<HistoryRecord>,
    operation_records: Vec<OrganizeOperationRecord>,
) -> OrganizeExecutionPayload {
    revert_organize_data(history, operation_records)
}

#[tauri::command]
pub fn revert_single_operation(
    operation_record: OrganizeOperationRecord,
) -> OrganizeOperationRecord {
    revert_single_operation_data(operation_record)
}

#[tauri::command]
pub fn load_dashboard_state() -> Option<DashboardPersistedState> {

    load_dashboard_state_data()
}

#[tauri::command]
pub fn save_dashboard_state(state: DashboardPersistedState) -> Result<(), String> {
    save_dashboard_state_data(&state)
}

