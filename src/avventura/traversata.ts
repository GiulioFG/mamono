import { carta, cartaCreatura, eBase, ID_AIUTI, ID_CREATURE_CARTE, nomeTipo } from "../carte/carte.ts";
import { componi } from "../carte/mazzi.ts";
import { VIE_IN_ORDINE } from "../carte/forme.ts";
import type { Via } from "../carte/modello.ts";
import type { Tipo } from "../motore/tipi.ts";
import { AVVERSARI, FINALE, MAESTRI, REGIONI_CON_PALESTRE, avversario, importante, palestra, type Avversario } from "./avversari.ts";
import { mazzoInUso, vieDelDuello, type Esito, type Partita, type Permesso } from "./partita.ts";
import type { Regione } from "./regioni.ts";

/**
 * LA SECONDA TRAVERSATA (brief del gameplay nuovo, §8.5; fase 7, 10/12/2026): dopo Nico l'avventura
 * si rifà, più dura. Stesse isole, stesse palestre e stessi sfidanti, ognuno al suo posto: niente
 * rimescolamento, ogni palestra tiene il suo tipo e il suo maestro. Cambiano tre cose:
 *
 * - i MAZZI, rifatti più forti (`SFIDANTI_TRAVERSATA`): più leggendarie e aiuti migliori;
 * - il LIVELLO: giocano tutti al 3;
 * - i PREMI: sigilli d'argento, più Monetine (`GUADAGNI_TRAVERSATA`) e le cornici della
 *   traversata (`CORNICI`), diverse da quelle della Maestria.
 *
 * Gli eventi restano quelli casuali di ogni duello: nessun evento fisso, né per isola né per
 * sfidante. Le regole del duello sono quelle di sempre.
 *
 * La prima traversata non cambia, rivincite comprese: `AVVERSARI` e i suoi mazzi sono quelli di
 * prima, e la Seconda sta tutta qui, in una struttura a parte, con gli stessi id. Anche lo stato è a
 * parte (`StatoTraversata` in `partita.ts`): sigilli d'oro, vittorie e sconfitte della prima non si
 * toccano, e quelli della Seconda non aprono niente nella prima.
 *
 * Puro come il resto dell'avventura. Le schermate: `schermi/regioni.ts` (la voce, la scelta della
 * regione e la mappa), `schermi/duello.ts` (il duello e la sua fine), `schermi/buste.ts` (la
 * cerimonia del sigillo d'argento) e `schermi/album.ts` (dove si vedono le cornici).
 */

/** Come si chiama, dappertutto. Il nome è provvisorio come quelli delle regioni: si cambia qui. */
export const NOME_TRAVERSATA = "Seconda traversata";

// ── I mazzi ──────────────────────────────────────────────────────────────────────────────────

/** Le tre basi di un tipo, nell'ordine dell'album (lo stesso di `TIPO` in `avversari.ts`). */
function basiDi(t: Tipo): string[] {
  return ID_CREATURE_CARTE.filter((id) => eBase(id) && cartaCreatura(id).tipo === t);
}

/**
 * Un mazzo da tre tipi interi (9 basi), le leggendarie e gli aiuti: 20 carte, controllate da
 * `componi`, che lancia al caricamento se un mazzo scritto qui non è valido. Tre tipi interi vuol
 * dire tre bestie, tre spiriti e tre umanoidi: i ruoli in parti uguali, come nei mazzi di oggi.
 */
function mazzo(tipi: [Tipo, Tipo, Tipo], leggendarie: string[], aiuti: string[]): string[] {
  return componi([...tipi.flatMap(basiDi), ...leggendarie, ...aiuti]);
}

/**
 * Gli aiuti dei MEMBRI: quelli della prima traversata (`AIUTI_MEMBRO` in `avversari.ts`) senza i
 * due più deboli, Ancora e Lente, e con un raro leggero del loro piano: il Pugno di sabbia
 * all'Aggro, lo Zaino al Control, il Vento nuovo all'Utility. Tamburo ed Esca no: col Tamburo i
 * membri si battevano come i maestri (31% contro 30%, brief §18). Con la leggendaria fanno 11 carte.
 */
const AIUTI_MEMBRO: Record<Via, string[]> = {
  aggro: ["taccuino", "bussola", "fischietto", "rete", "ricordo", "scudo", "amuleto", "fionda", "seme", "sabbia"],
  control: ["taccuino", "erbe", "borraccia", "bussola", "fischietto", "amuleto", "scudo", "seme", "fonte", "zaino"],
  utility: ["taccuino", "erbe", "bussola", "fischietto", "rete", "amuleto", "fionda", "ricordo", "seme", "vento-nuovo"],
};

/**
 * Gli aiuti dei MAESTRI: quattro rari e cinque fra comuni e non comuni. I rari sono quelli della
 * prima traversata (`AIUTI_MAESTRO` in `avversari.ts`) con Tamburo ed Esca sempre dentro, i due
 * che pesano davvero: il Control, che non aveva il Tamburo, lo prende; l'Utility ne aveva già
 * quattro. Dei comuni restano i più utili, togliendo i più deboli in quest'ordine: Ancora, Lente,
 * Erbe, Amuleto, Ricordo, Fischietto, Bussola. Con le due leggendarie fanno 11 carte.
 *
 * L'AGGRO (Brunilde e Folco) fa eccezione, dall'11/12/2026: è il mazzo dell'Utility con la Rete al
 * posto del Ricordo. Coi suoi attrezzi di prima (Rete, Fionda, Pugno di sabbia, Zaino e Borraccia)
 * i due maestri Aggro erano i più duri della Seconda, più dei campioni, e l'utente li ha voluti più
 * leggeri. Le carte che li alleggeriscono sono quelle che l'intelligenza usa peggio: Nebbia e Vento
 * nuovo al posto di Pugno di sabbia e Zaino, Bussola e Fischietto al posto di Fionda e Borraccia.
 * Restano Tamburo ed Esca, quattro rari come gli altri maestri, e la Rete. Il piano resta l'Aggro:
 * è dello sfidante, non del mazzo. Le misure, e le leve provate e scartate, nel brief (§18, «Brunilde
 * e Folco più leggeri»).
 */
const AIUTI_MAESTRO: Record<Via, string[]> = {
  aggro: ["taccuino", "bussola", "fischietto", "rete", "seme", "nebbia", "tamburo", "vento-nuovo", "esca"],
  control: ["borraccia", "bussola", "scudo", "fonte", "seme", "sabbia", "zaino", "esca", "tamburo"],
  utility: ["taccuino", "bussola", "fischietto", "ricordo", "seme", "nebbia", "tamburo", "vento-nuovo", "esca"],
};

/**
 * I mazzi della Seconda traversata, per id. Le regole sono quelle dei mazzi di oggi (20 carte, una
 * copia, almeno 4 basi; per gli sfidanti almeno 6, il patto di `avversari.ts`) e dei ruoli (tre
 * tipi interi: tre bestie, tre spiriti, tre umanoidi). Come sono scelti (le misure nel brief, §18):
 *
 * - i MEMBRI tengono i tre tipi della prima traversata, nello stesso ordine (il primo è quello
 *   della palestra), e prendono la leggendaria del primo dei loro tipi che ne ha una: Fornace
 *   per la Brace, Tempestra per il Tuono, Vorago per l'Ombra. Più `AIUTI_MEMBRO`.
 * - i MAESTRI tengono i loro tre tipi e prendono due leggendarie: quella del primo dei loro tipi che
 *   ne ha una, e una seconda scelta perché ognuna delle tre stia in quattro maestri su sei. Più
 *   `AIUTI_MAESTRO`.
 * - i CAMPIONI tengono i due tipi della loro regione e ne aggiungono un terzo, quello che batte la
 *   debolezza del primo (la Brace teme l'Ombra: Gaspare prende la Marea; il Germoglio teme la Brace:
 *   Selene prende l'Ombra; la Marea teme il Tuono: Aurelio prende la Pietra). Le leggendarie sono
 *   due: la loro di prima e una seconda, diversa per ognuno. Gli aiuti: Tamburo, Esca e Pugno di
 *   sabbia, più i sei comuni e non comuni più utili fra quelli che avevano.
 * - NICO tiene Tuono e Ombra e aggiunge il Germoglio, che batte la Pietra, la debolezza del Tuono.
 *   Ha tutte e tre le leggendarie, Tamburo, Esca e Pugno di sabbia, e cinque aiuti dei suoi di prima.
 *
 * Più basi che nella prima traversata per i campioni (9 invece di 6) perché al livello 3 contano
 * più delle leggendarie: con 6 basi e tutti e sei i rari Nico si batteva il 46% delle volte, più
 * dei membri (brief §18, «Provato e scartato»).
 */
const MAZZI: Record<string, string[]> = {
  // ── Fucina (brace): Aggro ──
  rocco: mazzo(["brace", "germoglio", "ombra"], ["fornace"], AIUTI_MEMBRO.aggro),
  lia: mazzo(["brace", "pietra", "tuono"], ["fornace"], AIUTI_MEMBRO.aggro),
  brunilde: mazzo(["brace", "marea", "pietra"], ["fornace", "tempestra"], AIUTI_MAESTRO.aggro),
  // ── Cava (pietra): Control ──
  dante: mazzo(["pietra", "tuono", "marea"], ["tempestra"], AIUTI_MEMBRO.control),
  olga: mazzo(["pietra", "ombra", "tuono"], ["vorago"], AIUTI_MEMBRO.control),
  ardesio: mazzo(["pietra", "brace", "ombra"], ["fornace", "vorago"], AIUTI_MAESTRO.control),
  // ── Serra (germoglio): Control ──
  gemma: mazzo(["germoglio", "pietra", "brace"], ["fornace"], AIUTI_MEMBRO.control),
  ugo: mazzo(["germoglio", "tuono", "pietra"], ["tempestra"], AIUTI_MEMBRO.control),
  silvano: mazzo(["germoglio", "ombra", "marea"], ["vorago", "fornace"], AIUTI_MAESTRO.control),
  // ── Torre dei Venti (tuono): Aggro ──
  zeno: mazzo(["tuono", "ombra", "brace"], ["tempestra"], AIUTI_MEMBRO.aggro),
  vera: mazzo(["tuono", "marea", "germoglio"], ["tempestra"], AIUTI_MEMBRO.aggro),
  folco: mazzo(["tuono", "germoglio", "brace"], ["tempestra", "fornace"], AIUTI_MAESTRO.aggro),
  // ── Porto (marea): Utility ──
  nadia: mazzo(["marea", "pietra", "ombra"], ["vorago"], AIUTI_MEMBRO.utility),
  remo: mazzo(["marea", "ombra", "tuono"], ["vorago"], AIUTI_MEMBRO.utility),
  marina: mazzo(["marea", "pietra", "tuono"], ["tempestra", "vorago"], AIUTI_MAESTRO.utility),
  // ── Biblioteca (ombra): Utility ──
  ettore: mazzo(["ombra", "brace", "marea"], ["vorago"], AIUTI_MEMBRO.utility),
  nives: mazzo(["ombra", "germoglio", "pietra"], ["vorago"], AIUTI_MEMBRO.utility),
  corvina: mazzo(["ombra", "tuono", "germoglio"], ["vorago", "tempestra"], AIUTI_MAESTRO.utility),
  // ── I campioni ──
  gaspare: mazzo(["brace", "pietra", "marea"], ["fornace", "tempestra"],
    ["tamburo", "esca", "sabbia", "taccuino", "borraccia", "rete", "fionda", "seme", "scudo"]),
  selene: mazzo(["germoglio", "tuono", "ombra"], ["tempestra", "vorago"],
    ["tamburo", "esca", "sabbia", "taccuino", "borraccia", "bussola", "scudo", "seme", "fonte"]),
  aurelio: mazzo(["marea", "ombra", "pietra"], ["vorago", "fornace"],
    ["tamburo", "esca", "sabbia", "taccuino", "borraccia", "bussola", "fischietto", "ricordo", "seme"]),
  // ── In cima al Faro ──
  "nico-faro": mazzo(["tuono", "ombra", "germoglio"], ["tempestra", "vorago", "fornace"],
    ["tamburo", "esca", "sabbia", "taccuino", "borraccia", "scudo", "seme", "fonte"]),
};

/**
 * Gli sfidanti della Seconda traversata: gli stessi di `AVVERSARI`, nello stesso ordine e con gli
 * stessi id, nomi, titoli, posti, piani, sigilli e richieste; il mazzo è quello di `MAZZI` e il
 * livello il 3. Sono copie: cambiare uno di questi non tocca la prima traversata. Le buste sono
 * quelle della prima (la prima vittoria e la rivincita): con le Monetine in più e le cornici
 * fanno i premi della traversata (`premioTraversata`).
 */
export const SFIDANTI_TRAVERSATA: Avversario[] = AVVERSARI.map((a) => {
  const m = MAZZI[a.id];
  if (!m) throw new Error(`Manca il mazzo della traversata di ${a.id}.`);
  return { ...structuredClone(a), livello: 3, mazzo: [...m] };
});

export function sfidanteTraversata(id: string): Avversario {
  const a = SFIDANTI_TRAVERSATA.find((x) => x.id === id);
  if (!a) throw new Error(`Sfidante sconosciuto: ${id}`);
  return a;
}

// ── Quando si apre, chi si sfida ─────────────────────────────────────────────────────────────

/** La Seconda traversata si apre dopo Nico in cima al Faro (§8.5). Prima, la frase per il lucchetto. */
export function traversataAperta(p: Pick<Partita, "vittorie">): Permesso {
  if ((p.vittorie[FINALE] ?? 0) > 0) return { si: true };
  return { si: false, perche: `Si apre quando batti ${avversario(FINALE).nome} in cima al Faro.` };
}

export function battutoInTraversata(p: Pick<Partita, "traversata">, id: string): boolean {
  return (p.traversata.vittorie[id] ?? 0) > 0;
}

/**
 * Si può entrare in una regione della traversata? A traversata aperta, le tre isole sempre; il Faro
 * con tutti e sei i sigilli d'argento. Quelli d'oro della prima non contano.
 */
export function regioneApertaInTraversata(p: Pick<Partita, "traversata" | "vittorie">, r: Regione): Permesso {
  const aperta = traversataAperta(p);
  if (!aperta.si) return aperta;
  if (r.palestre.length) return { si: true };
  const presi = r.tipi.filter((t) => p.traversata.sigilli.includes(t)).length;
  return presi < r.tipi.length ? { si: false, perche: `Servono tutti e sei i sigilli d'argento: ne hai ${presi}.` } : { si: true };
}

/**
 * Si può sfidare nella traversata? Come `puoSfidare` per la prima, con lo stato della traversata:
 * il maestro dopo i suoi due membri battuti QUI, il campione coi sigilli d'argento della regione,
 * Nico con tutti e sei. In più la traversata dev'essere aperta.
 */
export function puoSfidareInTraversata(p: Partita, id: string): Permesso {
  const a = sfidanteTraversata(id);
  const aperta = traversataAperta(p);
  if (!aperta.si) return aperta;
  if (!mazzoInUso(p)) return { si: false, perche: "Ti serve un mazzo valido: sistemalo in «Mazzi»." };
  const sigilli = a.sigilli ?? [];
  const presi = sigilli.filter((t) => p.traversata.sigilli.includes(t)).length;
  if (presi < sigilli.length) {
    return {
      si: false,
      perche: sigilli.length === MAESTRI.length ? `Servono tutti e sei i sigilli d'argento: ne hai ${presi}.` : `Servono i ${sigilli.length} sigilli d'argento della regione: ne hai ${presi}.`,
    };
  }
  const mancano = (a.richiede ?? []).filter((r) => !battutoInTraversata(p, r));
  if (mancano.length) return { si: false, perche: `Prima devi battere ${mancano.map((r) => avversario(r).nome).join(" e ")}.` };
  return { si: true };
}

// ── I premi ──────────────────────────────────────────────────────────────────────────────────

/**
 * Le Monetine della traversata: due volte e mezzo quelle della prima per una prima vittoria
 * (`GUADAGNI` in `economia.ts`: 60 e 120), il doppio per il resto. Le buste restano quelle della
 * prima traversata, quindi niente vale meno che nella prima: è più dura, e paga di più. Membri
 * e maestri si distinguono come nella prima (`importante`), anche se adesso giocano tutti al 3.
 */
export const GUADAGNI_TRAVERSATA = {
  primaVittoria: 150,
  /** …se è un maestro, un campione o Nico. */
  primaVittoriaMaestro: 300,
  rivincita: 50,
  pareggio: 20,
  sconfitta: 10,
} as const;

export function conchiglieTraversata(esito: "vinto" | "perso" | "pareggio", primaVittoria: boolean, eImportante: boolean): number {
  if (esito === "perso") return GUADAGNI_TRAVERSATA.sconfitta;
  if (esito === "pareggio") return GUADAGNI_TRAVERSATA.pareggio;
  if (!primaVittoria) return GUADAGNI_TRAVERSATA.rivincita;
  return eImportante ? GUADAGNI_TRAVERSATA.primaVittoriaMaestro : GUADAGNI_TRAVERSATA.primaVittoria;
}

/**
 * Una CORNICE DELLA TRAVERSATA: un premio solo estetico, come quelle della Maestria (§8.3), ma
 * diverso da loro. Quelle della Maestria sono di bronzo, d'argento e d'oro e stanno su una base sola;
 * queste sono di madreperla, una per ogni maestro, campione e Nico, e le porta un gruppo di carte
 * nell'album:
 *
 * - quella di un MAESTRO (la «Cornice della Fucina»…) le tre basi del tipo della sua palestra;
 * - quella di un CAMPIONE (la «Cornice di Gaspare»…) la sua leggendaria, quella della prima traversata;
 * - quella di NICO, la «Cornice del Faro», tutti gli aiuti.
 *
 * Così, finita la traversata, tutto l'album ne porta una, e ogni carta una sola. Per ora il segno
 * a video è un bordo di madreperla disegnato dal CSS (`.album-cornice` in `schermi/traversata.css`,
 * con `data-cornice` = l'id): le immagini vere arriveranno con la grafica finale.
 */
export interface Cornice {
  /** L'id della palestra (fucina…), del campione (gaspare…) o «faro». */
  id: string;
  nome: string;
  /** Chi la dà: lo sfidante della traversata che la prima volta che lo batti te la consegna. */
  da: string;
  /** Le carte che la portano nell'album. */
  carte: string[];
  /** Chi la porta, in parole: «le basi di Brace», «Fornace», «tutti gli aiuti». */
  chiLaPorta: string;
}

/** «La Fucina» → «della Fucina», «Il Porto» → «del Porto»: i nomi delle palestre hanno tutti «La» o «Il». */
function della(nome: string): string {
  return nome.replace(/^La /, "della ").replace(/^Il /, "del ");
}

export const CORNICI: Cornice[] = [
  ...MAESTRI.map((m): Cornice => {
    const pa = palestra(m.luogo);
    return { id: pa.id, nome: `Cornice ${della(pa.nome)}`, da: m.id, carte: basiDi(pa.tipo), chiLaPorta: `le basi ${pa.tipo === "ombra" ? "d'" : "di "}${nomeTipo(pa.tipo)}` };
  }),
  ...REGIONI_CON_PALESTRE.map((r): Cornice => {
    const c = avversario(r.campione);
    const leggendaria = c.mazzo.find((id) => !eBase(id) && carta(id).genere === "creatura")!;
    return { id: c.id, nome: `Cornice di ${c.nome}`, da: c.id, carte: [leggendaria], chiLaPorta: carta(leggendaria).nome };
  }),
  { id: "faro", nome: "Cornice del Faro", da: FINALE, carte: [...ID_AIUTI], chiLaPorta: "tutti gli aiuti" },
];

/** La cornice che dà uno sfidante della traversata (null per i membri). */
export function corniceDi(id: string): Cornice | null {
  return CORNICI.find((c) => c.da === id) ?? null;
}

/** Le cornici della traversata che porta una carta nell'album: quelle riscosse che la nominano. */
export function corniciDellaCarta(p: Pick<Partita, "traversata">, idCarta: string): Cornice[] {
  return CORNICI.filter((c) => p.traversata.cornici.includes(c.id) && c.carte.includes(idCarta));
}

/** Cosa si vince adesso battendo uno sfidante della traversata: quello che la scheda della palestra mostra. */
export function premioTraversata(p: Pick<Partita, "traversata">, id: string): { conchiglie: number; buste: Avversario["buste"]; cornice: Cornice | null } {
  const a = sfidanteTraversata(id);
  const prima = !battutoInTraversata(p, id);
  const c = corniceDi(id);
  return {
    conchiglie: conchiglieTraversata("vinto", prima, importante(avversario(id))),
    buste: prima ? [...a.buste] : [a.rivincita],
    cornice: c && !p.traversata.cornici.includes(c.id) ? c : null,
  };
}

// ── L'esito ──────────────────────────────────────────────────────────────────────────────────

export interface EsitoTraversata extends Esito {
  /** Il sigillo d'ARGENTO vinto adesso (null se non c'era o l'avevi già). */
  sigillo: Tipo | null;
  /** La cornice riscossa adesso (null se non c'era o l'avevi già). */
  cornice: Cornice | null;
}

/**
 * Registra come è finito un duello della traversata e cosa ne viene, come `esitoDuello` per la
 * prima: le vittorie e le sconfitte, i sigilli d'argento, le cornici, le Monetine, le buste. Le
 * carte del mazzo dello sfidante diventano «viste» per l'album.
 *
 * Il sigillo e la cornice arrivano alla prima vittoria; se mancano lo stesso (un salvataggio
 * rovinato li ha persi) arrivano alla vittoria dopo, come il sigillo nella prima traversata.
 *
 * Con `registro` (lato 0 = tu) le tue evoluzioni contano per gli obiettivi sulle vie e sul Risveglio,
 * come nella prima traversata: il duello è dell'avventura. Lo stato della prima non cambia. Con
 * `resa`, come in `esitoDuello`: la sconfitta conta, le Monetine no.
 */
export function esitoTraversata(p0: Partita, id: string, esito: "vinto" | "perso" | "pareggio", registro?: Parameters<typeof vieDelDuello>[0], resa = false): EsitoTraversata {
  const a = sfidanteTraversata(id);
  const p = structuredClone(p0);
  for (const c of a.mazzo) p.viste[c] = true;
  if (registro) {
    const d = vieDelDuello(registro, 0);
    for (const v of VIE_IN_ORDINE) p.contatori.evoluzioni[v] += d.evoluzioni[v];
    p.contatori.fasi2 += d.fasi2;
    p.contatori.risvegli += d.risvegli;
    if (esito === "vinto" && VIE_IN_ORDINE.every((v) => d.evoluzioni[v] > 0)) p.contatori.vittorieTreVie++;
  }
  const t = p.traversata;
  const conImportante = importante(avversario(id));
  const guadagna = (n: number) => {
    p.conchiglie += n;
    p.contatori.conchiglieGuadagnate += n;
  };
  if (esito !== "vinto") {
    t.sconfitte[id] = (t.sconfitte[id] ?? 0) + 1;
    const n = resa ? 0 : conchiglieTraversata(esito, false, conImportante);
    guadagna(n);
    return { partita: p, buste: [], sigillo: null, cornice: null, primaVittoria: false, conchiglie: n };
  }
  const primaVittoria = !t.vittorie[id];
  t.vittorie[id] = (t.vittorie[id] ?? 0) + 1;
  let sigillo: Tipo | null = null;
  if (a.sigillo && !t.sigilli.includes(a.sigillo)) {
    sigillo = a.sigillo;
    t.sigilli.push(a.sigillo);
  }
  let cornice = corniceDi(id);
  if (cornice && !t.cornici.includes(cornice.id)) t.cornici.push(cornice.id);
  else cornice = null;
  const n = conchiglieTraversata("vinto", primaVittoria, conImportante);
  guadagna(n);
  return { partita: p, buste: primaVittoria ? [...a.buste] : [a.rivincita], sigillo, cornice, primaVittoria, conchiglie: n };
}
