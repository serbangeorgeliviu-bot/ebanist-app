/* Starea din Google Play, ca un fișier mic pentru widgetul de pe telefon.
   Folosit de .github/workflows/play-status.yml. Numai citire din Play.
   Iese: versiunile pe track-uri și recenziile. Fără numele autorilor, fără
   instalări sau bani (repo public). API-ul Play dă numai recenziile din
   ultima săptămână, deci cele vechi se păstrează din fișierul precedent. */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { makeClient } from "./play-listing.mjs";

export function mergeReviews(old, fresh, max = 30) {
  const by = new Map((old || []).map((r) => [r.id, r]));
  for (const r of fresh) by.set(r.id, r);
  return [...by.values()].sort((a, b) => b.at - a.at).slice(0, max);
}

export const pickReview = (x) => {
  const u = x.comments?.find((k) => k.userComment)?.userComment || {};
  return {
    id: x.reviewId, stars: u.starRating || 0, lang: u.reviewerLanguage || "",
    version: u.appVersionName || "", text: String(u.text || "").trim().slice(0, 400),
    at: Number(u.lastModified?.seconds || 0) * 1000,
    replied: !!x.comments?.some((k) => k.developerComment),
  };
};

export const pickTracks = (tracks) => (tracks || []).flatMap((t) => (t.releases || []).map((r) => ({
  track: t.track, name: r.name || "", status: r.status || "",
  fraction: r.userFraction ?? null, codes: (r.versionCodes || []).map(Number),
})));

/* Play dă uneori drept nume doar codul („12”). Pentru codul din build.gradle punem versionName. */
export function nameTracks(tracks, gradle) {
  const code = Number(/versionCode\s+(\d+)/.exec(gradle)?.[1]), name = /versionName\s+"([^"]+)"/.exec(gradle)?.[1];
  return tracks.map((t) => (name && /^\d+$/.test(t.name) && t.codes.includes(code) ? { ...t, name } : t));
}

async function main() {
  const e = process.env;
  const sa = JSON.parse(await readFile(e.PLAY_SA_FILE, "utf8"));
  const c = makeClient({ sa, pkg: e.PLAY_PACKAGE || "com.domusrenov.ebanist" });
  let old = {};
  try { old = JSON.parse(await readFile(e.STATUS_FILE, "utf8")); } catch (err) { /* prima rulare */ }
  const id = await c.open();
  let tracks;
  try { tracks = pickTracks((await c.get("track-uri", "/edits/" + id + "/tracks")).tracks); }
  finally { await c.drop(id); }
  try { tracks = nameTracks(tracks, await readFile("android/app/build.gradle", "utf8")); } catch (err) { /* rămâne numele din Play */ }
  const r = await c.get("recenzii", "/reviews?maxResults=100&translationLanguage=ro");
  const out = { at: Date.now(), tracks, reviews: mergeReviews(old.reviews, (r.reviews || []).map(pickReview)) };
  await writeFile(e.STATUS_FILE, JSON.stringify(out) + "\n");
  console.log("track-uri: " + tracks.length + ", recenzii: " + out.reviews.length);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
