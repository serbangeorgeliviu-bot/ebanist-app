import test from "node:test";
import assert from "node:assert/strict";
import { mergeReviews, pickReview, pickTracks, nameTracks } from "../android/tools/play-status.mjs";

test("recenzia: fără autor, cu data și răspunsul", () => {
  const r = pickReview({ reviewId: "a", authorName: "Ion", comments: [{ userComment: { starRating: 5, text: "\tBun", lastModified: { seconds: "10" } } }, { developerComment: { text: "Mulțumim" } }] });
  assert.deepEqual(r, { id: "a", stars: 5, lang: "", version: "", text: "Bun", at: 10000, replied: true });
});

test("recenziile vechi rămân, cele actualizate se înlocuiesc", () => {
  const out = mergeReviews([{ id: "a", at: 1, stars: 1 }, { id: "b", at: 2 }], [{ id: "a", at: 3, stars: 4 }]);
  assert.deepEqual(out.map((r) => [r.id, r.stars]), [["a", 4], ["b", undefined]]);
});

test("track-urile devin rânduri", () => {
  assert.deepEqual(pickTracks([{ track: "production", releases: [{ name: "1.4.2", status: "completed", versionCodes: ["12"] }] }, { track: "beta" }]),
    [{ track: "production", name: "1.4.2", status: "completed", fraction: null, codes: [12] }]);
});

test("numele numeric devine versionName numai pentru codul din gradle", () => {
  const g = 'versionCode 12\n versionName "1.4.2"';
  assert.deepEqual(nameTracks([{ name: "12", codes: [12] }, { name: "11", codes: [11] }], g).map((t) => t.name), ["1.4.2", "11"]);
});
