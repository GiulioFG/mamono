import { carta, eBase } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { CartaAiuto, Via } from "../carte/modello.ts";
import { COLPO_MINIMO, DANNO_FIONDA, MANO_ZAINO, PESCA_TACCUINO, TRAMONTO_DAL_GIRO } from "../carte/numeri.ts";
import {
  altro,
  basiInMano,
  bersagliAttacco,
  costoAttacco,
  DANNO_VELENO,
  dannoAtteso,
  esegui,
  manaPrevisto,
  MANA_RETE,
  possibili,
  POSTI_PANCHINA,
  PREMI,
  prendi,
  prepara,
  puoAttaccareOra,
  puoMuoversi,
  pvRimasti,
  rallentamentoBloccato,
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
 * Tutto si paga con lo stesso mana, quindi ogni spesa toglie qualcosa all'attacco: l'IA guarda UN
 * passo avanti (`esegui` sulla mossa) e confronta l'attacco migliore prima e dopo. Così non evolve
 * col mana che le serviva per colpire, a meno che la forma nuova valga di più del colpo.
 *
 * Dal 06/12/2026 (brief delle vie, §11) sa evolvere: per ogni forma che può pagare guarda quanti
 * colpi le servono per mandare KO l'attiva avversaria, quanti colpi suoi regge e cosa fa il suo
 * effetto su QUEL tavolo (`valoreForma`), e dà il 15% in più alla via del suo `piano`. Prima di
 * pescare guarda il mazzo (`scorta`): a mazzo vuoto si perde, e una carta pescata in più è un turno
 * in meno. Per le misure c'è anche l'IA a via fissa, che evolve solo nella via del piano. Niente
 * monete: i danni che prevede sono esatti (`calcolaColpo`).
 *
 * Tre livelli: 1 gioca onesto e ingenuo (spende il mana senza il passo avanti, niente ritirate,
 * niente aiuti «cattivi» come la sabbia, la nebbia o l'esca); 2 usa tutto; 3 in più legge i tipi
 * (manda avanti chi colpisce la debolezza avversaria, ritira chi la subisce), riempie la panchina
 * e cura prima. Tutti e tre, se una mossa vince il duello subito, fanno quella.
 *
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
  const mia = forma(ig.carta);
  const sua = forma(dif.carta);
  let v = 0;
  if (sua.debolezza === mia.tipo) v += 35;
  if (sua.resistenza === mia.tipo) v -= 15;
  if (mia.debolezza === sua.tipo) v -= 35;
  if (mia.resistenza === sua.tipo) v += 15;
  return v;
}

/** Quanto vale una creatura come attiva nel prossimo turno: se può attaccare, quanto colpisce, quanto regge. */
function valoreComeAttiva(s: StatoDuello, lato: Lato, ig: InGioco): number {
  const pronta = costoAttacco(s, lato, ig) <= manaPrevisto(s, lato);
  return (pronta ? 40 + dannoAtteso(s, lato, ig) : 0) + pvRimasti(ig) / 3;
}

export function preparaIA(s: StatoDuello, lato: Lato, livello: Livello): StatoDuello {
  const g = s.giocatori[lato];
  // L'attiva gioca dal primo turno con poco mana: conta chi regge e chi colpisce subito.
  const punteggio = (i: number) => {
    const c = forma(g.mano[i]);
    return c.pv - c.attacco.costo * 15 + (livello === 3 ? c.attacco.danno / 2 : 0);
  };
  const ordinate = [...basiInMano(g)].sort((a, b) => punteggio(b) - punteggio(a));
  return prepara(s, lato, ordinate[0]);
}

/**
 * Il turno entro cui un duello lungo è finito: tre giri dopo l'inizio del Tramonto, quando ogni
 * attacco fa già 90 in più e le creature cadono in un colpo. Il mazzo deve bastare fin lì: è
 * l'orizzonte con cui l'IA decide se può permettersi di pescare (brief delle vie, §7 e §11). Non
 * è la durata media ma quella dei duelli lunghi, perché è in quelli che il mazzo finisce: con due
 * giri invece di tre i mazzi si vuotavano di più (misurato nel passo B). Se il Tramonto si sposta,
 * l'orizzonte lo segue da solo.
 */
const ORIZZONTE = 2 * (TRAMONTO_DAL_GIRO + 3);

/**
 * Quanto costa, in punti, togliere dal mazzo una carta che servirebbe a pescare prima della fine:
 * più di qualunque carta in mano, perché quella carta è un turno in meno prima di perdere.
 */
const PREZZO_CARTA_DI_TROPPO = 25;

/**
 * Quante carte `lato` può togliere dal mazzo, oltre alla pesca di ogni turno, senza restare a secco
 * prima dell'`ORIZZONTE`: le carte del mazzo meno le pesche dei suoi turni che mancano fin lì. Zero
 * o meno vuol dire che ogni carta tolta adesso anticipa la sconfitta a mazzo vuoto. Passato
 * l'orizzonte il duello non è finito per forza: si tengono comunque le pesche dei prossimi due
 * turni, se no l'IA crederebbe di avere carte da buttare proprio quando il mazzo sta finendo.
 */
function scorta(s: StatoDuello, lato: Lato): number {
  const prossimo = s.fase === "turno" && s.diTurno === lato ? s.turno + 2 : s.turno + 1;
  const fine = Math.max(ORIZZONTE, prossimo + 2);
  const pesche = Math.floor((fine - prossimo) / 2) + 1;
  return s.giocatori[lato].mazzo.length - pesche;
}

/**
 * Quanto vale togliere `quante` carte dal mazzo (pescarle, cercarle, metterle in panchina):
 * `perCarta` punti ciascuna finché la `scorta` regge, e un prezzo per ognuna oltre. Il brief (§7):
 * «pescare ha un prezzo», e prima l'IA pescava a prescindere (+5 a carta).
 */
function valorePesca(s: StatoDuello, lato: Lato, quante: number, perCarta: number): number {
  if (quante <= 0) return 0;
  const libere = Math.max(0, Math.min(quante, scorta(s, lato)));
  return libere * perCarta - (quante - libere) * PREZZO_CARTA_DI_TROPPO;
}

/**
 * Quanti colpi servono per togliere `pv` PV. Il colpo conta almeno `COLPO_MINIMO`, come nelle
 * regole: senza, contro un muro che riduce tutto il conto andrebbe all'infinito.
 */
function colpiPer(pv: number, colpo: number): number {
  return Math.max(1, Math.ceil(pv / Math.max(COLPO_MINIMO, colpo)));
}

/** Quanti colpi conta al massimo la tenuta di una forma: oltre, il Tramonto la butta giù comunque. */
const TENUTA_MASSIMA = 5;

/**
 * Quanto vale `ig` se fosse la forma `id`, in punti, contro l'attiva avversaria di adesso: è il
 * metro con cui l'IA sceglie fra le forme (brief delle vie, §11: i danni, i colpi che regge,
 * l'effetto).
 *
 * Non somma danni e PV alla cieca: conta i COLPI. Quanti ne servono per mandare KO l'avversaria
 * (100 punti divisi per i colpi: un KO in un colpo vale 100, in due 50) e quanti ne regge prima di
 * cadere (fino a `TENUTA_MASSIMA`). Così 10 danni in più valgono tanto solo quando fanno saltare un
 * colpo, come al tavolo. L'effetto entra nello stesso conto, dove si può: la Corazza e il Rigenera
 * tolgono danni a ogni colpo subito, il Veleno e il Contraccolpo ne aggiungono a ogni giro, Sonno,
 * Gelo e Peso fanno saltare colpi avversari (al massimo uno ogni due, per le regole contro le
 * catene); gli altri valgono punti, come in `valutaAttacco`. In panchina il colpo conta la metà: lì
 * la forma servirà dopo, contro un'attiva che non si conosce.
 */
function valoreForma(s: StatoDuello, lato: Lato, ig: InGioco, id: string, attiva: boolean): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const dif = av.attiva;
  const ipotetica: InGioco = { ...ig, carta: id, veleno: false, stato: null };
  const f = forma(id);
  const pv = pvRimasti(ipotetica);
  if (!dif) return 15 * Math.min(TENUTA_MASSIMA, pv / 40);
  const e = f.attacco.effetto;
  const suo = forma(dif.carta).attacco.effetto;
  let colpo = dannoAtteso(s, lato, ipotetica, dif);
  let subito = dannoAtteso(s, altro(lato), dif, ipotetica);
  let punti = 0;
  // Le riduzioni contano solo se l'avversaria non le sfonda.
  const riduce = (quanto: number) => (suo?.e === "sfondamento" ? subito : Math.max(COLPO_MINIMO, subito - quanto));
  switch (e?.e) {
    case "furia":
      // Al primo colpo subito diventa vera: da lì in poi fa il danno in più.
      if (!ipotetica.danni) colpo += e.danno / 2;
      break;
    case "grazia":
      if (pvRimasti(dif) * 2 > forma(dif.carta).pv) colpo += e.danno / 2;
      break;
    case "contraccolpo":
      colpo += e.quanto;
      break;
    case "condizione":
      if (e.condizione === "avvelenato") colpo += dif.veleno ? 0 : 2 * DANNO_VELENO;
      else subito *= e.condizione === "addormentato" ? 0.6 : 0.8;
      break;
    case "corazza":
    case "rigenera":
      subito = riduce(e.quanto);
      break;
    case "gelo":
    case "peso": {
      // Fa saltare un colpo se l'attacco avversario non si paga più con un mana in meno.
      const morde = costoAttacco(s, altro(lato), dif) > manaPrevisto(s, altro(lato)) - e.mana;
      if (morde && !rallentamentoBloccato(s, altro(lato))) subito *= 0.7;
      else punti += 4;
      break;
    }
    case "sovraccarico":
      punti -= 7 * e.mana;
      break;
    case "panchina":
      punti += av.panchina.length ? e.quanto * 0.6 : 0;
      break;
    case "radici":
      punti += 4;
      break;
    case "richiamo":
      punti += av.panchina.some((x) => pvRimasti(x) <= colpo) ? 25 : av.panchina.length ? 8 : 0;
      break;
    case "regressione":
      punti += forma(dif.carta).fase > 0 ? 15 + 15 * forma(dif.carta).fase : 0;
      break;
    case "colpisci-e-torna":
      punti += g.panchina.length ? 8 : 0;
      break;
    case "furto":
      punti += av.mano.some((x) => carta(x).genere === "aiuto") ? 8 : 0;
      break;
    case "studio":
      punti += valorePesca(s, lato, Math.max(0, e.finche - g.mano.length), 5);
      break;
    case "pesca":
      punti += valorePesca(s, lato, e.quante, 5);
      break;
    case "chiamata":
      punti += g.panchina.length < POSTI_PANCHINA && g.mazzo.some(eBase) ? valorePesca(s, lato, 1, 12) : 0;
      break;
    default:
      break;
  }
  const servono = colpiPer(pvRimasti(dif), colpo);
  const regge = colpiPer(pv, subito);
  return (attiva ? 100 : 50) / servono + 15 * Math.min(regge, TENUTA_MASSIMA) + punti;
}

/**
 * Punti di un attacco (non un danno): il danno sull'attiva (o su chi il Richiamo porta in campo),
 * i premi che fa prendere o che regala, e quello che l'effetto fa oltre al danno.
 */
function valutaAttacco(s: StatoDuello, lato: Lato, bersaglio: number | undefined): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const e = forma(att.carta).attacco.effetto;
  const richiamata = e?.e === "richiamo" && bersaglio !== undefined;
  const dif = richiamata ? av.panchina[bersaglio] : av.attiva!;
  const danno = dannoAtteso(s, lato, att, dif);
  const ko = danno >= pvRimasti(dif);
  // I premi che l'attacco fa prendere: il difensore, più la creatura della panchina che non regge
  // il colpo alla panchina. Si vince anche lasciando l'avversario senza creature in campo.
  const cadeSua = e?.e === "panchina" && bersaglio !== undefined && pvRimasti(av.panchina[bersaglio]) <= e.quanto ? 1 : 0;
  const presi = (ko ? 1 : 0) + cadeSua;
  const restanoSue = 1 + av.panchina.length - presi;
  const vince = presi > 0 && (presi >= PREMI - g.premiPresi || restanoSue <= 0);
  // I premi che l'attacco regala: il contraccolpo del difensore, e il veleno a fine turno (che
  // non arriva se l'attaccante torna in panchina o se l'attacco fa vincere).
  const contro = dif.contraccolpo && dif.contraccolpo.fino >= s.turno && !richiamata ? dif.contraccolpo.quanto : 0;
  const cura = e?.e === "rigenera" ? e.quanto : 0;
  const pvDopo = Math.min(forma(att.carta).pv, pvRimasti(att) - contro + cura);
  const torna = e?.e === "colpisci-e-torna" && bersaglio !== undefined;
  const cadeVeleno = att.veleno && !torna && !vince && pvDopo > 0 && pvDopo <= DANNO_VELENO;
  const regalati = pvDopo <= 0 || cadeVeleno ? 1 : 0;
  const perde = regalati > 0 && (regalati >= PREMI - av.premiPresi || g.panchina.length === 0);
  // Vincere e perdere insieme è un pareggio: meglio di una sconfitta, peggio di quasi tutto il resto.
  let punti = danno + (ko ? 50 : 0) + (vince && !perde ? 200 : 0) - (perde ? (vince ? 100 : 300) : 0);
  const amuleto = dif.amuletoFino !== undefined && dif.amuletoFino >= s.turno;
  switch (e?.e) {
    case "condizione":
      if (ko || amuleto) break;
      if (e.condizione === "avvelenato") punti += dif.veleno ? 0 : 12;
      else if (e.condizione === "addormentato") punti += dif.stato === "addormentato" || dif.dormitaAlTurno === s.turno - 1 ? 0 : 25;
      else punti += dif.stato ? 0 : 15;
      break;
    case "panchina":
      if (bersaglio !== undefined) punti += e.quanto * 0.6 + cadeSua * 40;
      break;
    case "sovraccarico":
      // Un mana in meno il turno dopo vale circa una carta giocata in meno: costa, ma meno di un KO.
      punti -= 7 * e.mana;
      break;
    case "corazza":
    case "contraccolpo":
      punti += 12;
      break;
    case "rigenera":
      punti += Math.min(att.danni, e.quanto) / 2;
      break;
    case "gelo":
    case "peso":
      punti += rallentamentoBloccato(s, altro(lato)) ? 0 : 8;
      break;
    case "radici":
      punti += ko ? 0 : 5;
      break;
    case "regressione":
      if (!ko && !amuleto && forma(dif.carta).fase > 0 && dif.regreditaAlTurno !== s.turno - 2) punti += 10 + 10 * forma(dif.carta).fase;
      break;
    case "colpisci-e-torna":
      if (torna) {
        const entra = g.panchina[bersaglio];
        punti += (pvRimasti(entra) - pvRimasti(att)) / 5 + (att.veleno || att.stato ? 10 : 0);
      }
      break;
    case "furto":
      punti += bersaglio !== undefined ? 10 : 0;
      break;
    case "studio":
      punti += vince ? 0 : valorePesca(s, lato, Math.max(0, e.finche - g.mano.length), 5);
      break;
    case "pesca":
      punti += vince ? 0 : valorePesca(s, lato, e.quante, 5);
      break;
    case "chiamata":
      punti += !vince && g.panchina.length < POSTI_PANCHINA && g.mazzo.some(eBase) ? valorePesca(s, lato, 1, 15) : 0;
      break;
    default:
      break;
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
  if (!att || !s.giocatori[altro(lato)].attiva || !puoMuoversi(att) || costoAttacco(s, lato) > g.mana) return 0;
  return Math.max(0, ...bersagliAttacco(s, lato).map((b) => valutaAttacco(s, lato, b)));
}

/**
 * Lente: quanto vale rimettere le prime carte del mazzo in quest'ordine rispetto a lasciarle come
 * sono. Prima le basi se mancano creature, poi le leggendarie, poi gli aiuti.
 */
function valoreOrdine(s: StatoDuello, lato: Lato, ordine: number[]): number {
  const g = s.giocatori[lato];
  const creature = g.mano.filter((id) => carta(id).genere === "creatura").length + g.panchina.length;
  const v = (id: string) => (eBase(id) ? (creature < 3 ? 10 : 4) : carta(id).genere === "creatura" ? 8 : 5);
  const pesa = (o: number[]) => o.reduce((t, k, i) => t + (o.length - i) * v(g.mazzo[k]), 0);
  return pesa(ordine) - pesa(ordine.map((_, i) => i));
}

function valutaAiuto(s: StatoDuello, lato: Lato, mossa: Extract<Azione, { a: "aiuto" }>, livello: Livello): number {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const c = carta(g.mano[mossa.mano]) as CartaAiuto;
  const b = mossa.bersaglio;
  const mio = b?.posto !== undefined ? prendi(g, b.posto) : null;
  const att = g.attiva;
  const effettoSuo = av.attiva ? forma(av.attiva.carta).attacco.effetto?.e : undefined;
  switch (c.effetto) {
    case "pesca-2": {
      // Con la mano vuota si pesca volentieri, ma mai oltre la scorta del mazzo (vedi `scorta`).
      const voglia = g.mano.length <= 2 ? 15 : g.mano.length <= 4 ? 12 : 0;
      return voglia ? valorePesca(s, lato, PESCA_TACCUINO, voglia) : -1;
    }
    case "zaino": {
      const quante = MANO_ZAINO - (g.mano.length - 1);
      return quante >= 2 ? valorePesca(s, lato, quante, 12) : -1;
    }
    case "rimescola": {
      const creature = g.mano.filter((id) => carta(id).genere === "creatura").length;
      return creature === 0 && g.panchina.length < 2 && g.mano.length >= 3 ? 20 : -1;
    }
    case "cura": {
      const soglia = livello === 3 ? 30 : 40;
      return mio && mio.danni >= soglia ? 40 + (b!.posto === "attiva" ? 10 : 0) : -1;
    }
    case "cura-tutto":
      // Costa anche mana nel turno dopo: solo quando c'è tanto da curare.
      return mio && mio.danni >= forma(mio.carta).pv / 2 ? 35 : -1;
    case "guarisci":
      if (!att) return -1;
      if (att.stato === "addormentato") return 55;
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
      // La creatura cercata esce dal mazzo: come una carta pescata, avvicina il mazzo vuoto.
      const inMano = g.mano.filter((id) => carta(id).genere === "creatura").length;
      return inMano <= 1 || g.panchina.length < 2 ? valorePesca(s, lato, 1, 25) : -1;
    }
    case "mana-2": {
      // Conviene se col mana in più si gioca qualcosa che adesso non si può pagare (non un'evoluzione).
      const prima = g.mana - c.costo;
      const dopo = prima + MANA_RETE;
      const sblocca =
        g.mano.some((id, i) => i !== mossa.mano && carta(id).costo > prima && carta(id).costo <= dopo) ||
        (!!att && puoAttaccareOra(s) && costoAttacco(s, lato) > prima && costoAttacco(s, lato) <= dopo);
      return sblocca ? 30 : -1;
    }
    case "lente": {
      const guadagno = valoreOrdine(s, lato, b!.ordine!);
      return guadagno > 0 ? 5 + guadagno : -1;
    }
    case "ancora":
      return effettoSuo === "richiamo" ? 20 : -1;
    case "amuleto":
      return effettoSuo === "condizione" || effettoSuo === "regressione" || effettoSuo === "radici" ? 20 : -1;
    case "scudo": {
      if (!att || !av.attiva || livello === 1) return -1;
      return dannoAtteso(s, altro(lato), av.attiva, att) >= 40 ? 20 : -1;
    }
    case "fionda": {
      // Il KO in panchina dà un premio, e se è l'ultimo che manca la Fionda vince il duello: vale
      // più di qualunque altra mossa. `mossaIA` la fa già prima di guardare i punti (la prova con
      // `esegui`), ma il punteggio lo dice lo stesso: prima valeva 60 anche allora, e un'evoluzione
      // o un attacco le passavano davanti (revisione della fase 1).
      const ig = prendi(av, b!.avversario!)!;
      if (pvRimasti(ig) > DANNO_FIONDA) return 10;
      return g.premiPresi + 1 >= PREMI ? 300 : 60;
    }
    case "seme":
      // Anche la base del Seme esce dal mazzo (vedi `scorta`).
      return g.panchina.length < POSTI_PANCHINA ? valorePesca(s, lato, 1, 35 - g.panchina.length * 5) : -1;
    case "tamburo":
      // Il passo avanti dice da solo se i 30 in più valgono il mana; l'ingenuo non ci pensa. Le
      // regole lo offrono solo se dopo resta il mana per l'attacco, ma l'attacco può non servire
      // (uno che regala l'ultimo premio vale 0 in `attaccoMigliore`): allora il Tamburo è una
      // carta rara buttata, e non si gioca (revisione della fase 1).
      if (livello === 1) return -1;
      return attaccoMigliore(esegui(s, lato, mossa), lato) > 0 ? 1 : -1;
    case "togli-mana":
      if (livello === 1) return -1;
      return av.manaMassimo >= 3 ? 30 : 12;
    case "nebbia":
      if (livello === 1) return -1;
      return av.mano.length >= 3 ? 25 : 10;
    case "recupera-creatura": {
      const creature = g.mano.filter((id) => carta(id).genere === "creatura").length + g.panchina.length;
      return creature <= 1 ? 30 : -1;
    }
    case "richiama": {
      if (livello === 1 || !att || !puoMuoversi(att)) return -1;
      const dopo = esegui(s, lato, mossa);
      const bersaglio = dopo.giocatori[altro(lato)].attiva!;
      const colpo = costoAttacco(dopo, lato) <= dopo.giocatori[lato].mana ? dannoAtteso(dopo, lato) : 0;
      if (colpo >= pvRimasti(bersaglio)) return 70;
      return forma(bersaglio.carta).debolezza === forma(att.carta).tipo && colpo > 0 ? 35 : -1;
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
  const resta = g.mana - 1;
  const pronta = (ig: InGioco, mana: number) => costoAttacco(s, lato, ig) <= mana;
  const nuovaPronta = pronta(nuova, resta);
  let punti = -1;
  if (!pronta(att, g.mana) && nuovaPronta) punti = 35;
  if (pvRimasti(att) <= 20 && pvRimasti(nuova) > 40 && nuovaPronta) punti = 40;
  if (att.stato === "confuso" && nuovaPronta) punti = Math.max(punti, 30);
  if (livello === 3 && nuovaPronta && incastro(s, lato, nuova) - incastro(s, lato, att) >= 50) punti = Math.max(punti, 45);
  // Il veleno a fine turno finisce l'attiva e all'avversario manca un premio solo: restare è
  // perdere, e ritirarsi toglie il veleno. Vale molto purché chi entra regga il colpo che
  // l'avversario potrà darle nel suo turno: se no la sconfitta arriva solo un turno dopo.
  if (att.veleno && pvRimasti(att) <= DANNO_VELENO && PREMI - av.premiPresi === 1) {
    const dopo = esegui(s, lato, mossa);
    const sua = dopo.giocatori[altro(lato)].attiva;
    const colpo = sua && costoAttacco(dopo, altro(lato), sua) <= manaPrevisto(dopo, altro(lato)) ? dannoAtteso(dopo, altro(lato)) : 0;
    punti = Math.max(punti, colpo < pvRimasti(nuova) ? 100 : 10);
  }
  return punti;
}

/**
 * Quanto conta in più la via del piano dello sfidante (brief delle vie, §11): il 15% basta perché
 * gli sfidanti evolvano nel loro piano da metà a due terzi delle volte, e lascia spazio alla forma
 * migliore quando il tavolo la chiede.
 */
export const BONUS_PIANO = 0.15;

/**
 * Quanto vale evolvere: la forma nuova contro quella di adesso (`valoreForma`), più una spinta
 * fissa (una forma evoluta è comunque un passo avanti). La forma nuova vale il `BONUS_PIANO` in più
 * se è della via del piano: così una palestra Control sceglie Control anche quando un'altra via è
 * appena meglio, ma non quando è molto peggio. Con `fissa` le altre vie non si prendono affatto:
 * è l'IA delle misure (brief §14), che deve giocare una via sola anche quando non le conviene.
 */
function valutaEvoluzione(s: StatoDuello, lato: Lato, m: Extract<Azione, { a: "evolvi" }>, piano: Via | undefined, fissa: boolean): number {
  const via = forma(m.forma).via;
  if (fissa && piano && via !== piano) return -1;
  const ig = prendi(s.giocatori[lato], m.posto)!;
  const attiva = m.posto === "attiva";
  const nuova = valoreForma(s, lato, ig, m.forma, attiva) * (piano && via === piano ? 1 + BONUS_PIANO : 1);
  return 20 + nuova - valoreForma(s, lato, ig, ig.carta, attiva);
}

/** Quanto vale la mossa in sé, prima di guardare cosa toglie all'attacco. -1 = non farla. */
function valoreMossa(s: StatoDuello, lato: Lato, m: Azione, livello: Livello, piano: Via | undefined, fissa: boolean): number {
  const g = s.giocatori[lato];
  switch (m.a) {
    case "panchina": {
      // Senza panchina, un KO dell'attiva chiude la partita: la prima creatura in panchina vale molto.
      if (!g.panchina.length) return 55;
      const c = forma(g.mano[m.mano]);
      if (c.leggendaria) return 60;
      return 30 - g.panchina.length * (livello === 3 ? 2 : 5) + c.pv / 10;
    }
    case "evolvi":
      return valutaEvoluzione(s, lato, m, piano, fissa);
    case "aiuto":
      return valutaAiuto(s, lato, m, livello);
    case "ritirata":
      return valutaRitirata(s, lato, m, livello);
    default:
      return -1;
  }
}

/** Quanto vale tenere una carta in mano: per la Nebbia si scarta quella che vale meno. */
function valoreInMano(id: string): number {
  const c = carta(id);
  if (c.genere === "creatura") return c.leggendaria ? 60 : 20 + c.pv / 10;
  return 10 + c.costo * 5;
}

/**
 * Una spesa che serve alla panchina e non all'attiva: evolvere chi aspetta, o evocare quando in
 * panchina c'è già qualcuno (la prima creatura no: senza, un KO chiude la partita).
 */
function perLaPanchina(s: StatoDuello, lato: Lato, m: Azione): boolean {
  if (m.a === "evolvi") return m.posto !== "attiva";
  return m.a === "panchina" && s.giocatori[lato].panchina.length > 0;
}

/**
 * La prossima mossa dell'avversario (deve toccare a lui: turno, promozione o scarto). `piano` è la
 * via che preferisce (`Avversario.piano`): le sue forme valgono il `BONUS_PIANO` in più. Con
 * `fissa` evolve solo in quella via: serve alle misure delle vie (brief §14), non agli sfidanti.
 * Prima di dare punti guarda se una mossa vince subito: quella si fa, a ogni livello.
 */
export function mossaIA(s: StatoDuello, lato: Lato, livello: Livello, piano?: Via, fissa = false): Azione {
  const mosse = possibili(s, lato);
  if (!mosse.length) throw new Error("Non tocca all'avversario.");
  const g = s.giocatori[lato];

  if (s.fase === "promozione") {
    const valorePromozione = (i: number) =>
      valoreComeAttiva(s, lato, g.panchina[i]) + (livello === 3 ? incastro(s, lato, g.panchina[i]) : 0);
    return mosse.reduce((meglio, m) =>
      m.a === "promuovi" && meglio.a === "promuovi" && valorePromozione(m.panchina) > valorePromozione(meglio.panchina)
        ? m
        : meglio,
    );
  }
  if (s.fase === "scarto") {
    return mosse.reduce((meno, m) =>
      m.a === "scarta" && meno.a === "scarta" && valoreInMano(g.mano[m.mano]) < valoreInMano(g.mano[meno.mano]) ? m : meno,
    );
  }

  // Una mossa che vince adesso si fa e basta, qualunque sia: un attacco, la Fionda sull'ultimo
  // premio, ogni mossa a cui l'IA sta pensando. Il passo avanti qui sotto non la vedrebbe: a duello
  // finito `attaccoMigliore` vale 0, quindi una mossa che vince sembrava costare l'attacco che non
  // serve più, e l'IA evolveva o attaccava invece di vincere (revisione della fase 1). Vale anche
  // per il livello 1: è ingenuo nello spendere, non cieco davanti alla vittoria; una vittoria
  // lasciata lì non lo rende più facile da battere in un modo che si capisca, sembra solo un guasto.
  // Si provano gli attacchi e le mosse candidate (quelle che valgono qualcosa: la Fionda c'è
  // sempre), con lo stesso `esegui` del passo avanti. Non il passo: quello che fa vincere passando
  // (il veleno a fine turno, il mazzo vuoto dell'altro) arriva comunque quando il turno finisce.
  // Né le mosse che l'IA non farebbe: provarle tutte, a ogni mossa, raddoppiava il tempo delle
  // misure (gli aiuti tenuti in mano, gli ordini della Lente, le evoluzioni che non convengono).
  const dopo = new Map<Azione, StatoDuello>();
  const statoDopo = (m: Azione) => {
    if (!dopo.has(m)) dopo.set(m, esegui(s, lato, m));
    return dopo.get(m)!;
  };
  const vince = (m: Azione) => {
    const d = statoDopo(m);
    return d.fase === "fine" && d.vincitore === lato;
  };
  for (const m of mosse) if (m.a === "attacca" && vince(m)) return m;

  // Ogni spesa si confronta con l'attacco che lascia: una mossa che toglie il colpo del turno
  // deve valere più del colpo. Il passo avanti è `esegui` stesso, quindi vale anche per la
  // ritirata verso un attaccante migliore o per la rete che sblocca un attacco più caro.
  const primaAttacco = attaccoMigliore(s, lato);
  let migliore: Azione | null = null;
  let punti = 0;
  for (const m of mosse) {
    if (m.a === "attacca" || m.a === "passa") continue;
    const base = valoreMossa(s, lato, m, livello, piano, fissa);
    if (base <= 0) continue;
    if (vince(m)) return m;
    // Il livello 1 è ingenuo: spende come gli viene, senza chiedersi se poi gli resta il colpo.
    // Una cosa sola la sa: la panchina (evolverla, o riempirla quando c'è già qualcuno) si fa col
    // mana che avanza dall'attacco, non con quello. Senza, evolveva tutta la panchina e passava
    // turno dopo turno, e i suoi duelli finivano a mazzo vuoto invece che coi KO (passo B).
    if (livello === 1 && primaAttacco > 0 && perLaPanchina(s, lato, m) && !attaccoMigliore(statoDopo(m), lato)) continue;
    const v = livello === 1 ? base : base + attaccoMigliore(statoDopo(m), lato) - primaAttacco;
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
    const v = valutaAttacco(s, lato, m.bersaglio);
    if (v > meglio) {
      attacco = m;
      meglio = v;
    }
  }
  return attacco ?? { a: "passa" };
}

/**
 * Fa giocare all'avversario tutto il suo turno (o la sua promozione) in un colpo solo. Serve ai
 * test e alle simulazioni; l'interfaccia invece chiama `mossaIA` una mossa alla volta. Si ferma
 * anche quando la mossa passa la parola all'altro (la Nebbia lo fa scartare): chi chiama guarda
 * `chiTocca` e riprende.
 */
export function turnoIA(s0: StatoDuello, lato: Lato, livello: Livello, piano?: Via, fissa = false): StatoDuello {
  let s = s0;
  for (let passi = 0; passi < 60; passi++) {
    if (!possibili(s, lato).length) return s;
    const turno = s.turno;
    s = esegui(s, lato, mossaIA(s, lato, livello, piano, fissa));
    if (s.turno !== turno || s.fase === "fine") return s;
  }
  return esegui(s, lato, { a: "passa" });
}
