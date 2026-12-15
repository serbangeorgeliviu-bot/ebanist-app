//! Spike E0 — shell Tauri 2 în jurul aplicației web `app/`.
//!
//! Ce face: deschide `dist/` (copia lui app/ + fonts + order-rail) la
//! http://tauri.localhost/ (Windows, WebView2). Adaugă numai ce cere D-222:
//! dialog Open/Save, scriere atomică (temp + rename + .bak rotit), un singur
//! exemplar al aplicației (dublu-clic pe .ebanist deschide în aceeași fereastră)
//! și updater semnat. NU modifică app/.
//!
//! ATENȚIE: `read_text` și `write_atomic` acceptă orice cale — doar pentru spike.
//! În shell-ul real (E1) se restrâng la căile alese prin dialog (scope).

use std::fs::{self, File};
use std::io::Write;
use std::path::{Path, PathBuf};
use tauri::{Emitter, Manager};

const INIT_JS: &str = include_str!("init.js");

/// Scrie `contents` în `path` fără a risca fișierul bun: temp în același
/// director, fsync, rotește `.bak1..3`, apoi rename peste țintă.
fn write_atomic_impl(path: &Path, contents: &[u8], keep_bak: bool) -> Result<(), String> {
    let dir = path.parent().filter(|p| !p.as_os_str().is_empty()).unwrap_or(Path::new("."));
    let name = path.file_name().ok_or("cale fără nume de fișier")?.to_string_lossy().into_owned();
    let tmp = dir.join(format!(".{name}.tmp"));
    {
        let mut f = File::create(&tmp).map_err(|e| format!("temp: {e}"))?;
        f.write_all(contents).map_err(|e| format!("scriere: {e}"))?;
        f.sync_all().map_err(|e| format!("fsync: {e}"))?;
    }
    if keep_bak && path.exists() {
        let bak = |n: u8| dir.join(format!("{name}.bak{n}"));
        let _ = fs::remove_file(bak(3));
        for n in (1..=2).rev() {
            if bak(n).exists() {
                let _ = fs::rename(bak(n), bak(n + 1));
            }
        }
        let _ = fs::copy(path, bak(1));
    }
    fs::rename(&tmp, path).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        format!("rename: {e}")
    })
}

#[tauri::command]
fn write_atomic(path: String, contents: String, keep_bak: bool) -> Result<u64, String> {
    let p = PathBuf::from(&path);
    write_atomic_impl(&p, contents.as_bytes(), keep_bak)?;
    fs::metadata(&p).map(|m| m.len()).map_err(|e| e.to_string())
}

#[tauri::command]
fn read_text(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("citire {path}: {e}"))
}

/// Argumentele cu care a pornit procesul (fișierul .ebanist la dublu-clic).
#[tauri::command]
fn launch_args() -> Vec<String> {
    std::env::args().skip(1).filter(|a| !a.starts_with('-')).collect()
}

pub fn run() {
    let mut b = tauri::Builder::default();

    #[cfg(desktop)]
    {
        b = b.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            let files: Vec<String> = argv.into_iter().skip(1).filter(|a| !a.starts_with('-')).collect();
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.set_focus();
                let _ = w.emit("ebanist://open-files", files);
            }
        }));
        b = b
            .plugin(tauri_plugin_updater::Builder::new().build())
            .plugin(tauri_plugin_process::init());
    }

    b.plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![write_atomic, read_text, launch_args])
        .setup(|app| {
            // Fereastra principală cu scriptul de spike (panou E0, rescriere /api/…).
            // Se creează aici, nu în tauri.conf.json, ca să poată primi initialization_script.
            let cfg = app.config().app.windows.first().cloned().ok_or("fără fereastră în config")?;
            tauri::WebviewWindowBuilder::from_config(app.handle(), &cfg)?
                .initialization_script(INIT_JS)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("eroare la pornirea Ebanist desktop");
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tmpdir(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("eb-e0-{tag}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn scrie_si_suprascrie_fara_temp_ramas() {
        let d = tmpdir("a");
        let p = d.join("p.ebanist");
        write_atomic_impl(&p, b"unu", true).unwrap();
        write_atomic_impl(&p, b"doi", true).unwrap();
        assert_eq!(fs::read_to_string(&p).unwrap(), "doi");
        assert!(!d.join(".p.ebanist.tmp").exists());
    }

    #[test]
    fn rotește_bak_1_2_3() {
        let d = tmpdir("b");
        let p = d.join("p.ebanist");
        for v in ["v1", "v2", "v3", "v4", "v5"] {
            write_atomic_impl(&p, v.as_bytes(), true).unwrap();
        }
        assert_eq!(fs::read_to_string(&p).unwrap(), "v5");
        assert_eq!(fs::read_to_string(d.join("p.ebanist.bak1")).unwrap(), "v4");
        assert_eq!(fs::read_to_string(d.join("p.ebanist.bak2")).unwrap(), "v3");
        assert_eq!(fs::read_to_string(d.join("p.ebanist.bak3")).unwrap(), "v2");
        assert!(!d.join("p.ebanist.bak4").exists());
    }

    #[test]
    fn fara_bak_nu_creeaza_bak() {
        let d = tmpdir("c");
        let p = d.join("p.ebanist");
        write_atomic_impl(&p, b"a", false).unwrap();
        write_atomic_impl(&p, b"b", false).unwrap();
        assert!(!d.join("p.ebanist.bak1").exists());
    }

    #[test]
    fn fisier_mare_20mb() {
        let d = tmpdir("d");
        let p = d.join("mare.ebanist");
        let big = vec![b'x'; 20 * 1024 * 1024];
        write_atomic_impl(&p, &big, true).unwrap();
        assert_eq!(fs::metadata(&p).unwrap().len(), 20 * 1024 * 1024);
    }

    #[test]
    fn cale_fara_director_parinte() {
        let d = tmpdir("e");
        let old = std::env::current_dir().unwrap();
        std::env::set_current_dir(&d).unwrap();
        let r = write_atomic_impl(Path::new("rel.ebanist"), b"z", true);
        std::env::set_current_dir(old).unwrap();
        r.unwrap();
        assert_eq!(fs::read_to_string(d.join("rel.ebanist")).unwrap(), "z");
    }
}
