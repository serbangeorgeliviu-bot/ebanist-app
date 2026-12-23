/* =====================================================================
   Ebanist Pro pe web — întrebarea la anulare (D-289)
   ---------------------------------------------------------------------
   Anularea se face la Link, nu la noi, iar Stripe nu primește motivul.
   Cine a oprit abonamentul primește un mesaj scurt, cu răspuns printr-o
   cifră, la info@ebanist.com. Textul nu se schimbă fără aprobarea lui
   Liviu.

   Cine primește: a oprit singur reînnoirea (`cancellation_requested`),
   cu cel puțin 2 ore și cel mult 10 zile în urmă.
   Cine NU: plată eșuată, rambursat, contestat, are alt abonament activ
   sau Founders, ori a primit deja un mesaj de la noi. Semnul e același
   cu al lui „Cum merge?” (D-285): un om primește UN mesaj, nu două.
   Restul regulilor (la îndoială nu se trimite, semnul înainte de
   trimitere, numai cifre în jurnal) sunt cele din _followup.js.
   ===================================================================== */
import { planOf, lifetimePlan } from "./_stripe.js";
import { DAY, quiet, langOf, countryOf, markOf, list, moneyBack } from "./_followup.js";

export const MIN_AGE = 7200, MAX_AGE = 10 * DAY;

export const ASK = {
  ro: { subject: "O întrebare despre Ebanist", text: `Salut,

Sunt George, creatorul Ebanist. Am văzut că ai oprit abonamentul Pro. E în regulă, nu se mai reînnoiește și nu trebuie să faci nimic.

M-ar ajuta mult să știu de ce. Răspunde la acest e-mail doar cu cifra:

1 – mi-a trebuit numai pentru un proiect
2 – e prea scump pentru cât îl folosesc
3 – îmi lipsește ceva
4 – e greu de folosit sau m-am blocat
5 – ceva nu a mers bine
6 – alt motiv

Dacă ai timp de un rând în plus, spune-mi ce ți-a lipsit sau unde te-ai oprit.

Mulțumesc că l-ai încercat!

George
Ebanist · ebanist.com

E un singur mesaj, nu un newsletter.` },
  en: { subject: "A question about Ebanist", text: `Hi,

I'm George, the creator of Ebanist. I saw that you stopped your Pro subscription. That's fine: it won't renew, and there's nothing you need to do.

It would help me a lot to know why. Just reply to this email with the number:

1 – I only needed it for one project
2 – it's too expensive for how much I use it
3 – something is missing
4 – it's hard to use, or I got stuck
5 – something didn't work properly
6 – another reason

If you have time for one more line, tell me what was missing or where you stopped.

Thank you for trying it!

George
Ebanist · ebanist.com

This is a single message, not a newsletter.` },
  it: { subject: "Una domanda su Ebanist", text: `Ciao,

sono George, il creatore di Ebanist. Ho visto che hai disattivato l'abbonamento Pro. Va bene così: non si rinnova più e non devi fare nulla.

Mi aiuterebbe molto sapere il perché. Rispondi a questa email anche solo con il numero:

1 – mi serviva solo per un progetto
2 – costa troppo per quanto lo uso
3 – mi manca qualcosa
4 – è difficile da usare o mi sono bloccato
5 – qualcosa non ha funzionato bene
6 – un altro motivo

Se hai tempo per una riga in più, dimmi che cosa ti è mancato o dove ti sei fermato.

Grazie per averlo provato!

George
Ebanist · ebanist.com

È un solo messaggio, non una newsletter.` },
  fr: { subject: "Une question sur Ebanist", text: `Bonjour,

Je suis George, le créateur d'Ebanist. J'ai vu que vous avez arrêté votre abonnement Pro. Pas de souci : il ne se renouvellera pas et vous n'avez rien à faire.

Cela m'aiderait beaucoup de savoir pourquoi. Répondez à cet e-mail avec le numéro, tout simplement :

1 – je n'en avais besoin que pour un projet
2 – c'est trop cher pour l'usage que j'en fais
3 – il me manque quelque chose
4 – c'est difficile à utiliser ou je suis resté bloqué
5 – quelque chose n'a pas bien fonctionné
6 – une autre raison

Si vous avez le temps d'ajouter une ligne, dites-moi ce qui vous a manqué ou où vous vous êtes arrêté.

Merci de l'avoir essayé !

George
Ebanist · ebanist.com

C'est un seul message, pas une newsletter.` },
  de: { subject: "Eine Frage zu Ebanist", text: `Hallo,

ich bin George, der Entwickler von Ebanist. Ich habe gesehen, dass Sie Ihr Pro-Abo beendet haben. Das ist in Ordnung: Es verlängert sich nicht mehr, und Sie müssen nichts weiter tun.

Es würde mir sehr helfen, den Grund zu kennen. Antworten Sie auf diese E-Mail einfach mit der Nummer:

1 – ich brauchte es nur für ein Projekt
2 – es ist zu teuer für das, was ich damit mache
3 – mir fehlt etwas
4 – es ist schwer zu bedienen oder ich kam nicht weiter
5 – etwas hat nicht richtig funktioniert
6 – ein anderer Grund

Wenn Sie Zeit für eine weitere Zeile haben: Was hat gefehlt, oder wo sind Sie stehen geblieben?

Danke, dass Sie es ausprobiert haben!

George
Ebanist · ebanist.com

Es ist eine einzige Nachricht, kein Newsletter.` },
  es: { subject: "Una pregunta sobre Ebanist", text: `Hola:

Soy George, el creador de Ebanist. He visto que has cancelado la suscripción Pro. No pasa nada: ya no se renueva y no tienes que hacer nada.

Me ayudaría mucho saber por qué. Responde a este correo solo con el número:

1 – solo lo necesitaba para un proyecto
2 – es demasiado caro para lo que lo uso
3 – me falta algo
4 – es difícil de usar o me quedé atascado
5 – algo no funcionó bien
6 – otro motivo

Si tienes tiempo para una línea más, dime qué te faltó o dónde te quedaste.

¡Gracias por probarlo!

George
Ebanist · ebanist.com

Es un único mensaje, no un boletín.` },
  pl: { subject: "Pytanie o Ebanist", text: `Cześć,

jestem George, twórca Ebanist. Widzę, że subskrypcja Pro została przez Ciebie wyłączona. W porządku: nie odnowi się i nie musisz nic robić.

Bardzo pomogłoby mi, gdybym wiedział dlaczego. Odpowiedz na tę wiadomość samą cyfrą:

1 – potrzebuję go tylko do jednego projektu
2 – jest za drogi jak na to, ile go używam
3 – czegoś mi brakuje
4 – jest trudny w obsłudze albo coś mnie zatrzymało
5 – coś nie działało dobrze
6 – inny powód

Jeśli masz czas na jedno zdanie więcej, napisz, czego zabrakło albo na czym stanęło.

Dziękuję za wypróbowanie!

George
Ebanist · ebanist.com

To jedna wiadomość, a nie newsletter.` }
};

/* null = i se poate scrie; altfel motivul pentru care nu. „old” și „renewing”
   nu se numără la săriți: sunt toți ceilalți abonați. */
export function skipCancel(s, t) {
  if (!planOf(s)) return "other-product";
  if (!s.canceled_at) return "renewing";
  const age = t - s.canceled_at;
  if (age > MAX_AGE) return "old";
  if (!s.cancellation_details || s.cancellation_details.reason !== "cancellation_requested") return "not-by-customer";
  return age < MIN_AGE ? "too-soon" : null;
}

/* dry = numai numără, nu pune semne și nu trimite */
export async function runCancel({ key, store, send, now = Date.now(), dry = false }) {
  const sum = { found: 0, sent: 0, ready: 0, skipped: {} };
  const skip = why => { sum.skipped[why] = (sum.skipped[why] || 0) + 1; };
  if (!dry && quiet(now)) { skip("quiet-day"); return sum; }
  const t = Math.floor(now / 1000);

  /* Stripe nu filtrează după data anulării: se citesc toate abonamentele */
  const people = [], keeps = new Set();
  for (const s of await list("subscriptions?status=all&limit=100&expand[]=data.customer", key)) {
    const why = skipCancel(s, t), c = s.customer, email = c && typeof c === "object" && !c.deleted && c.email;
    if (why === "renewing" && email && ["active", "trialing", "past_due"].includes(s.status)) keeps.add(markOf(email));
    if (why === "renewing" || why === "old" || why === "other-product") continue;
    sum.found++;
    if (why) { skip(why); continue; }
    if (!email) { skip("no-email"); continue; }
    people.push({ customer: c.id, email, lang: langOf(c.preferred_locales, countryOf(c)) });
  }
  if (!people.length) return sum;

  /* a trecut la Founders: nu a plecat */
  for (const s of await list("checkout/sessions?status=complete&limit=100&expand[]=data.line_items&expand[]=data.customer", key)) {
    if (s.mode !== "payment" || s.payment_status !== "paid" || !lifetimePlan(s)) continue;
    for (const e of [s.customer && s.customer.email, s.customer_details && s.customer_details.email]) if (e) keeps.add(markOf(e));
  }

  for (const p of people) {
    try {
      const mark = markOf(p.email);
      if (keeps.has(mark)) { skip("still-pro"); continue; }
      if (await store.get(mark)) { skip("already"); continue; }
      const back = await moneyBack(p.customer, key);
      if (back !== false) { skip(back ? "refunded" : "unverified"); continue; }
      if (dry) { sum.ready++; continue; }
      const w = await store.setJSON(mark, { at: new Date(now).toISOString(), ask: "cancel" }, { onlyIfNew: true });
      if (!w || w.modified !== true) { skip("already"); continue; }
      const res = await send(p.email, ASK[p.lang], mark);
      if (res === "refused") { await store.delete(mark); skip("mail-refused"); continue; }
      sum.sent++;
    } catch (e) { skip("error"); }          // semnul rămâne: mai bine niciun mesaj decât două
  }
  return sum;
}
