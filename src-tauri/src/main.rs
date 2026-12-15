#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::Command;

fn main() {
    let _ = Command::new("node").arg("sidecar/server.mjs").spawn();

    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Param AI");
}
