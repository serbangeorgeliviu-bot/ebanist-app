// Spike E0 — pregătește `desktop/dist/` = ce vede shell-ul la http://tauri.localhost/.
// NU modifică app/. Copiază:
//   app/*            -> dist/            (index.html la rădăcină)
//   fonts/, order-rail/ -> dist/fonts, dist/order-rail   (index.html le cere cu cale absolută /fonts/…, /order-rail/…)
// NU copiază sw.js: în shell nu există service worker (criteriul 1). Aplicația îl
// înregistrează cu catch(()=>{}), deci lipsa lui e inofensivă.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(here, "..", "..");      // ebanist-app/
export const DIST = resolve(here, "..", "dist");
export const EXTRA = ["fonts", "order-rail"];

export function stage({ root = ROOT, dist = DIST } = {}) {
  if (!existsSync(join(root, "app", "index.html"))) throw new Error("lipsește app/index.html în " + root);
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  cpSync(join(root, "app"), dist, { recursive: true });
  for (const d of EXTRA) {
    if (!existsSync(join(root, d))) throw new Error("lipsește " + d + "/");
    cpSync(join(root, d), join(dist, d), { recursive: true });
  }
  rmSync(join(dist, "sw.js"), { force: true });
  return readdirSync(dist).length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("dist/ pregătit:", stage(), "intrări la rădăcină");
}
