/* Vizualizările ultimelor clipuri, într-un fișier mic pentru widgetul de pe telefon.
   Folosit de .github/workflows/views-status.yml. YouTube din feedul public;
   TikTok prin Windsor, numai dacă există secretul WINDSOR_API_KEY.
   O sursă care cade își păstrează cifrele din rularea precedentă. */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=UC9-UDlqgiwvVAnRd8aMVCIQ";
const newest = (list) => list.filter((v) => v.at > 0).sort((a, b) => b.at - a.at).slice(0, 8);

export function fromYouTube(xml) {
  if (!xml.includes("<feed")) throw new Error("YouTube: alt format");
  const all = newest(xml.split("<entry>").slice(1).map((e) => {
    const views = /<media:statistics views="(\d+)"/.exec(e), id = /<yt:videoId>([\w-]+)</.exec(e);
    return { at: Date.parse(/<published>([^<]+)</.exec(e)?.[1] || ""), views: views ? Number(views[1]) : null, url: id ? "https://www.youtube.com/watch?v=" + id[1] : null };
  }).map((v) => ({ ...v })));
  // Forma lungă și forma scurtă ale aceluiași clip apar la câteva minute: rămâne cea mai văzută.
  const out = [];
  for (const v of all) {
    const last = out[out.length - 1];
    if (last && last.first - v.at < 600000) { if ((v.views ?? -1) > (last.views ?? -1)) Object.assign(last, v, { first: last.first }); }
    else out.push({ ...v, first: v.at });
  }
  return out.map(({ first, ...v }) => v);
}

export function fromWindsor(d) {
  if (!Array.isArray(d?.data)) throw new Error("Windsor: alt format");
  return newest(d.data.map((x) => ({
    at: Date.parse(String(x.video_create_datetime || "").slice(0, 19) + "Z"),
    views: x.video_views_count == null ? null : Number(x.video_views_count),
    url: String(x.video_share_url || "").startsWith("https://www.tiktok.com/") ? x.video_share_url.split("?")[0] : null,
  })));
}

async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error("HTTP " + r.status); // fără URL: poate purta cheia
  return r;
}

async function main() {
  const e = process.env;
  let old = {};
  try { old = JSON.parse(await readFile(e.STATUS_FILE, "utf8")); } catch (err) { /* prima rulare */ }
  const sources = { youtube: async () => fromYouTube(await (await get(FEED)).text()) };
  if (e.WINDSOR_API_KEY) sources.tiktok = async () => fromWindsor(await (await get("https://connectors.windsor.ai/tiktok_organic?date_preset=last_30dT&fields=video_create_datetime,video_views_count,video_share_url&api_key=" + encodeURIComponent(e.WINDSOR_API_KEY))).json());
  const out = { at: Date.now(), youtube: old.youtube || null, tiktok: old.tiktok || null };
  let failed = 0;
  for (const [name, read] of Object.entries(sources)) {
    try { out[name] = { at: Date.now(), list: await read() }; console.log(name + ": " + out[name].list.length + " clipuri"); }
    catch (err) { failed++; console.log("::warning::" + name + ": " + err.message); }
  }
  await writeFile(e.STATUS_FILE, JSON.stringify(out) + "\n");
  if (failed === Object.keys(sources).length) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
