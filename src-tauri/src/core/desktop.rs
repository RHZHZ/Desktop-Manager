use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    path::{Path, PathBuf},
    process::Command,
    time::SystemTime,
};



use crate::commands::desktop::{
    DashboardPersistedState, DesktopScanPayload, DesktopShortcutItem, FileItem, HistoryRecord,
    OrganizeExecutionPayload, OrganizeOperationRecord, OrganizePreviewItem, OrganizePreviewPayload,
    OrganizeResult, OrganizeRevertMeta, OrganizeSuggestion, ScanSummary,
};



fn dashboard_state_file() -> PathBuf {
    let base_dir = dirs::data_local_dir()
        .or_else(dirs::data_dir)
        .unwrap_or_else(|| PathBuf::from("."));

    base_dir.join("DesktopManager").join("dashboard-state.json")
}

pub fn load_dashboard_state_data() -> Option<DashboardPersistedState> {
    let path = dashboard_state_file();
    let content = fs::read_to_string(path).ok()?;
    serde_json::from_str(&content).ok()
}

pub fn save_dashboard_state_data(state: &DashboardPersistedState) -> Result<(), String> {
    let path = dashboard_state_file();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|error| format!("创建状态目录失败：{}", error))?;
    }

    let content = serde_json::to_string_pretty(state)
        .map_err(|error| format!("序列化状态失败：{}", error))?;

    fs::write(path, content).map_err(|error| format!("写入状态文件失败：{}", error))
}

fn desktop_dir() -> PathBuf {
    if let Ok(user_profile) = std::env::var("USERPROFILE") {
        return PathBuf::from(user_profile).join("Desktop");
    }

    if let Ok(home) = std::env::var("HOME") {
        return PathBuf::from(home).join("Desktop");
    }

    PathBuf::from(".")
}

fn category_from_path(path: &Path) -> String {
    let ext = path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase();

    match ext.as_str() {
        "png" | "jpg" | "jpeg" | "gif" | "webp" | "bmp" | "svg" => "image",
        "pdf" | "doc" | "docx" | "ppt" | "pptx" | "xls" | "xlsx" | "txt" | "md" => {
            "document"
        }
        "zip" | "rar" | "7z" | "tar" | "gz" => "archive",
        "exe" | "msi" | "dmg" | "pkg" => "installer",
        "mp4" | "mov" | "avi" | "mkv" | "webm" => "video",
        _ => "other",
    }
    .to_string()
}

fn label_from_category(category: &str) -> String {
    match category {
        "image" => "图片",
        "document" => "文档",
        "archive" => "压缩包",
        "installer" => "安装包",
        "video" => "视频",
        _ => "其他",
    }
    .to_string()
}

fn format_relative_time(time: SystemTime) -> String {
    let now = SystemTime::now();

    if let Ok(duration) = now.duration_since(time) {
        let secs = duration.as_secs();
        if secs < 3600 {
            return "刚刚".into();
        }
        if secs < 86_400 {
            return "今天".into();
        }
        if secs < 172_800 {
            return "昨天".into();
        }
        let days = secs / 86_400;
        return format!("{} 天前", days);
    }

    "未知时间".into()
}

fn read_url_target(path: &Path) -> Option<String> {
    let content = fs::read_to_string(path).ok()?;
    content
        .lines()
        .find_map(|line| line.strip_prefix("URL=").map(|value| value.trim().to_string()))
}

fn read_lnk_target(path: &Path) -> Option<String> {
    #[cfg(windows)]
    {
        let escaped_path = path.display().to_string().replace('"', "`\"");
        let script = format!(
            "$ws = New-Object -ComObject WScript.Shell; $shortcut = $ws.CreateShortcut(\"{}\"); Write-Output $shortcut.TargetPath",
            escaped_path
        );

        let output = Command::new("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &script])
            .output()
            .ok()?;

        if !output.status.success() {
            return None;
        }

        let target = String::from_utf8_lossy(&output.stdout).trim().to_string();
        if target.is_empty() {
            None
        } else {
            Some(target)
        }
    }

    #[cfg(not(windows))]
    {
        let _ = path;
        None
    }
}

fn icon_hint_from_shortcut(path: &Path, url: Option<&str>) -> Option<String> {

    if url.is_some() {
        return Some("web".into());
    }

    match path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase()
        .as_str()
    {
        "lnk" => Some("shortcut".into()),
        "url" => Some("web".into()),
        _ => None,
    }
}

fn scan_desktop_files() -> Vec<FileItem> {
    let desktop = desktop_dir();
    let mut files = Vec::new();
    let organize_root = normalize_target_root(Some("已整理桌面"));

    let entries = match fs::read_dir(desktop) {


        Ok(entries) => entries,
        Err(_) => return files,
    };

    for (index, entry) in entries.flatten().enumerate() {
        let path = entry.path();
        let metadata = match entry.metadata() {
            Ok(metadata) => metadata,
            Err(_) => continue,
        };

        if metadata.is_dir() {
            if path == organize_root {
                continue;
            }
            continue;
        }


        let name = path
            .file_name()
            .and_then(|value| value.to_str())
            .unwrap_or("未命名文件")
            .to_string();

        let updated_at = metadata
            .modified()
            .map(format_relative_time)
            .unwrap_or_else(|_| "未知时间".into());

        files.push(FileItem {
            id: format!("desktop-file-{}", index + 1),
            name,
            path: path.display().to_string(),
            category: category_from_path(&path),
            size: metadata.len(),
            updated_at,
        });
    }

    files
}

fn build_suggestions(files: &[FileItem]) -> Vec<OrganizeSuggestion> {
    let mut map: BTreeMap<String, usize> = BTreeMap::new();

    for file in files {
        *map.entry(file.category.clone()).or_insert(0) += 1;
    }

    map.into_iter()
        .map(|(category, count)| OrganizeSuggestion {
            label: label_from_category(&category),
            category,
            count,
        })
        .collect()
}

fn normalize_target_root(default_target_root: Option<&str>) -> PathBuf {
    let raw = default_target_root
        .map(|value| value.trim().trim_end_matches(['/', '\\']))
        .filter(|value| !value.is_empty())
        .unwrap_or("已整理桌面");

    let candidate = PathBuf::from(raw);
    if candidate.is_absolute() {
        return candidate;
    }

    desktop_dir().join(candidate)
}

fn target_folder_from_category(category: &str, default_target_root: Option<&str>) -> String {
    normalize_target_root(default_target_root)
        .join(label_from_category(category))
        .display()
        .to_string()
}


fn build_preview_items(files: &[FileItem], default_target_root: Option<&str>) -> Vec<OrganizePreviewItem> {
    let mut map: BTreeMap<String, usize> = BTreeMap::new();

    for file in files {
        *map.entry(file.category.clone()).or_insert(0) += 1;
    }

    map.into_iter()
        .map(|(category, file_count)| OrganizePreviewItem {
            label: label_from_category(&category),
            target_folder: target_folder_from_category(&category, default_target_root),
            category,
            file_count,
        })
        .collect()
}

fn build_operation_records(
    files: &[FileItem],
    history_id: &str,
    default_target_root: Option<&str>,
) -> Vec<OrganizeOperationRecord> {
    files
        .iter()
        .enumerate()
        .map(|(index, file)| {
            let target_folder = target_folder_from_category(&file.category, default_target_root);
            OrganizeOperationRecord {
                id: format!("{}-operation-{}", history_id, index + 1),
                file_id: file.id.clone(),
                file_name: file.name.clone(),
                category: file.category.clone(),
                source_path: file.path.clone(),
                target_path: format!("{}/{}", target_folder, file.name),
                target_folder,
                status: "skipped".into(),
                reason: None,
            }
        })
        .collect()
}



fn active_result_from_files(files: &[FileItem]) -> OrganizeResult {

    let categories = files
        .iter()
        .map(|file| file.category.clone())
        .collect::<BTreeSet<_>>()
        .len();



    OrganizeResult {
        moved_count: files.len(),
        created_folders: categories,
        released_desktop_items: files.len(),
    }
}



pub fn scan_desktop_data() -> DesktopScanPayload {
    let files = scan_desktop_files();
    let recent_files = files.iter().take(4).cloned().collect::<Vec<_>>();
    let suggestions = build_suggestions(&files);
    let recent_count = recent_files.len();
    let categories = suggestions.len();

    DesktopScanPayload {
        summary: ScanSummary {
            total: files.len(),
            categories,
            recent_count,
        },
        recent_files,
        all_files: files,
        suggestions,
    }
}

pub fn scan_desktop_shortcuts_data() -> Vec<DesktopShortcutItem> {
    let desktop = desktop_dir();
    let entries = match fs::read_dir(&desktop) {
        Ok(entries) => entries,
        Err(_) => return Vec::new(),
    };

    let mut items = Vec::new();

    for (index, entry) in entries.flatten().enumerate() {
        let path = entry.path();
        let metadata = match entry.metadata() {
            Ok(metadata) => metadata,
            Err(_) => continue,
        };

        if metadata.is_dir() {
            continue;
        }

        let extension = path
            .extension()
            .and_then(|value| value.to_str())
            .unwrap_or_default()
            .to_ascii_lowercase();

        if extension != "lnk" && extension != "url" {
            continue;
        }

        let name = path
            .file_stem()
            .and_then(|value| value.to_str())
            .unwrap_or("未命名快捷方式")
            .to_string();

        let updated_at = metadata
            .modified()
            .map(format_relative_time)
            .unwrap_or_else(|_| "未知时间".into());

        let url = if extension == "url" {
            read_url_target(&path)
        } else {
            None
        };

        let target_path = if extension == "lnk" {
            read_lnk_target(&path)
        } else {
            None
        };

        items.push(DesktopShortcutItem {
            id: format!("desktop-shortcut-{}", index + 1),
            name,
            source_path: path.display().to_string(),
            target_path,
            url: url.clone(),
            icon_hint: icon_hint_from_shortcut(&path, url.as_deref()),
            updated_at,
        });

    }

    items
}

pub fn organize_preview_data(default_target_root: Option<String>) -> OrganizePreviewPayload {

    let files = scan_desktop_files();
    let target_root = default_target_root.as_deref();

    OrganizePreviewPayload {
        items: build_preview_items(&files, target_root),
        estimated_result: active_result_from_files(&files),
    }
}

pub fn organize_files_data(
    mut history: Vec<HistoryRecord>,
    default_target_root: Option<String>,
) -> OrganizeExecutionPayload {
    let files = scan_desktop_files();
    let history_id = format!("task-{}", history.len() + 1);
    let target_root = default_target_root.as_deref();
    let mut operation_records = build_operation_records(&files, &history_id, target_root);

    let mut moved_count = 0;
    let mut created_folders = BTreeSet::new();

    for record in &mut operation_records {
        let target_dir = PathBuf::from(&record.target_folder);
        if let Err(error) = fs::create_dir_all(&target_dir) {
            record.status = "failed".into();
            record.reason = Some(format!("目录创建失败：{}", error));
            continue;
        }


        created_folders.insert(record.target_folder.clone());

        match fs::rename(&record.source_path, &record.target_path) {
            Ok(_) => {
                record.status = "completed".into();
                record.reason = None;
                moved_count += 1;
            }
            Err(error) => {
                record.status = "failed".into();
                record.reason = Some(format!("文件移动失败：{}", error));
            }
        }

    }

    let result = OrganizeResult {
        moved_count,
        created_folders: created_folders.len(),
        released_desktop_items: moved_count,
    };

    history.insert(
        0,
        HistoryRecord {
            id: history_id.clone(),
            title: if moved_count > 0 {
                "快速整理桌面内容".into()
            } else {
                "整理执行失败（未移动文件）".into()
            },
            created_at: "刚刚".into(),
            moved_count: result.moved_count,
            status: if moved_count > 0 {
                "completed".into()
            } else {
                "failed".into()
            },
        },
    );



    OrganizeExecutionPayload {
        latest_result: result,
        history,
        operation_records: operation_records.clone(),
        revert_meta: OrganizeRevertMeta {
            can_revert: operation_records.iter().any(|item| item.status == "completed"),
            target_history_id: Some(history_id),
            reverted_history_id: None,
            operation_count: operation_records
                .iter()
                .filter(|item| item.status == "completed")
                .count(),
        },
    }
}

pub fn revert_single_operation_data(
    mut operation_record: OrganizeOperationRecord,
) -> OrganizeOperationRecord {
    if operation_record.status != "completed" {
        operation_record.reason = operation_record
            .reason
            .or_else(|| Some("当前状态不支持单条撤销。".into()));
        return operation_record;
    }

    match fs::rename(&operation_record.target_path, &operation_record.source_path) {
        Ok(_) => {
            operation_record.status = "reverted".into();
            operation_record.reason = None;
        }
        Err(error) => {
            operation_record.reason = Some(format!("单条撤销失败：{}", error));
        }
    }

    operation_record
}

pub fn revert_organize_data(
    history: Vec<HistoryRecord>,
    operation_records: Vec<OrganizeOperationRecord>,
) -> OrganizeExecutionPayload {

    let target_history_id = history
        .iter()
        .find(|item| item.status == "completed")
        .map(|item| item.id.clone());

    let reverted_history_id = target_history_id.clone();

    let updated_history = history
        .into_iter()
        .scan(false, |reverted, item| {
            if !*reverted && item.status == "completed" {
                *reverted = true;
                Some(HistoryRecord {
                    status: "reverted".into(),
                    ..item
                })
            } else {
                Some(item)
            }
        })
        .collect::<Vec<_>>();

    let mut reverted_records = Vec::new();
    let mut reverted_count = 0;

    for mut record in operation_records {
        if record.status != "completed" {
            reverted_records.push(record);
            continue;
        }

        match fs::rename(&record.target_path, &record.source_path) {
            Ok(_) => {
                record.status = "reverted".into();
                record.reason = None;
                reverted_count += 1;
            }
            Err(error) => {
                record.reason = Some(format!("撤销失败：{}", error));
            }
        }


        reverted_records.push(record);
    }

    OrganizeExecutionPayload {
        latest_result: OrganizeResult {
            moved_count: reverted_count,
            created_folders: 0,
            released_desktop_items: reverted_count,
        },
        history: updated_history,
        operation_records: reverted_records,
        revert_meta: OrganizeRevertMeta {
            can_revert: false,
            target_history_id,
            reverted_history_id,
            operation_count: reverted_count,
        },
    }
}


