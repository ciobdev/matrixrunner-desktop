use serde::{Deserialize, Serialize};
use std::process::Command;

#[derive(Serialize, Deserialize, Debug)]
pub struct DockerStatus {
    pub is_running: bool,
    pub version: String,
    pub server_os: String,
    pub containers_count: usize,
    pub error: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ContainerInfo {
    pub id: String,
    pub name: String,
    pub status: String,
    pub image: String,
    pub ports: String,
    pub url: String,
}

/// Query local Docker Daemon via CLI / socket
#[tauri::command]
pub fn check_docker_status() -> DockerStatus {
    let output = Command::new("docker")
        .args(["info", "--format", "{{.ServerVersion}}|{{.OSType}}|{{.ContainersRunning}}"])
        .output();

    match output {
        Ok(out) if out.status.success() => {
            let info_str = String::from_utf8_lossy(&out.stdout).trim().to_string();
            let parts: Vec<&str> = info_str.split('|').collect();
            let version = parts.get(0).unwrap_or(&"Unknown").to_string();
            let server_os = parts.get(1).unwrap_or(&"linux").to_string();
            let containers_count = parts.get(2).and_then(|s| s.parse::<usize>().ok()).unwrap_or(0);

            DockerStatus {
                is_running: true,
                version,
                server_os,
                containers_count,
                error: None,
            }
        }
        Ok(out) => {
            let err_msg = String::from_utf8_lossy(&out.stderr).trim().to_string();
            DockerStatus {
                is_running: false,
                version: "".into(),
                server_os: "".into(),
                containers_count: 0,
                error: Some(if err_msg.is_empty() { "Docker is not running".into() } else { err_msg }),
            }
        }
        Err(e) => DockerStatus {
            is_running: false,
            version: "".into(),
            server_os: "".into(),
            containers_count: 0,
            error: Some(format!("Docker executable not found: {}", e)),
        },
    }
}

/// List running Matrix containers on localhost
#[tauri::command]
pub fn get_running_matrix_containers() -> Vec<ContainerInfo> {
    let output = Command::new("docker")
        .args(["ps", "--format", "{{.ID}}|{{.Names}}|{{.Status}}|{{.Image}}|{{.Ports}}"])
        .output();

    let mut containers = Vec::new();

    if let Ok(out) = output {
        if out.status.success() {
            let out_str = String::from_utf8_lossy(&out.stdout);
            for line in out_str.lines() {
                let parts: Vec<&str> = line.split('|').collect();
                if parts.len() >= 5 {
                    let name = parts[1].to_string();
                    let url = format!("http://{}.localhost", name);
                    containers.push(ContainerInfo {
                        id: parts[0].to_string(),
                        name,
                        status: parts[2].to_string(),
                        image: parts[3].to_string(),
                        ports: parts[4].to_string(),
                        url,
                    });
                }
            }
        }
    }

    containers
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            check_docker_status,
            get_running_matrix_containers
        ])
        .run(tauri::generate_context!())
        .expect("error while running MatrixRunner Desktop application");
}
