/* =====================================================================
   Ebanist Enterprise — licență cu posturi (E2, D-224): logica pură
   ---------------------------------------------------------------------
   Fără rețea și fără variabile de mediu: tot ce atinge lumea de afară
   (tabelele Supabase, cheia de semnare, ceasul) vine ca argument, ca să
   se poată proba cu un magazin în memorie și chei WebCrypto reale.

   Contract = un rând în `ent_licenses` (cod stocat ca SHA-256, niciodată
   în clar) + posturile lui în `ent_seats`. Un cod `ent_…` fără contract
   rămâne cel din D-212 (`ENTERPRISE_CODES`): valabil, fără posturi, fără
   bilet — migrarea e a lui Liviu, nu se întâmplă singură.

   Biletul: base64url(JSON) "." base64url(semnătură ECDSA P-256 / SHA-256
   în format WebCrypto, adică r‖s) — semnătura e pe textul base64url al
   încărcăturii, exact cum ajunge la client. Clientul îl verifică local cu
   cheia publică; fără cheia privată (ENT_SIGN_KEY, numai în Netlify) nu
   se poate falsifica un bilet. Nu e anti-piraterie (D-224): descurajează
   copierea, nu o oprește.
   ===================================================================== */
import { createHash } from "node:crypto";

export const ENT = /^ent_[A-Za-z0-9]{24,64}$/;
export const DEVICE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const LEASE_DAYS = 30;          // propus (D-224); singurul reper: Cabinet Vision, 30 de zile la licențe detașate
export const ACTIONS = ["activate", "status", "release"];

export const codeHash = (code) => createHash("sha256").update(String(code)).digest("hex");
export const b64u = (buf) => Buffer.from(buf).toString("base64url");

/* numele calculatorului: text curat, scurt, fără caractere de control */
export function cleanName(s) {
  return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

const out = (status, body) => ({ status, body });

/* body: { action, code, deviceId, deviceName }
   env: { store|null, sign(payloadB64)->Promise<Uint8Array|null>, now:ms, legacyKnown(code)->bool } */
export async function handleEnt(body, env) {
  const b = body && typeof body === "object" ? body : {};
  const action = String(b.action || "activate");
  const code = String(b.code || "");
  const deviceId = String(b.deviceId || "").toLowerCase();
  if (!ACTIONS.includes(action) || !ENT.test(code)) return out(400, { ok: false, error: "bad-request" });
  if (action !== "status" && !DEVICE.test(deviceId)) return out(400, { ok: false, error: "bad-device" });
  if (action === "status" && deviceId && !DEVICE.test(deviceId)) return out(400, { ok: false, error: "bad-device" });
  const now = env.now;
  const store = env.store;
  const hash = codeHash(code);

  const lic = store ? await store.getLicense(hash) : null;
  if (!lic) {
    /* fără contract: codul din D-212, valabil ca până acum (fără bilet, fără posturi) */
    if (action === "release") return out(200, { ok: true, legacy: true });
    return env.legacyKnown(code)
      ? out(200, { ok: true, legacy: true, plan: "enterprise" })
      : out(404, { ok: false, error: "not-found" });
  }

  if (action === "release") {
    await store.deleteSeat(hash, deviceId);
    return out(200, { ok: true });
  }

  const until = Date.parse(lic.valid_until);
  if (lic.disabled) return out(403, { ok: false, error: "disabled" });
  if (!isFinite(until) || until <= now) return out(403, { ok: false, error: "contract-expired", contractUntil: lic.valid_until });

  if (action === "status") {
    const seats = await store.listSeats(hash);
    return out(200, { ok: true, org: lic.org, seats: { used: seats.length, max: lic.seats },
      mine: !!deviceId && seats.some((s) => s.device_id === deviceId),
      devices: seats.map((s) => ({ name: s.device_name, lastSeen: s.last_seen })), contractUntil: lic.valid_until });
  }

  /* activate = și reînnoirea lease-ului: același post, aceeași cale */
  const taken = await store.takeSeat(hash, deviceId, cleanName(b.deviceName));
  if (!taken.ok) {
    if (taken.error === "no-seats") {
      const seats = await store.listSeats(hash);
      return out(409, { ok: false, error: "no-seats", seats: { used: taken.used, max: lic.seats },
        devices: seats.map((s) => ({ name: s.device_name, lastSeen: s.last_seen })) });
    }
    return out(404, { ok: false, error: "not-found" });
  }
  const lease = Math.min(now + LEASE_DAYS * 864e5, until);
  const payload = { v: 1, h: hash.slice(0, 16), d: deviceId, plan: "enterprise", org: lic.org, seats: lic.seats,
    until: new Date(until).toISOString(), lease: new Date(lease).toISOString(), iat: new Date(now).toISOString() };
  const p64 = b64u(JSON.stringify(payload));
  const sig = await env.sign(p64);
  if (!sig) return out(503, { ok: false, error: "not-configured" });
  return out(200, { ok: true, plan: "enterprise", org: lic.org, ticket: p64 + "." + b64u(sig),
    seats: { used: taken.used, max: lic.seats }, leaseUntil: payload.lease, contractUntil: payload.until });
}

/* ---------- magazin în memorie: același contract ca Supabase (testele și simularea) ---------- */
export function memoryStore(licenses) {
  const lic = new Map(Object.entries(licenses || {}));
  const seats = new Map();     // hash -> Map(deviceId -> {device_id, device_name, first_seen, last_seen})
  const list = (h) => [...(seats.get(h) || new Map()).values()];
  return {
    _seats: seats,
    async getLicense(h) { return lic.get(h) || null; },
    async listSeats(h) { return list(h).sort((a, c) => String(c.last_seen).localeCompare(String(a.last_seen))); },
    async takeSeat(h, device, name) {
      const l = lic.get(h); if (!l) return { ok: false, error: "not-found" };
      const m = seats.get(h) || new Map(); seats.set(h, m);
      const stamp = new Date().toISOString();
      if (m.has(device)) { Object.assign(m.get(device), { last_seen: stamp, device_name: name }); return { ok: true, used: m.size }; }
      if (m.size >= l.seats) return { ok: false, error: "no-seats", used: m.size };
      m.set(device, { device_id: device, device_name: name, first_seen: stamp, last_seen: stamp });
      return { ok: true, used: m.size };
    },
    async deleteSeat(h, device) { const m = seats.get(h); if (m) m.delete(device); }
  };
}
