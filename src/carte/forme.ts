import { CARTE, cartaCreatura, debolezzaDi, ID_CREATURE_CARTE, nomeCarta, resistenzaDi } from "./carte.ts";
import type { Creatura, Effetto, Via } from "./modello.ts";
import {
  ATTACCHI_FORME,
  CONTRACCOLPO,
  CORAZZA,
  COSTO_EVOLUZIONE,
  FURIA,
  GELO,
  GRAZIA,
  PESO,
  PV_BASI,
  PV_FORME,
  RIGENERA,
  SCHEGGE,
  SOVRACCARICO,
  STUDIO,
  type Firma,
} from "./numeri.ts";

/**
 * Le forme evolute (brief delle vie, §9): ogni base ha 3 vie (Aggro, Control, Utility) e per
 * ognuna una fase 1 e una fase 2. 18 basi per 6 forme fanno 108 forme. Non sono carte: non si
 * collezionano e non vanno nei mazzi; una base le prende in partita, pagando mana
 * (`COSTO_EVOLUZIONE`).
 *
 * Stanno qui e non in `dati/creature.ts`, che è della Spedizione e non cambia (§12): là una
 * creatura evolve in UNA sola forma, qui in sei.
 *
 * Gli id: le 18 evolute e le 3 supreme di prima tengono il loro (`ID_DI_PRIMA`), così i nomi già
 * scritti in `nomi.txt` e i disegni già fatti valgono ancora; le altre 87 si chiamano
 * `<base>-<via>-<fase>`.
 *
 * I numeri NON si scrivono forma per forma: PV, costo e danno vengono dalle fasce di `numeri.ts`
 * (la base più robusta sta in cima alla fascia, il bonus più grosso in fondo). Qui per ogni forma
 * c'è solo quello che una formula non sa scegliere: quale effetto ha e come si chiama l'attacco.
 * Così chi tara cambia una fascia e tutte le forme si spostano insieme.
 */

/** [effetto, nome dell'attacco] della fase 1 e della fase 2 di una via. */
type DueFasi = [[Firma, string], [Firma, string]];

/**
 * Le vie di ogni linea. Ogni linea ha un carattere (Ciottolo si arrabbia, Medusella avvelena,
 * Ghiandino fa tornare al seme), e la via di un'evoluta di prima è quella che va d'accordo con la
 * sua descrizione (§9). Gli effetti si ripetono fra linee, con nomi diversi: «lo stesso effetto può
 * comparire su più creature» (§5).
 */
const VIE: Record<string, Record<Via, DueFasi>> = {
  // ── brace ──
  favillo: {
    aggro: [["sovraccarico", "Rogo ardente"], ["schegge", "Corona ardente"]],
    control: [["corazza", "Scorza di brace"], ["contraccolpo", "Mantello di fiamme"]],
    utility: [["confusione", "Fumo negli occhi"], ["studio", "Fiamma che guida"]],
  },
  tizzone: {
    aggro: [["furia", "Venature roventi"], ["sovraccarico", "Rogo che divampa"]],
    control: [["rigenera", "Cova la brace"], ["corazza", "Ceppo ardente"]],
    utility: [["colpisci-e-torna", "Scintilla e via"], ["furto", "Fuoco fatuo"]],
  },
  cenerino: {
    aggro: [["schegge", "Pioggia di scintille"], ["grazia", "Ultimo tizzone"]],
    control: [["peso", "Coltre di cenere"], ["gelo", "Cielo di cenere"]],
    utility: [["sonno", "Nube di cenere"], ["confusione", "Turbine grigio"]],
  },
  // ── germoglio ──
  muschietto: {
    aggro: [["carica", "Scatto di germoglio"], ["furia", "Rovo furioso"]],
    control: [["rigenera", "Abbraccio verde"], ["radici", "Selva in cammino"]],
    utility: [["richiamo", "Liana che tira"], ["studio", "Mille fioriture"]],
  },
  felcina: {
    aggro: [["schegge", "Foglia lama"], ["sfondamento", "Fronda tagliente"]],
    control: [["corazza", "Scudo di felce"], ["rigenera", "Rugiada del mattino"]],
    utility: [["sonno", "Spore soporifere"], ["veleno", "Polline urticante"]],
  },
  ghiandino: {
    aggro: [["furia", "Ghianda rabbiosa"], ["schegge", "Pioggia di ghiande"]],
    control: [["radici", "Radici profonde"], ["rigenera", "Linfa di quercia"]],
    utility: [["regressione", "Ritorno al seme"], ["colpisci-e-torna", "Rotola nel sottobosco"]],
  },
  // ── pietra ──
  grevo: {
    aggro: [["sfondamento", "Testata di granito"], ["furia", "Frana rabbiosa"]],
    control: [["corazza", "Guscio di roccia"], ["contraccolpo", "Spuntoni di pietra"]],
    utility: [["regressione", "Erosione"], ["colpisci-e-torna", "Rotola e ritorna"]],
  },
  basaltino: {
    aggro: [["carica", "Colata improvvisa"], ["sovraccarico", "Eruzione di basalto"]],
    control: [["peso", "Lastra di basalto"], ["corazza", "Colonne esagonali"]],
    utility: [["richiamo", "Magnete di lava"], ["studio", "Cuore tiepido"]],
  },
  ciottolo: {
    aggro: [["furia", "Rabbia di roccia"], ["furia", "Valanga furiosa"]],
    control: [["contraccolpo", "Pelle di selce"], ["corazza", "Scorza di fiume"]],
    utility: [["colpisci-e-torna", "Rimbalzo"], ["studio", "Pietre del guado"]],
  },
  // ── tuono ──
  scattino: {
    aggro: [["carica", "Lampo a zig-zag"], ["sfondamento", "Saetta che trapassa"]],
    control: [["gelo", "Scarica che spegne"], ["peso", "Campo statico"]],
    utility: [["confusione", "Scossa stordente"], ["colpisci-e-torna", "Fulmine e via"]],
  },
  volticchio: {
    aggro: [["schegge", "Anello elettrico"], ["grazia", "Corto circuito"]],
    control: [["gelo", "Assorbi corrente"], ["contraccolpo", "Anello ronzante"]],
    utility: [["studio", "Luce per i viandanti"], ["furto", "Scarica che fruga"]],
  },
  nembino: {
    aggro: [["schegge", "Grandine"], ["sovraccarico", "Diluvio elettrico"]],
    control: [["gelo", "Cielo grigio"], ["corazza", "Nuvola di piombo"]],
    utility: [["sonno", "Pioggia che culla"], ["confusione", "Nebbia temporalesca"]],
  },
  // ── marea ──
  ondina: {
    aggro: [["carica", "Alta marea"], ["grazia", "Mareggiata"]],
    control: [["rigenera", "Acqua che ristora"], ["gelo", "Corrente fredda"]],
    utility: [["regressione", "Risacca"], ["colpisci-e-torna", "Onda di ritorno"]],
  },
  corallina: {
    aggro: [["sfondamento", "Rostro di corallo"], ["furia", "Barriera che morde"]],
    control: [["corazza", "Muraglia d'acqua"], ["contraccolpo", "Corallo tagliente"]],
    utility: [["richiamo", "Corrente che trascina"], ["studio", "Pesciolini amici"]],
  },
  medusella: {
    aggro: [["grazia", "Tentacolo fulmineo"], ["schegge", "Pioggia di filamenti"]],
    control: [["contraccolpo", "Pelle urticante"], ["radici", "Abbraccio di tentacoli"]],
    utility: [["veleno", "Veleno lento"], ["veleno", "Abbraccio urticante"]],
  },
  // ── ombra ──
  fosco: {
    aggro: [["grazia", "Agguato"], ["sfondamento", "Ombra che trapassa"]],
    control: [["peso", "Ombra pesante"], ["radici", "Ombra che lega"]],
    utility: [["furto", "Mano lesta"], ["sonno", "Incubo"]],
  },
  nebbiolo: {
    aggro: [["furia", "Brina rabbiosa"], ["schegge", "Aghi di brina"]],
    control: [["gelo", "Foschia gelida"], ["peso", "Nebbia fitta"]],
    utility: [["confusione", "Foschia"], ["furto", "Sentiero perduto"]],
  },
  penombra: {
    aggro: [["sovraccarico", "Buio improvviso"], ["grazia", "Eclissi"]],
    control: [["gelo", "Notte fonda"], ["radici", "Catene d'ombra"]],
    utility: [["regressione", "Tempo all'indietro"], ["studio", "Stelle vicine"]],
  },
};

/**
 * Le evolute e le supreme di prima: la forma che sono diventate (§9). Tengono l'id per i nomi in
 * `nomi.txt`, i disegni in `asset/carte/` e le cromatiche; e per i salvataggi di prima, che le
 * convertono (`avventura/partita.ts`).
 */
export const ID_DI_PRIMA: Record<string, string> = {
  "favillo-aggro-1": "fiammardo",
  "favillo-aggro-2": "fiammagno",
  "tizzone-aggro-1": "tizzonante",
  "cenerino-utility-1": "ceneraccio",
  "muschietto-control-1": "muschione",
  "muschietto-control-2": "selvarbo",
  "felcina-utility-1": "frondosa",
  "ghiandino-control-1": "quercione",
  "grevo-control-1": "grevone",
  "basaltino-utility-1": "basaltone",
  "ciottolo-aggro-1": "macigno",
  "scattino-aggro-1": "saettone",
  "volticchio-utility-1": "anellampo",
  "nembino-control-1": "nembone",
  "ondina-aggro-1": "ondalta",
  "ondina-aggro-2": "marosone",
  "corallina-control-1": "scogliera",
  "medusella-utility-1": "medusalta",
  "fosco-aggro-1": "foscuro",
  "nebbiolo-utility-1": "caligine",
  "penombra-control-1": "tenebrone",
};

/** L'effetto di un attacco dal suo segno, coi numeri di `numeri.ts`. */
export function effettoDi(f: Firma): Effetto {
  switch (f) {
    case "furia":
      return { e: "furia", danno: FURIA };
    case "grazia":
      return { e: "grazia", danno: GRAZIA };
    case "carica":
      return { e: "carica" };
    case "sfondamento":
      return { e: "sfondamento" };
    case "schegge":
      return { e: "panchina", quanto: SCHEGGE };
    case "sovraccarico":
      return { e: "sovraccarico", danno: SOVRACCARICO.danno, mana: SOVRACCARICO.mana };
    case "corazza":
      return { e: "corazza", quanto: CORAZZA };
    case "rigenera":
      return { e: "rigenera", quanto: RIGENERA };
    case "gelo":
      return { e: "gelo", mana: GELO };
    case "radici":
      return { e: "radici" };
    case "contraccolpo":
      return { e: "contraccolpo", quanto: CONTRACCOLPO };
    case "peso":
      return { e: "peso", mana: PESO };
    case "richiamo":
      return { e: "richiamo" };
    case "regressione":
      return { e: "regressione" };
    case "colpisci-e-torna":
      return { e: "colpisci-e-torna" };
    case "furto":
      return { e: "furto" };
    case "studio":
      return { e: "studio", finche: STUDIO };
    case "veleno":
      return { e: "condizione", condizione: "avvelenato" };
    case "sonno":
      return { e: "condizione", condizione: "addormentato" };
    case "confusione":
      return { e: "condizione", condizione: "confuso" };
  }
}

/**
 * I PV di una forma: la sua fascia, e dentro la fascia il posto della base (la base più robusta
 * in cima: §4). Arrotondati alla decina, come tutti i PV del gioco.
 */
export function pvForma(pvBase: number, via: Via, fase: 1 | 2): number {
  const [min, max] = PV_FORME[via][fase];
  const t = Math.min(1, Math.max(0, (pvBase - PV_BASI[0]) / (PV_BASI[1] - PV_BASI[0])));
  return Math.round((min + t * (max - min)) / 10) * 10;
}

/** L'id di una forma: quello di prima, se c'era, o `<base>-<via>-<fase>`. */
export function idForma(linea: string, via: Via, fase: 1 | 2): string {
  const nuovo = `${linea}-${via}-${fase}`;
  return ID_DI_PRIMA[nuovo] ?? nuovo;
}

export const VIE_IN_ORDINE: Via[] = ["aggro", "control", "utility"];
/** Come si chiamano le vie a schermo: gli stessi nomi del brief, che chi gioca legge sulle carte. */
export const NOMI_VIA: Record<Via, string> = { aggro: "Aggro", control: "Control", utility: "Utility" };

function costruisci(): Creatura[] {
  const fuori: Creatura[] = [];
  for (const linea of ID_CREATURE_CARTE) {
    const base = cartaCreatura(linea);
    if (base.leggendaria) continue;
    const vie = VIE[linea];
    if (!vie) throw new Error(`Mancano le vie di ${linea} in forme.ts.`);
    for (const via of VIE_IN_ORDINE) {
      for (const fase of [1, 2] as const) {
        const [firma, nomeAttacco] = vie[via][fase - 1];
        const numeri = ATTACCHI_FORME[firma][fase];
        if (!numeri) throw new Error(`${linea}, ${via} ${fase}: l'effetto ${firma} non esiste in fase ${fase}.`);
        const id = idForma(linea, via, fase);
        fuori.push({
          id,
          nome: nomeCarta(id),
          tipo: base.tipo,
          pv: pvForma(base.pv, via, fase),
          attacco: { nome: nomeAttacco, costo: numeri[0], danno: numeri[1], effetto: effettoDi(firma) },
          debolezza: debolezzaDi(base.tipo),
          // La resistenza è delle Control: sono loro i muri. Le altre vie la perdono anche se la
          // base l'aveva (Grevo, Corallina), così una Aggro resta fragile anche nata da un sasso.
          resistenza: via === "control" ? resistenzaDi(base.tipo) : null,
          leggendaria: false,
          fase,
          via,
          linea,
        });
      }
    }
  }
  return fuori;
}

const ELENCO_FORME = costruisci();
export const FORME: Record<string, Creatura> = Object.fromEntries(ELENCO_FORME.map((f) => [f.id, f]));
/** Le 108 forme evolute, linea per linea, nell'ordine Aggro 1-2, Control 1-2, Utility 1-2. */
export const ID_FORME = ELENCO_FORME.map((f) => f.id);

/**
 * Qualunque creatura che può stare sul tavolo: una carta creatura (base o leggendaria) o una forma
 * evoluta. È quello che il duello chiede per leggere PV, attacco e tipo di chi è in campo.
 */
export function forma(id: string): Creatura {
  const f = FORME[id];
  if (f) return f;
  const c = CARTE[id];
  if (c?.genere === "creatura") return c;
  throw new Error(`Creatura sconosciuta: ${id}`);
}

/** Le 6 forme evolute di una base, nell'ordine di `ID_FORME`. */
export function formeDellaLinea(linea: string): string[] {
  return ID_FORME.filter((id) => FORME[id].linea === linea);
}

/**
 * Quanto costa passare dalla forma `da` alla forma `a`: 2 dalla base alla fase 1, 4 dalla fase 1
 * alla fase 2 della stessa via, 6 dalla base alla fase 2 (il salto). Lancia se il passaggio non
 * esiste: chi chiede un costo deve aver già chiesto `evoluzioniDi`.
 */
export function costoEvoluzione(da: string, a: string): number {
  const x = forma(da);
  const y = forma(a);
  if (y.linea !== x.linea || x.leggendaria || y.fase <= x.fase || (x.fase === 1 && y.via !== x.via)) {
    throw new Error(`${da} non si evolve in ${a}.`);
  }
  if (x.fase === 0) return y.fase === 1 ? COSTO_EVOLUZIONE.fase1 : COSTO_EVOLUZIONE.salto;
  return COSTO_EVOLUZIONE.fase2;
}

/**
 * Le forme in cui `id` si può evolvere: dalla base le tre fasi 1 e le tre fasi 2 (col salto),
 * dalla fase 1 la fase 2 della sua via, da una fase 2 o da una leggendaria niente.
 */
export function evoluzioniDi(id: string): string[] {
  const c = forma(id);
  if (c.leggendaria || c.fase === 2) return [];
  if (c.fase === 1) return [idForma(c.linea, c.via!, 2)];
  return VIE_IN_ORDINE.flatMap((via) => [idForma(c.linea, via, 1), idForma(c.linea, via, 2)]);
}

/**
 * La forma di prima, per la Regressione: una fase 2 torna alla fase 1 della sua via (anche se
 * c'era arrivata col salto), una fase 1 torna base. Basi e leggendarie non hanno una forma di
 * prima: null.
 */
export function formaPrecedente(id: string): string | null {
  const c = forma(id);
  if (c.fase === 0) return null;
  return c.fase === 2 ? idForma(c.linea, c.via!, 1) : c.linea;
}
