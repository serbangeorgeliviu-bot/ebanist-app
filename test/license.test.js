/* Ebanist — le parti pure della licenza, senza browser e senza rete.
 *
 *   cd test && npm run test:license
 *
 * Qui dentro non si tocca Lemon Squeezy: si prova che le chiavi storiche
 * EBP- sono ritirate (D-81), il riconoscimento del formato, e la
 * decisione «sono Pro?» — che e la sola
 * riga di codice capace di togliere il lavoro a un falegname che ha
 * pagato, quindi merita di essere fissata da una prova.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

/* Il file e uno script classico per il browser (window.EBLicense) e la
   radice del repo si dichiara "type": "module": un require() diretto lo
   caricherebbe come ESM e tornerebbe vuoto. Si valuta il sorgente e si
   prende quello che ha appeso al globale. */
const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-license.js"), "utf8");
const L = new Function(SRC + "\nreturn globalThis.EBLicense;")();

describe("Chiavi storiche EBP — ritirate (D-81)", () => {
  test("una chiave EBP- ben formata e sconosciuta, non un formato valido", () => {
    for (const k of ["EBP-AB23-CD45-EF67", "ebpab23cd45ef67", "EBP-2222-2222-2222"])
      assert.strictEqual(L.keyKind(L.normalize(k)), "unknown", k);
  });
  test("il validatore e il sale non esistono piu nell'API", () => {
    for (const n of ["legacyValid", "legacyCheck", "isLegacyShape", "fnv1a32", "SALT", "ALPHA"])
      assert.strictEqual(L[n], undefined, n);
  });
});

describe("Riconoscimento del formato", () => {
  test("un UUID di Lemon Squeezy e 'ls'", () => {
    assert.strictEqual(L.keyKind("38b1460a-5104-4067-a91d-77b872934d51"), "ls");
    assert.strictEqual(L.keyKind("38B1460A-5104-4067-A91D-77B872934D51"), "ls");
  });
  test("qualsiasi altra cosa e 'unknown', non un formato indovinato", () => {
    for (const junk of ["", "ciao", "EBP-1234", "1234-5678", "sk-ant-xxxx"])
      assert.strictEqual(L.keyKind(junk), "unknown", junk);
  });
});

describe("La decisione «sono Pro?»", () => {
  const NOW = Date.parse("2026-09-06T12:00:00Z");
  const ls = o => Object.assign({ kind: "ls", key: "k", activated: true, status: "active", expiresAt: null }, o);

  test("nessuna licenza = gratuito", () => {
    assert.strictEqual(L.proFrom(null, NOW).pro, false);
    assert.strictEqual(L.proFrom({}, NOW).pro, false);
  });

  test("una licenza legacy rimasta in memoria non da Pro (D-81)", () => {
    assert.strictEqual(L.proFrom({ kind: "legacy", key: "EBP-…", valid: true, activated: true }, NOW).pro, false);
    assert.strictEqual(L.proFrom({ kind: "legacy", key: "EBP-…", valid: false }, NOW).pro, false);
    // Google Play: activ cât timp Play spune „active”, fără dată de expirare în client
    assert.strictEqual(L.proFrom({ kind: "play", key: "tok", status: "active", activated: true }, NOW).pro, true);
    assert.strictEqual(L.proFrom({ kind: "play", key: "tok", status: "active" }, NOW).reason, "play");
    assert.strictEqual(L.proFrom({ kind: "play", key: "tok", status: "gone" }, NOW).pro, false);
    assert.strictEqual(L.needsRecheck({ kind: "play", key: "tok", checkedAt: 0 }, NOW), false);
  });

  test("abbonamento in corso = Pro", () => {
    const r = L.proFrom(ls({ expiresAt: "2026-10-06T00:00:00Z" }), NOW);
    assert.deepStrictEqual(r, { pro: true, reason: "ok" });
  });

  test("scaduto da poco = Pro, in tolleranza", () => {
    /* Una carta rifiutata di venerdi sera non deve fermare l'officina di
       lunedi mattina. Quattordici giorni per accorgersene e rimediare. */
    const r = L.proFrom(ls({ expiresAt: "2026-09-01T00:00:00Z" }), NOW);
    assert.deepStrictEqual(r, { pro: true, reason: "grace" });
    assert.strictEqual(L.graceDaysLeft(ls({ expiresAt: "2026-09-01T00:00:00Z" }), NOW), 9);   // scadenza + 14 gg = 15/09, da NOW mancano 8,5 gg
  });

  test("il giorno dopo la tolleranza, e finita", () => {
    const day15 = "2026-08-22T11:00:00Z";      // 15 giorni prima di NOW
    assert.strictEqual(L.proFrom(ls({ expiresAt: day15 }), NOW).reason, "lapsed");
  });

  test("revocata dal server = gratuito subito, senza tolleranza", () => {
    assert.strictEqual(L.proFrom(ls({ status: "disabled" }), NOW).pro, false);
    assert.strictEqual(L.proFrom(ls({ status: "expired" }), NOW).pro, false);
  });

  test("«inactive» NON toglie il Pro", () => {
    /* Lemon Squeezy chiama «inactive» una chiave senza dispositivi
       attivi: e lo stato normale subito dopo un cambio di telefono, non
       una revoca. Confonderli vorrebbe dire spegnere il Pro a chi ha solo
       scollegato il vecchio iPhone. */
    assert.strictEqual(L.proFrom(ls({ status: "inactive" }), NOW).pro, true);
  });

  test("senza scadenza (acquisto unico) resta Pro", () => {
    assert.strictEqual(L.proFrom(ls({ expiresAt: null }), NOW).pro, true);
  });

  test("una licenza mai attivata non e Pro", () => {
    assert.strictEqual(L.proFrom(ls({ activated: false }), NOW).pro, false);
  });
});

describe("Ogni quanto si ricontrolla", () => {
  const NOW = Date.parse("2026-09-06T12:00:00Z");
  test("mai controllata → si controlla", () => {
    assert.strictEqual(L.needsRecheck({ kind: "ls", key: "k" }, NOW), true);
  });
  test("controllata ieri → si aspetta", () => {
    assert.strictEqual(L.needsRecheck({ kind: "ls", key: "k", checkedAt: NOW - 864e5 }, NOW), false);
  });
  test("controllata otto giorni fa → si ricontrolla", () => {
    assert.strictEqual(L.needsRecheck({ kind: "ls", key: "k", checkedAt: NOW - 8 * 864e5 }, NOW), true);
  });
  test("una licenza legacy non si ricontrolla: e ritirata, non c'e un server", () => {
    assert.strictEqual(L.needsRecheck({ kind: "legacy", key: "k", checkedAt: 0 }, NOW), false);
  });
});

describe("La risposta del server, ridotta a quello che si conserva", () => {
  test("attivazione riuscita", () => {
    const j = {
      activated: true, error: null,
      license_key: { id: 1, status: "active", key: "38b1460a-5104-4067-a91d-77b872934d51",
                     activation_limit: 3, activation_usage: 1, expires_at: "2026-10-06T14:15:07.000000Z" },
      instance: { id: "f90ec370-fd83-46a5-8bbd-44a241e78665", name: "Ebanist iPhone a1b2c3" },
      meta: { variant_id: 55, product_name: "Ebanist Pro", customer_email: "x@example.com" }
    };
    const lic = L.shapeFromResponse(j, null);
    assert.strictEqual(lic.kind, "ls");
    assert.strictEqual(lic.status, "active");
    assert.strictEqual(lic.instanceId, "f90ec370-fd83-46a5-8bbd-44a241e78665");
    assert.strictEqual(lic.expiresAt, "2026-10-06T14:15:07.000000Z");
    assert.strictEqual(lic.variantId, 55);
    assert.strictEqual(lic.email, "x@example.com");
    assert.ok(lic.activated);
    assert.ok(lic.checkedAt > 0);
    assert.strictEqual(L.proFrom(lic, Date.parse("2026-09-06T12:00:00Z")).pro, true);
  });

  test("una validazione senza instance non cancella quella che avevamo", () => {
    /* `validate` senza instance_id risponde `instance: null`: se lo si
       copiasse nella cache si perderebbe l'id, e la disattivazione da
       quel dispositivo non funzionerebbe piu. */
    const prev = { kind: "ls", key: "k", instanceId: "abc", instanceName: "iPhone", email: "x@y.z" };
    const lic = L.shapeFromResponse({ valid: true, license_key: { status: "active", key: "k", expires_at: null }, instance: null, meta: {} }, prev);
    assert.strictEqual(lic.instanceId, "abc");
    assert.strictEqual(lic.email, "x@y.z");
  });
});

describe("Abbonamenti Stripe (D-58)", () => {
  const NOW = Date.parse("2026-09-27T12:00:00Z");
  const st = o => Object.assign({ kind: "stripe", key: "sub_1AbCdEfGhIjKlMn", activated: true, status: "active", expiresAt: "2026-10-27T12:00:00Z", checkedAt: NOW }, o);

  test("un id sub_ e 'stripe', maiuscole e minuscole comprese, spazi tolti", () => {
    assert.strictEqual(L.keyKind("sub_1AbCdEfGhIjKlMn"), "stripe");
    assert.strictEqual(L.keyKind("  sub_1AbCdEfGhIjKlMn \n"), "stripe");
    assert.strictEqual(L.normalize(" sub_1AbCdEfGhIjKlMn "), "sub_1AbCdEfGhIjKlMn");
    assert.strictEqual(L.keyKind("sub_"), "unknown");
    assert.strictEqual(L.keyKind("cs_live_abc"), "unknown");
  });
  test("Enterprise (D-211): ent_ e un cod verificato dal server; isEnterprise cere Pro attivo + piano enterprise", () => {
    assert.strictEqual(L.keyKind("ent_Z9y8X7w6V5u4T3s2R1q0P9o8"), "stripe");
    assert.strictEqual(L.keyKind("ent_corto"), "unknown");
    const lic = L.shapeFromStripe({ ok: true, sub: "ent_Z9y8X7w6V5u4T3s2R1q0P9o8", status: "active", periodEnd: null, plan: "enterprise" }, null);
    assert.strictEqual(L.isEnterprise(lic), true);
    assert.strictEqual(L.isEnterprise(Object.assign({}, lic, { status: "disabled" })), false);
    assert.strictEqual(L.isEnterprise(Object.assign({}, lic, { plan: "comp" })), false);
    assert.strictEqual(L.isEnterprise(null), false);
  });
  test("codice Pro gratuito comp_ (D-63): verificato come gli altri da /api/pro", () => {
    assert.strictEqual(L.keyKind(" comp_A1b2C3d4E5f6G7h8J9k0L1m2 "), "stripe");
    assert.strictEqual(L.normalize(" comp_A1b2C3d4E5f6G7h8J9k0L1m2\n"), "comp_A1b2C3d4E5f6G7h8J9k0L1m2");
    assert.strictEqual(L.keyKind("comp_corto"), "unknown");
    const lic = L.shapeFromStripe({ ok: true, sub: "comp_A1b2C3d4E5f6G7h8J9k0L1m2", status: "active", periodEnd: null, plan: "comp" }, null);
    assert.deepStrictEqual(L.proFrom(lic, Date.parse("2030-01-01T00:00:00Z")), { pro: true, reason: "ok" });
  });
  test("attivo e nel periodo: Pro", () => {
    assert.deepStrictEqual(L.proFrom(st({}), NOW), { pro: true, reason: "ok" });
  });
  test("scaduto per Stripe: niente Pro", () => {
    assert.strictEqual(L.proFrom(st({ status: "expired" }), NOW).pro, false);
  });
  test("pagamento mai riuscito ('inactive'): niente Pro", () => {
    assert.strictEqual(L.proFrom(st({ status: "inactive" }), NOW).pro, false);
  });
  test("oltre il rinnovo senza risposta: tolleranza, poi basta", () => {
    assert.strictEqual(L.proFrom(st({ expiresAt: "2026-09-20T12:00:00Z" }), NOW).reason, "grace");
    assert.strictEqual(L.proFrom(st({ expiresAt: "2026-09-01T12:00:00Z" }), NOW).reason, "lapsed");
  });
  test("si ricontrolla ogni 7 giorni, e subito dopo il rinnovo (max una volta al giorno)", () => {
    assert.strictEqual(L.needsRecheck(st({}), NOW), false);
    assert.strictEqual(L.needsRecheck(st({ checkedAt: NOW - 8 * 864e5 }), NOW), true);
    assert.strictEqual(L.needsRecheck(st({ expiresAt: "2026-09-26T12:00:00Z", checkedAt: NOW - 2 * 864e5 }), NOW), true);
    assert.strictEqual(L.needsRecheck(st({ expiresAt: "2026-09-26T12:00:00Z", checkedAt: NOW - 3600e3 }), NOW), false);
  });
  test("la risposta di /api/pro diventa una licenza", () => {
    const lic = L.shapeFromStripe({ ok: true, sub: "sub_1AbCdEfGhIjKlMn", status: "active", periodEnd: "2026-10-27T12:00:00.000Z", plan: "yearly", email: "a@b.c" }, null);
    assert.strictEqual(lic.kind, "stripe");
    assert.strictEqual(lic.key, "sub_1AbCdEfGhIjKlMn");
    assert.strictEqual(lic.plan, "yearly");
    assert.strictEqual(lic.email, "a@b.c");
    /* una reverifica senza email non cancella quella che c'era */
    assert.strictEqual(L.shapeFromStripe({ ok: true, sub: lic.key, status: "active", periodEnd: null }, lic).email, "a@b.c");
  });
});

describe("Enterprise cu bilet (E2, D-224): isEnterprise cere starea verificată, lease și contract", () => {
  const NOW = Date.parse("2026-12-15T10:00:00Z"), DAY = 864e5;
  const lic = (extra) => Object.assign({ kind: "stripe", key: "ent_" + "A".repeat(26), status: "active", activated: true, plan: "enterprise", checkedAt: NOW }, extra);
  const st = (o) => Object.assign({ ok: true, ticket: "T1", leaseUntil: NOW + 10 * DAY, contractUntil: NOW + 100 * DAY }, o);
  test("cod fără bilet (D-212): Enterprise ca până acum, indiferent de starea din memorie", () => {
    L.entSet(null);
    assert.strictEqual(L.isEnterprise(lic(), NOW), true);
  });
  test("cu bilet: fără stare verificată = oprit; cu stare verificată a aceluiași bilet = pornit", () => {
    L.entSet(null);
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW), false);
    L.entSet(st());
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW), true);
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T2" }), NOW), false, "starea altui bilet nu se aplică");
  });
  test("lease sau contract trecut = oprit; verificarea eșuată (ok:false) nu lasă nicio stare", () => {
    L.entSet(st());
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW + 11 * DAY), false);
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW + 9 * DAY), true);
    L.entSet(st({ leaseUntil: NOW + 500 * DAY }));
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW + 101 * DAY), false);
    L.entSet({ ok: false, reason: "signature" });
    assert.strictEqual(L.entLast(), null);
    assert.strictEqual(L.isEnterprise(lic({ entTicket: "T1" }), NOW), false);
  });
  test("Pro nu depinde de bilet: lease expirat oprește Enterprise, nu și Pro", () => {
    L.entSet(null);
    const l = lic({ entTicket: "T1" });
    assert.strictEqual(L.proFrom(l, NOW).pro, true);
    assert.strictEqual(L.isEnterprise(l, NOW), false);
  });
  test("o licență non-Enterprise nu devine Enterprise printr-o stare din memorie", () => {
    L.entSet(st());
    assert.strictEqual(L.isEnterprise(lic({ plan: "monthly", entTicket: "T1" }), NOW), false);
    L.entSet(null);
  });
});
