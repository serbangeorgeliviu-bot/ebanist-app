import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { decodeCsv, seal, unseal, fetchReports } from "../android/tools/play-reports.mjs";

const pair = (n) => generateKeyPairSync("rsa", { modulusLength: n, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
const k = pair(3072);

test("CSV-ul Play e UTF-16 cu BOM", () => {
  assert.equal(decodeCsv(Buffer.from("\ufeffDate,Țară", "utf16le")), "Date,Țară");
  assert.equal(decodeCsv(Buffer.from("Date,Țară")), "Date,Țară");
});

test("raportul se deschide numai cu cheia privată și nu se vede în clar", () => {
  const box = seal({ x: "instalari-188" }, k.publicKey);
  assert.ok(!Buffer.from(box.data, "base64").includes("instalari"));
  assert.deepEqual(unseal(box, k.privateKey), { x: "instalari-188" });
  assert.throws(() => unseal(box, pair(3072).privateKey));
  assert.throws(() => seal({}, pair(2048).publicKey), /3072/);
});

test("paginare, scop numai de citire, folder refuzat fără să oprească restul", async () => {
  const sa = { client_email: "a@b", private_key: k.privateKey };
  let scope;
  const J = (o, status = 200) => new Response(JSON.stringify(o), { status });
  const fetchFn = async (url, opt) => {
    if (url.includes("oauth2")) {
      const jwt = new URLSearchParams(String(opt.body)).get("assertion");
      scope = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url")).scope;
      return J({ access_token: "t" });
    }
    assert.equal(opt.method, undefined);
    if (url.includes("alt=media")) return new Response(Buffer.from("\ufeffa,b", "utf16le"));
    if (url.includes("prefix=bani")) return J({}, 403);
    return url.includes("pageToken") ? J({ items: [{ name: "inst/2.csv" }] }) : J({ items: [{ name: "inst/" }, { name: "inst/1.csv" }], nextPageToken: "p" });
  };
  const r = await fetchReports({ sa, bucket: "b", folders: ["bani/", "inst/"], fetchFn });
  assert.equal(scope, "https://www.googleapis.com/auth/devstorage.read_only");
  assert.deepEqual(r.state, { "bani/": { found: 0, read: 0, http: 403 }, "inst/": { found: 2, read: 2, http: 200 } });
  assert.equal(r.files["inst/2.csv"].text, "a,b");
});
