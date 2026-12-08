import { nomeTuo } from "../dati/nomi-tuoi.ts";
import { CARTE, cartaCreatura, debolezzaDi, ID_CREATURE_CARTE, nomeCarta, resistenzaDi } from "./carte.ts";
import { ID_DI_PRIMA } from "./id-di-prima.ts";
import type { Abilita, Creatura, Effetto, Via } from "./modello.ts";
import {
  ATTACCHI_FORME,
  BASI_PER_RUOLO,
  BRANCO,
  CARICA,
  CONTRACCOLPO,
  CORAZZA,
  COSTO_EVOLUZIONE,
  COSTO_RISVEGLIO,
  DANNO_SPIRITO_FRA_LE_FASI,
  FURIA,
  GELO,
  GRAZIA,
  PESO,
  PV_FORME,
  PV_FORME_SPIRITO,
  RIGENERA,
  RISVEGLIO,
  SCHEGGE,
  SOVRACCARICO,
  STUDIO,
  TETTO_BRANCO,
  type Firma,
} from "./numeri.ts";

/**
 * Le forme evolute (brief delle vie, §9; brief del gameplay nuovo, §4). Non sono carte: non si
 * collezionano e non vanno nei mazzi; una base le prende in partita, pagando mana
 * (`COSTO_EVOLUZIONE`, `COSTO_RISVEGLIO`). Quante ne ha una base lo dice il suo ruolo (§4.1):
 * - l'umanoide (due evoluzioni) ha 3 vie (Aggro, Control, Utility), ognuna con fase 1 e fase 2;
 * - lo spirito (una evoluzione) ha le 3 fasi 1, più forti di quelle dell'umanoide;
 * - la bestia (solo base) non ha vie: ha la sua forma RISVEGLIATA, che è lei con più PV, più danno
 *   e un'abilità passiva (`RISVEGLIATE`).
 * 6 umanoidi per 6 forme e 6 spiriti per 3 fanno 54 forme con una via, più 6 risvegliate (§4.5).
 * Fino alla fase 2 del brief nuovo le forme erano 108: ogni base le aveva tutte e sei.
 *
 * Stanno qui e non in `dati/creature.ts`, che è della Spedizione e non cambia (§12): là una
 * creatura evolve in UNA sola forma, qui in più d'una.
 *
 * Gli id: le evolute e le supreme di prima che restano tengono il loro (`ID_DI_PRIMA`), così i nomi
 * già scritti in `nomi.txt` e i disegni già fatti valgono ancora; le altre si chiamano
 * `<base>-<via>-<fase>`, le risvegliate `<base>-risveglio`.
 *
 * I numeri NON si scrivono forma per forma: PV e danno vengono dalle fasce di `numeri.ts`
 * (la base più robusta sta in cima alla fascia, il bonus più grosso in fondo). Qui per ogni forma
 * c'è solo quello che una formula non sa scegliere: quale effetto ha e come si chiama l'attacco.
 * Così chi tara cambia una fascia e tutte le forme si spostano insieme.
 */

/**
 * [effetto, nome dell'attacco] della fase 1 e, per l'umanoide, della fase 2 di una via. Lo spirito
 * ha solo la fase 1.
 */
type Fasi = [[Firma, string]] | [[Firma, string], [Firma, string]];

/**
 * Le vie di ogni linea che ne ha (le bestie no). Ogni linea ha un carattere (Ciottolo si arrabbia,
 * Medusella avvelena, Ghiandino fa tornare al seme), e la via di un'evoluta di prima è quella che va
 * d'accordo con la sua descrizione (§9). Gli effetti si ripetono fra linee, con nomi diversi: «lo
 * stesso effetto può comparire su più creature» (§5). Le fasi 2 degli spiriti e le vie delle bestie
 * sono sparite con la fase 2 del brief nuovo (§4.5): chi le cerca le trova nella storia di git.
 *
 * Il Branco (brief del gameplay nuovo, §6) ce l'ha una forma per tipo, e tutte e sei sono forme
 * Aggro dell'UMANOIDE: Fiammagno, la fase 1 Aggro di Felcina e le fasi 2 Aggro di Ciottolo,
 * Scattino, Medusella e Penombra. Prende il posto di un effetto che resta altrove nel suo tipo o
 * nel gioco: la seconda Furia di Ciottolo (l'unica ripetizione nella stessa linea), le Schegge di
 * Fiammagno (restano su Cenerino, della stessa Brace), le Schegge di Felcina e di Medusella
 * (restano su Cenerino e Volticchio), lo Sfondamento di Scattino (resta su Felcina), la Grazia di
 * Penombra (resta su Medusella). Nessun effetto sparisce dal gioco.
 *
 * Perché l'umanoide e non lo spirito: il Branco vale solo con altre creature dello stesso tipo in
 * campo, e sugli spiriti Aggro (che hanno una fase sola) le misure della fase 3 hanno spostato i
 * ruoli fuori dal 40–60% (una evoluzione contro solo base al 31–41%, due contro una al 59–64%),
 * anche con il Branco più forte (50/100 invece di 40/90: 38–46%); sull'umanoide i ruoli restano al
 * 44–56% (brief §14). I nomi degli attacchi restano quelli di prima: sono metà del disegno di
 * queste forme (`docs/arte-creature.md`), e cambiarli è una scelta da fare insieme ai disegni.
 */
const VIE: Record<string, Record<Via, Fasi>> = {
  // ── brace ──
  favillo: {
    aggro: [["sovraccarico", "Rogo ardente"], ["branco", "Corona ardente"]],
    control: [["corazza", "Scorza di brace"], ["contraccolpo", "Mantello di fiamme"]],
    utility: [["confusione", "Fumo negli occhi"], ["studio", "Fiamma che guida"]],
  },
  cenerino: {
    aggro: [["schegge", "Pioggia di scintille"]],
    control: [["peso", "Coltre di cenere"]],
    utility: [["sonno", "Nube di cenere"]],
  },
  // ── germoglio ──
  felcina: {
    aggro: [["branco", "Foglia lama"], ["sfondamento", "Fronda tagliente"]],
    control: [["corazza", "Scudo di felce"], ["rigenera", "Rugiada del mattino"]],
    utility: [["sonno", "Spore soporifere"], ["veleno", "Polline urticante"]],
  },
  ghiandino: {
    aggro: [["furia", "Ghianda rabbiosa"]],
    control: [["radici", "Radici profonde"]],
    utility: [["regressione", "Ritorno al seme"]],
  },
  // ── pietra ──
  basaltino: {
    aggro: [["carica", "Colata improvvisa"]],
    control: [["peso", "Lastra di basalto"]],
    utility: [["richiamo", "Magnete di lava"]],
  },
  ciottolo: {
    aggro: [["furia", "Rabbia di roccia"], ["branco", "Valanga furiosa"]],
    control: [["contraccolpo", "Pelle di selce"], ["corazza", "Scorza di fiume"]],
    utility: [["colpisci-e-torna", "Rimbalzo"], ["studio", "Pietre del guado"]],
  },
  // ── tuono ──
  scattino: {
    aggro: [["carica", "Lampo a zig-zag"], ["branco", "Saetta che trapassa"]],
    control: [["gelo", "Scarica che spegne"], ["peso", "Campo statico"]],
    utility: [["confusione", "Scossa stordente"], ["colpisci-e-torna", "Fulmine e via"]],
  },
  volticchio: {
    aggro: [["schegge", "Anello elettrico"]],
    control: [["gelo", "Assorbi corrente"]],
    utility: [["studio", "Luce per i viandanti"]],
  },
  // ── marea ──
  ondina: {
    aggro: [["carica", "Alta marea"]],
    control: [["rigenera", "Acqua che ristora"]],
    utility: [["regressione", "Risacca"]],
  },
  medusella: {
    aggro: [["grazia", "Tentacolo fulmineo"], ["branco", "Pioggia di filamenti"]],
    control: [["contraccolpo", "Pelle urticante"], ["radici", "Abbraccio di tentacoli"]],
    utility: [["veleno", "Veleno lento"], ["veleno", "Abbraccio urticante"]],
  },
  // ── ombra ──
  nebbiolo: {
    aggro: [["furia", "Brina rabbiosa"]],
    control: [["gelo", "Foschia gelida"]],
    utility: [["confusione", "Foschia"]],
  },
  penombra: {
    aggro: [["sovraccarico", "Buio improvviso"], ["branco", "Eclissi"]],
    control: [["gelo", "Notte fonda"], ["radici", "Catene d'ombra"]],
    utility: [["regressione", "Tempo all'indietro"], ["studio", "Stelle vicine"]],
  },
};

/**
 * Le evolute e le supreme di prima: la forma che sono diventate (§9). Tengono l'id per i nomi in
 * `nomi.txt`, i disegni in `asset/carte/` e le cromatiche; e per i salvataggi di prima, che le
 * convertono (`avventura/partita.ts`). L'elenco sta in `id-di-prima.ts`, un file senza
 * dipendenze, perché lo leggono anche i nomi di `nomi.txt` (vedi lì); qui si riesporta. Otto di
 * quelle forme non ci sono più (le vie delle bestie e le fasi 2 degli spiriti, §4.5): le loro
 * righe restano per i salvataggi di prima, che ne ricavano la linea dalla chiave.
 */
export { ID_DI_PRIMA };

/** L'effetto di un attacco dal suo segno, coi numeri di `numeri.ts`. */
export function effettoDi(f: Firma): Effetto {
  switch (f) {
    case "furia":
      return { e: "furia", danno: FURIA };
    case "grazia":
      return { e: "grazia", danno: GRAZIA };
    case "carica":
      return { e: "carica", danno: CARICA };
    case "sfondamento":
      return { e: "sfondamento" };
    case "schegge":
      return { e: "panchina", quanto: SCHEGGE };
    case "sovraccarico":
      return { e: "sovraccarico", danno: SOVRACCARICO.danno, mana: SOVRACCARICO.mana };
    case "branco":
      return { e: "branco", danno: BRANCO, tetto: TETTO_BRANCO };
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

/** Alla decina, come tutti i PV e i danni del gioco. */
function decina(x: number): number {
  return Math.round(x / 10) * 10;
}

/**
 * I PV di una forma con una via: la fascia del suo ruolo (lo spirito ha la sua, §4.3), e dentro la
 * fascia il posto della base dentro la fascia delle basi del suo ruolo (la più robusta in cima).
 * Prima il posto si misurava su tutte le basi insieme (50–90 PV); adesso le fasce dei ruoli non si
 * toccano, e una base da 60 PV è in fondo fra gli spiriti ma in cima fra gli umanoidi.
 */
export function pvForma(pvBase: number, ruolo: "due-evoluzioni" | "una-evoluzione", via: Via, fase: 1 | 2): number {
  const [min, max] = ruolo === "una-evoluzione" ? PV_FORME_SPIRITO[via] : PV_FORME[via][fase];
  const [bmin, bmax] = BASI_PER_RUOLO[ruolo].pv;
  const t = Math.min(1, Math.max(0, (pvBase - bmin) / (bmax - bmin)));
  return decina(min + t * (max - min));
}

/**
 * Il danno scritto di una forma con una via. L'umanoide prende quello della tabella; lo spirito sta
 * fra la sua fase 1 e la sua fase 2 (`DANNO_SPIRITO_FRA_LE_FASI`), e dove la fase 2 non esiste
 * (Richiamo, Regressione) resta alla fase 1.
 */
export function dannoForma(firma: Firma, ruolo: "due-evoluzioni" | "una-evoluzione", fase: 1 | 2): number | null {
  const d = ATTACCHI_FORME[firma];
  if (ruolo === "due-evoluzioni") return d[fase];
  if (fase === 2 || d[1] === null) return null;
  return d[2] === null ? d[1] : decina(d[1] + DANNO_SPIRITO_FRA_LE_FASI * (d[2] - d[1]));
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
    const ruolo = base.ruolo;
    if (ruolo === null || ruolo === "solo-base") {
      if (VIE[linea]) throw new Error(`${linea} non cresce per vie: in forme.ts non deve averne.`);
      continue;
    }
    const vie = VIE[linea];
    if (!vie) throw new Error(`Mancano le vie di ${linea} in forme.ts.`);
    const fasi = ruolo === "due-evoluzioni" ? ([1, 2] as const) : ([1] as const);
    for (const via of VIE_IN_ORDINE) {
      if (vie[via].length !== fasi.length) throw new Error(`${linea}, ${via}: il ruolo ${ruolo} vuole ${fasi.length} fasi.`);
      for (const fase of fasi) {
        const [firma, nomeAttacco] = vie[via][fase - 1]!;
        const danno = dannoForma(firma, ruolo, fase);
        if (danno === null) throw new Error(`${linea}, ${via} ${fase}: l'effetto ${firma} non esiste in fase ${fase}.`);
        const id = idForma(linea, via, fase);
        fuori.push({
          id,
          nome: nomeCarta(id),
          tipo: base.tipo,
          pv: pvForma(base.pv, ruolo, via, fase),
          attacco: { nome: nomeAttacco, danno, effetto: effettoDi(firma) },
          debolezza: debolezzaDi(base.tipo),
          // La resistenza è delle Control: sono loro i muri. Le altre vie la perdono anche se la
          // base l'aveva, così una Aggro resta fragile anche nata da un sasso.
          resistenza: via === "control" ? resistenzaDi(base.tipo) : null,
          leggendaria: false,
          fase,
          via,
          ruolo,
          abilita: null,
          linea,
        });
      }
    }
  }
  return fuori;
}

const ELENCO_FORME = costruisci();
/** Le forme con una via. Le risvegliate stanno a parte (`RISVEGLIATE`): `forma()` le trova tutte. */
export const FORME: Record<string, Creatura> = Object.fromEntries(ELENCO_FORME.map((f) => [f.id, f]));
/**
 * Le 54 forme con una via, linea per linea: l'umanoide in ordine Aggro 1-2, Control 1-2, Utility
 * 1-2, lo spirito Aggro, Control, Utility. Le risvegliate non ci sono di proposito: hanno le loro
 * righe in `ID_RISVEGLIATE`, e l'elenco delle immagini e dei nomi da fare (`asset/`) le aggiunge
 * nella fase 4 del brief, insieme alla carta della forma risvegliata.
 */
export const ID_FORME = ELENCO_FORME.map((f) => f.id);

/** L'abilità di ogni bestia risvegliata (§4.4): ognuna viene dalla descrizione della creatura. */
const ABILITA: Record<string, Abilita> = {
  tizzone: "focolare",
  muschietto: "fotosintesi",
  grevo: "roccia-madre",
  nembino: "piove-su-di-te",
  corallina: "pesciolini-pulitori",
  fosco: "ombra-qualsiasi",
};

/** L'id della forma risvegliata di una bestia. */
export function idRisveglio(linea: string): string {
  return `${linea}-risveglio`;
}

/**
 * Le 6 forme risvegliate (§4.4): la bestia resta lei. Stesso tipo, debolezza, resistenza e
 * attacco (nome ed effetto), con `RISVEGLIO` PV e danno in più, e la sua abilità. Si chiama come
 * la base finché la sua riga di `nomi.txt` è vuota (§4.5): con l'id, «tizzone-risveglio», chi gioca
 * leggerebbe un nome da codice.
 */
function risvegliate(): Creatura[] {
  return ID_CREATURE_CARTE.flatMap((linea) => {
    const base = cartaCreatura(linea);
    if (base.ruolo !== "solo-base") return [];
    const abilita = ABILITA[linea];
    if (!abilita) throw new Error(`Manca l'abilità della forma risvegliata di ${linea} in forme.ts.`);
    const id = idRisveglio(linea);
    return [{
      id,
      nome: nomeTuo(id) ?? base.nome,
      tipo: base.tipo,
      pv: base.pv + RISVEGLIO.pv,
      attacco: { ...base.attacco, danno: base.attacco.danno + RISVEGLIO.danno },
      debolezza: base.debolezza,
      resistenza: base.resistenza,
      leggendaria: false,
      fase: 1,
      via: null,
      ruolo: "solo-base",
      abilita,
      linea,
    }];
  });
}

const ELENCO_RISVEGLIATE = risvegliate();
export const RISVEGLIATE: Record<string, Creatura> = Object.fromEntries(ELENCO_RISVEGLIATE.map((f) => [f.id, f]));
export const ID_RISVEGLIATE = ELENCO_RISVEGLIATE.map((f) => f.id);

/** È una forma risvegliata? (Una fase 1 senza via: il duello e lo schermo la trattano a parte.) */
export function eRisvegliata(id: string): boolean {
  return Object.hasOwn(RISVEGLIATE, id);
}

/**
 * Qualunque creatura che può stare sul tavolo: una carta creatura (base o leggendaria), una forma
 * evoluta o una risvegliata. È quello che il duello chiede per leggere PV, attacco e tipo di chi è
 * in campo.
 */
export function forma(id: string): Creatura {
  const f = FORME[id] ?? RISVEGLIATE[id];
  if (f) return f;
  const c = CARTE[id];
  if (c?.genere === "creatura") return c;
  throw new Error(`Creatura sconosciuta: ${id}`);
}

/**
 * Le forme con una via di una base, nell'ordine di `ID_FORME`: 6 per l'umanoide, 3 per lo spirito,
 * nessuna per la bestia (la sua risvegliata è `idRisveglio`).
 */
export function formeDellaLinea(linea: string): string[] {
  return ID_FORME.filter((id) => FORME[id].linea === linea);
}

/**
 * Quanto costa passare dalla forma `da` alla forma `a`: 2 dalla base alla fase 1, 4 dalla fase 1
 * alla fase 2 della stessa via, 6 dalla base alla fase 2 (il salto), `COSTO_RISVEGLIO` dalla bestia
 * alla sua risvegliata. Lancia se il passaggio non esiste: chi chiede un costo deve aver già chiesto
 * `evoluzioniDi`.
 */
export function costoEvoluzione(da: string, a: string): number {
  if (!evoluzioniDi(da).includes(a)) throw new Error(`${da} non si evolve in ${a}.`);
  if (eRisvegliata(a)) return COSTO_RISVEGLIO;
  if (forma(da).fase === 0) return forma(a).fase === 1 ? COSTO_EVOLUZIONE.fase1 : COSTO_EVOLUZIONE.salto;
  return COSTO_EVOLUZIONE.fase2;
}

/**
 * Le forme in cui `id` si può evolvere. Dalla base: per l'umanoide le tre fasi 1 e le tre fasi 2
 * (col salto), per lo spirito le tre fasi 1, per la bestia la sua risvegliata. Dalla fase 1
 * dell'umanoide la fase 2 della sua via. Da tutto il resto (fase 1 dello spirito, fase 2,
 * risvegliata, leggendaria) niente.
 */
export function evoluzioniDi(id: string): string[] {
  const c = forma(id);
  const ruolo = c.ruolo;
  if (ruolo === null || c.fase === 2 || eRisvegliata(id)) return [];
  if (c.fase === 1) return ruolo === "due-evoluzioni" ? [idForma(c.linea, c.via!, 2)] : [];
  if (ruolo === "solo-base") return [idRisveglio(c.linea)];
  const fasi = ruolo === "due-evoluzioni" ? ([1, 2] as const) : ([1] as const);
  return VIE_IN_ORDINE.flatMap((via) => fasi.map((fase) => idForma(c.linea, via, fase)));
}

/**
 * La forma di prima, per la Regressione: una fase 2 torna alla fase 1 della sua via (anche se
 * c'era arrivata col salto), una fase 1 torna base. Basi e leggendarie non hanno una forma di
 * prima: null. Nemmeno la risvegliata (§4.4): con gli attacchi gratis la Regressione non costa
 * niente, e togliere un Risveglio pagato a ogni secondo turno sarebbe un affare troppo
 * facile.
 */
export function formaPrecedente(id: string): string | null {
  const c = forma(id);
  if (c.fase === 0 || eRisvegliata(id)) return null;
  return c.fase === 2 ? idForma(c.linea, c.via!, 1) : c.linea;
}
