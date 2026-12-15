import test from "node:test";
import assert from "node:assert";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stage, ROOT } from "./stage.mjs";

test("stage: index.html la rădăcină, fonts și order-rail alături, fără sw.js", () => {
  const dist = join(mkdtempSync(join(tmpdir(), "eb-dist-")), "dist");
  stage({ dist });
  assert.ok(existsSync(join(dist, "index.html")));
  assert.ok(existsSync(join(dist, "fonts", "fonts.css")));
  assert.ok(existsSync(join(dist, "order-rail", "order.js")));
  assert.ok(!existsSync(join(dist, "sw.js")));
});

test("stage: toate căile absolute /fonts și /order-rail din index.html se rezolvă în dist", () => {
  const dist = join(mkdtempSync(join(tmpdir(), "eb-dist-")), "dist");
  stage({ dist });
  const html = readFileSync(join(ROOT, "app", "index.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="(\/(?:fonts|order-rail)\/[^"?#]+)/g)].map(m => m[1]);
  assert.ok(refs.length >= 4);
  for (const r of refs) assert.ok(existsSync(join(dist, r)), r + " lipsește din dist");
});
