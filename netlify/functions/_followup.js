/* =====================================================================
   Ebanist Pro pe web — e-mailul „Cum merge?” (D-285)
   ---------------------------------------------------------------------
   Un singur mesaj, la 5 zile după plată, cu răspuns la info@ebanist.com.
   Textul a fost aprobat de Liviu (23.12.2026); nu se schimbă fără el.

   Cine primește: abonament Ebanist Pro `active` sau Founders plătit, cu
   vechimea între 5 și 10 zile (fereastra acoperă o rulare ratată).
   Cine NU: anulat (chiar dacă perioada plătită mai curge), restant,
   rambursat, contestat, fără adresă, sau căruia i s-a scris deja.

   Reguli:
   — La îndoială nu se trimite: Stripe nu răspunde despre rambursare sau
     magazia de semne nu merge → omul e sărit azi, se reia mâine.
   — Semnul „i s-a scris” se pune ÎNAINTE de trimitere, atomic. Se șterge
     numai dacă Resend a refuzat limpede. Se ține amprenta adresei, nu
     adresa.
   — Stripe notează anularea la sfârșit de perioadă în `cancel_at`, cu
     `cancel_at_period_end:false`: se citesc amândouă.
   — În jurnal și în rezumat ajung numai cifre, niciodată adrese.
   ===================================================================== */
import { createHash } from "node:crypto";
import { stripe, planOf, lifetimePlan } from "./_stripe.js";

export const DAY = 86400, FROM_DAYS = 5, TO_DAYS = 10;
export const REPLY_TO = "info@ebanist.com";
/* 25–26 decembrie și 1 ianuarie nu se scrie nimănui; fereastra ajunge. */
const QUIET = ["12-25", "12-26", "01-01"];
export const quiet = now => QUIET.includes(new Date(now).toISOString().slice(5, 10));

export const MAIL = {
  ro: { subject: "Cum merge cu Ebanist?", text: `Salut,

Sunt George, creatorul Ebanist. Ai Pro de câteva zile și voiam să-ți mulțumesc încă o dată și să te întreb direct: cum merge?

Dacă te-ai blocat undeva, îți lipsește ceva sau o cotă nu ți se pare în regulă, răspunde la acest e-mail. Spune-mi în două rânduri ce mobilă faci și unde te-ai oprit. O poză sau o captură de ecran ajută mult.

Dacă totul merge bine, nu trebuie să faci nimic. Spor la lucru!

George
Ebanist · ebanist.com

Ți-am scris pentru că ai Ebanist Pro. E un singur mesaj, nu un newsletter.` },
  en: { subject: "How is it going with Ebanist?", text: `Hi,

I'm George, the creator of Ebanist. You've had Pro for a few days, and I wanted to thank you once more and ask you directly: how is it going?

If you got stuck somewhere, something is missing or a dimension doesn't look right, just reply to this email. Tell me in a couple of lines what furniture you make and where you stopped. A photo or a screenshot helps a lot.

If everything is going well, there's nothing you need to do. Enjoy your work!

George
Ebanist · ebanist.com

I'm writing because you have Ebanist Pro. This is a single message, not a newsletter.` },
  it: { subject: "Come va con Ebanist?", text: `Ciao,

sono George, il creatore di Ebanist. Hai Pro da qualche giorno e volevo ringraziarti ancora una volta e chiederti direttamente: come va?

Se ti sei bloccato da qualche parte, ti manca qualcosa o una quota non ti torna, rispondi a questa email. Dimmi in due righe che mobili fai e dove ti sei fermato. Una foto o uno screenshot aiutano molto.

Se va tutto bene, non devi fare nulla. Buon lavoro!

George
Ebanist · ebanist.com

Ti ho scritto perché hai Ebanist Pro. È un solo messaggio, non una newsletter.` },
  fr: { subject: "Comment ça se passe avec Ebanist ?", text: `Bonjour,

Je suis George, le créateur d'Ebanist. Vous avez Pro depuis quelques jours ; je voulais vous remercier encore une fois et vous demander directement : comment ça se passe ?

Si vous êtes bloqué quelque part, s'il vous manque quelque chose ou si une cote vous semble fausse, répondez à cet e-mail. Dites-moi en deux lignes quels meubles vous faites et où vous vous êtes arrêté. Une photo ou une capture d'écran aide beaucoup.

Si tout va bien, vous n'avez rien à faire. Bon travail !

George
Ebanist · ebanist.com

Je vous écris parce que vous avez Ebanist Pro. C'est un seul message, pas une newsletter.` },
  de: { subject: "Wie läuft es mit Ebanist?", text: `Hallo,

ich bin George, der Entwickler von Ebanist. Sie haben Pro seit ein paar Tagen, und ich möchte mich noch einmal bedanken und Sie direkt fragen: Wie läuft es?

Wenn Sie irgendwo nicht weiterkommen, Ihnen etwas fehlt oder ein Maß nicht zu stimmen scheint, antworten Sie einfach auf diese E-Mail. Schreiben Sie mir in zwei Zeilen, welche Möbel Sie bauen und wo Sie stehen geblieben sind. Ein Foto oder ein Screenshot hilft sehr.

Wenn alles gut läuft, müssen Sie nichts tun. Gutes Gelingen!

George
Ebanist · ebanist.com

Ich schreibe Ihnen, weil Sie Ebanist Pro haben. Es ist eine einzige Nachricht, kein Newsletter.` },
  es: { subject: "¿Qué tal con Ebanist?", text: `Hola:

Soy George, el creador de Ebanist. Tienes Pro desde hace unos días y quería darte las gracias una vez más y preguntarte directamente: ¿qué tal va?

Si te has atascado en algo, te falta algo o una medida no te cuadra, responde a este correo. Cuéntame en dos líneas qué muebles haces y dónde te has quedado. Una foto o una captura de pantalla ayuda mucho.

Si todo va bien, no tienes que hacer nada. ¡Buen trabajo!

George
Ebanist · ebanist.com

Te escribo porque tienes Ebanist Pro. Es un único mensaje, no un boletín.` },
  pl: { subject: "Jak idzie z Ebanist?", text: `Cześć,

jestem George, twórca Ebanist. Masz Pro od kilku dni i chcę jeszcze raz podziękować oraz zapytać wprost: jak idzie?

Jeśli coś Cię zatrzymało, czegoś brakuje albo jakiś wymiar wygląda na błędny, po prostu odpowiedz na tę wiadomość. Napisz w dwóch zdaniach, jakie meble robisz i na czym stanęło. Zdjęcie lub zrzut ekranu bardzo pomaga.

Jeśli wszystko działa dobrze, nie musisz nic robić. Udanej pracy!

George
Ebanist · ebanist.com

Piszę, ponieważ masz Ebanist Pro. To jedna wiadomość, a nie newsletter.` }
};

/* adresa de facturare din România → română (Liviu, 23.12.2026: mulți au browserul
   în engleză); altfel prima limbă a clientului pe care o avem; altfel engleză */
export function langOf(locales, country) {
  if (String(country || "").toUpperCase() === "RO") return "ro";
  for (const l of [].concat(locales || [])) {
    const k = String(l || "").slice(0, 2).toLowerCase();
    if (MAIL[k]) return k;
  }
  return "en";
}
export const countryOf = o => (o && o.address && o.address.country) || "";
export const markOf = email => "f-" + createHash("sha256").update(String(email).trim().toLowerCase()).digest("hex").slice(0, 40);

/* null = se poate scrie; altfel motivul pentru care nu */
export function skipSub(s) {
  if (!planOf(s)) return "other-product";
  if (s.cancel_at || s.cancel_at_period_end || s.canceled_at || s.ended_at) return "cancelled";
  return s.status === "active" ? null : "not-active";
}

export async function list(path, key) {
  const out = [];
  let after = "";
  for (let i = 0; i < 20; i++) {
    const r = await stripe(path + (after ? "&starting_after=" + after : ""), key);
    if (r.status !== 200 || !r.body || !Array.isArray(r.body.data)) throw new Error("stripe-" + r.status);
    out.push(...r.body.data);
    if (!r.body.has_more || !r.body.data.length) break;
    after = encodeURIComponent(r.body.data[r.body.data.length - 1].id);
  }
  return out;
}

/* false = plătit și nerambursat; true = bani înapoi sau contestație; null = nu se poate ști */
export async function moneyBack(customer, key) {
  const r = await stripe("payment_intents?limit=20&expand[]=data.latest_charge&customer=" + encodeURIComponent(customer), key);
  if (r.status !== 200 || !r.body || !Array.isArray(r.body.data)) return null;
  let paid = false;
  for (const p of r.body.data) {
    const c = p.latest_charge;
    if (p.status !== "succeeded") continue;
    if (!c || typeof c !== "object") return null;
    if (c.refunded || c.amount_refunded > 0 || c.disputed) return true;
    paid = true;
  }
  return paid ? false : null;
}

/* dry = numai numără, nu pune semne și nu trimite */
export async function run({ key, store, send, now = Date.now(), dry = false }) {
  const sum = { found: 0, sent: 0, ready: 0, skipped: {} };
  const skip = why => { sum.skipped[why] = (sum.skipped[why] || 0) + 1; };
  if (!dry && quiet(now)) { skip("quiet-day"); return sum; }

  const t = Math.floor(now / 1000);
  const range = "created[gte]=" + (t - TO_DAYS * DAY) + "&created[lte]=" + (t - FROM_DAYS * DAY);
  const people = [];
  for (const s of await list("subscriptions?status=all&limit=100&expand[]=data.customer&" + range, key)) {
    sum.found++;
    const why = skipSub(s), c = s.customer;
    if (why) { skip(why); continue; }
    if (!c || typeof c !== "object" || c.deleted || !c.email) { skip("no-email"); continue; }
    people.push({ customer: c.id, email: c.email, lang: langOf(c.preferred_locales, countryOf(c)) });
  }
  for (const s of await list("checkout/sessions?status=complete&limit=100&expand[]=data.line_items&expand[]=data.customer&" + range, key)) {
    if (s.mode !== "payment" || s.payment_status !== "paid" || !lifetimePlan(s)) continue;
    sum.found++;
    const c = s.customer && typeof s.customer === "object" ? s.customer : null;
    const email = (c && c.email) || (s.customer_details && s.customer_details.email);
    if (!c || !email) { skip("no-email"); continue; }
    people.push({ customer: c.id, email, lang: langOf([s.locale].concat(c.preferred_locales || []), countryOf(c) || countryOf(s.customer_details)) });
  }

  for (const p of people) {
    try {
      const mark = markOf(p.email);
      if (await store.get(mark)) { skip("already"); continue; }
      const back = await moneyBack(p.customer, key);
      if (back !== false) { skip(back ? "refunded" : "unverified"); continue; }
      if (dry) { sum.ready++; continue; }
      const w = await store.setJSON(mark, { at: new Date(now).toISOString() }, { onlyIfNew: true });
      if (!w || w.modified !== true) { skip("already"); continue; }
      const res = await send(p.email, MAIL[p.lang], mark);
      if (res === "refused") { await store.delete(mark); skip("mail-refused"); continue; }
      sum.sent++;
    } catch (e) { skip("error"); }          // semnul rămâne: mai bine niciun mesaj decât două
  }
  return sum;
}

/* „Ebanist <pro@ebanist.com>” → „George · Ebanist <pro@ebanist.com>” */
export function fromGeorge(from) {
  const m = /<([^<>]+)>/.exec(String(from || ""));
  return "George · Ebanist <" + (m ? m[1] : String(from || "").trim()) + ">";
}
export async function resend(to, m, mark) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": mark },
    body: JSON.stringify({ from: fromGeorge(process.env.PRO_MAIL_FROM), to: [to], reply_to: REPLY_TO, subject: m.subject, text: m.text })
  });
  if (r.ok) return "sent";
  if (r.status >= 400 && r.status < 500) return "refused";
  throw new Error("mail-" + r.status);
}
export async function openStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "ebanist-pro-followup", consistency: "strong" });
}
export const configured = () => !!(process.env.STRIPE_SECRET_KEY && process.env.RESEND_API_KEY && process.env.PRO_MAIL_FROM);
