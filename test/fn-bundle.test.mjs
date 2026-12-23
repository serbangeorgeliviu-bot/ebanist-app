/* Un ajutor `_*.js` nu importă o funcție Netlify: altfel împachetatorul
   scoate funcția aceea fără fișierul ei principal (502 la /api/pro,
   23.12.2026). Motivul întreg: netlify/functions/_stripe.js. */
import { test } from "node:test";
import assert from "node:assert";
import { readdirSync, readFileSync } from "node:fs";

const DIR = new URL("../netlify/functions/", import.meta.url);

test("fișierele _*.js importă local numai alte _*.js", () => {
  const helpers = readdirSync(DIR).filter(f => /^_.*\.m?js$/.test(f));
  assert.ok(helpers.length > 3);
  for (const f of helpers) {
    const src = readFileSync(new URL(f, DIR), "utf8");
    for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g))
      assert.match(m[1], /^\.\/_[^/]+$/, `${f} importă ${m[1]}`);
  }
});
