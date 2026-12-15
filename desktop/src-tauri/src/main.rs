// Nu deschide consolă pe Windows în release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    ebanist_desktop_lib::run()
}
