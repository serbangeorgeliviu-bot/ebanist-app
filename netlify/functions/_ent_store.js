/* Magazinul Supabase al contractelor Enterprise (E2, D-224), comun pentru /api/ent și /api/pro.
   Cheia `service_role` stă numai în Netlify (SUPABASE_SERVICE_ROLE_KEY); fără ea magazinul nu există (null) și
   rămâne doar codul din D-212 (ENTERPRISE_CODES). Tabelele: supabase/migrations/20261215_ent_licenses.sql. */
const SB_URL = "https://drefnfezicawljkfsqsm.supabase.co";

export function supabaseStore() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  const base = (process.env.SUPABASE_URL || SB_URL).replace(/\/+$/, "") + "/rest/v1";
  const H = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  const q = encodeURIComponent;
  const rest = async (path, init) => {
    const r = await fetch(base + path, Object.assign({ headers: H }, init));
    if (!r.ok) throw new Error("supabase-" + r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };
  return {
    async getLicense(h) { const r = await rest("/ent_licenses?code_hash=eq." + q(h) + "&select=org,seats,valid_until,disabled&limit=1"); return r && r[0] || null; },
    async listSeats(h) { return (await rest("/ent_seats?code_hash=eq." + q(h) + "&select=device_id,device_name,last_seen&order=last_seen.desc")) || []; },
    async takeSeat(h, device, name) { return rest("/rpc/ent_take_seat", { method: "POST", body: JSON.stringify({ p_hash: h, p_device: device, p_name: name }) }); },
    async deleteSeat(h, device) { await rest("/ent_seats?code_hash=eq." + q(h) + "&device_id=eq." + q(device), { method: "DELETE" }); }
  };
}
