/* Rapoartele CSV din Play Console (bucketul Cloud Storage), numai citire.
   Folosit de .github/workflows/play-reports.yml.
   Repo-ul e public: cifrele (instalări, bani) ies NUMAI criptate cu cheia
   publică primită la pornire (RSA-OAEP + AES-256-GCM), iar în jurnal ajung doar
   numele folderului, starea și câte fișiere s-au citit.
   Contul de serviciu are nevoie, în Play Console → Utilizatori și permisiuni, de
   „View app information and download bulk reports" și, pentru financial-stats,
   de „View financial data". */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { publicEncrypt, privateDecrypt, randomBytes, createCipheriv, createDecipheriv, createPublicKey } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import { accessToken } from "./play-upload.mjs";

export const BUCKET = "pubsite_prod_4910738500972914853";
export const FOLDERS = ["stats/installs/", "stats/crashes/", "stats/ratings/", "stats/store_performance/", "financial-stats/subscriptions/", "sales/", "earnings/"];
const SCOPE = "https://www.googleapis.com/auth/devstorage.read_only";
const GCS = "https://storage.googleapis.com/storage/v1/b/";

/* CSV-urile Play sunt UTF-16 cu BOM; restul rămân UTF-8. */
export function decodeCsv(buf) {
  const utf16 = buf[0] === 0xff && buf[1] === 0xfe;
  return new TextDecoder(utf16 ? "utf-16le" : "utf-8").decode(buf);
}

export function seal(obj, publicPem) {
  const pub = createPublicKey(publicPem);
  if (pub.asymmetricKeyType !== "rsa" || pub.asymmetricKeyDetails.modulusLength < 3072) throw new Error("cheia publică trebuie să fie RSA de cel puțin 3072 de biți");
  const key = randomBytes(32), iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(gzipSync(JSON.stringify(obj))), c.final()]);
  const b = (x) => x.toString("base64");
  return { v: 1, key: b(publicEncrypt({ key: pub, oaepHash: "sha256" }, key)), iv: b(iv), tag: b(c.getAuthTag()), data: b(data) };
}

export function unseal(box, privatePem) {
  const b = (x) => Buffer.from(x, "base64");
  const d = createDecipheriv("aes-256-gcm", privateDecrypt({ key: privatePem, oaepHash: "sha256" }, b(box.key)), b(box.iv));
  d.setAuthTag(b(box.tag));
  return JSON.parse(gunzipSync(Buffer.concat([d.update(b(box.data)), d.final()])).toString("utf8"));
}

/* Un folder refuzat nu le oprește pe celelalte: starea lui iese în raport. */
export async function fetchReports({ sa, bucket = BUCKET, folders = FOLDERS, fetchFn = fetch }) {
  const tok = await accessToken(sa, fetchFn, Date.now(), SCOPE);
  const get = (path) => fetchFn(GCS + bucket + "/o" + path, { headers: { Authorization: "Bearer " + tok } });
  const files = {}, state = {};
  for (const f of folders) {
    const names = [];
    let page = "", bad = 0;
    do {
      const r = await get("?prefix=" + encodeURIComponent(f) + "&fields=nextPageToken,items(name)" + (page ? "&pageToken=" + encodeURIComponent(page) : ""));
      if (!r.ok) { bad = r.status; break; }
      const j = await r.json();
      names.push(...(j.items || []).map((x) => x.name).filter((n) => !n.endsWith("/")));
      page = j.nextPageToken || "";
    } while (page);
    let read = 0;
    for (const n of names) {
      const r = await get("/" + encodeURIComponent(n) + "?alt=media");
      if (!r.ok) { bad = r.status; continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      files[n] = n.endsWith(".csv") ? { text: decodeCsv(buf) } : { base64: buf.toString("base64") };
      read++;
    }
    state[f] = { found: names.length, read, http: bad || 200 };
  }
  return { at: Date.now(), state, files };
}

async function main() {
  const e = process.env;
  const pem = Buffer.from(e.REPORTS_PUBKEY || "", "base64").toString("utf8");
  if (!pem.includes("BEGIN PUBLIC KEY")) throw new Error("lipsește cheia publică (PEM în base64)");
  seal({}, pem); // cheia se verifică înainte de orice citire
  const sa = JSON.parse(await readFile(e.PLAY_SA_FILE, "utf8"));
  const out = await fetchReports({ sa });
  for (const [f, s] of Object.entries(out.state)) console.log(f + " → HTTP " + s.http + ", citite " + s.read + "/" + s.found);
  await writeFile(e.OUT_FILE, JSON.stringify(seal(out, pem)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
