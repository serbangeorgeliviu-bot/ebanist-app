/* Vizualizările ultimelor clipuri, într-un fișier mic pentru widgetul de pe telefon.
   Folosit de .github/workflows/views-status.yml. YouTube din feedul public;
   TikTok prin Windsor (secretul WINDSOR_API_KEY), Instagram și Facebook prin
   Graph API (META_PAGE_TOKEN), Threads prin API-ul lui (THREADS_TOKEN). Fără
   secret, sursa lipsește.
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

/* Meta: cifra unei postări vine din insights, ca values[0].value sau total_value.value. */
export const insight = (d) => {
  const m = d?.data?.[0], v = m?.values?.[0]?.value ?? m?.total_value?.value;
  return v == null ? null : Number(v);
};

export const fromPosts = (posts, base = "") => newest((posts || []).map((x) => ({
  id: x.id, at: Date.parse(x.timestamp || x.created_time || ""),
  url: String(x.permalink || x.permalink_url || "").startsWith("/") ? base + x.permalink_url : x.permalink || x.permalink_url || null,
})));

async function withViews(list, read) {
  const out = [];
  let error = null;
  for (const v of list) {
    let views = null;
    try { views = insight(await read(v.id)); } catch (err) { error = err; }
    out.push({ at: v.at, views, url: v.url });
  }
  if (error && out.every((v) => v.views === null)) throw error; // nicio cifră: spunem de ce
  return out;
}

export function metaSources(token, threads) {
  const api = async (host, path, key) => (await get("https://" + host + "/" + path, { Authorization: "Bearer " + key })).json();
  const out = {};
  if (token) {
    const fb = (path) => api("graph.facebook.com", path, token);
    out.instagram = async () => {
      const me = await fb("me?fields=instagram_business_account");
      const ig = me.instagram_business_account?.id;
      if (!ig) throw new Error("pagina nu are un cont Instagram profesional legat");
      const media = (await fb(ig + "/media?fields=id,timestamp,permalink,media_type&limit=15")).data;
      return withViews(fromPosts((media || []).filter((m) => m.media_type === "VIDEO")), (id) => fb(id + "/insights?metric=views"));
    };
    out.facebook = async () => {
      const reels = (await fb("me/video_reels?fields=id,created_time,permalink_url&limit=8")).data;
      return withViews(fromPosts(reels, "https://www.facebook.com"), (id) => fb(id + "/video_insights?metric=blue_reels_play_count"));
    };
  }
  if (threads) {
    const th = (path) => api("graph.threads.net/v1.0", path, threads);
    out.threads = async () => {
      const posts = (await th("me/threads?fields=id,timestamp,permalink,media_type&limit=15")).data;
      return withViews(fromPosts((posts || []).filter((m) => m.media_type === "VIDEO")), (id) => th(id + "/insights?metric=views"));
    };
  }
  return out;
}

async function get(url, headers) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(60000) });
  if (!r.ok) { // fără URL: poate purta cheia
    let why = "";
    try { why = (await r.json()).error?.message || ""; } catch (err) { /* fără corp */ }
    throw new Error("HTTP " + r.status + (url.includes("api_key") ? "" : " " + why.slice(0, 200)));
  }
  return r;
}

async function main() {
  const e = process.env;
  let old = {};
  try { old = JSON.parse(await readFile(e.STATUS_FILE, "utf8")); } catch (err) { /* prima rulare */ }
  const sources = { youtube: async () => fromYouTube(await (await get(FEED)).text()) };
  if (e.WINDSOR_API_KEY) sources.tiktok = async () => fromWindsor(await (await get("https://connectors.windsor.ai/tiktok_organic?date_preset=last_30dT&fields=video_create_datetime,video_views_count,video_share_url&api_key=" + encodeURIComponent(e.WINDSOR_API_KEY))).json());
  Object.assign(sources, metaSources(e.META_PAGE_TOKEN, e.THREADS_TOKEN));
  const out = { at: Date.now() };
  for (const name of ["youtube", "tiktok", "instagram", "facebook", "threads"]) out[name] = old[name] || null;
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
