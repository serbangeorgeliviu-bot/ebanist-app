//! Spike E0 — shell Tauri 2 în jurul aplicației web `app/`.
//!
//! Ce face: deschide `dist/` (copia lui app/ + fonts + order-rail) la
//! http://tauri.localhost/ (Windows, WebView2). Adaugă numai ce cere D-222:
//! dialog Open/Save, scriere atomică (temp + rename + .bak rotit), un singur
//! exemplar al aplicației (dublu-clic pe .ebanist deschide în aceeași fereastră)
//! și updater semnat. NU modifică app/.
//!
//! E1: `read_text` și `write_atomic` acceptă numai căi **acordate** (`Grants`):
//! alese de om prin dialogul nativ (`pick_open`/`pick_save`) sau date de sistemul
//! de operare (dublu-clic, argv). Acordările se păstrează după repornire.

use std::collections::BTreeSet;
use std::fs::{self, File};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{Emitter, Manager};
use tauri_plugin_dialog::DialogExt;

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

/// Căile pe care aplicația are voie să le citească/scrie. O cale intră aici
/// numai dacă omul a ales-o într-un dialog sau sistemul de operare a dat-o
/// (dublu-clic). Un document web compromis nu poate cere `C:\\Users\\…\\altceva`.
#[derive(Default)]
struct Grants {
    paths: BTreeSet<String>,
    file: Option<PathBuf>,
}

const MAX_GRANTS: usize = 200;

fn has_ext(p: &Path, exts: &[&str]) -> bool {
    p.extension()
        .and_then(|e| e.to_str())
        .map(|e| exts.iter().any(|x| e.eq_ignore_ascii_case(x)))
        .unwrap_or(false)
}

/// Forma canonică a unei căi, și pentru un fișier care nu există încă
/// (se canonizează directorul părinte). `..` și legăturile simbolice dispar.
fn canon(p: &Path) -> Result<PathBuf, String> {
    let name = p.file_name().ok_or("cale fără nume de fișier")?;
    let parent = p.parent().filter(|x| !x.as_os_str().is_empty()).unwrap_or(Path::new("."));
    let parent = fs::canonicalize(parent).map_err(|e| format!("director: {e}"))?;
    Ok(parent.join(name))
}

impl Grants {
    fn load(file: PathBuf) -> Self {
        let paths = fs::read_to_string(&file)
            .ok()
            .and_then(|t| serde_json::from_str::<Vec<String>>(&t).ok())
            .map(|v| v.into_iter().take(MAX_GRANTS).collect())
            .unwrap_or_default();
        Grants { paths, file: Some(file) }
    }

    fn grant(&mut self, p: &Path) -> Result<PathBuf, String> {
        if !has_ext(p, &["ebanist", "json"]) {
            return Err("numai fișiere .ebanist sau .json".into());
        }
        let c = canon(p)?;
        self.paths.insert(c.to_string_lossy().into_owned());
        while self.paths.len() > MAX_GRANTS {
            if let Some(first) = self.paths.iter().next().cloned() {
                self.paths.remove(&first);
            }
        }
        if let Some(f) = &self.file {
            let v: Vec<&String> = self.paths.iter().collect();
            if let Ok(t) = serde_json::to_string(&v) {
                let _ = write_atomic_impl(f, t.as_bytes(), false);
            }
        }
        Ok(c)
    }

    fn check(&self, p: &Path) -> Result<PathBuf, String> {
        let c = canon(p)?;
        if self.paths.contains(c.to_string_lossy().as_ref()) {
            Ok(c)
        } else {
            Err("cale neacordată: alege fișierul prin dialog".into())
        }
    }
}

type GrantState = Mutex<Grants>;

#[derive(serde::Serialize)]
struct Opened {
    path: String,
    text: String,
}

#[tauri::command]
fn write_atomic(state: tauri::State<GrantState>, path: String, contents: String, keep_bak: bool) -> Result<u64, String> {
    let p = state.lock().map_err(|_| "stare coruptă")?.check(Path::new(&path))?;
    if !has_ext(&p, &["ebanist"]) {
        return Err("se scrie numai în .ebanist".into());
    }
    write_atomic_impl(&p, contents.as_bytes(), keep_bak)?;
    fs::metadata(&p).map(|m| m.len()).map_err(|e| e.to_string())
}

#[tauri::command]
fn read_text(state: tauri::State<GrantState>, path: String) -> Result<String, String> {
    let p = state.lock().map_err(|_| "stare coruptă")?.check(Path::new(&path))?;
    fs::read_to_string(&p).map_err(|e| format!("citire: {e}"))
}

/// Dialog nativ „Deschide”; acordă calea aleasă și întoarce conținutul.
#[tauri::command]
async fn pick_open(app: tauri::AppHandle, state: tauri::State<'_, GrantState>) -> Result<Option<Opened>, String> {
    let Some(fp) = app
        .dialog()
        .file()
        .add_filter("Proiect Ebanist", &["ebanist", "json"])
        .blocking_pick_file()
    else {
        return Ok(None);
    };
    let path = fp.into_path().map_err(|e| e.to_string())?;
    let c = state.lock().map_err(|_| "stare coruptă")?.grant(&path)?;
    let text = fs::read_to_string(&c).map_err(|e| format!("citire: {e}"))?;
    Ok(Some(Opened { path: c.to_string_lossy().into_owned(), text }))
}

/// Dialog nativ „Salvează ca”; acordă calea aleasă (fișierul poate să nu existe încă).
#[tauri::command]
async fn pick_save(app: tauri::AppHandle, state: tauri::State<'_, GrantState>, suggested: String) -> Result<Option<String>, String> {
    let Some(fp) = app
        .dialog()
        .file()
        .add_filter("Proiect Ebanist", &["ebanist"])
        .set_file_name(&suggested)
        .blocking_save_file()
    else {
        return Ok(None);
    };
    let mut path = fp.into_path().map_err(|e| e.to_string())?;
    if !has_ext(&path, &["ebanist"]) {
        path.set_extension("ebanist");
    }
    let c = state.lock().map_err(|_| "stare coruptă")?.grant(&path)?;
    Ok(Some(c.to_string_lossy().into_owned()))
}

/// Fișierele cu care a pornit procesul (dublu-clic pe .ebanist): sistemul de
/// operare le-a ales, deci se acordă.
#[tauri::command]
fn launch_args(state: tauri::State<GrantState>) -> Vec<String> {
    let mut out = vec![];
    for a in std::env::args().skip(1).filter(|a| !a.starts_with('-')) {
        if let Ok(c) = state.lock().map_err(|_| ()).and_then(|mut g| g.grant(Path::new(&a)).map_err(|_| ())) {
            out.push(c.to_string_lossy().into_owned());
        }
    }
    out
}

pub fn run() {
    let mut b = tauri::Builder::default();

    #[cfg(desktop)]
    {
        b = b.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            let granted: Vec<String> = {
                let st = app.state::<GrantState>();
                let mut g = st.lock().unwrap_or_else(|e| e.into_inner());
                argv.into_iter()
                    .skip(1)
                    .filter(|a| !a.starts_with('-'))
                    .filter_map(|a| g.grant(Path::new(&a)).ok())
                    .map(|c| c.to_string_lossy().into_owned())
                    .collect()
            };
            let files = granted;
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
        .invoke_handler(tauri::generate_handler![write_atomic, read_text, pick_open, pick_save, launch_args])
        .setup(|app| {
            let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
            let _ = fs::create_dir_all(&dir);
            app.manage(GrantState::new(Grants::load(dir.join("grants.json"))));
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

    #[test]
    fn grants_cale_neacordata_refuzata_acordata_ok() {
        let d = tmpdir("g1");
        let p = d.join("a.ebanist");
        fs::write(&p, "x").unwrap();
        let mut g = Grants::default();
        assert!(g.check(&p).is_err());
        g.grant(&p).unwrap();
        assert!(g.check(&p).is_ok());
        assert!(g.check(&d.join("alt.ebanist")).is_err());
    }

    #[test]
    fn grants_traversare_cu_punct_punct_nu_ocoleste() {
        let d = tmpdir("g2");
        fs::create_dir_all(d.join("sub")).unwrap();
        let ok = d.join("a.ebanist");
        let other = d.join("b.ebanist");
        fs::write(&ok, "1").unwrap();
        fs::write(&other, "2").unwrap();
        let mut g = Grants::default();
        g.grant(&ok).unwrap();
        // aceeași țintă prin `sub/..` se recunoaște, alt fișier nu
        assert!(g.check(&d.join("sub").join("..").join("a.ebanist")).is_ok());
        assert!(g.check(&d.join("sub").join("..").join("b.ebanist")).is_err());
    }

    #[test]
    fn grants_numai_extensii_ebanist_si_json() {
        let d = tmpdir("g3");
        let mut g = Grants::default();
        assert!(g.grant(&d.join("parola.txt")).is_err());
        assert!(g.grant(&d.join("x.exe")).is_err());
        assert!(g.grant(&d.join("fara-extensie")).is_err());
        assert!(g.grant(&d.join("P.EBANIST")).is_ok());
        assert!(g.grant(&d.join("p.json")).is_ok());
    }

    #[test]
    fn grants_fisier_inexistent_dar_director_real_se_acorda_pentru_salvare() {
        let d = tmpdir("g4");
        let p = d.join("nou.ebanist");
        let mut g = Grants::default();
        g.grant(&p).unwrap();
        assert!(g.check(&p).is_ok());
        // director inexistent: eroare, nu panică
        assert!(g.grant(&d.join("nu-exista").join("x.ebanist")).is_err());
    }

    #[test]
    fn grants_se_pastreaza_dupa_repornire() {
        let d = tmpdir("g5");
        let store = d.join("grants.json");
        let p = d.join("a.ebanist");
        fs::write(&p, "x").unwrap();
        {
            let mut g = Grants::load(store.clone());
            g.grant(&p).unwrap();
        }
        let g2 = Grants::load(store);
        assert!(g2.check(&p).is_ok());
        assert!(g2.check(&d.join("b.ebanist")).is_err());
    }

    #[test]
    fn grants_fisier_de_stare_corupt_nu_blocheaza_pornirea() {
        let d = tmpdir("g6");
        let store = d.join("grants.json");
        fs::write(&store, "{nu e json").unwrap();
        let g = Grants::load(store);
        assert!(g.paths.is_empty());
    }

    #[test]
    fn grants_plafon_200() {
        let d = tmpdir("g7");
        let mut g = Grants::default();
        for i in 0..(MAX_GRANTS + 20) {
            g.grant(&d.join(format!("f{i:04}.ebanist"))).unwrap();
        }
        assert_eq!(g.paths.len(), MAX_GRANTS);
    }
}
