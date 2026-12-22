import test from "node:test";
import assert from "node:assert/strict";
import { fromYouTube, fromWindsor, fromPosts, insight } from "../social/views-status.mjs";

const entry = (id, at, views) => `<entry><yt:videoId>${id}</yt:videoId><published>${at}+00:00</published><media:statistics views="${views}"/></entry>`;

test("YouTube: lung + scurt = un clip, cu cifra mai mare; cel mai nou primul", () => {
  const out = fromYouTube("<feed>" + entry("l", "2026-12-22T13:26:37", 0) + entry("s", "2026-12-22T13:26:27", 160) + entry("n", "2026-12-22T18:21:50", 24) + "</feed>");
  assert.deepEqual(out.map((v) => [v.url.slice(-1), v.views]), [["n", 24], ["s", 160]]);
});

test("Windsor: ora e UTC, linkul fără parametri", () => {
  const [v] = fromWindsor({ data: [{ video_create_datetime: "2026-12-22T18:21:19", video_views_count: 90, video_share_url: "https://www.tiktok.com/@a/video/1?utm=x" }] });
  assert.deepEqual(v, { at: Date.parse("2026-12-22T18:21:19Z"), views: 90, url: "https://www.tiktok.com/@a/video/1" });
});

test("alt format e eroare, nu listă goală", () => {
  assert.throws(() => fromYouTube("<html>"));
  assert.throws(() => fromWindsor({ error: "x" }));
});

test("Meta: cifra din values sau total_value; linkul relativ de Facebook se completează", () => {
  assert.equal(insight({ data: [{ values: [{ value: 7 }] }] }), 7);
  assert.equal(insight({ data: [{ total_value: { value: 3 } }] }), 3);
  assert.equal(insight({ data: [] }), null);
  const [v] = fromPosts([{ id: "1", created_time: "2026-12-22T18:00:00+0000", permalink_url: "/reel/1/" }], "https://www.facebook.com");
  assert.equal(v.url, "https://www.facebook.com/reel/1/");
  assert.equal(v.at, Date.parse("2026-12-22T18:00:00Z"));
});
