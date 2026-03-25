mod commands;
mod core;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            commands::desktop::scan_desktop,
            commands::desktop::scan_desktop_shortcuts,
            commands::desktop::get_organize_preview,
            commands::desktop::organize_files,
            commands::desktop::revert_organize,
            commands::desktop::revert_single_operation,
            commands::desktop::load_dashboard_state,

            commands::desktop::save_dashboard_state,
        ])

        .run(tauri::generate_context!())
        .expect("failed to run Desktop Manager tauri app");
}

