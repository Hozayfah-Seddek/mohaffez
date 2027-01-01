use serde::Serialize;
use std::fs;
use std::path::Path;
use std::process::Command;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WindowEvent};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_dialog::DialogExt;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LocalReciter {
    id: String,
    ar: String,
    en: String,
    format: String,
    dir_path: String,
}

/// Enable or disable launch-at-login via OS autostart.
#[tauri::command]
fn set_autostart(app: AppHandle, enabled: bool) -> Result<(), String> {
    let mgr = app.autolaunch();
    if enabled {
        mgr.enable().map_err(|e| e.to_string())
    } else {
        mgr.disable().map_err(|e| e.to_string())
    }
}

/// Open a native folder picker for offline recitations.
#[tauri::command]
async fn pick_sound_folder(app: AppHandle) -> Option<String> {
    let (tx, rx) = std::sync::mpsc::channel();
    app.dialog().file().pick_folder(move |folder| {
        let _ = tx.send(folder.and_then(|p| p.into_path().ok()).map(|p| p.to_string_lossy().into_owned()));
    });
    rx.recv().ok().flatten()
}

/// Scan local reciter folders matching legacy Mohaffez conventions (Settings.txt + FutureSoft vs VBVLocal).
#[tauri::command]
fn scan_local_reciters(folder: String) -> Vec<LocalReciter> {
    let mut out = Vec::new();
    let Ok(entries) = fs::read_dir(&folder) else {
        return out;
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        let dir_name = entry.file_name().to_string_lossy().into_owned();
        let default_label = dir_name.replace("000", "");
        let mut ar = default_label.clone();
        let mut en = default_label;

        let settings_txt = path.join("Settings.txt");
        if let Ok(text) = fs::read_to_string(&settings_txt) {
            let mut lines = text.lines();
            if let Some(l1) = lines.next() {
                if !l1.trim().is_empty() {
                    ar = l1.trim().replace("000", "");
                }
            }
            if let Some(l2) = lines.next() {
                if !l2.trim().is_empty() {
                    en = l2.trim().replace("000", "");
                }
            }
        }

        // Detect legacy FutureSoft format (P<page>_1.mp3) vs verse-by-verse (SSSAAA.mp3)
        let format = if dir_name.ends_with("000") {
            "vbv-local"
        } else if has_futuresoft_mp3(&path) {
            "futuresoft"
        } else {
            "vbv-local"
        };

        let dir_path = path.to_string_lossy().into_owned();
        out.push(LocalReciter {
            id: format!("local:{}", dir_path),
            ar,
            en,
            format: format.to_string(),
            dir_path,
        });
    }
    out
}

fn has_futuresoft_mp3(dir: &Path) -> bool {
    let Ok(entries) = fs::read_dir(dir) else {
        return false;
    };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().to_lowercase();
        if name.ends_with(".mp3") {
            return name.starts_with('p');
        }
    }
    false
}

/// Return existing FutureSoft page-chunked MP3 paths (P<page>_1.mp3 .. P<page>_4.mp3).
#[tauri::command]
fn list_futuresoft_files(dir_path: String, page_no: u16) -> Vec<String> {
    let mut files = Vec::new();
    let base = Path::new(&dir_path);
    for idx in 1..=4 {
        let candidate = base.join(format!("P{}_{}.mp3", page_no, idx));
        if candidate.exists() {
            files.push(candidate.to_string_lossy().into_owned());
        }
    }
    files
}

/// Trigger OS shutdown for the classic sleep timer.
#[tauri::command]
fn shutdown_system() -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        Command::new("shutdown")
            .args(["/s", "/f", "/t", "0"])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        Command::new("systemctl")
            .arg("poweroff")
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Schedule or cancel a daily OS task to open Mohaffez at HH:MM (Windows Task Scheduler / Linux systemd user timer).
#[tauri::command]
fn set_daily_schedule(enabled: bool, time: String) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let exe_str = exe.to_string_lossy().into_owned();

    // Validate HH:MM format before passing to OS scheduler
    let valid_time = time.len() == 5
        && time.as_bytes()[2] == b':'
        && time[0..2].parse::<u8>().map(|h| h < 24).unwrap_or(false)
        && time[3..5].parse::<u8>().map(|m| m < 60).unwrap_or(false);
    if enabled && !valid_time {
        return Err("Invalid time format (expected HH:MM)".into());
    }

    #[cfg(target_os = "windows")]
    {
        if enabled {
            let tr = format!("\"{}\"", exe_str);
            Command::new("schtasks")
                .args(["/Create", "/TN", "MohaffezDaily", "/SC", "DAILY", "/ST", &time, "/TR", &tr, "/F"])
                .output()
                .map_err(|e| e.to_string())?;
        } else {
            let _ = Command::new("schtasks")
                .args(["/Delete", "/TN", "MohaffezDaily", "/F"])
                .output();
        }
    }

    #[cfg(target_os = "linux")]
    {
        let home = std::env::var("HOME").map_err(|e| e.to_string())?;
        let unit_dir = Path::new(&home).join(".config/systemd/user");
        let service_path = unit_dir.join("mohaffez-daily.service");
        let timer_path = unit_dir.join("mohaffez-daily.timer");
        if enabled {
            fs::create_dir_all(&unit_dir).map_err(|e| e.to_string())?;
            let service = format!(
                "[Unit]\nDescription=Open Mohaffez Daily Werd\n\n[Service]\nType=oneshot\nExecStart=\"{}\"\n",
                exe_str
            );
            let timer = format!(
                "[Unit]\nDescription=Daily Mohaffez Schedule\n\n[Timer]\nOnCalendar=*-*-* {}:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n",
                time
            );
            fs::write(&service_path, service).map_err(|e| e.to_string())?;
            fs::write(&timer_path, timer).map_err(|e| e.to_string())?;
            let _ = Command::new("systemctl").args(["--user", "daemon-reload"]).output();
            let _ = Command::new("systemctl").args(["--user", "enable", "--now", "mohaffez-daily.timer"]).output();
        } else {
            let _ = Command::new("systemctl").args(["--user", "disable", "--now", "mohaffez-daily.timer"]).output();
            let _ = fs::remove_file(&timer_path);
            let _ = fs::remove_file(&service_path);
        }
    }

    Ok(())
}

/// Exit immediately after the user confirms the Werd alarm or marks today's page.
#[tauri::command]
fn force_exit(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let show_i = MenuItem::with_id(app, "show", "Open Mohaffez", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &quit_i])?;

            let mut tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Mohaffez")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                            let _ = win.set_focus();
                        }
                    }
                    "quit" => {
                        let _ = app.emit("mohaffez://close-requested", ());
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        if let Some(win) = tray.app_handle().get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                            let _ = win.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                // Hand off close handling to the frontend for the daily Werd alarm
                api.prevent_close();
                let _ = window.emit("mohaffez://close-requested", ());
            }
        })
        .invoke_handler(tauri::generate_handler![
            set_autostart,
            set_daily_schedule,
            pick_sound_folder,
            scan_local_reciters,
            list_futuresoft_files,
            shutdown_system,
            force_exit,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Mohaffez desktop application");
}
