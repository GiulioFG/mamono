import { carta, cartaCreatura } from "../carte/carte.ts";
import type { CartaAiuto } from "../carte/modello.ts";
import {
  altro,
  basiInMano,
  COSTO_RITIRATA,
  DANNO_VELENO,
  dannoAtteso,
  esegui,
  manaPrevisto,
  MANA_RETE,
  possibili,
  PREMI,
  prendi,
  prepara,
  puoAttaccareOra,
  puoMuoversi,
  pvRimasti,
  type Azione,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "./regole.ts";

/**
 * L'avversario guidato dal gioco. Dà un punteggio a ogni mossa legale e fa la migliore, una alla
 * volta (così l'interfaccia può mostrarle una per una). Prima le mosse che non chiudono il turno e
 * valgono qualcosa (evocare, evolvere, aiuti, ritirata), poi l'attacco migliore; se non può
 * attaccare, passa.
 *
 * Dal 06/12/2026 tutto si paga con lo stesso mana, quindi ogni spesa toglie qualcosa all'attacco:
 * l'IA guarda UN passo avanti (`esegui` sulla mossa) e confronta l'attacco migliore prima e dopo.
 * Così non evoca una creatura con il mana che le serviva per colpire, a meno che la creatura valga
 * di più del colpo; e un attacco «potenzia» si prende da solo il mana che lei lascia.
 *
 * Tre livelli: 1 gioca onesto e ingenuo (spende il mana senza il passo avanti, niente ritirate,
 * niente aiuti «cattivi» come la sabbia o l'esca che trascina in campo); 2 usa tutto; 3 in più legge
 * i tipi (manda avanti chi colpisce la debolezza avversaria, ritira chi la subisce), riempie la
 * panchina e cura prima.
 *
 * Misurato col mana (06/12/2026, 240 duelli fra i mazzi iniziali, 3 KO): il 2 batte l'1 il 71%
 * delle volte, il 3 batte il 2 il 54% (chi gioca come «A» ne vince il 52% a parità di livello).
 * Prima del mana il livello 1 aveva solo «niente ritirate» e vinceva quanto il 2: è il passo
 * avanti che lo separa. Un duello dura 13-16 turni in tutto (7-8 a testa). La difficoltà vera
 * dell'avventura resta nei mazzi (`avventura/avversari.ts`): dal 06/12/2026 i premi da prendere
 * sono tre con tutti.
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

/** Quanto vale una creatura come attiva nel prossimo turno: quanto colpisce col mana che avrà, quanto regge. */
function valoreComeAttiva(s: StatoDuello, lato: Lato, ig: InGioco): number {
  const mana = manaPrevisto(s, lato);
  const pagabili = cartaCreatura(ig.carta).attacchi.filter((a) => a.costo <= mana);
  const colpo = Math.max(0, ...pagabili.map((a) => dannoAtteso(s, lato, a, ig)));
  return (pagabili.length ? 40 : 0) + colpo + pvRimasti(ig) / 3;
}

export function preparaIA(s: StatoDuello, lato: Lato, livello: Livello): StatoDuello {
  const g = s.giocatori[lato];
  // L'attiva gioca dal primo turno con poco mana: conta chi regge e chi colpisce subito.
  const punteggio = (i: number) => {
    const c = cartaCreatura(g.mano[i]);
    const economico = Math.min(...c.attacchi.map((a) => a.costo));
    return c.pv - economico * 15 + (livello === 3 ? Math.max(...c.attacchi.map((a) => a.danno)) / 2 : 0);
  };
  const ordinate = [...basiInMano(g)].sort((a, b) => punteggio(b) - punteggio(a));
  return prepara(s, lato, ordinate[0]);
}

/** Punti di un attacco (non un danno): il danno atteso più quello che l'attacco fa o costa oltre al danno. */
function valutaAttacco(s: StatoDuello, lato: Lato, indice: number): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const dif = av.attiva!;
  const a = cartaCreatura(att.carta).attacchi[indice];
  const danno = dannoAtteso(s, lato, a);
  const ko = danno >= pvRimasti(dif);
  // I premi che l'attacco fa prendere: l'attiva avversaria, più le creature della sua panchina che
  // non reggono il colpo alla panchina (lì niente debolezza né resistenza, come in `colpisci`). Con
  // la sola attiva l'IA non vedeva gli ultimi due premi presi in un colpo. Si vince anche lasciando
  // l'avversario senza creature in campo.
  const colpoSuaPanchina = a.effetti.reduce((n, e) => (e.e === "panchina-avversaria" ? n + e.quanto : n), 0);
  const cadonoSue = colpoSuaPanchina ? av.panchina.filter((ig) => pvRimasti(ig) <= colpoSuaPanchina).length : 0;
  const presi = (ko ? 1 : 0) + cadonoSue;
  const vince = (presi > 0 && presi >= PREMI - g.premiPresi) || (ko && cadonoSue === av.panchina.length);
  // Le creature che l'attacco manda KO di sicuro dalla propria parte (danno a sé senza moneta,
  // colpo alla propria panchina): ognuna è un premio all'avversario, che con quello può vincere.
  // Senza questo conto l'IA si faceva sconfiggere da sola pur di fare 20 danni.
  const cadeAttiva = a.effetti.some((e) => e.e === "danno-a-se" && !e.moneta && e.quanto >= pvRimasti(att));
  const colpoPanchina = a.effetti.reduce((n, e) => (e.e === "panchina-propria" ? n + e.quanto : n), 0);
  const cadePanchina = colpoPanchina ? g.panchina.filter((ig) => pvRimasti(ig) <= colpoPanchina).length : 0;
  // Anche il veleno regala un premio: arriva a fine turno, dopo l'attacco, e finisce quello che
  // resta (tolto il colpo certo a sé, aggiunta la cura dell'attacco). Non conta se l'attacco fa
  // vincere: il duello finisce prima della fine del turno. Senza questo l'IA avvelenata attaccava
  // e consegnava l'ultimo premio, quando ritirarsi la salvava.
  const aSe = a.effetti.reduce((n, e) => (e.e === "danno-a-se" && !e.moneta ? n + e.quanto : n), 0);
  const cura = a.effetti.reduce((n, e) => (e.e === "cura-se" ? n + e.quanto : n), 0);
  const cadeVeleno = att.veleno && !cadeAttiva && !vince && pvRimasti(att) + Math.min(att.danni, cura) - aSe <= DANNO_VELENO;
  const regalati = (cadeAttiva || cadeVeleno ? 1 : 0) + cadePanchina;
  const perde = (regalati > 0 && regalati >= PREMI - av.premiPresi) || ((cadeAttiva || cadeVeleno) && cadePanchina === g.panchina.length);
  // Vincere e perdere insieme è un pareggio: meglio di una sconfitta, peggio di quasi tutto il resto.
  let punti = danno + (ko ? 50 : 0) + (vince && !perde ? 200 : 0) - (perde ? (vince ? 100 : 300) : 0);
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
    // Un mana in meno il turno dopo vale circa una carta giocata in meno: costa, ma meno di un KO.
    if (e.e === "sovraccarico") punti -= 7 * e.quanto;
    if (e.e === "togli-mana") punti += e.moneta ? 4 : 8;
    if (e.e === "protezione") punti += 12;
    if (e.e === "cerca-base") punti += g.panchina.length < 3 ? 15 : 2;
    if (e.e === "pesca") punti += 5 * e.quante;
  }
  return punti;
}

/**
 * L'attacco migliore che `lato` può fare adesso, in punti (0 se non può attaccare). È il metro con
 * cui l'IA misura quanto le costa spendere mana prima di colpire.
 */
function attaccoMigliore(s: StatoDuello, lato: Lato): number {
  if (s.fase !== "turno" || s.diTurno !== lato || !puoAttaccareOra(s)) return 0;
  const g = s.giocatori[lato];
  const att = g.attiva;
  if (!att || !s.giocatori[altro(lato)].attiva || !puoMuoversi(att)) return 0;
  let meglio = 0;
  cartaCreatura(att.carta).attacchi.forEach((a, i) => {
    if (a.costo <= g.mana) meglio = Math.max(meglio, valutaAttacco(s, lato, i));
  });
  return meglio;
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
      return g.mano.length <= 5 && g.mazzo.length > 6 ? 25 : g.mano.length <= 2 && g.mazzo.length > 3 ? 30 : -1;
    case "rimescola-5":
      return g.mano.length <= 2 && g.mazzo.length > 8 ? 30 : -1;
    case "cura-30": {
      const soglia = livello === 3 ? 20 : 30;
      return mio && mio.danni >= soglia ? 40 + (b!.posto === "attiva" ? 10 : 0) : -1;
    }
    case "cura-tutto":
      // Costa anche mana nel turno dopo: solo quando c'è tanto da curare.
      return mio && mio.danni >= cartaCreatura(mio.carta).pv / 2 ? 35 : -1;
    case "guarisci":
      if (!att) return -1;
      if (att.stato === "addormentato" || att.stato === "paralizzato") return 55;
      if (att.stato === "confuso") return 40;
      return att.veleno ? 35 : -1;
    case "scambia": {
      if (!att || !mio) return -1;
      if (!puoMuoversi(att)) return 50;
      if (pvRimasti(att) <= 20 && pvRimasti(mio) > 40) return 30;
      if (livello === 3 && incastro(s, lato, mio) - incastro(s, lato, att) >= 50) return 40;
      return -1;
    }
    case "cerca-creatura": {
      const inMano = g.mano.filter((id) => carta(id).genere === "creatura").length;
      return inMano <= 1 || g.panchina.length < 2 ? 25 : -1;
    }
    case "mana-2": {
      // Conviene se col mana in più si gioca qualcosa che adesso non si può pagare.
      const dopo = g.mana - c.costo + MANA_RETE;
      const sblocca = g.mano.some((id, i) => i !== mossa.mano && carta(id).costo > g.mana - c.costo && carta(id).costo <= dopo);
      return sblocca ? 30 : -1;
    }
    case "togli-mana":
      if (livello === 1) return -1;
      return av.manaMassimo >= 3 ? 30 : 12;
    case "recupera-creatura": {
      const creature = g.mano.filter((id) => carta(id).genere === "creatura").length + g.panchina.length;
      return creature <= 1 ? 30 : -1;
    }
    case "richiama": {
      if (livello === 1 || !att || !puoMuoversi(att)) return -1;
      const dopo = esegui(s, lato, mossa);
      const bersaglio = dopo.giocatori[altro(lato)].attiva!;
      const mana = dopo.giocatori[lato].mana;
      const colpo = Math.max(0, ...cartaCreatura(att.carta).attacchi.filter((a) => a.costo <= mana).map((a) => dannoAtteso(dopo, lato, a)));
      if (colpo >= pvRimasti(bersaglio)) return 70;
      return cartaCreatura(bersaglio.carta).debolezza === cartaCreatura(att.carta).tipo && colpo > 0 ? 35 : -1;
    }
  }
}

/**
 * Quanto vale ritirarsi verso `mossa.panchina` (-1 = non farlo). Il livello 1 non si ritira mai: è
 * una delle cose che lo fanno ingenuo, anche quando ritirarsi lo salverebbe dal veleno.
 */
function valutaRitirata(s: StatoDuello, lato: Lato, mossa: Extract<Azione, { a: "ritirata" }>, livello: Livello): number {
  if (livello === 1) return -1;
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const nuova = g.panchina[mossa.panchina];
  const resta = g.mana - COSTO_RITIRATA;
  const pronta = (ig: InGioco, mana: number) => cartaCreatura(ig.carta).attacchi.some((a) => a.costo <= mana);
  const nuovaPronta = pronta(nuova, resta);
  let punti = -1;
  if (!pronta(att, g.mana) && nuovaPronta) punti = 35;
  if (pvRimasti(att) <= 20 && pvRimasti(nuova) > 40 && nuovaPronta) punti = 40;
  if (att.stato === "confuso" && nuovaPronta) punti = Math.max(punti, 30);
  if (livello === 3 && nuovaPronta && incastro(s, lato, nuova) - incastro(s, lato, att) >= 50) punti = Math.max(punti, 45);
  // Il veleno a fine turno finisce l'attiva e all'avversario manca un premio solo: restare, che si
  // attacchi o si passi, è perdere (lo dice anche `valutaAttacco`), e ritirarsi toglie il veleno.
  // Allora vale molto quali che siano i PV di chi entra (la regola sopra ne voleva più di 40, e
  // l'IA restava ad aspettare il veleno), purché chi entra regga il colpo che l'avversario potrà
  // darle nel suo turno: se no la sconfitta arriva solo un turno dopo. Anche così ritirarsi resta
  // meglio che perdere adesso, quindi vale poco ma non zero.
  if (att.veleno && pvRimasti(att) <= DANNO_VELENO && PREMI - av.premiPresi === 1) {
    const dopo = esegui(s, lato, mossa);
    const sua = dopo.giocatori[altro(lato)].attiva;
    const manaSuo = manaPrevisto(dopo, altro(lato));
    const colpo = sua
      ? Math.max(0, ...cartaCreatura(sua.carta).attacchi.filter((a) => a.costo <= manaSuo).map((a) => dannoAtteso(dopo, altro(lato), a)))
      : 0;
    punti = Math.max(punti, colpo < pvRimasti(nuova) ? 100 : 10);
  }
  return punti;
}

/** Quanto vale la mossa in sé, prima di guardare cosa toglie all'attacco. -1 = non farla. */
function valoreMossa(s: StatoDuello, lato: Lato, m: Azione, livello: Livello): number {
  const g = s.giocatori[lato];
  switch (m.a) {
    case "panchina": {
      // Senza panchina, un KO dell'attiva chiude la partita: la prima creatura in panchina vale molto.
      if (!g.panchina.length) return 55;
      const c = cartaCreatura(g.mano[m.mano]);
      return 30 - g.panchina.length * (livello === 3 ? 2 : 5) + c.pv / 10;
    }
    case "evolvi":
      return 60 + (m.posto === "attiva" ? 10 : 0);
    case "aiuto":
      return valutaAiuto(s, lato, m, livello);
    case "ritirata":
      return valutaRitirata(s, lato, m, livello);
    default:
      return -1;
  }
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

  // Ogni spesa si confronta con l'attacco che lascia: una mossa che toglie il colpo del turno
  // deve valere più del colpo. Il passo avanti è `esegui` stesso, quindi vale anche per la
  // ritirata verso un attaccante migliore o per la rete che sblocca un attacco più caro.
  const primaAttacco = attaccoMigliore(s, lato);
  let migliore: Azione | null = null;
  let punti = 0;
  for (const m of mosse) {
    if (m.a === "attacca" || m.a === "passa") continue;
    const base = valoreMossa(s, lato, m, livello);
    if (base <= 0) continue;
    // Il livello 1 è ingenuo: spende come gli viene, senza chiedersi se poi gli resta il colpo.
    const v = livello === 1 ? base : base + attaccoMigliore(esegui(s, lato, m), lato) - primaAttacco;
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
