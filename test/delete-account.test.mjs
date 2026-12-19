/* D-249: ștergerea contului. Migrația REALĂ 20261219_delete_my_account.sql peste o schemă care imită Supabase, cu aceleași chei străine ca în producție
 * (NO ACTION/RESTRICT care ar bloca ștergerea unui utilizator cu proiecte), într-un Postgres local de unică folosință.
 *
 *   cd test && node --test delete-account.test.mjs        (cere Postgres instalat; altfel testele se sar)
 */
import { test, describe, before, after } from "node:test";
import assert from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BIN = ["/usr/lib/postgresql/16/bin", "/usr/lib/postgresql/17/bin", "/usr/lib/postgresql/15/bin", "/usr/lib/postgresql/14/bin"].find(d => fs.existsSync(path.join(d, "initdb")));
const root = process.getuid && process.getuid() === 0;
const PORT = 54000 + Math.floor(Math.random() * 900);
let dir, lines = [];

function run(cmd, args, opt = {}) {
  const full = root ? ["runuser", ["-u", "postgres", "--", cmd, ...args]] : [cmd, args];
  return execFileSync(full[0], full[1], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opt });
}
/* psql cu stdout și stderr (NOTICE-urile din scenariu merg pe stderr) */
function psql(file, both = false) {
  const base = ["-h", dir, "-p", String(PORT), "-U", "postgres", "-d", "t", "-q", "-t", "-A", "-f", file];
  const args = root ? ["-u", "postgres", "--", path.join(BIN, "psql"), "-v", "ON_ERROR_STOP=1", ...base] : ["-v", "ON_ERROR_STOP=1", ...base];
  const r = spawnSync(root ? "runuser" : path.join(BIN, "psql"), args, { encoding: "utf8" });
  if (!both && r.status !== 0) throw new Error(r.stderr);
  return r.stdout + "\n" + r.stderr;
}

describe("ștergerea contului: funcția delete_my_account()", { skip: !BIN && "Postgres nu e instalat" }, () => {
  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "ebpg-")); if (root) { fs.chmodSync(dir, 0o777); }
    run(path.join(BIN, "initdb"), ["-D", path.join(dir, "data"), "-U", "postgres", "--auth=trust", "-E", "UTF8"]);
    run(path.join(BIN, "pg_ctl"), ["-D", path.join(dir, "data"), "-o", `-p ${PORT} -k ${dir} -c listen_addresses=''`, "-w", "-l", path.join(dir, "log"), "start"]);
    run(path.join(BIN, "createdb"), ["-h", dir, "-p", String(PORT), "-U", "postgres", "t"]);
    psql(path.join(here, "sql", "share-stub.sql"));
    psql(path.join(here, "..", "supabase", "migrations", "20261118_project_sharing.sql"));
    psql(path.join(here, "sql", "delete-stub.sql"));
    psql(path.join(here, "..", "supabase", "migrations", "20261219_delete_my_account.sql"));
    lines = psql(path.join(here, "sql", "delete-scenario.sql"), true).split("\n").map(s => s.replace(/^psql:[^ ]+:\d+: (NOTICE:\s*)?/, "").trim()).filter(Boolean).filter(s => !/^(DO|CREATE|INSERT|ALTER|GRANT|SET|RESET|DELETE)/.test(s));
  });
  after(() => { if (process.env.SHOW) console.log(lines.join("\n")); try { run(path.join(BIN, "pg_ctl"), ["-D", path.join(dir, "data"), "-m", "immediate", "stop"]); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} });
  const has = (re) => assert.ok(lines.some(l => re.test(l)), "lipsește: " + re + "\n" + lines.join("\n"));
  const none = (re) => assert.ok(!lines.some(l => re.test(l)), "nu trebuie: " + re);

  test("scenariul a rulat", () => { assert.ok(lines.length >= 8, lines.join("\n")); });
  test("premisa: A avea un comentariu real în P2", () => has(/^comentariu al lui A creat: 1$/));
  test("nicio regulă încălcată", () => none(/GREȘIT|ESEC/));
  test("anonimul și un apel fără utilizator sunt respinși", () => { has(/^anon apelează: respins$/); has(/^fără sub: respins/); });
  test("un atelier propriu cu alți membri blochează ștergerea și nu șterge nimic", () => {
    has(/^A cu atelier cu membri: respins \(atelier-has-members\)$/); has(/^A încă există după respingere: 1, proiecte 1$/);
  });
  test("ștergerea reușește: cont, profil, setări, proiect, atelier dispar", () => {
    has(/^A își șterge contul: ok$/); has(/^contul A: 0, profil 0, setări 0$/); has(/^proiectele lui A: 0, atelierul lui A: 0$/);
  });
  test("datele altora rămân; nicio urmă a lui A nu rămâne în rânduri străine; C rămâne membru", () => {
    has(/^datele altora rămân: P2=1, P3=1, atC=1$/);
    has(/^urme ale lui A rămase: comentarii 0, joburi 0, evenimente 0, membru 0$/);
    has(/^C rămâne membru în P2: 1, fișiere ale lui A: 0$/);
  });
  test("un utilizator cu proiect partajat își poate șterge contul; proiectul lui dispare, al altora rămâne", () => {
    has(/^B își șterge contul: ok$/); has(/^după B: P2=0, P3=1, utilizatori 1$/);
  });
});
