import { carta, cartaCreatura, tipoEnergia } from "../carte/carte.ts";
import type { Attacco, CartaAiuto } from "../carte/modello.ts";
import {
  altro,
  basiInMano,
  dannoAtteso,
  energieMancanti,
  esegui,
  possibili,
  prendi,
  prepara,
  puoMuoversi,
  puoPagare,
  pvRimasti,
  type Azione,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "./regole.ts";

/**
 * L'avversario guidato dal gioco. Nessuna ricerca in avanti: dà un punteggio a ogni mossa legale
 * e fa la migliore, una alla volta (così l'interfaccia può mostrarle una per una). Prima tutte le
 * mosse che non chiudono il turno e valgono qualcosa (panchina, evoluzioni, energia, aiuti,
 * ritirata), poi l'attacco migliore; se non può attaccare, passa.
 *
 * Tre livelli: 1 gioca onesto e un po' ingenuo (niente ritirate, niente aiuti «cattivi» come
 * togliere energie o trascinare in campo); 2 usa tutto; 3 in più legge i tipi (manda avanti chi
 * colpisce la debolezza avversaria, ritira chi la subisce, prepara in panchina la risposta),
 * riempie la panchina e cura prima.
 *
 * Misurato (dicembre 2026, 504 duelli per livello fra mazzi diversi): contro il livello 2 l'1 vince
 * il 55%, il 2 il 53%, il 3 il 54%. Cioè il livello cambia COME gioca, quasi niente QUANTO vince:
 * in questo gioco pesano il mazzo, la mano e le monete. La difficoltà dell'avventura sta quindi
 * nei mazzi e nei premi da prendere (`avventura/avversari.ts`), non qui.
 * Deterministico: niente Math.random, gli stessi stati danno le stesse mosse.
 */
export type Livello = 1 | 2 | 3;

/**
 * Livello 3: quanto conviene `ig` in campo contro l'attiva avversaria, solo per i tipi. Positivo
 * se la colpisce sulla debolezza o le resiste; negativo nel caso opposto. Punti, non danni.
 */
function incastro(s: StatoDuello, lato: Lato, ig: InGioco): number {
  const dif = s.giocatori[altro(lato)].attiva;
  if (!dif) return 0;
  const mia = cartaCreatura(ig.carta);
  const sua = cartaCreatura(dif.carta);
  let v = 0;
  if (sua.debolezza === mia.tipo) v += 35;
  if (sua.resistenza === mia.tipo) v -= 15;
  if (mia.debolezza === sua.tipo) v -= 35;
  if (mia.resistenza === sua.tipo) v += 15;
  return v;
}

function attacchiPagabili(ig: InGioco): Attacco[] {
  return cartaCreatura(ig.carta).attacchi.filter((a) => puoPagare(ig.energie, a.costo));
}

/** Quanto vale una creatura come attiva: può già attaccare? quanto regge? quanto colpisce? */
function valoreComeAttiva(s: StatoDuello, lato: Lato, ig: InGioco): number {
  const pagabili = attacchiPagabili(ig);
  const colpo = Math.max(0, ...pagabili.map((a) => dannoAtteso(s, lato, a, ig)));
  return (pagabili.length ? 40 : 0) + colpo + pvRimasti(ig) / 3 + ig.energie.length * 6;
}

export function preparaIA(s: StatoDuello, lato: Lato, livello: Livello): StatoDuello {
  const g = s.giocatori[lato];
  const basi = basiInMano(g);
  const punteggio = (i: number) => {
    const c = cartaCreatura(g.mano[i]);
    const economico = Math.min(...c.attacchi.map((a) => a.costo.length));
    return c.pv - economico * 15 - c.ritirata * 3;
  };
  const ordinate = [...basi].sort((a, b) => punteggio(b) - punteggio(a));
  const quante = livello === 1 ? 2 : livello === 2 ? 3 : 5;
  return prepara(s, lato, ordinate[0], ordinate.slice(1, 1 + quante));
}

function valutaEnergia(s: StatoDuello, lato: Lato, mossa: Extract<Azione, { a: "energia" }>, livello: Livello): number {
  const g = s.giocatori[lato];
  const ig = prendi(g, mossa.posto)!;
  const c = cartaCreatura(ig.carta);
  const tipo = tipoEnergia(g.mano[mossa.mano]);
  const dopo = [...ig.energie, g.mano[mossa.mano]];
  const attiva = mossa.posto === "attiva";
  let punti = tipo === c.tipo ? 5 : 0;
  const sblocca = c.attacchi.some((a) => !puoPagare(ig.energie, a.costo) && puoPagare(dopo, a.costo));
  const avvicina = c.attacchi.some((a) => energieMancanti(dopo, a.costo).length < energieMancanti(ig.energie, a.costo).length);
  const extra = c.attacchi.some((a) => a.effetti.some((e) => e.e === "per-energia-extra") && puoPagare(ig.energie, a.costo));
  if (sblocca) punti += attiva ? 70 : 45;
  else if (avvicina) punti += attiva ? 35 : 25;
  else if (extra) punti += 15;
  else punti -= 10;
  // Un'energia su chi sta per andare KO è un'energia buttata.
  if (attiva && pvRimasti(ig) <= 20) punti -= 20;
  // Il 3 carica chi in campo andrebbe meglio dell'attiva di adesso: la risposta è pronta prima.
  if (livello === 3 && !attiva && g.attiva && incastro(s, lato, ig) > incastro(s, lato, g.attiva)) punti += 12;
  return punti;
}

function valutaAiuto(s: StatoDuello, lato: Lato, mossa: Extract<Azione, { a: "aiuto" }>, livello: Livello): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const c = carta(g.mano[mossa.mano]) as CartaAiuto;
  const b = mossa.bersaglio;
  const mio = b?.posto !== undefined ? prendi(g, b.posto) : null;
  const att = g.attiva;
  switch (c.effetto) {
    case "pesca-2":
      return g.mano.length <= 5 && g.mazzo.length > 8 ? 25 : g.mano.length <= 2 && g.mazzo.length > 3 ? 30 : -1;
    case "rimescola-7":
      return g.mano.length <= 3 && g.mazzo.length > 10 ? 30 : -1;
    case "cura-30": {
      const soglia = livello === 3 ? 20 : 30;
      return mio && mio.danni >= soglia ? 40 + (b!.posto === "attiva" ? 10 : 0) : -1;
    }
    case "cura-tutto":
      return mio && mio.danni >= cartaCreatura(mio.carta).pv / 2 && mio.energie.length <= 1 ? 45 : -1;
    case "guarisci":
      if (!att) return -1;
      if (att.stato === "addormentato" || att.stato === "paralizzato") return 55;
      if (att.stato === "confuso") return 40;
      return att.veleno ? 35 : -1;
    case "scambia": {
      if (!att || !mio) return -1;
      const bloccata = !puoMuoversi(att);
      const nuovaPronta = attacchiPagabili(mio).length > 0;
      if ((bloccata || !attacchiPagabili(att).length) && nuovaPronta) return 50;
      if (pvRimasti(att) <= 20 && pvRimasti(mio) > 40) return 30;
      if (livello === 3 && nuovaPronta && incastro(s, lato, mio) - incastro(s, lato, att) >= 50) return 45;
      return -1;
    }
    case "cerca-base":
      return g.panchina.length < 3 ? 30 : -1;
    case "recupera-energie":
      return !s.energiaGiocata && !g.mano.some((id) => carta(id).genere === "energia") ? 30 : -1;
    case "recupera-creatura": {
      const creature = g.mano.filter((id) => carta(id).genere === "creatura").length + g.panchina.length;
      return creature <= 1 ? 30 : -1;
    }
    case "rimuovi-energia": {
      if (livello === 1 || b?.avversario === undefined) return -1;
      const suo = prendi(av, b.avversario)!;
      if (b.avversario === "attiva") return suo.energie.length >= 2 ? 45 : 30;
      return 15;
    }
    case "richiama": {
      if (livello === 1 || !att || !puoMuoversi(att)) return -1;
      const dopo = esegui(s, lato, mossa);
      const bersaglio = dopo.giocatori[altro(lato)].attiva!;
      const colpo = Math.max(0, ...attacchiPagabili(att).map((a) => dannoAtteso(dopo, lato, a)));
      if (colpo >= pvRimasti(bersaglio)) return 70;
      return cartaCreatura(bersaglio.carta).debolezza === cartaCreatura(att.carta).tipo && colpo > 0 ? 35 : -1;
    }
  }
}

function valutaRitirata(s: StatoDuello, lato: Lato, mossa: Extract<Azione, { a: "ritirata" }>, livello: Livello): number {
  if (livello === 1) return -1;
  const g = s.giocatori[lato];
  const att = g.attiva!;
  const nuova = g.panchina[mossa.panchina];
  const costo = cartaCreatura(att.carta).ritirata;
  const nuovaPronta = attacchiPagabili(nuova).length > 0;
  let punti = -1;
  if (!attacchiPagabili(att).length && nuovaPronta) punti = 35;
  if (pvRimasti(att) <= 20 && pvRimasti(nuova) > 40 && nuovaPronta) punti = 40;
  if (att.stato === "confuso" && nuovaPronta) punti = Math.max(punti, 30);
  if (livello === 3 && nuovaPronta && incastro(s, lato, nuova) - incastro(s, lato, att) >= 50) punti = Math.max(punti, 45);
  return punti > 0 ? punti - costo * 6 : -1;
}

function valutaAttacco(s: StatoDuello, lato: Lato, indice: number): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const dif = av.attiva!;
  const a = cartaCreatura(att.carta).attacchi[indice];
  const danno = dannoAtteso(s, lato, a);
  let punti = danno + (danno >= pvRimasti(dif) ? 50 : 0);
  for (const e of a.effetti) {
    if (e.e === "condizione") punti += (e.condizione === "avvelenato" ? dif.veleno : dif.stato === e.condizione) ? 0 : e.moneta ? 6 : 12;
    if (e.e === "panchina-avversaria") punti += e.quanto * av.panchina.length * 0.6;
    if (e.e === "panchina-propria") punti -= e.quanto * g.panchina.length * 0.6;
    if (e.e === "cura-se") punti += Math.min(att.danni, e.quanto) / 2;
    if (e.e === "danno-a-se") {
      const peso = e.moneta ? 0.5 : 1;
      punti -= e.quanto * peso * 0.5;
      if (!e.moneta && e.quanto >= pvRimasti(att) && danno < pvRimasti(dif)) punti -= 100;
    }
    if (e.e === "scarta-energia") punti -= 8 * e.quante;
    if (e.e === "scarta-energia-avversaria") punti += dif.energie.length ? 8 : 0;
    if (e.e === "protezione") punti += 12;
    if (e.e === "cerca-base") punti += g.panchina.length < 3 ? 15 : 2;
    if (e.e === "pesca") punti += 5 * e.quante;
  }
  return punti;
}

/** La prossima mossa dell'avversario (deve toccare a lui: turno o promozione). */
export function mossaIA(s: StatoDuello, lato: Lato, livello: Livello): Azione {
  const mosse = possibili(s, lato);
  if (!mosse.length) throw new Error("Non tocca all'avversario.");

  if (s.fase === "promozione") {
    const g = s.giocatori[lato];
    const valorePromozione = (i: number) =>
      valoreComeAttiva(s, lato, g.panchina[i]) + (livello === 3 ? incastro(s, lato, g.panchina[i]) : 0);
    return mosse.reduce((meglio, m) =>
      m.a === "promuovi" && meglio.a === "promuovi" && valorePromozione(m.panchina) > valorePromozione(meglio.panchina)
        ? m
        : meglio,
    );
  }

  let migliore: Azione | null = null;
  let punti = 0;
  for (const m of mosse) {
    let v = -1;
    if (m.a === "panchina") v = 30 - s.giocatori[lato].panchina.length * (livello === 3 ? 2 : 5);
    else if (m.a === "evolvi") v = 60 + (m.posto === "attiva" ? 10 : 0);
    else if (m.a === "energia") v = valutaEnergia(s, lato, m, livello);
    else if (m.a === "aiuto") v = valutaAiuto(s, lato, m, livello);
    else if (m.a === "ritirata") v = valutaRitirata(s, lato, m, livello);
    if (v > punti) {
      migliore = m;
      punti = v;
    }
  }
  if (migliore) return migliore;

  let attacco: Azione | null = null;
  let meglio = -60;
  for (const m of mosse) {
    if (m.a !== "attacca") continue;
    const v = valutaAttacco(s, lato, m.attacco);
    if (v > meglio) {
      attacco = m;
      meglio = v;
    }
  }
  return attacco ?? { a: "passa" };
}

/**
 * Fa giocare all'avversario tutto il suo turno (o la sua promozione) in un colpo solo. Serve ai
 * test e alle simulazioni; l'interfaccia invece chiama `mossaIA` una mossa alla volta.
 */
export function turnoIA(s0: StatoDuello, lato: Lato, livello: Livello): StatoDuello {
  let s = s0;
  for (let passi = 0; passi < 60; passi++) {
    if (!possibili(s, lato).length) return s;
    const turno = s.turno;
    s = esegui(s, lato, mossaIA(s, lato, livello));
    if (s.turno !== turno || s.fase === "fine") return s;
  }
  return esegui(s, lato, { a: "passa" });
}
